import { ALATI as OPISI_ALATA } from '../posluzitelj/src/alati';
import { ALATI, izvrsiAlat } from '../logika/alati';
import { oblikujAdresu } from '../logika/karta';
import { procitajPostavke } from '../logika/postavke';
import { dopuniPromjenu, pripremiPromjene, provjeriPromjene } from '../logika/promjene';
import { imeIzAdrese } from '../logika/racun';
import { nadiNadolazece } from '../logika/raspored';
import { GreskaRazgovora, skratiPovijest, vodiRazgovor } from '../logika/razgovor';

const termin = (id, kolegij_id, vrsta, dan, pocetak, kraj) => ({
  id,
  kolegij_id,
  vrsta,
  dan,
  pocetak,
  kraj,
  dvorana: `D${id}`,
  ponavljanje: 1,
  vrijedi_od: '2026-10-05',
  vrijedi_do: '2027-01-18',
});
const raspored = {
  kolegiji: [
    { id: 1, naziv: 'Baze podataka', profesor: 'Ana Anić', dopusteni_izostanci: 3 },
    { id: 2, naziv: 'Računalne mreže', profesor: '', dopusteni_izostanci: null },
  ],
  termini: [
    termin(1, 1, 'predavanje', 3, 840, 960),
    termin(2, 1, 'vjezbe', 4, 600, 720),
    termin(3, 2, 'vjezbe', 5, 540, 660),
  ],
  iznimke: [{ termin_id: 3, izvorni_datum: '2026-10-09', vrsta: 'otkazano' }],
  ispiti: [
    {
      id: 1,
      kolegij_id: 1,
      naziv: 'K1',
      datum: '2026-11-02',
      pocetak: 600,
      kraj: 660,
      dvorana: '',
    },
  ],
  izostanci: [{ termin_id: 2, datum: '2026-10-08' }],
  omiljeni: [1],
  neradni: new Map(),
  vrijemeUcenja: new Map([[1, 2700]]),
};
const postavke = {
  tema: 'dark',
  podsjetnik: 30,
  faks: { sirina: 43.5116, duzina: 16.4689, tocnost: 5 },
  racun: { adresa: 'student@pmfst.hr', osvjezeno: '2026-10-05' },
};
const podaci = {
  raspored,
  postavke,
  dohvatiAdresu: async () => 'Ruđera Boškovića 33, 21000 Split',
  dohvatiPolozaj: async () => ({ sirina: 43.5116, duzina: 16.4789, tocnost: 5 }),
  preuzmiMenzu: async () => ({
    preuzeto: '2026-10-09',
    menza: {
      od: '2026-10-01',
      doDatuma: '2026-10-31',
      iznos: 10000,
      raspolozivo: 4250,
      racuni: [
        {
          id: 1,
          datum: '2026-10-08',
          vrijeme: 750,
          restoran: 'Kampus',
          subvencija: 260,
          stavke: [
            { naziv: 'Juha', cijena: 100 },
            { naziv: 'Riba', cijena: 300 },
          ],
        },
      ],
    },
  }),
  dohvatiPraznike: async () => new Map([['2026-10-08', 'Praznik']]),
  procitajBiljesku: async (id) => (id === 1 ? 'Ponoviti JOIN' : ''),
};
const pozovi = (name, argumenti, izmjene) =>
  izvrsiAlat({ name, arguments: argumenti }, { ...podaci, ...izmjene });

test('poslužitelj i aplikacija imaju iste alate', () => {
  expect(OPISI_ALATA.map(({ name }) => name)).toEqual(Object.keys(ALATI));
});

