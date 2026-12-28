import {
  danUTjednu,
  dodajDane,
  jeDatum,
  oblikujDanIDatum,
  oblikujDatum,
  oblikujRaspon,
  razlikaDana,
} from './datum';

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

const BEZ_NERADNIH = new Map();

function slozPojavu(termin, izvorni_datum, iznimka, neradni) {
  const premjesteno = iznimka?.vrsta === 'premjesteno';
  const praznik = premjesteno ? undefined : neradni.get(izvorni_datum);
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
    stanje: praznik ? 'otkazano' : (iznimka?.vrsta ?? 'redovno'),
    praznik,
  };
}

export function nadiPojavu({ termini, iznimke, neradni = BEZ_NERADNIH }, id, datum) {
  const termin = termini.find((t) => t.id === id);
  if (!termin || !jeDatum(datum) || !jePojava(termin, datum)) return null;
  return slozPojavu(
    termin,
    datum,
    iznimke.find(({ termin_id, izvorni_datum }) => termin_id === id && izvorni_datum === datum),
    neradni
  );
}

export function opisiStanje({ stanje, datum, izvorni_datum, praznik }) {
  if (praznik) return `Otkazano: ${praznik}`;
  if (stanje === 'otkazano') return 'Otkazano';
  if (stanje === 'redovno') return null;
  return datum === izvorni_datum
    ? 'Promijenjeno za ovaj datum'
    : `Premješteno, izvorno ${oblikujDatum(izvorni_datum)}`;
}

export const rutaPojave = ({ ispit_id, termin_id, izvorni_datum }) =>
  ispit_id
    ? `/ispiti/${ispit_id}`
    : { pathname: '/dogadaj', params: { id: termin_id, datum: izvorni_datum } };

const poVremenu = (a, b) =>
  (a.datum > b.datum) - (a.datum < b.datum) || a.pocetak - b.pocetak || a.kraj - b.kraj;

const slozIspit = ({ id, kolegij_id, naziv, datum, pocetak, kraj, dvorana }, neradni) => ({
  kljuc: `ispit-${id}`,
  ispit_id: id,
  kolegij_id,
  vrsta: 'ispit',
  naziv,
  izvorni_datum: datum,
  datum,
  pocetak,
  kraj,
  dvorana,
  stanje: neradni.has(datum) ? 'otkazano' : 'redovno',
  praznik: neradni.get(datum),
});

export function slozRaspored({
  termini,
  iznimke,
  ispiti = [],
  neradni = BEZ_NERADNIH,
  od,
  doDatuma,
}) {
  const ispitiURasponu = ispiti
    .filter(({ datum }) => datum >= od && datum <= doDatuma)
    .map((ispit) => slozIspit(ispit, neradni));

  return termini
    .flatMap((termin) => {
      const poDatumu = new Map(
        iznimke
          .filter(({ termin_id }) => termin_id === termin.id)
          .map((iznimka) => [iznimka.izvorni_datum, iznimka])
      );
      const naSvomDatumu = datumiPojava(termin, od, doDatuma)
        .filter((datum) => poDatumu.get(datum)?.vrsta !== 'premjesteno')
        .map((datum) => slozPojavu(termin, datum, poDatumu.get(datum), neradni));
      const premjestene = [...poDatumu.values()]
        .filter(
          ({ vrsta, izvorni_datum, novi_datum }) =>
            vrsta === 'premjesteno' &&
            novi_datum >= od &&
            novi_datum <= doDatuma &&
            jePojava(termin, izvorni_datum)
        )
        .map((iznimka) => slozPojavu(termin, iznimka.izvorni_datum, iznimka, neradni));

      return [...naSvomDatumu, ...premjestene];
    })
    .concat(ispitiURasponu)
    .sort(poVremenu);
}

const odrzavaSe = ({ stanje }) => stanje !== 'otkazano';

export function nadiNadolazece({ termini, iznimke, ispiti, neradni }, danas, minuta = -1) {
  const doDatuma = [
    danas,
    ...termini.map(({ vrijedi_do }) => vrijedi_do),
    ...iznimke.map(({ novi_datum }) => novi_datum ?? danas),
    ...ispiti.map(({ datum }) => datum),
  ].reduce((zadnji, datum) => (datum > zadnji ? datum : zadnji));

  return slozRaspored({ termini, iznimke, ispiti, neradni, od: danas, doDatuma }).filter(
    (pojava) => odrzavaSe(pojava) && (pojava.datum > danas || pojava.pocetak > minuta)
  );
}

export const nadiSljedecu = (raspored, vrsta, danas, minuta) =>
  nadiNadolazece(raspored, danas, minuta).find((pojava) => pojava.vrsta === vrsta);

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
  const puniNaziv = prvo.naziv ? `${naziv}, ${prvo.naziv}` : naziv;
  const opis = `${puniNaziv}: ${oblikujDanIDatum(prvo.datum)}, ${oblikujRaspon(prvo)}`;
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
