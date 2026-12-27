import { ALATI as OPISI_ALATA } from '../posluzitelj/src/alati';
import { ALATI, izvrsiAlat } from '../logika/alati';
import { dopuniPromjenu, pripremiPromjene, provjeriPromjene } from '../logika/promjene';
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
    { id: 1, kolegij_id: 1, naziv: 'K1', datum: '2026-11-02', pocetak: 600, kraj: 660, dvorana: '' },
  ],
  izostanci: [{ termin_id: 2, datum: '2026-10-08' }],
  vrijemeUcenja: new Map([[1, 2700]]),
};
const podaci = {
  raspored,
  dohvatiPraznike: async () => new Map([['2026-10-08', 'Praznik']]),
  procitajBiljesku: async (id) => (id === 1 ? 'Ponoviti JOIN' : ''),
};
const pozovi = (name, argumenti) => izvrsiAlat({ name, arguments: argumenti }, podaci);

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
    ['nemoguće vrijeme', 'predloziPromjene', { promjene: [{ radnja: 'premjestaj', noviKraj: '25:00' }] }],
  ])('%s', async (_, name, argumenti) => {
    const ishod = await pozovi(name, argumenti);
    expect(ishod.rezultat.greska).toEqual(expect.any(String));
    expect(ishod.prijedlog).toBeUndefined();
  });
});

test('raspored sadrži praznik, otkazane termine i slobodno vrijeme', async () => {
  const { rezultat, pojave } = await pozovi('dohvatiRaspored', { od: '2026-10-08', do: '2026-10-09' });
  expect(rezultat.dani).toEqual([
    {
      datum: '2026-10-08',
      dan: 'Četvrtak',
      praznik: 'Praznik',
      stavke: [{ vrijeme: '10:00–12:00', kolegij: 'Baze podataka', vrsta: 'vjezbe', dvorana: 'D2' }],
      slobodno: ['08:00–10:00', '12:00–20:00'],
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
    const { ishod } = vodi([[raspon('2026-10-08')], [raspon('2026-10-07')], [tekst('Predavanje.')]]);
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
