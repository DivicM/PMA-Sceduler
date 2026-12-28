import { procitajId } from '../logika/id';
import { provjeriIspit } from '../logika/ispit';
import { opisiIzostanke } from '../logika/izostanci';
import { poredajKolegije, provjeriKolegij } from '../logika/kolegij';
import { pomakniPocetak, provjeriTermin } from '../logika/termin';

const termin = {
  kolegij_id: 1,
  vrsta: 'vjezbe',
  dan: 1,
  pocetak: 600,
  kraj: 720,
  dvorana: ' A1 ',
  ponavljanje: 1,
  vrijedi_od: '2026-10-01',
  vrijedi_do: '2027-01-31',
};

test('ispravan termin prolazi s očišćenom dvoranom', () => {
  expect(provjeriTermin(termin)).toMatchObject({ ispravno: true, zapis: { dvorana: 'A1' } });
});

test.each([
  ['bez kolegija', { kolegij_id: undefined }, 'kolegij_id'],
  ['kraj jednak početku', { kraj: 600 }, 'kraj'],
  ['obrnuto razdoblje', { vrijedi_do: '2026-09-01' }, 'vrijedi_do'],
  ['predugo razdoblje', { vrijedi_do: '2028-01-01' }, 'vrijedi_do'],
  ['razdoblje bez odabranog dana', { vrijedi_do: '2026-10-02' }, 'vrijedi_do'],
])('odbija termin: %s', (_, izmjena, polje) => {
  const { ispravno, greske } = provjeriTermin({ ...termin, ...izmjena });
  expect(ispravno).toBe(false);
  expect(Object.keys(greske)).toEqual([polje]);
});

test('promjena početka zadržava trajanje', () => {
  expect(pomakniPocetak(termin, 660)).toMatchObject({ pocetak: 660, kraj: 780 });
  expect(pomakniPocetak(termin, 1400)).toMatchObject({ pocetak: 1400, kraj: 1439 });
});

test('provjera kolegija', () => {
  const unos = { naziv: ' Baze ', profesor: '', boja: 'plava', izostanci: '' };
  expect(provjeriKolegij(unos).zapis).toMatchObject({ naziv: 'Baze', dopusteni_izostanci: null });
  expect(provjeriKolegij({ ...unos, naziv: '  ', izostanci: '-1' }).greske).toEqual({
    naziv: expect.any(String),
    izostanci: expect.any(String),
  });
});

test('hrvatski poredak ne mijenja izvorno polje', () => {
  const kolegiji = ['Šah', 'Čelik', 'Cement'].map((naziv, id) => ({ id, naziv }));
  expect(poredajKolegije(kolegiji).map(({ naziv }) => naziv)).toEqual(['Cement', 'Čelik', 'Šah']);
  expect(kolegiji[0].naziv).toBe('Šah');
});

test('ID iz adrese', () => {
  expect(procitajId('12')).toBe(12);
  for (const id of ['0', '-1', '1.5', 'abc', '', undefined]) expect(procitajId(id)).toBe(null);
});

test('provjera ispita', () => {
  const unos = { naziv: ' 1. kolokvij ', kolegij_id: 1, pocetak: 600, kraj: 690, dvorana: '' };
  expect(provjeriIspit(unos)).toMatchObject({ ispravno: true, zapis: { naziv: '1. kolokvij' } });
  expect(
    Object.keys(provjeriIspit({ ...unos, naziv: ' ', kolegij_id: null, kraj: 500 }).greske).sort()
  ).toEqual(['kolegij_id', 'kraj', 'naziv']);
});

test.each([
  [1, null, 'Ukupno izostanaka: 1', null],
  [0, 0, 'Izostanci: 0 od dopuštenih 0', null],
  [2, 3, 'Izostanci: 2 od dopuštenih 3', null],
  [
    3,
    3,
    'Izostanci: 3 od dopuštenih 3',
    'Dosegnut je dopušteni broj izostanaka. Sljedeći ga prekoračuje.',
  ],
  [4, 3, 'Izostanci: 4 od dopuštenih 3', 'Prekoračen je dopušteni broj izostanaka.'],
])('izostanci: %s uz dopuštenih %s', (broj, dopusteno, tekst, upozorenje) => {
  expect(opisiIzostanke(broj, dopusteno)).toMatchObject({ tekst, upozorenje });
});
