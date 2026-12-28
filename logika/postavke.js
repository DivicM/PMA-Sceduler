import { VREMENA_PODSJETNIKA } from './podsjetnici';
import { procitajRacun } from './racun';
import { jeLokacija } from './udaljenost';

export const TEME = [
  { vrijednost: 'auto', naziv: 'Kao na uređaju' },
  { vrijednost: 'light', naziv: 'Svijetla' },
  { vrijednost: 'dark', naziv: 'Tamna' },
];

export const POCETNE_POSTAVKE = {
  tema: 'auto',
  faks: null,
  pristanakPodaci: false,
  podsjetnik: 0,
  racun: null,
};

const iliPocetna = (opcije, vrijednost, pocetna) =>
  opcije.some((opcija) => opcija.vrijednost === vrijednost) ? vrijednost : pocetna;

export function procitajPostavke(zapis) {
  return {
    tema: iliPocetna(TEME, zapis?.tema, POCETNE_POSTAVKE.tema),
    faks: jeLokacija(zapis?.faks) ? zapis.faks : POCETNE_POSTAVKE.faks,
    pristanakPodaci: zapis?.pristanakPodaci === true,
    podsjetnik: iliPocetna(VREMENA_PODSJETNIKA, zapis?.podsjetnik, POCETNE_POSTAVKE.podsjetnik),
    racun: procitajRacun(zapis?.racun),
  };
}
