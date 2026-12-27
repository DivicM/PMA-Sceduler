const POLUMJER_ZEMLJE_M = 6371000;

const uRadijane = (stupnjevi) => (stupnjevi * Math.PI) / 180;

export const jeLokacija = (lokacija) =>
  Math.abs(lokacija?.sirina) <= 90 &&
  Math.abs(lokacija?.duzina) <= 180 &&
  Number.isFinite(lokacija.tocnost);

export function izracunajUdaljenost(a, b) {
  const razlikaSirine = uRadijane(b.sirina - a.sirina);
  const razlikaDuzine = uRadijane(b.duzina - a.duzina);
  const h =
    Math.sin(razlikaSirine / 2) ** 2 +
    Math.cos(uRadijane(a.sirina)) *
      Math.cos(uRadijane(b.sirina)) *
      Math.sin(razlikaDuzine / 2) ** 2;
  return 2 * POLUMJER_ZEMLJE_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const oblikujUdaljenost = (metri) =>
  metri < 1000
    ? `${Math.round(metri)} m`
    : `${(metri / 1000).toFixed(metri < 100000 ? 1 : 0).replace('.', ',')} km`;
