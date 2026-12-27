const ODGODA_MS = 1000;
const NAJVECI_NAGIB_G = 0.2;
const ODSTUPANJE_G = 0.15;

export const jePolozen = ({ x, y, z }) =>
  Math.abs(Math.abs(z) - 1) <= ODSTUPANJE_G &&
  Math.abs(x) <= NAJVECI_NAGIB_G &&
  Math.abs(y) <= NAJVECI_NAGIB_G;

export const novaSesija = (kolegijId, sada) => ({
  kolegijId,
  pocetak: new Date(sada).toISOString(),
  odradenoMs: 0,
  teceOd: null,
  promjenaOd: null,
});

export const izracunajTrajanje = ({ odradenoMs, teceOd }, sada) =>
  odradenoMs + (teceOd === null ? 0 : Math.max(0, sada - teceOd));

export const pokreni = (sesija, sada) =>
  sesija.teceOd === null ? { ...sesija, teceOd: sada, promjenaOd: null } : sesija;

export const pauziraj = (sesija, sada) =>
  sesija.teceOd === null && sesija.promjenaOd === null
    ? sesija
    : {
        ...sesija,
        odradenoMs: izracunajTrajanje(sesija, sada),
        teceOd: null,
        promjenaOd: null,
      };

export function obradiOcitanje(sesija, polozen, sada) {
  const tece = sesija.teceOd !== null;
  if (polozen === tece) {
    return sesija.promjenaOd === null ? sesija : { ...sesija, promjenaOd: null };
  }
  if (sesija.promjenaOd === null) return { ...sesija, promjenaOd: sada };
  if (sada - sesija.promjenaOd < ODGODA_MS) return sesija;
  return (polozen ? pokreni : pauziraj)(sesija, sesija.promjenaOd);
}

export function oblikujStopericu(ms) {
  const sekunde = Math.floor(ms / 1000);
  return [Math.floor(sekunde / 3600), Math.floor(sekunde / 60) % 60, sekunde % 60]
    .map((broj) => String(broj).padStart(2, '0'))
    .join(':');
}

export function oblikujTrajanje(sekunde) {
  if (sekunde < 60) return `${sekunde} s`;
  const minute = Math.floor(sekunde / 60);
  return minute < 60 ? `${minute} min` : `${Math.floor(minute / 60)} h ${minute % 60} min`;
}
