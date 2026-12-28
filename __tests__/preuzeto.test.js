import {
  jeMenza,
  oblikujEure,
  procitajKopijuMenze,
  procitajPreuzetiRaspored,
  zbrojiStavke,
} from '../logika/preuzeto';
import { jePojava } from '../logika/raspored';
import { slozDemoMenzu } from '../posluzitelj/src/demoMenza';
import { slozDemoRaspored } from '../posluzitelj/src/demoRaspored';

const DANAS = '2026-10-20';

test('ispis iznosa i zbroj stavki', () => {
  expect([0, 5, 1230, 6000].map(oblikujEure)).toEqual(['0,00 €', '0,05 €', '12,30 €', '60,00 €']);
  expect(zbrojiStavke([{ cijena: 10 }, { cijena: 25 }])).toBe(35);
});

test.each([
  ['2026-10-14', '2026-10-01', '2026-10-14'],
  ['2026-10-15', '2026-10-15', '2026-10-31'],
  ['2027-02-20', '2027-02-15', '2027-02-28'],
  ['2028-02-29', '2028-02-15', '2028-02-29'],
  ['2026-12-31', '2026-12-15', '2026-12-31'],
  ['2027-01-01', '2027-01-01', '2027-01-14'],
])('demo menza za %s', (danas, od, doDatuma) => {
  const menza = slozDemoMenzu(danas);
  expect(jeMenza(menza)).toBe(true);
  expect(menza).toMatchObject({ od, doDatuma });
  expect(menza.raspolozivo).toBeLessThanOrEqual(menza.iznos);
  expect(menza.racuni.length).toBeGreaterThan(5);
  for (const { datum, stavke, subvencija } of menza.racuni) {
    expect(datum < danas).toBe(true);
    expect(zbrojiStavke(stavke)).toBeGreaterThanOrEqual(subvencija);
  }
});

test('neispravan raspored se odbija', () => {
  const izmijeni = (promijeni) => {
    const kolegiji = slozDemoRaspored(DANAS);
    promijeni(kolegiji);
    return procitajPreuzetiRaspored({ kolegiji }, ['plava']);
  };
  expect(izmijeni(() => {})).toHaveLength(6);
  for (const promijeni of [
    (k) => k.splice(0),
    (k) => (k[0].naziv = ' '),
    (k) => (k[0].termini = null),
    (k) => (k[0].termini[0].dan = 8),
    (k) => (k[0].termini[0].kraj = k[0].termini[0].pocetak),
    (k) => (k[0].termini[0].vrsta = 'seminar'),
    (k) => (k[0].termini[0].vrijedi_do = '2020-01-01'),
    (k) => (k[0].termini[0].otkazano = ['lose']),
    (k) => (k[0].termini[0].izostanci = ['lose']),
    (k) => (k[0].ispiti[0].datum = '2026-02-30'),
    (k) => (k[1] = null),
  ]) {
    expect(izmijeni(promijeni)).toBeNull();
  }
  for (const odgovor of [null, [], 'x', { kolegiji: {} }]) {
    expect(procitajPreuzetiRaspored(odgovor, ['plava'])).toBeNull();
  }
});

test('kopija menze vrijedi samo za isti račun', () => {
  const kopija = { adresa: 'a@pmfst.hr', preuzeto: DANAS, menza: slozDemoMenzu(DANAS) };
  const ostecena = { ...kopija, menza: { ...kopija.menza, iznos: 'x' } };
  expect(procitajKopijuMenze(kopija, 'a@pmfst.hr').preuzeto).toBe(DANAS);
  expect(procitajKopijuMenze(kopija, 'b@pmfst.hr')).toBeNull();
  expect(procitajKopijuMenze(ostecena, 'a@pmfst.hr')).toBeNull();
  expect(procitajKopijuMenze(null, 'a@pmfst.hr')).toBeNull();
});

test.each(['2026-10-01', '2026-10-20', '2026-12-28', '2027-02-28', '2027-06-10'])(
  'demo izostanci na dan %s padaju na održane termine iz prošlosti',
  (danas) => {
    for (const { termini } of slozDemoRaspored(danas)) {
      for (const termin of termini) {
        expect(termin.izostanci.every((datum) => datum < danas && jePojava(termin, datum))).toBe(
          true
        );
      }
    }
  }
);
