import { greskaVremena, rezultat } from './provjera';

export function provjeriIspit(unos) {
  const zapis = { ...unos, naziv: unos.naziv.trim(), dvorana: unos.dvorana.trim() };
  const greske = greskaVremena(unos);

  if (!zapis.kolegij_id) greske.kolegij_id = 'Odaberi kolegij.';
  if (!zapis.naziv) greske.naziv = 'Upiši naziv, npr. 1. kolokvij.';

  return rezultat(zapis, greske);
}
