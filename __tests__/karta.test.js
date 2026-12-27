import { izTocke, podrucje, uTocku } from '../logika/karta';
import { jeLokacija } from '../logika/udaljenost';

const FAKS = { sirina: 43.5081, duzina: 16.4402, tocnost: 10 };

test('odabrana točka postaje ispravna lokacija', () => {
  const lokacija = izTocke(uTocku(FAKS));
  expect(lokacija).toEqual({ ...FAKS, tocnost: 0 });
  expect(jeLokacija(lokacija)).toBe(true);
});

test('karta počinje kod faksa, a bez njega prikazuje cijelu Hrvatsku', () => {
  expect(podrucje(FAKS)).toMatchObject({ latitude: 43.5081, longitude: 16.4402 });
  expect(podrucje(FAKS).latitudeDelta).toBeLessThan(0.01);
  expect(podrucje(null).latitudeDelta).toBeGreaterThan(1);
});
