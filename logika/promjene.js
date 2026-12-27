import { provjeriPremjestaj } from './termin';

const ZADNJA_MINUTA = 1439;

export const pripremiPromjene = (promjene, pojave) =>
  promjene.map((promjena, id) => {
    const { radnja, kolegiji, vrsta, datum } = promjena;
    const moguce = pojave.filter(
      (pojava) =>
        pojava.datum === datum &&
        (kolegiji.length === 0 || kolegiji.includes(pojava.kolegij_id)) &&
        (vrsta === null || pojava.vrsta === vrsta)
    );
    const pojava = moguce.length === 1 ? moguce[0] : null;

    return {
      id,
      radnja,
      kolegij_id: pojava?.kolegij_id ?? (kolegiji.length === 1 ? kolegiji[0] : null),
      kljuc: pojava?.kljuc ?? null,
      datum: promjena.novi_datum,
      pocetak: promjena.novi_pocetak,
      kraj: promjena.novi_kraj,
      dvorana: promjena.nova_dvorana,
    };
  });

export function dopuniPromjenu(promjena, pojave) {
  const pojava = pojave.find(({ kljuc }) => kljuc === promjena.kljuc);
  const izracunajKraj = () =>
    pojava && promjena.pocetak !== null
      ? Math.min(promjena.pocetak + pojava.kraj - pojava.pocetak, ZADNJA_MINUTA)
      : null;

  return {
    ...promjena,
    pojava,
    kraj: promjena.kraj ?? izracunajKraj(),
    dvorana: promjena.dvorana ?? pojava?.dvorana ?? '',
  };
}

function nadiGreske(promjena, sve) {
  const { id, radnja, kolegij_id, pojava, datum, pocetak, kraj } = promjena;
  const greske = {};

  if (!kolegij_id) greske.kolegij_id = 'Odaberi kolegij.';
  else if (!pojava) greske.kljuc = 'Odaberi termin koji se mijenja.';
  else if (sve.some((druga) => druga.id !== id && druga.kljuc === pojava.kljuc)) {
    greske.kljuc = 'Isti je termin odabran u drugoj promjeni.';
  }
  if (radnja === 'otkazivanje') return greske;

  if (datum === null) greske.datum = 'Odaberi novi datum.';
  if (pocetak === null) greske.pocetak = 'Odaberi početak.';
  if (kraj === null) greske.kraj = 'Odaberi kraj.';
  return pocetak === null || kraj === null
    ? greske
    : { ...greske, ...provjeriPremjestaj(promjena).greske };
}

function uIznimku({ radnja, pojava, datum, pocetak, kraj, dvorana }) {
  const { termin_id, izvorni_datum } = pojava;
  return radnja === 'otkazivanje'
    ? { termin_id, izvorni_datum, vrsta: 'otkazano' }
    : {
        termin_id,
        izvorni_datum,
        vrsta: 'premjesteno',
        novi_datum: datum,
        novi_pocetak: pocetak,
        novi_kraj: kraj,
        nova_dvorana: dvorana.trim(),
      };
}

export function provjeriPromjene(promjene) {
  const greske = promjene.map((promjena) => nadiGreske(promjena, promjene));
  const ispravno = greske.every((greska) => Object.keys(greska).length === 0);
  return { greske, ispravno, iznimke: ispravno ? promjene.map(uIznimku) : [] };
}