describe('neispravan poziv vraća pogrešku modelu', () => {
  test.each([
    ['nepoznat alat', 'obrisiSve', {}],
    ['naslijeđeno svojstvo', 'toString', {}],
    ['nemoguć datum', 'dohvatiRaspored', { od: '2026-02-30', do: '2026-03-01' }],
    ['nedostaje kraj', 'dohvatiRaspored', { od: '2026-10-05' }],
    ['obrnuto razdoblje', 'dohvatiRaspored', { od: '2026-10-05', do: '2026-10-04' }],
    ['predugo razdoblje', 'dohvatiRaspored', { od: '2026-10-05', do: '2028-10-04' }],
    ['nepoznata vrsta', 'dohvatiRaspored', { od: '2026-10-05', do: '2026-10-05', vrsta: 'x' }],
    ['nepostojeći kolegij', 'dohvatiBiljesku', { kolegij: 'Kemija' }],
    ['bez kolegija', 'dohvatiBiljesku', {}],
    ['bez promjena', 'predloziPromjene', { promjene: [] }],
    ['prazna promjena', 'predloziPromjene', { promjene: [null] }],
    ['nepoznata radnja', 'predloziPromjene', { promjene: [{ radnja: 'obrisi' }] }],
    [
      'nemoguće vrijeme',
      'predloziPromjene',
      { promjene: [{ radnja: 'premjestaj', noviKraj: '25:00' }] },
    ],
  ])('%s', async (_, name, argumenti) => {
    const ishod = await pozovi(name, argumenti);
    expect(ishod.rezultat.greska).toEqual(expect.any(String));
    expect(ishod.prijedlog).toBeUndefined();
  });
});

test('raspored sadrži praznik, otkazane termine i slobodno vrijeme', async () => {
  const { rezultat, pojave } = await pozovi('dohvatiRaspored', {
    od: '2026-10-08',
    do: '2026-10-09',
  });
  expect(rezultat.dani).toEqual([
    {
      datum: '2026-10-08',
      dan: 'Četvrtak',
      praznik: 'Praznik',
      stavke: [
        {
          vrijeme: '10:00–12:00',
          kolegij: 'Baze podataka',
          vrsta: 'vjezbe',
          dvorana: 'D2',
          stanje: 'otkazano',
        },
      ],
      slobodno: ['08:00–20:00'],
    },
    {
      datum: '2026-10-09',
      dan: 'Petak',
      stavke: [
        {
          vrijeme: '09:00–11:00',
          kolegij: 'Računalne mreže',
          vrsta: 'vjezbe',
          dvorana: 'D3',
          stanje: 'otkazano',
        },
      ],
      slobodno: ['08:00–20:00'],
    },
  ]);
  expect(pojave).toHaveLength(2);
});

test('ispiti po kolegiju, kolegiji i bilješka', async () => {
  const ispiti = await pozovi('dohvatiRaspored', {
    od: '2026-10-05',
    do: '2027-10-05',
    vrsta: 'ispit',
    kolegij: ' baze podataka',
  });
  expect(ispiti.rezultat.dani).toMatchObject([{ datum: '2026-11-02', stavke: [{ naziv: 'K1' }] }]);
  expect((await pozovi('dohvatiKolegije', {})).rezultat.kolegiji).toEqual([
    {
      naziv: 'Baze podataka',
      profesor: 'Ana Anić',
      omiljen: true,
      izostanci: 1,
      dopusteniIzostanci: 3,
      vrijemeUcenja: '45 min',
    },
    {
      naziv: 'Računalne mreže',
      izostanci: 0,
      dopusteniIzostanci: 'nije upisano',
      vrijemeUcenja: '0 s',
    },
  ]);
  expect((await pozovi('dohvatiBiljesku', { kolegij: 'Baze podataka' })).rezultat.biljeska).toBe(
    'Ponoviti JOIN'
  );
});

