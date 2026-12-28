import { slozDemoRaspored } from '../posluzitelj/src/demoRaspored';
import { danUTjednu, dodajDane, pocetakTjedna } from '../logika/datum';
import { procitajRacun, provjeriAdresu } from '../logika/racun';
import { nadiPojavu, nadiPreklapanja, rutaPojave, slozRaspored } from '../logika/raspored';
import {
  daniPrikaza,
  kratica,
  kraticaDana,
  oblikujTjedan,
  rasponSati,
  rasporediDan,
  smjerPoteza,
} from '../logika/tjedan';

const pojava = (kljuc, pocetak, kraj) => ({ kljuc, pocetak, kraj });

test.each([
  ['Baze podataka', 'BP'],
  ['Vjerojatnost i statistika', 'VS'],
  ['Matematika 1', 'M1'],
  ['  Fizika ', 'Fizika'],
  ['Programiranje', 'Progra'],
  ['šumski čelik', 'ŠČ'],
  ['i', 'i'],
])('kratica za %s', (naziv, ocekivano) => {
  expect(kratica(naziv)).toBe(ocekivano);
});

test('naslov tjedna unutar mjeseca, preko mjeseca i preko godine', () => {
  expect(oblikujTjedan('2026-10-05', '2026-10-09')).toBe('5. – 9. 10. 2026.');
  expect(oblikujTjedan('2026-09-28', '2026-10-02')).toBe('28. 9. – 2. 10. 2026.');
  expect(oblikujTjedan('2026-12-28', '2027-01-01')).toBe('28. 12. 2026. – 1. 1. 2027.');
  expect(kraticaDana('2026-10-08')).toBe('Čet');
});

test('vikend se prikazuje samo kad ima događaj', () => {
  expect(daniPrikaza('2026-10-05', [])).toHaveLength(5);
  expect(daniPrikaza('2026-10-05', [{ datum: '2026-10-10' }]).at(-1)).toBe('2026-10-10');
  expect(daniPrikaza('2026-10-05', [{ datum: '2026-10-11' }])).toHaveLength(7);
});

test('preklopljeni događaji dijele širinu, a uzastopni ne', () => {
  expect(
    rasporediDan([
      pojava('a', 480, 600),
      pojava('b', 540, 660),
      pojava('c', 600, 700),
      pojava('d', 700, 760),
    ]).map(({ stupac, stupaca }) => [stupac, stupaca])
  ).toEqual([
    [0, 2],
    [1, 2],
    [0, 2],
    [0, 1],
  ]);
});

test('kratak događaj ostaje dovoljno visok i unutar dana', () => {
  expect(rasporediDan([pojava('a', 600, 605)])[0]).toMatchObject({ pocetak: 600, kraj: 645 });
  expect(rasporediDan([pojava('a', 1435, 1440)])[0]).toMatchObject({ pocetak: 1395, kraj: 1440 });
});

test('raspon sati širi se prema događajima', () => {
  expect(rasponSati([])).toEqual({ prvi: 8, zadnji: 20 });
  expect(rasponSati([{ pocetak: 435, kraj: 1210 }])).toEqual({ prvi: 7, zadnji: 21 });
});

test('jedan događaj i njegova ruta', () => {
  const termini = [
    {
      id: 1,
      kolegij_id: 1,
      vrsta: 'vjezbe',
      dan: 1,
      pocetak: 600,
      kraj: 700,
      dvorana: '',
      ponavljanje: 1,
      vrijedi_od: '2026-10-01',
      vrijedi_do: '2027-01-31',
    },
  ];
  const raspored = { termini, iznimke: [] };
  const nadena = nadiPojavu(raspored, 1, '2026-10-05');
  expect(nadena).toMatchObject({ termin_id: 1, stanje: 'redovno' });
  expect(rutaPojave(nadena)).toEqual({
    pathname: '/dogadaj',
    params: { id: 1, datum: '2026-10-05' },
  });
  expect(rutaPojave({ ispit_id: 4 })).toBe('/ispiti/4');
  for (const [id, datum] of [
    [2, '2026-10-05'],
    [1, '2026-10-06'],
    [1, 'lose'],
    [1, undefined],
    [null, '2026-10-05'],
  ]) {
    expect(nadiPojavu(raspored, id, datum)).toBeNull();
  }
});

test('adresa računa', () => {
  expect(provjeriAdresu('  Ime.Prezime@PMFST.hr ')).toMatchObject({
    ispravno: true,
    zapis: { adresa: 'ime.prezime@pmfst.hr' },
  });
  for (const adresa of [
    '',
    'ime',
    'ime@gmail.com',
    'ime@hr',
    'a b@pmfst.hr',
    'a@@pmfst.hr',
    'a@-x.hr',
  ]) {
    expect(provjeriAdresu(adresa).ispravno).toBe(false);
  }
});

test('oštećen spremljeni račun se odbacuje', () => {
  const racun = { adresa: 'ime@pmfst.hr', osvjezeno: '2026-10-05' };
  expect(procitajRacun(racun)).toEqual(racun);
  for (const zapis of [
    null,
    'x',
    {},
    { ...racun, adresa: 5 },
    { ...racun, osvjezeno: '2026-99-99' },
  ]) {
    expect(procitajRacun(zapis)).toBeNull();
  }
});

test.each(['2026-10-05', '2026-12-27', '2027-02-28', '2028-02-29', '2027-03-01', '2027-09-30'])(
  'demo raspored ima nastavu bez preklapanja u tjednu od %s',
  (danas) => {
    const od = pocetakTjedna(danas);
    const kolegiji = slozDemoRaspored(danas);
    const termini = kolegiji.flatMap((k, i) =>
      k.termini.map((termin, j) => ({ ...termin, id: i * 10 + j + 1, kolegij_id: i }))
    );
    const ispiti = kolegiji.flatMap((k, i) =>
      k.ispiti.map((ispit, j) => ({ ...ispit, id: i * 10 + j + 1, kolegij_id: i }))
    );
    const pojave = slozRaspored({
      termini,
      iznimke: [],
      ispiti,
      od: dodajDane(od, -28),
      doDatuma: dodajDane(od, 34),
    });
    expect(kolegiji).toHaveLength(6);
    expect(pojave.some(({ datum }) => datum >= od && datum <= dodajDane(od, 6))).toBe(true);
    expect(pojave.every(({ datum }) => danUTjednu(datum) <= 5)).toBe(true);
    pojave.forEach((jedna, i) => {
      expect(
        nadiPreklapanja(
          [jedna],
          pojave.filter((_, j) => j !== i)
        )
      ).toEqual([]);
    });
  }
);

test.each([
  ['spor dug potez ulijevo', -80, -50, 1],
  ['spor dug potez udesno', 80, 50, -1],
  ['kratak brz potez', -30, -900, 1],
  ['kratak spor potez', 40, 100, 0],
  ['prst se brzo vratio', -30, 900, 0],
  ['bez pomaka', 0, 0, 0],
])('potez prstom: %s', (_, translationX, velocityX, smjer) => {
  expect(smjerPoteza({ translationX, velocityX })).toBe(smjer);
});
