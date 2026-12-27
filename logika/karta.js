const HRVATSKA = { latitude: 44.6, longitude: 16.4, latitudeDelta: 5, longitudeDelta: 5 };
const BLIZU = { latitudeDelta: 0.006, longitudeDelta: 0.006 };

export const uTocku = ({ sirina, duzina }) => ({ latitude: sirina, longitude: duzina });

export const izTocke = ({ latitude, longitude }) => ({
  sirina: latitude,
  duzina: longitude,
  tocnost: 0,
});

export const podrucje = (lokacija) =>
  lokacija ? { ...uTocku(lokacija), ...BLIZU } : HRVATSKA;
