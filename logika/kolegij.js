export const NAJDULJI_NAZIV = 100;

export function provjeriKolegij({ naziv, profesor, boja, izostanci }) {
  const kolegij = {
    naziv: naziv.trim(),
    profesor: profesor.trim(),
    boja,
    dopusteni_izostanci: izostanci.trim() === '' ? null : Number(izostanci),
  };
  const greske = {};

  if (!kolegij.naziv) greske.naziv = 'Upiši naziv kolegija.';
  if (!/^\d{0,2}$/.test(izostanci.trim())) greske.izostanci = 'Upiši cijeli broj od 0 do 99.';

  return { kolegij, greske, ispravno: Object.keys(greske).length === 0 };
}

export function poredajKolegije(kolegiji) {
  return [...kolegiji].sort((a, b) => a.naziv.localeCompare(b.naziv, 'hr') || a.id - b.id);
}
