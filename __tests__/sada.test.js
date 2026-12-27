import { nadiSadaIliIduce, oblikujMinute, opisiCekanje, umetniPauze } from '../logika/sada';
import { svijetlaTema, tamnaTema } from '../styles/teme';

const termin = (id, dan, pocetak, kraj) => ({
  id,
  kolegij_id: 1,
  vrsta: 'predavanje',
  dan,
  pocetak,
  kraj,
  dvorana: '',
  ponavljanje: 1,
  vrijedi_od: '2026-10-01',
  vrijedi_do: '2026-10-31',
});
const raspored = { termini: [termin(1, 1, 600, 720), termin(2, 1, 780, 840)], iznimke: [], ispiti: [] };
const nadi = (datum, minuta, iznimke = []) =>
  nadiSadaIliIduce({ ...raspored, iznimke }, datum, minuta);

test('trajanje i čekanje', () => {
  expect([0, 45, 60, 135].map(oblikujMinute)).toEqual(['0 min', '45 min', '1 h', '2 h 15 min']);
  const pojava = { datum: '2026-10-05', pocetak: 600 };
  expect(opisiCekanje(pojava, '2026-10-05', 575)).toBe('Počinje za 25 min');
  expect(opisiCekanje(pojava, '2026-10-04', 575)).toBe('Sljedeće je sutra');
  expect(opisiCekanje(pojava, '2026-10-02', 575)).toBe('Sljedeće je za 3 dana');
});

test('ono što traje ima prednost pred idućim', () => {
  expect(nadi('2026-10-05', 600)).toMatchObject({ termin_id: 1 });
  expect(nadi('2026-10-05', 720)).toMatchObject({ termin_id: 2 });
  expect(nadi('2026-10-05', 840)).toMatchObject({ termin_id: 1, datum: '2026-10-12' });
  expect(nadi('2026-11-05', 600)).toBeNull();
  const otkazano = [{ termin_id: 1, izvorni_datum: '2026-10-05', vrsta: 'otkazano' }];
  expect(nadi('2026-10-05', 650, otkazano)).toMatchObject({ termin_id: 2 });
});

test('pauza stoji između termina', () => {
  const stavke = [{ pojava: { pocetak: 600 } }, { pojava: { pocetak: 780 } }];
  expect(umetniPauze(stavke, [{ pocetak: 720, kraj: 780 }]).map(({ od }) => od)).toEqual([600, 720, 780]);
});

const svjetlina = (boja) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(boja.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (a, b) => {
  const [veca, manja] = [svjetlina(a), svjetlina(b)].sort((x, y) => y - x);
  return (veca + 0.05) / (manja + 0.05);
};

test.each([
  ['svijetla', svijetlaTema.colors],
  ['tamna', tamnaTema.colors],
])('%s tema ima čitljiv kontrast', (_, boje) => {
  const parovi = [boje.background, boje.card].flatMap((podloga) =>
    [boje.text, boje.prigusen, boje.primary, boje.pogreska].map((tekst) => [tekst, podloga])
  );
  parovi.push(
    [boje.naPrimarnoj, boje.naglasak],
    [boje.primary, boje.naglasakBlagi],
    [boje.uspjeh, boje.uspjehBlagi],
    [boje.pogreska, boje.pogreskaBlaga],
    [boje.text, boje.segment],
    [boje.text, boje.segmentOdabran]
  );
  for (const marker of Object.values(boje.markeri)) parovi.push([boje.text, marker]);
  for (const kolegij of Object.values(boje.kolegiji)) parovi.push([boje.naPrimarnoj, kolegij]);
  for (const [tekst, podloga] of parovi) expect(kontrast(tekst, podloga)).toBeGreaterThanOrEqual(4.5);
});
