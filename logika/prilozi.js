export const jeHttpsAdresa = (adresa) => /^https:\/\/[^\s/.]+\.[^\s]+$/i.test(adresa);

const odgovara = (bajtovi, pocetak, tekst) =>
  [...tekst].every((znak, i) => bajtovi[pocetak + i] === znak.charCodeAt(0));

export function prepoznajSliku(bajtovi) {
  if (odgovara(bajtovi, 0, '\xff\xd8\xff')) return '.jpg';
  if (odgovara(bajtovi, 0, '\x89PNG')) return '.png';
  if (odgovara(bajtovi, 0, 'GIF8')) return '.gif';
  if (odgovara(bajtovi, 0, 'RIFF') && odgovara(bajtovi, 8, 'WEBP')) return '.webp';
  if (odgovara(bajtovi, 4, 'ftyphei') || odgovara(bajtovi, 4, 'ftypmif1')) return '.heic';
  return null;
}
