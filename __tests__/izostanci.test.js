import { opisiIzostanke, slozDolaske, usporediIzostanke } from '../logika/izostanci';

const termin = {
  id: 1,
  kolegij_id: 1,
  vrsta: 'predavanje',
  dan: 1,
  pocetak: 600,
  kraj: 690,
  dvorana: '',
  ponavljanje: 1,
  vrijedi_od: '2026-10-05',
  vrijedi_do: '2027-01-31',
};
const raspored = {
  termini: [termin, { ...termin, id: 2, kolegij_id: 2 }],
  iznimke: [],
  izostanci: [
    { termin_id: 1, datum: '2026-10-12' },
    { termin_id: 2, datum: '2026-10-05' },
  ],
  neradni: new Map(),
};
const slozi = (izmjene = {}, danas = '2026-10-19', minuta = 599) =>
  slozDolaske({ ...raspored, ...izmjene }, 1, danas, minuta).map(({ datum, izostao }) => [
    datum,
    izostao,
  ]);

test('prikazuju se samo termini tog kolegija koji su već počeli', () => {
  expect(slozi()).toEqual([
    ['2026-10-05', false],
    ['2026-10-12', true],
  ]);
  expect(slozi({}, '2026-10-19', 600).at(-1)).toEqual(['2026-10-19', false]);
  expect(slozi({}, '2026-10-01')).toEqual([['2026-10-12', true]]);
});

test('otkazani i neradni dani se ne računaju, a premješteni imaju novi datum', () => {
  const otkazano = { termin_id: 1, izvorni_datum: '2026-10-05', vrsta: 'otkazano' };
  expect(slozi({ iznimke: [otkazano] })).toEqual([['2026-10-12', true]]);
  expect(slozi({ neradni: new Map([['2026-10-05', 'Praznik']]) })).toEqual([['2026-10-12', true]]);
  const premjesteno = {
    termin_id: 1,
    izvorni_datum: '2026-10-12',
    vrsta: 'premjesteno',
    novi_datum: '2026-10-14',
    novi_pocetak: 700,
    novi_kraj: 800,
    nova_dvorana: '',
  };
  expect(slozi({ iznimke: [premjesteno] })).toEqual([
    ['2026-10-05', false],
    ['2026-10-14', true],
  ]);
});

test('zabilježen izostanak ne nestaje ni kad je dan postao neradni', () => {
  expect(slozi({ neradni: new Map([['2026-10-12', 'Praznik']]) })).toEqual([
    ['2026-10-05', false],
    ['2026-10-12', true],
  ]);
});

test.each([
  [0, 0, false, false],
  [1, 2, false, false],
  [2, 2, true, false],
  [3, 2, true, true],
  [9, null, false, false],
])('%s izostanaka od %s dopuštenih', (broj, dopusteno, upozorava, prekoraceno) => {
  const opis = opisiIzostanke(broj, dopusteno);
  expect(Boolean(opis.upozorenje)).toBe(upozorava);
  expect(opis.prekoraceno).toBe(prekoraceno);
});

describe('usporedba s računom', () => {
  const kolegiji = [
    { id: 1, naziv: 'Baze' },
    { id: 2, naziv: 'Mreže' },
  ];
  const preuzeti = (izostanci) => [{ naziv: 'Baze', termini: [{ ...termin, izostanci }] }];
  const usporedi = (izostanci, izmjene) =>
    usporediIzostanke(preuzeti(izostanci), { ...raspored, kolegiji, ...izmjene });

  test('dodaje nove, uklanja one kojih nema i ne dira druge kolegije', () => {
    expect(usporedi(['2026-10-19'])).toEqual({
      povezano: true,
      dodani: [{ termin_id: 1, datum: '2026-10-19' }],
      uklonjeni: [{ termin_id: 1, datum: '2026-10-12' }],
    });
    expect(usporedi(['2026-10-12'])).toEqual({ povezano: true, dodani: [], uklonjeni: [] });
  });

  test('bez podataka ili bez istog termina ništa se ne mijenja', () => {
    const nista = { povezano: false, dodani: [], uklonjeni: [] };
    expect(usporedi(undefined)).toEqual(nista);
    expect(usporedi(['2026-10-19'], { termini: [{ ...termin, pocetak: 610 }] })).toEqual(nista);
  });

  test('otkazani termin ne dobiva izostanak', () => {
    const otkazano = { termin_id: 1, izvorni_datum: '2026-10-19', vrsta: 'otkazano' };
    expect(usporedi(['2026-10-12', '2026-10-19'], { iznimke: [otkazano] }).dodani).toEqual([]);
  });
});
