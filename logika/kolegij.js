import { rezultat } from './provjera';

export const NAJDULJI_NAZIV = 100;

export function provjeriKolegij({ naziv, profesor, boja, izostanci }) {
  const zapis = {
    naziv: naziv.trim(),
    profesor: profesor.trim(),
    boja,
    dopusteni_izostanci: izostanci.trim() === '' ? null : Number(izostanci),
  };
  const greske = {};

  if (!zapis.naziv) greske.naziv = 'Upiši naziv kolegija.';
  if (!/^\d{0,2}$/.test(izostanci.trim())) greske.izostanci = 'Upiši cijeli broj od 0 do 99.';

  return rezultat(zapis, greske);
}

export function poredajKolegije(kolegiji) {
  return [...kolegiji].sort((a, b) => a.naziv.localeCompare(b.naziv, 'hr') || a.id - b.id);
}