describe('ostali podaci studenta', () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 9, 9, 12) }));
  afterEach(() => jest.useRealTimers());

  test('dolasci na održanu nastavu', async () => {
    const { rezultat } = await pozovi('dohvatiDolaske', { kolegij: 'Baze podataka' });
    expect(rezultat.kolegiji).toEqual([
      {
        naziv: 'Baze podataka',
        prisutnost: 1,
        izostanci: [{ datum: '2026-10-08', vrsta: 'vjezbe' }],
        dopusteniIzostanci: 3,
      },
    ]);
    expect((await pozovi('dohvatiDolaske', {})).rezultat.kolegiji).toHaveLength(2);
  });

  test('stanje na X-ici i računi', async () => {
    const { rezultat } = await pozovi('dohvatiMenzu', {});
    expect(rezultat).toMatchObject({ stanjeNaDan: '2026-10-09', razdoblje: { do: '2026-10-31' } });
    expect(rezultat.raspolozivo).toContain('42,50');
    expect(rezultat.racuni).toMatchObject([
      { vrijeme: '12:30', restoran: 'Kampus', jela: ['Juha', 'Riba'] },
    ]);
    expect(rezultat.racuni[0].placeno).toContain('1,40');
  });

  test('adresa faksa i najbliže menze bez koordinata', async () => {
    const { rezultat } = await pozovi('dohvatiLokacije', {});
    expect(rezultat.faks.pribliznaAdresa).toBe('Ruđera Boškovića 33, 21000 Split');
    expect(rezultat.udaljenostMenziMjeriSeOd).toBe('studenta');
    expect(rezultat.menze.length).toBeGreaterThan(0);
    expect(JSON.stringify(rezultat)).not.toMatch(/sirina|duzina|43\.5|16\.4/);
  });

  test('bez dopuštene lokacije ostaju menze oko faksa', async () => {
    const nema = async () => null;
    const { rezultat } = await pozovi(
      'dohvatiLokacije',
      {},
      { dohvatiAdresu: nema, dohvatiPolozaj: nema }
    );
    expect(rezultat.faks.pribliznaAdresa).toContain('Nije poznata');
    expect(rezultat.faks.zracnaUdaljenostOdStudenta).toContain('Nepoznata');
    expect(rezultat.udaljenostMenziMjeriSeOd).toBe('faksa');
  });

  test('postavke bez adrese za prijavu', async () => {
    const { rezultat } = await pozovi('dohvatiPostavke', {});
    expect(rezultat).toEqual({
      tema: 'Tamna',
      podsjetnici: '30 min prije',
      faksOdabran: true,
      prijavljen: true,
      rasporedPreuzet: '2026-10-05',
    });
    expect(JSON.stringify(rezultat)).not.toContain('@');
  });

  test.each([
    ['dohvatiMenzu', /prijavljen/],
    ['dohvatiLokacije', /Faks nije odabran/],
  ])('%s bez podataka kaže gdje se unose', async (name, poruka) => {
    const prazne = { ...postavke, faks: null, racun: null };
    const { rezultat } = await pozovi(name, {}, { postavke: prazne });
    expect(JSON.stringify(rezultat)).toMatch(poruka);
  });
});

test.each([
  [
    { street: 'Ulica', streetNumber: '3', postalCode: '21000', city: 'Split' },
    'Ulica 3, 21000 Split',
  ],
  [{ name: 'PMF', city: 'Split' }, 'PMF, Split'],
  [{}, null],
  [undefined, null],
])('adresa iz geokodiranja %#', (adresa, ocekivano) => {
  expect(oblikujAdresu(adresa)).toBe(ocekivano);
});

test('stari pristanak ne vrijedi za nove podatke', () => {
  expect(procitajPostavke({ pristanak: true }).pristanakPodaci).toBe(false);
  expect(procitajPostavke({ pristanakPodaci: true }).pristanakPodaci).toBe(true);
});

describe('prijedlog promjena', () => {
  const pojave = nadiNadolazece(raspored, '2026-10-07').filter(({ termin_id }) => termin_id);
  const provjeri = async (...promjene) => {
    const { prijedlog } = await pozovi('predloziPromjene', { promjene });
    return provjeriPromjene(
      pripremiPromjene(prijedlog, pojave).map((promjena) => dopuniPromjenu(promjena, pojave))
    );
  };

  test('nadoknada pronalazi termin i zadržava trajanje', async () => {
    const { iznimke } = await provjeri({
      radnja: 'premjestaj',
      vrsta: 'vjezbe',
      datum: '2026-10-08',
      noviDatum: '2026-10-13',
      noviPocetak: '16:00',
    });
    expect(iznimke).toEqual([
      {
        termin_id: 2,
        izvorni_datum: '2026-10-08',
        vrsta: 'premjesteno',
        novi_datum: '2026-10-13',
        novi_pocetak: 960,
        novi_kraj: 1080,
        nova_dvorana: 'D2',
      },
    ]);
  });

  test('polja koja nedostaju moraju se popuniti', async () => {
    const { greske, ispravno, iznimke } = await provjeri({ radnja: 'premjestaj' });
    expect({ ispravno, iznimke }).toEqual({ ispravno: false, iznimke: [] });
    expect(Object.keys(greske[0])).toEqual(['kolegij_id', 'datum', 'pocetak', 'kraj']);
  });

  test('isti termin ne može biti u dvije promjene', async () => {
    const otkazivanje = { radnja: 'otkazivanje', kolegij: 'Baze podataka', datum: '2026-10-08' };
    expect((await provjeri(otkazivanje)).ispravno).toBe(true);
    expect((await provjeri(otkazivanje, otkazivanje)).ispravno).toBe(false);
  });
});

