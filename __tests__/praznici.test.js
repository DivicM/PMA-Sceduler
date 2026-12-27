import { dohvatiJson } from '../api/mreza';
import { POCETNE_POSTAVKE, procitajPostavke } from '../logika/postavke';
import { procitajKopiju, procitajOdgovor } from '../logika/praznici';

const stavka = (date, localName, name = localName) => ({ date, localName, name });

test('odgovor servisa: poredak i razlikovanje Uskrsa', () => {
  const zajednicki = 'Uskrs i uskrsni ponedjeljak';
  expect(
    procitajOdgovor([
      stavka('2027-03-29', zajednicki, 'Easter Monday'),
      stavka('2027-03-28', zajednicki, 'Easter Sunday'),
      stavka('2027-01-01', 'Nova Godina', "New Year's Day"),
    ])
  ).toEqual([
    { datum: '2027-01-01', naziv: 'Nova Godina' },
    { datum: '2027-03-28', naziv: 'Uskrs' },
    { datum: '2027-03-29', naziv: 'Uskrsni ponedjeljak' },
  ]);
});

test.each([[null], [{}], [[null]], [[stavka('2027-02-30', 'Krivo')]], [[{ date: '2027-01-01' }]]])(
  'odbija neispravan odgovor %j',
  (odgovor) => expect(procitajOdgovor(odgovor)).toBe(null)
);

test('spremljena kopija mora imati datum i ispravan popis', () => {
  const praznici = [{ datum: '2027-01-01', naziv: 'Nova Godina' }];
  expect(procitajKopiju({ spremljeno: '2026-12-27', praznici })).toEqual({
    spremljeno: '2026-12-27',
    praznici,
  });
  for (const zapis of [null, [], { praznici }, { spremljeno: '2026-12-27', praznici: 'x' }]) {
    expect(procitajKopiju(zapis)).toBe(null);
  }
});

test('neispravne postavke zamjenjuju se početnima', () => {
  expect(procitajPostavke({ tema: 'dark' })).toEqual({ ...POCETNE_POSTAVKE, tema: 'dark' });
  for (const zapis of [null, 'x', { tema: 'roza' }]) {
    expect(procitajPostavke(zapis)).toEqual(POCETNE_POSTAVKE);
  }
});

describe('mrežni zahtjev', () => {
  const izvorniFetch = global.fetch;
  afterEach(() => {
    global.fetch = izvorniFetch;
  });

  test.each([
    ['status 500', async () => ({ ok: false, status: 500, json: async () => JSON.parse('<html>') }), 'pogreškom 500', 500],
    [
      'neispravan JSON',
      async () => ({ ok: true, json: async () => JSON.parse('<html>') }),
      'neispravne podatke',
      undefined,
    ],
    [
      'bez mreže',
      async () => {
        throw new TypeError('Network request failed');
      },
      'Nema veze',
      undefined,
    ],
  ])('%s daje razumljivu poruku', async (_, lazniFetch, poruka, status) => {
    global.fetch = lazniFetch;
    const greska = await dohvatiJson('https://primjer.hr').catch((uhvacena) => uhvacena);
    expect(greska.message).toContain(poruka);
    expect(greska.status).toBe(status);
  });
});
