import {
  izracunajTrajanje,
  jePolozen,
  novaSesija,
  oblikujStopericu,
  oblikujTrajanje,
  obradiOcitanje,
  pauziraj,
  pokreni,
} from '../logika/fokus';
import { procitajPostavke } from '../logika/postavke';
import { izracunajUdaljenost, oblikujUdaljenost } from '../logika/udaljenost';

const SPLIT = { sirina: 43.5081, duzina: 16.4402, tocnost: 10 };
const ZAGREB = { sirina: 45.815, duzina: 15.9819, tocnost: 10 };

test('zračna udaljenost', () => {
  expect(izracunajUdaljenost(SPLIT, SPLIT)).toBe(0);
  expect(izracunajUdaljenost(SPLIT, ZAGREB) / 1000).toBeCloseTo(259, 0);
  expect(izracunajUdaljenost(ZAGREB, SPLIT)).toBeCloseTo(izracunajUdaljenost(SPLIT, ZAGREB));
});

test('ispis udaljenosti', () => {
  expect([0, 349.6, 1250, 258900].map(oblikujUdaljenost)).toEqual([
    '0 m',
    '350 m',
    '1,3 km',
    '259 km',
  ]);
});

test('neispravna spremljena lokacija se odbacuje', () => {
  expect(procitajPostavke({ faks: SPLIT }).faks).toEqual(SPLIT);
  for (const faks of [{}, 'x', { ...SPLIT, sirina: 91 }, { sirina: 1, duzina: 1 }]) {
    expect(procitajPostavke({ faks }).faks).toBe(null);
  }
});

test('položaj ne ovisi o predznaku osi z', () => {
  expect(jePolozen({ x: 0.02, y: -0.05, z: -1 })).toBe(true);
  expect(jePolozen({ x: 0.02, y: -0.05, z: 1 })).toBe(true);
  expect(jePolozen({ x: 0, y: 0.7, z: 0.7 })).toBe(false);
  expect(jePolozen({ x: 0, y: 0, z: 1.6 })).toBe(false);
});

describe('sesija', () => {
  const nova = novaSesija(1, 0);

  test('kreće nakon odgode, a vrijeme se računa od polaganja', () => {
    let sesija = obradiOcitanje(nova, true, 1000);
    sesija = obradiOcitanje(sesija, true, 1900);
    expect(sesija.teceOd).toBe(null);
    sesija = obradiOcitanje(sesija, true, 2000);
    expect(izracunajTrajanje(sesija, 61000)).toBe(60000);
  });

  test('kratak pomak ne prekida mjerenje', () => {
    let sesija = pokreni(nova, 0);
    sesija = obradiOcitanje(sesija, false, 5000);
    sesija = obradiOcitanje(sesija, true, 5600);
    sesija = obradiOcitanje(sesija, false, 6200);
    expect(sesija.teceOd).toBe(0);
    expect(izracunajTrajanje(sesija, 7000)).toBe(7000);
  });

  test('podizanje pauzira od trenutka podizanja', () => {
    let sesija = pokreni(nova, 0);
    sesija = obradiOcitanje(sesija, false, 10000);
    sesija = obradiOcitanje(sesija, false, 11200);
    expect(izracunajTrajanje(sesija, 99000)).toBe(10000);
  });

  test('zbraja razdoblja i ne pauzira dvaput', () => {
    const pauzirana = pauziraj(pokreni(nova, 0), 3000);
    expect(pauziraj(pauzirana, 9000)).toBe(pauzirana);
    expect(izracunajTrajanje(pokreni(pauzirana, 10000), 12000)).toBe(5000);
  });

  test('ispis trajanja', () => {
    expect(oblikujStopericu(3725999)).toBe('01:02:05');
    expect([45, 2700, 12000].map(oblikujTrajanje)).toEqual(['45 s', '45 min', '3 h 20 min']);
  });
});
