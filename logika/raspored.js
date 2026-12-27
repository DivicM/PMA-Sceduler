import { danUTjednu, dodajDane, oblikujDanIDatum, oblikujRaspon, razlikaDana } from './datum';

export const prvaPojava = ({ dan, vrijedi_od }) =>
  dodajDane(vrijedi_od, (dan - danUTjednu(vrijedi_od) + 7) % 7);

export function jePojava(termin, datum) {
  const razmak = razlikaDana(prvaPojava(termin), datum);
  return razmak >= 0 && datum <= termin.vrijedi_do && razmak % (7 * termin.ponavljanje) === 0;
}

function datumiPojava(termin, od, doDatuma) {
  const korak = 7 * termin.ponavljanje;
  const prva = prvaPojava(termin);
  const zadnji = doDatuma < termin.vrijedi_do ? doDatuma : termin.vrijedi_do;
  const preskoceno = Math.max(0, Math.ceil(razlikaDana(prva, od) / korak));
  const datumi = [];

  for (
    let datum = dodajDane(prva, preskoceno * korak);
    datum <= zadnji;
    datum = dodajDane(datum, korak)
  ) {
    datumi.push(datum);
  }
  return datumi;
}

function slozPojavu(termin, izvorni_datum, iznimka) {
  const premjesteno = iznimka?.vrsta === 'premjesteno';
  return {
    kljuc: `${termin.id}-${izvorni_datum}`,
    termin_id: termin.id,
    kolegij_id: termin.kolegij_id,
    vrsta: termin.vrsta,
    izvorni_datum,
    datum: premjesteno ? iznimka.novi_datum : izvorni_datum,
    pocetak: premjesteno ? iznimka.novi_pocetak : termin.pocetak,
    kraj: premjesteno ? iznimka.novi_kraj : termin.kraj,
    dvorana: (premjesteno ? iznimka.nova_dvorana : null) ?? termin.dvorana,
    stanje: iznimka?.vrsta ?? 'redovno',
  };
}

const poVremenu = (a, b) =>
  (a.datum > b.datum) - (a.datum < b.datum) || a.pocetak - b.pocetak || a.kraj - b.kraj;

export function slozRaspored({ termini, iznimke, od, doDatuma }) {
  return termini
    .flatMap((termin) => {
      const poDatumu = new Map(
        iznimke
          .filter(({ termin_id }) => termin_id === termin.id)
          .map((iznimka) => [iznimka.izvorni_datum, iznimka])
      );
      const naSvomDatumu = datumiPojava(termin, od, doDatuma)
        .filter((datum) => poDatumu.get(datum)?.vrsta !== 'premjesteno')
        .map((datum) => slozPojavu(termin, datum, poDatumu.get(datum)));
      const premjestene = [...poDatumu.values()]
        .filter(
          ({ vrsta, izvorni_datum, novi_datum }) =>
            vrsta === 'premjesteno' &&
            novi_datum >= od &&
            novi_datum <= doDatuma &&
            jePojava(termin, izvorni_datum)
        )
        .map((iznimka) => slozPojavu(termin, iznimka.izvorni_datum, iznimka));

      return [...naSvomDatumu, ...premjestene];
    })
    .sort(poVremenu);
}

const odrzavaSe = ({ stanje }) => stanje !== 'otkazano';

export function nadiPreklapanja(nove, postojece) {
  const poDatumu = new Map();
  for (const pojava of postojece.filter(odrzavaSe)) {
    poDatumu.set(pojava.datum, [...(poDatumu.get(pojava.datum) ?? []), pojava]);
  }

  return nove
    .filter(odrzavaSe)
    .flatMap((nova) =>
      (poDatumu.get(nova.datum) ?? []).filter(
        (postojeca) => nova.pocetak < postojeca.kraj && postojeca.pocetak < nova.kraj
      )
    );
}

export function opisiPreklapanja(preklapanja, kolegiji) {
  const [prvo] = preklapanja;
  const { naziv } = kolegiji.find(({ id }) => id === prvo.kolegij_id);
  const opis = `${naziv}: ${oblikujDanIDatum(prvo.datum)}, ${oblikujRaspon(prvo)}`;
  return preklapanja.length === 1
    ? opis
    : `${opis}\nUkupan broj preklapanja: ${preklapanja.length}`;
}

export function slobodnaRazdoblja(pojave, pocetak, kraj) {
  const slobodna = [];
  let slobodnoOd = pocetak;

  for (const zauzeto of pojave.filter(odrzavaSe).sort(poVremenu)) {
    if (zauzeto.pocetak >= kraj) break;
    if (zauzeto.pocetak > slobodnoOd) {
      slobodna.push({ pocetak: slobodnoOd, kraj: zauzeto.pocetak });
    }
    slobodnoOd = Math.max(slobodnoOd, zauzeto.kraj);
  }

  if (slobodnoOd < kraj) slobodna.push({ pocetak: slobodnoOd, kraj });
  return slobodna;
}

export function nadiPauze(pojave) {
  const odrzane = pojave.filter(odrzavaSe);
  return odrzane.length === 0
    ? []
    : slobodnaRazdoblja(
        odrzane,
        Math.min(...odrzane.map(({ pocetak }) => pocetak)),
        Math.max(...odrzane.map(({ kraj }) => kraj))
      );
}
