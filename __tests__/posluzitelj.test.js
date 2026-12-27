import { jeMenza, procitajPreuzetiRaspored } from '../logika/preuzeto';
import posluzitelj from '../posluzitelj/src';

const KLJUC = 'tajni-kljuc-za-test';
const UREDAJ = 'a'.repeat(32);
const izvorniFetch = global.fetch;
const izvorniResponse = global.Response;
const ispravan = {
  danas: '2026-10-07',
  vrijeme: '14:00',
  kolegiji: ['Baze podataka'],
  koraci: [{ type: 'user_input', content: 'Što imam sutra?' }],
};
const pitaj = (
  tijelo,
  { method = 'POST', uredaj = UREDAJ, slobodno = true, kljuc = KLJUC, putanja = '/' } = {}
) =>
  posluzitelj.fetch(
    {
      method,
      url: `https://posluzitelj.test${putanja}`,
      headers: new Map([['x-uredaj', uredaj]]),
      text: async () => (typeof tijelo === 'string' ? tijelo : JSON.stringify(tijelo)),
    },
    {
      GEMINI_KEY: kljuc,
      PO_UREDAJU: { limit: async () => ({ success: slobodno }) },
      PO_ADRESI: { limit: async () => ({ success: true }) },
    }
  );
const geminiVraca = (status, tijelo) => {
  global.fetch = jest.fn(async () => ({ ok: status === 200, status, json: async () => tijelo }));
};

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.Response = { json: (tijelo, { status }) => ({ tijelo, status }) };
  geminiVraca(200, { steps: [{ type: 'user_input' }, { type: 'model_output', content: [] }] });
});
afterEach(() => {
  jest.restoreAllMocks();
  global.fetch = izvorniFetch;
  global.Response = izvorniResponse;
});

test('ključ šalje samo Geminiju u zaglavlju i zadaje uputu', async () => {
  const odgovor = await pitaj(ispravan);
  expect(odgovor).toEqual({
    status: 200,
    tijelo: { koraci: [{ type: 'model_output', content: [] }] },
  });
  const [adresa, { headers, body }] = global.fetch.mock.calls[0];
  const { store, system_instruction: uputa, input } = JSON.parse(body);
  expect(headers['x-goog-api-key']).toBe(KLJUC);
  expect(adresa + body).not.toContain(KLJUC);
  expect(store).toBe(false);
  expect(uputa).toContain('Danas je srijeda 2026-10-07, 14:00.');
  expect(uputa).toContain('četvrtak 2026-10-08');
  expect(input).toEqual(ispravan.koraci);
});

test('demo krajnje točke vraćaju podatke koje aplikacija prihvaća', async () => {
  const demo = (putanja, opcije) => pitaj(null, { method: 'GET', kljuc: '', putanja, ...opcije });
  const { tijelo } = await demo('/demo/raspored?danas=2026-10-07');
  const kolegiji = procitajPreuzetiRaspored(tijelo, ['plava', 'siva']);
  expect(kolegiji.map(({ boja }) => boja)).toEqual(['plava', 'siva', 'plava', 'siva', 'plava', 'siva']);
  expect(jeMenza((await demo('/demo/menza?danas=2026-10-07')).tijelo)).toBe(true);
  for (const [putanja, opcije, status] of [
    ['/demo/menza?danas=2026-02-30', {}, 400],
    ['/demo/menza', {}, 400],
    ['/demo/menza?danas=2026-10-07', { uredaj: '' }, 400],
    ['/demo/nema', {}, 405],
    ['/demo/menza?danas=2026-10-07', { method: 'POST' }, 405],
    ['/demo/menza?danas=2026-10-07', { slobodno: false }, 429],
  ]) {
    expect((await demo(putanja, opcije)).status).toBe(status);
  }
  expect(global.fetch).not.toHaveBeenCalled();
});

test.each([
  ['druga metoda', ispravan, { method: 'GET' }, 405],
  ['bez oznake uređaja', ispravan, { uredaj: '' }, 400],
  ['previše upita', ispravan, { slobodno: false }, 429],
  ['bez ključa', ispravan, { kljuc: '' }, 502],
  ['neispravan JSON', '{', {}, 400],
  ['prazno', null, {}, 400],
  ['preveliko', 'x'.repeat(120001), {}, 413],
  ['predugo pitanje', { ...ispravan, koraci: [{ type: 'user_input', content: 'x'.repeat(2001) }] }, {}, 400],
  ['nepoznat korak', { ...ispravan, koraci: [{ type: 'system' }] }, {}, 400],
  ['bez koraka', { ...ispravan, koraci: [] }, {}, 400],
  ['nemoguć datum', { ...ispravan, danas: '2026-13-01' }, {}, 400],
])('odbija bez poziva Geminiju: %s', async (_, tijelo, opcije, status) => {
  expect((await pitaj(tijelo, opcije)).status).toBe(status);
  expect(global.fetch).not.toHaveBeenCalled();
});

const neispravanKljuc = { error: { details: [{ reason: 'API_KEY_INVALID' }] } };

test.each([
  [429, null, 429, 'kvota'],
  [400, [neispravanKljuc], 502, 'kljuc'],
  [403, null, 502, 'kljuc'],
  [400, { error: {} }, 502, 'gemini'],
  [503, null, 502, 'gemini'],
  [200, {}, 502, 'gemini'],
])('Gemini vraća %i %j', async (status, tijelo, ocekivani, greska) => {
  geminiVraca(status, tijelo);
  expect(await pitaj(ispravan)).toEqual({ status: ocekivani, tijelo: { greska } });
});
