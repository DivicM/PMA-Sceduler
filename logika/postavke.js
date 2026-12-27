import { jeLokacija } from './udaljenost';

export const TEME = [
  { vrijednost: 'auto', naziv: 'Kao na uređaju' },
  { vrijednost: 'light', naziv: 'Svijetla' },
  { vrijednost: 'dark', naziv: 'Tamna' },
];

export const POCETNE_POSTAVKE = { tema: 'auto', faks: null, pristanak: false };

export function procitajPostavke(zapis) {
  return {
    tema: TEME.some(({ vrijednost }) => vrijednost === zapis?.tema)
      ? zapis.tema
      : POCETNE_POSTAVKE.tema,
    faks: jeLokacija(zapis?.faks) ? zapis.faks : POCETNE_POSTAVKE.faks,
    pristanak: zapis?.pristanak === true,
  };
}
