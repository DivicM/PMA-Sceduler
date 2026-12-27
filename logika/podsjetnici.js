import { dodajDane, izDatea, oblikujDanIDatum, oblikujRaspon, uDate } from './datum';
import { slozRaspored } from './raspored';
import { nazivVrste } from './termin';

export const PREFIKS_PODSJETNIKA = 'podsjetnik-';
export const VREMENA_PODSJETNIKA = [
  { vrijednost: 0, naziv: 'Isključeno' },
  { vrijednost: 10, naziv: '10 min prije' },
  { vrijednost: 15, naziv: '15 min prije' },
  { vrijednost: 30, naziv: '30 min prije' },
  { vrijednost: 60, naziv: '1 h prije' },
  { vrijednost: 120, naziv: '2 h prije' },
];

const RAZDOBLJE_DANA = 7;
const NAJVISE_PODSJETNIKA = 60;

function izracunajVrijeme({ datum, pocetak }, minutaPrije) {
  const vrijeme = uDate(datum);
  vrijeme.setHours(0, pocetak - minutaPrije, 0, 0);
  return vrijeme;
}

export function slozPodsjetnike({ kolegiji, termini, iznimke, ispiti }, minutaPrije, sada) {
  if (!minutaPrije) return [];
  const danas = izDatea(sada);
  const granica = new Date(sada);
  granica.setDate(granica.getDate() + RAZDOBLJE_DANA);

  return slozRaspored({
    termini,
    iznimke,
    ispiti,
    od: danas,
    doDatuma: dodajDane(danas, RAZDOBLJE_DANA + 1),
  })
    .filter(({ stanje }) => stanje !== 'otkazano')
    .map((pojava) => ({ pojava, vrijeme: izracunajVrijeme(pojava, minutaPrije) }))
    .filter(({ vrijeme }) => vrijeme > sada && vrijeme <= granica)
    .slice(0, NAJVISE_PODSJETNIKA)
    .map(({ pojava, vrijeme }) => ({
      id: `${PREFIKS_PODSJETNIKA}${pojava.kljuc}`,
      vrijeme,
      naslov: `${kolegiji.find(({ id }) => id === pojava.kolegij_id).naziv}: ${
        pojava.naziv ?? nazivVrste(pojava.vrsta)
      }`,
      tekst: [`${oblikujDanIDatum(pojava.datum)}, ${oblikujRaspon(pojava)}`, pojava.dvorana]
        .filter(Boolean)
        .join(' · '),
    }));
}