describe('razgovor', () => {
  const poziv = (name, argumenti, id = 'p1') => ({
    type: 'function_call',
    id,
    name,
    arguments: argumenti,
  });
  const tekst = (text) => ({ type: 'model_output', content: [{ type: 'text', text }] });
  const vodi = (odgovori, dodatno = {}) => {
    const posalji = jest.fn();
    odgovori.forEach((odgovor) => posalji.mockResolvedValueOnce(odgovor));
    const ishod = vodiRazgovor({
      povijest: [],
      pitanje: 'Imam li što 8. 10.?',
      podaci,
      posalji,
      jePrekinut: () => false,
      ...dodatno,
    });
    return { ishod, posalji };
  };

  test('čita podatke, pa vraća tekst i stvarne termine', async () => {
    const { ishod, posalji } = vodi([
      [{ type: 'thought' }, poziv('dohvatiRaspored', { od: '2026-10-08', do: '2026-10-08' })],
      [tekst('Imaš vježbe u 10:00.')],
    ]);
    const { koraci, odgovor } = await ishod;
    expect(odgovor).toMatchObject({
      tekst: 'Imaš vježbe u 10:00.',
      pojave: [{ termin_id: 2 }],
      prijedlog: null,
    });
    expect(koraci.map(({ type }) => type)).toEqual([
      'user_input',
      'thought',
      'function_call',
      'function_result',
      'model_output',
    ]);
    expect(koraci[3]).toMatchObject({ call_id: 'p1', name: 'dohvatiRaspored' });
    expect(posalji).toHaveBeenCalledTimes(2);
  });

  test('kartice pripadaju zadnjem pročitanom razdoblju', async () => {
    const raspon = (od) => poziv('dohvatiRaspored', { od, do: od });
    const { ishod } = vodi([
      [raspon('2026-10-08')],
      [raspon('2026-10-07')],
      [tekst('Predavanje.')],
    ]);
    expect((await ishod).odgovor.pojave).toMatchObject([{ termin_id: 1 }]);
  });

  test.each([
    ['nije popis', [undefined]],
    ['prazan odgovor', [[]]],
    ['prazan korak', [[null]]],
    ['beskonačni pozivi', Array(9).fill([poziv('dohvatiKolegije', {})])],
  ])('odbacuje: %s', async (_, odgovori) => {
    await expect(vodi(odgovori).ishod).rejects.toThrow(GreskaRazgovora);
  });

  test('zatvoreni razgovor ne šalje nove zahtjeve', async () => {
    const { ishod, posalji } = vodi([[poziv('dohvatiKolegije', {})]], { jePrekinut: () => true });
    expect(await ishod).toBe(null);
    expect(posalji).toHaveBeenCalledTimes(1);
  });

  test('šalje se samo zadnjih šest pitanja', () => {
    const povijest = Array.from({ length: 9 }, (_, i) => [
      { type: 'user_input', content: String(i) },
      tekst('x'),
    ]).flat();
    const skraceno = skratiPovijest(povijest);
    expect(skraceno).toHaveLength(12);
    expect(skraceno[0].content).toBe('3');
  });
});

test.each([
  ['ana.anic@pmfst.hr', 'Ana'],
  ['ivo2@pmfst.hr', 'Ivo'],
  ['a.anic@pmfst.hr', ''],
  ['123@pmfst.hr', ''],
  [undefined, ''],
])('ime za pozdrav iz adrese %s', (adresa, ime) => {
  expect(imeIzAdrese(adresa)).toBe(ime);
});
