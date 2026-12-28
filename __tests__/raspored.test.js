import {
  jePojava,
  nadiPauze,
  nadiPojavu,
  nadiPreklapanja,
  nadiSljedecu,
  opisiPreklapanja,
  opisiStanje,
  slobodnaRazdoblja,
  slozRaspored,
} from '../logika/raspored';

const termin = {
  id: 1,
  kolegij_id: 10,
  vrsta: 'predavanje',
  dan: 1,
  pocetak: 600,
  kraj: 720,
  dvorana: 'A101',
  ponavljanje: 1,
  vrijedi_od: '2026-10-01',
  vrijedi_do: '2027-01-31',
};

const premjestaj = {
  termin_id: 1,
  izvorni_datum: '2026-10-12',
  vrsta: 'premjesteno',
  novi_datum: '2026-10-20',
  novi_pocetak: 960,
  novi_kraj: 1080,
  nova_dvorana: 'B2',
};

const sloz = (od, doDatuma, izmjene = {}, iznimke = []) =>
  slozRaspored({ termini: [{ ...termin, ...izmjene }], iznimke, od, doDatuma });

const datumi = (pojave) => pojave.map(({ datum }) => datum);

describe('ponavljanje', () => {
  test('svaki tjedan, unutar granica semestra', () => {
    expect(datumi(sloz('2026-09-01', '2026-10-20'))).toEqual([
      '2026-10-05',
      '2026-10-12',
      '2026-10-19',
    ]);
    expect(datumi(sloz('2027-01-20', '2027-03-01'))).toEqual(['2027-01-25']);
  });

  test('prvi i zadnji dan razdoblja su uključeni', () => {
    const izmjene = { vrijedi_od: '2026-10-05', vrijedi_do: '2026-10-12' };
    expect(datumi(sloz('2026-10-01', '2026-10-31', izmjene))).toEqual(['2026-10-05', '2026-10-12']);
  });

  test('svaki drugi tjedan zadržava ritam preko nove godine', () => {
    expect(datumi(sloz('2026-12-21', '2027-01-31', { ponavljanje: 2 }))).toEqual([
      '2026-12-28',
      '2027-01-11',
      '2027-01-25',
    ]);
    expect(jePojava({ ...termin, ponavljanje: 2 }, '2027-01-04')).toBe(false);
  });
});

describe('iznimke', () => {
  test('otkazivanje mijenja samo jedan datum', () => {
    const otkazano = { termin_id: 1, izvorni_datum: '2026-10-12', vrsta: 'otkazano' };
    expect(sloz('2026-10-05', '2026-10-19', {}, [otkazano]).map(({ stanje }) => stanje)).toEqual([
      'redovno',
      'otkazano',
      'redovno',
    ]);
  });

  test('premještanje u drugi tjedan', () => {
    expect(sloz('2026-10-12', '2026-10-18', {}, [premjestaj])).toEqual([]);
    expect(sloz('2026-10-19', '2026-10-25', {}, [premjestaj])).toMatchObject([
      { datum: '2026-10-19', stanje: 'redovno' },
      {
        datum: '2026-10-20',
        izvorni_datum: '2026-10-12',
        pocetak: 960,
        kraj: 1080,
        dvorana: 'B2',
        stanje: 'premjesteno',
      },
    ]);
  });

  test('premještanje izvan kraja semestra ostaje vidljivo', () => {
    const iznimka = { ...premjestaj, novi_datum: '2027-02-03' };
    expect(datumi(sloz('2027-02-01', '2027-02-07', {}, [iznimka]))).toEqual(['2027-02-03']);
  });

  test('iznimka za datum koji više nije termin ne vrijedi', () => {
    expect(datumi(sloz('2026-10-19', '2026-10-25', { dan: 3 }, [premjestaj]))).toEqual([
      '2026-10-21',
    ]);
  });

  test('iznimka drugog termina ne utječe na ovaj', () => {
    const tuda = { ...premjestaj, termin_id: 2 };
    expect(datumi(sloz('2026-10-12', '2026-10-18', {}, [tuda]))).toEqual(['2026-10-12']);
  });
});

describe('preklapanja', () => {
  const pojava = (pocetak, kraj, ostalo) => ({
    kolegij_id: 10,
    datum: '2026-10-05',
    pocetak,
    kraj,
    stanje: 'redovno',
    ...ostalo,
  });

  test('termini koji se dodiruju ne preklapaju se', () => {
    expect(nadiPreklapanja([pojava(600, 720)], [pojava(720, 840), pojava(480, 600)])).toEqual([]);
  });

  test('djelomično i potpuno preklapanje', () => {
    const postojece = [pojava(700, 800), pojava(630, 640), pojava(500, 900)];
    expect(nadiPreklapanja([pojava(600, 720)], postojece)).toEqual(postojece);
  });

  test('otkazani i drugi datumi se ne broje', () => {
    const postojece = [
      pojava(600, 720, { stanje: 'otkazano' }),
      pojava(600, 720, { datum: '2026-10-06' }),
    ];
    expect(nadiPreklapanja([pojava(600, 720)], postojece)).toEqual([]);
  });

  test('opis navodi prvo preklapanje i ukupan broj', () => {
    const opis = opisiPreklapanja(
      [pojava(600, 720), pojava(720, 780)],
      [{ id: 10, naziv: 'Baze' }]
    );
    expect(opis).toBe('Baze: Ponedjeljak, 5. 10. 2026., 10:00–12:00\nUkupan broj preklapanja: 2');
  });
});

