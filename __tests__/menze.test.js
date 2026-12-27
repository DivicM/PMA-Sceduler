import { obuhvati } from '../logika/karta';
import { MENZE, menzeUBlizini } from '../logika/menze';
import { jeLokacija } from '../logika/udaljenost';

const PMF = { sirina: 43.51202, duzina: 16.46854, tocnost: 0 };
const ZAGREB = { sirina: 45.80258, duzina: 15.9643, tocnost: 0 };

test('sve menze imaju ispravnu lokaciju i različit naziv', () => {
  expect(MENZE.every((menza) => jeLokacija({ ...menza, tocnost: 0 }))).toBe(true);
  expect(new Set(MENZE.map(({ naziv }) => naziv)).size).toBe(MENZE.length);
});

test('menze se redaju od najbliže, a za drugi grad ih nema', () => {
  const menze = menzeUBlizini(PMF);
  expect(menze).toHaveLength(8);
  expect(menze[0].naziv).toBe('STOP');
  expect(menze.at(-1).naziv).toBe('Hostel Spinut');
  expect(menzeUBlizini(ZAGREB)).toEqual([]);
});

test('kad je položaj poznat, udaljenost se mjeri od studenta', () => {
  const spinut = { sirina: 43.5147, duzina: 16.424, tocnost: 5 };
  expect(menzeUBlizini(PMF, spinut)[0].naziv).toBe('Hostel Spinut');
  expect(menzeUBlizini(PMF, ZAGREB)).toHaveLength(8);
});

test('područje obuhvaća sve točke i nikad nije premalo', () => {
  const podrucje = obuhvati([PMF, ZAGREB]);
  for (const { sirina, duzina } of [PMF, ZAGREB]) {
    expect(Math.abs(podrucje.latitude - sirina)).toBeLessThan(podrucje.latitudeDelta / 2);
    expect(Math.abs(podrucje.longitude - duzina)).toBeLessThan(podrucje.longitudeDelta / 2);
  }
  expect(obuhvati([PMF])).toMatchObject({ latitude: PMF.sirina, latitudeDelta: 0.01 });
});
