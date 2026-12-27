import {
  danUTjednu,
  dodajDane,
  izDatea,
  jeDatum,
  minuteIzDatea,
  minuteUDate,
  oblikujDanIDatum,
  oblikujRaspon,
  pocetakTjedna,
  razlikaDana,
  uDate,
} from '../logika/datum';

test('prihvaća samo postojeće datume', () => {
  expect(jeDatum('2028-02-29')).toBe(true);
  for (const datum of ['2027-02-29', '2026-13-01', '2026-1-5', '5. 10. 2026.', '', undefined]) {
    expect(jeDatum(datum)).toBe(false);
  }
});

test('računa kroz promjenu godine i ljetnog vremena', () => {
  expect(dodajDane('2026-12-31', 1)).toBe('2027-01-01');
  expect(dodajDane('2027-03-27', 2)).toBe('2027-03-29');
  expect(razlikaDana('2026-10-24', '2026-10-26')).toBe(2);
});

test('tjedan počinje ponedjeljkom', () => {
  expect(danUTjednu('2027-01-03')).toBe(7);
  expect(pocetakTjedna('2027-01-03')).toBe('2026-12-28');
  expect(pocetakTjedna('2026-12-28')).toBe('2026-12-28');
});

test('pretvorba u Date i natrag ne mijenja vrijednost', () => {
  expect(izDatea(uDate('2027-03-28'))).toBe('2027-03-28');
  expect(minuteIzDatea(minuteUDate(1439))).toBe(1439);
});

test('ispisuje puni datum i vrijeme', () => {
  expect(oblikujDanIDatum('2026-10-05')).toBe('Ponedjeljak, 5. 10. 2026.');
  expect(oblikujRaspon({ pocetak: 485, kraj: 720 })).toBe('08:05–12:00');
});