describe('slobodna razdoblja', () => {
  const zauzeto = (pocetak, kraj, stanje = 'redovno') => ({
    datum: '2026-10-05',
    pocetak,
    kraj,
    stanje,
  });

  test('spaja preklopljene termine i preskače otkazane', () => {
    const pojave = [
      zauzeto(900, 960),
      zauzeto(600, 720),
      zauzeto(660, 780),
      zauzeto(800, 850, 'otkazano'),
    ];
    expect(slobodnaRazdoblja(pojave, 480, 1200)).toEqual([
      { pocetak: 480, kraj: 600 },
      { pocetak: 780, kraj: 900 },
      { pocetak: 960, kraj: 1200 },
    ]);
  });

  test('termini izvan traženog raspona', () => {
    const pojave = [zauzeto(420, 540), zauzeto(1150, 1300), zauzeto(1320, 1380)];
    expect(slobodnaRazdoblja(pojave, 480, 1200)).toEqual([{ pocetak: 540, kraj: 1150 }]);
    expect(slobodnaRazdoblja([zauzeto(400, 1300)], 480, 1200)).toEqual([]);
    expect(slobodnaRazdoblja([], 480, 1200)).toEqual([{ pocetak: 480, kraj: 1200 }]);
  });

  test('pauze su samo između termina', () => {
    expect(nadiPauze([zauzeto(600, 720), zauzeto(780, 900)])).toEqual([
      { pocetak: 720, kraj: 780 },
    ]);
    expect(nadiPauze([zauzeto(600, 720, 'otkazano')])).toEqual([]);
  });
});

describe('ispiti i sljedeća obveza', () => {
  const ispit = {
    id: 3,
    kolegij_id: 10,
    naziv: '1. kolokvij',
    datum: '2026-10-05',
    pocetak: 660,
    kraj: 750,
    dvorana: '',
  };
  const podaci = { termini: [termin], iznimke: [], ispiti: [ispit] };

  test('ispit ulazi u raspored i preklapa se s terminom', () => {
    const raspon = { od: '2026-10-05', doDatuma: '2026-10-05' };
    const pojave = slozRaspored({ ...podaci, ...raspon });
    expect(pojave.map(({ vrsta }) => vrsta)).toEqual(['predavanje', 'ispit']);
    expect(nadiPreklapanja([pojave[0]], [pojave[1]])).toHaveLength(1);
    expect(opisiPreklapanja([pojave[1]], [{ id: 10, naziv: 'Baze' }])).toMatch(
      /^Baze, 1\. kolokvij:/
    );
  });

  test('sljedeća je ona koja još nije počela', () => {
    expect(nadiSljedecu(podaci, 'predavanje', '2026-10-05', 599).datum).toBe('2026-10-05');
    expect(nadiSljedecu(podaci, 'predavanje', '2026-10-05', 600).datum).toBe('2026-10-12');
    expect(nadiSljedecu(podaci, 'ispit', '2026-10-05', 600).ispit_id).toBe(3);
    expect(nadiSljedecu(podaci, 'ispit', '2026-10-05', 660)).toBeUndefined();
  });

  test('preskače otkazano i nalazi premješteno iza kraja semestra', () => {
    const otkazano = { termin_id: 1, izvorni_datum: '2026-10-12', vrsta: 'otkazano' };
    expect(
      nadiSljedecu({ ...podaci, iznimke: [otkazano] }, 'predavanje', '2026-10-06', 0).datum
    ).toBe('2026-10-19');
    const kasno = { ...premjestaj, izvorni_datum: '2027-01-25', novi_datum: '2027-02-10' };
    expect(nadiSljedecu({ ...podaci, iznimke: [kasno] }, 'predavanje', '2027-02-01', 0).datum).toBe(
      '2027-02-10'
    );
  });

  test('prazan raspored', () => {
    const prazno = { termini: [], iznimke: [], ispiti: [] };
    expect(nadiSljedecu(prazno, 'predavanje', '2026-10-05', 0)).toBeUndefined();
  });
});

describe('neradni dan', () => {
  const neradni = new Map([['2026-10-12', 'Praznik']]);
  const raspored = { termini: [termin], iznimke: [], ispiti: [], neradni };
  const naPraznik = (izmjene) =>
    slozRaspored({ ...raspored, ...izmjene, od: '2026-10-12', doDatuma: '2026-10-12' });

  test('redovna nastava je otkazana, a sljedeća je tek nakon praznika', () => {
    const [pojava] = naPraznik();
    expect(pojava).toMatchObject({ stanje: 'otkazano', praznik: 'Praznik' });
    expect(opisiStanje(pojava)).toBe('Otkazano: Praznik');
    expect(nadiPojavu(raspored, 1, '2026-10-12')).toEqual(pojava);
    expect(nadiSljedecu(raspored, 'predavanje', '2026-10-06', 0).datum).toBe('2026-10-19');
  });

  test('ispit na praznik je otkazan, a premještaj na praznik ostaje', () => {
    const iznimka = { ...premjestaj, izvorni_datum: '2026-10-05', novi_datum: '2026-10-12' };
    const ispit = {
      id: 3,
      kolegij_id: 10,
      naziv: 'K1',
      datum: '2026-10-12',
      pocetak: 480,
      kraj: 540,
    };
    const stanja = naPraznik({ iznimke: [iznimka], ispiti: [ispit] }).map(({ stanje }) => stanje);
    expect(stanja).toEqual(['otkazano', 'otkazano', 'premjesteno']);
  });

  test('student može odlučiti da se nastava održava', () => {
    const odrzava = { ...premjestaj, novi_datum: '2026-10-12', novi_pocetak: 600, novi_kraj: 720 };
    expect(naPraznik({ iznimke: [odrzava] })[0]).toMatchObject({ stanje: 'premjesteno' });
    const otkazano = { termin_id: 1, izvorni_datum: '2026-10-12', vrsta: 'otkazano' };
    expect(naPraznik({ iznimke: [otkazano] })[0].praznik).toBe('Praznik');
  });
});
