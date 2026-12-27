import { razlikaDana } from './datum';
import { nadiNadolazece, slozRaspored } from './raspored';

export function oblikujMinute(minute) {
  const sati = Math.floor(minute / 60);
  const ostatak = minute % 60;
  if (sati === 0) return `${ostatak} min`;
  return ostatak === 0 ? `${sati} h` : `${sati} h ${ostatak} min`;
}

export function opisiCekanje({ datum, pocetak }, danas, minuta) {
  const dana = razlikaDana(danas, datum);
  if (dana === 0) return `Počinje za ${oblikujMinute(pocetak - minuta)}`;
  if (dana === 1) return 'Sljedeće je sutra';
  return `Sljedeće je za ${dana} ${dana % 10 === 1 && dana % 100 !== 11 ? 'dan' : 'dana'}`;
}

export function nadiSadaIliIduce({ termini, iznimke, ispiti }, danas, minuta) {
  const uTijeku = slozRaspored({ termini, iznimke, ispiti, od: danas, doDatuma: danas }).find(
    ({ stanje, pocetak, kraj }) => stanje !== 'otkazano' && pocetak <= minuta && minuta < kraj
  );
  return uTijeku ?? nadiNadolazece({ termini, iznimke, ispiti }, danas, minuta)[0] ?? null;
}

export function umetniPauze(stavke, pauze) {
  return [
    ...stavke.map((stavka) => ({ ...stavka, od: stavka.pojava.pocetak })),
    ...pauze.map((pauza) => ({ pauza, od: pauza.pocetak })),
  ].sort((a, b) => a.od - b.od);
}
