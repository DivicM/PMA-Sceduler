import { slozPodsjetnike } from '../logika/podsjetnici';
import { procitajPostavke } from '../logika/postavke';

const termin = {
  id: 1,
  kolegij_id: 1,
  vrsta: 'predavanje',
  dan: 1,
  pocetak: 600,
  kraj: 690,
  dvorana: 'A1',
  ponavljanje: 1,
  vrijedi_od: '2026-10-05',
  vrijedi_do: '2027-01-18',
};
const ispit = {
  id: 4,
  kolegij_id: 1,
  naziv: '1. kolokvij',
  datum: '2026-10-07',
  pocetak: 5,
  kraj: 60,
  dvorana: '',
};
const raspored = {
  kolegiji: [{ id: 1, naziv: 'Baze' }],
  termini: [termin],
  iznimke: [],
  ispiti: [ispit],
};
const PONEDJELJAK = new Date(2026, 9, 5, 9, 0);
const slozi = (izmjene = {}, minutaPrije = 30, sada = PONEDJELJAK) =>
  slozPodsjetnike({ ...raspored, ...izmjene }, minutaPrije, sada);

test('sadržaj i vrijeme, i kad podsjetnik pada u prethodni dan', () => {
  expect(slozi()).toEqual([
    {
      id: 'podsjetnik-1-2026-10-05',
      vrijeme: new Date(2026, 9, 5, 9, 30),
      naslov: 'Baze: Predavanje',
      tekst: 'Ponedjeljak, 5. 10. 2026., 10:00–11:30 · A1',
    },
    {
      id: 'podsjetnik-ispit-4',
      vrijeme: new Date(2026, 9, 6, 23, 35),
      naslov: 'Baze: 1. kolokvij',
      tekst: 'Srijeda, 7. 10. 2026., 00:05–01:00',
    },
  ]);
});

test('isključeno, prošlo i dalje od sedam dana', () => {
  expect(slozi({}, 0)).toEqual([]);
  const nakonPodsjetnika = slozi({}, 30, new Date(2026, 9, 5, 9, 30));
  expect(nakonPodsjetnika.map(({ id }) => id)).toEqual([
    'podsjetnik-ispit-4',
    'podsjetnik-1-2026-10-12',
  ]);
});

test('otkazani termin nema podsjetnik, a premješteni ima novo vrijeme', () => {
  const iznimka = { termin_id: 1, izvorni_datum: '2026-10-05' };
  expect(slozi({ ispiti: [], iznimke: [{ ...iznimka, vrsta: 'otkazano' }] })).toEqual([]);
  expect(
    slozi({
      ispiti: [],
      iznimke: [
        {
          ...iznimka,
          vrsta: 'premjesteno',
          novi_datum: '2026-10-08',
          novi_pocetak: 960,
          novi_kraj: 1050,
          nova_dvorana: 'B2',
        },
      ],
    })
  ).toMatchObject([
    { vrijeme: new Date(2026, 9, 8, 15, 30), tekst: expect.stringContaining('B2') },
  ]);
});

test('ne prelazi ograničenje broja obavijesti na iOS-u', () => {
  const ispiti = Array.from({ length: 80 }, (_, id) => ({ ...ispit, id }));
  expect(slozi({ ispiti })).toHaveLength(60);
});

test('neispravno spremljeno vrijeme isključuje podsjetnike', () => {
  expect(procitajPostavke({ podsjetnik: 30 }).podsjetnik).toBe(30);
  for (const podsjetnik of [7, '30', null, undefined]) {
    expect(procitajPostavke({ podsjetnik }).podsjetnik).toBe(0);
  }
});

test('za nastavu na neradni dan nema podsjetnika', () => {
  const neradni = new Map([['2026-10-05', 'Praznik']]);
  expect(slozi({ neradni }).some(({ id }) => id === 'podsjetnik-1-2026-10-05')).toBe(false);
});
