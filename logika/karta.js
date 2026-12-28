const HRVATSKA = { latitude: 44.6, longitude: 16.4, latitudeDelta: 5, longitudeDelta: 5 };
const BLIZU = { latitudeDelta: 0.006, longitudeDelta: 0.006 };

export const uTocku = ({ sirina, duzina }) => ({ latitude: sirina, longitude: duzina });

export const izTocke = ({ latitude, longitude }) => ({
  sirina: latitude,
  duzina: longitude,
  tocnost: 0,
});

export const podrucje = (lokacija) => (lokacija ? { ...uTocku(lokacija), ...BLIZU } : HRVATSKA);

const NAJMANJI_RASPON = 0.01;
const RUB = 1.5;

export function obuhvati(lokacije) {
  const sirine = lokacije.map(({ sirina }) => sirina);
  const duzine = lokacije.map(({ duzina }) => duzina);
  const [jug, sjever] = [Math.min(...sirine), Math.max(...sirine)];
  const [zapad, istok] = [Math.min(...duzine), Math.max(...duzine)];

  return {
    latitude: (jug + sjever) / 2,
    longitude: (zapad + istok) / 2,
    latitudeDelta: Math.max((sjever - jug) * RUB, NAJMANJI_RASPON),
    longitudeDelta: Math.max((istok - zapad) * RUB, NAJMANJI_RASPON),
  };
}

export function oblikujAdresu(adresa) {
  const ulica = [adresa?.street, adresa?.streetNumber].filter(Boolean).join(' ') || adresa?.name;
  const mjesto = [adresa?.postalCode, adresa?.city].filter(Boolean).join(' ');
  return [ulica, mjesto].filter(Boolean).join(', ') || null;
}
