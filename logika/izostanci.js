import { slozRaspored } from './raspored';

const PRVI_DATUM = '1970-01-01';

export function opisiIzostanke(broj, dopusteno) {
  if (dopusteno === null) {
    return { tekst: `Ukupno izostanaka: ${broj}`, upozorenje: null, prekoraceno: false };
  }
  const prekoraceno = broj > dopusteno;

  return {
    tekst: `Izostanci: ${broj} od dopuštenih ${dopusteno}`,
    upozorenje: prekoraceno
      ? 'Prekoračen je dopušteni broj izostanaka.'
      : broj === dopusteno && broj > 0
        ? 'Dosegnut je dopušteni broj izostanaka. Sljedeći ga prekoračuje.'
        : null,
    prekoraceno,
  };
}

export function izostanciKolegija({ termini, izostanci }, kolegijId) {
  const idevi = new Set(
    termini.filter(({ kolegij_id }) => kolegij_id === kolegijId).map(({ id }) => id)
  );
  return izostanci.filter(({ termin_id }) => idevi.has(termin_id));
}

const kljucDolaska = (termin_id, datum) => `${termin_id}-${datum}`;

export function slozDolaske({ termini, iznimke, izostanci, neradni }, kolegijId, danas, minuta) {
  const terminiKolegija = termini.filter(({ kolegij_id }) => kolegij_id === kolegijId);
  const propusteni = new Map(
    izostanciKolegija({ termini, izostanci }, kolegijId).map((izostanak) => [
      kljucDolaska(izostanak.termin_id, izostanak.datum),
      izostanak,
    ])
  );
  const odrzani = slozRaspored({
    termini: terminiKolegija,
    iznimke,
    neradni,
    od: PRVI_DATUM,
    doDatuma: danas,
  })
    .filter(
      ({ stanje, datum, pocetak }) => stanje !== 'otkazano' && (datum < danas || pocetak <= minuta)
    )
    .map(({ kljuc, termin_id, vrsta, izvorni_datum, datum, pocetak }) => ({
      kljuc,
      termin_id,
      vrsta,
      izvorni_datum,
      datum,
      pocetak,
      izostao: propusteni.has(kljuc),
    }));
  const prikazani = new Set(odrzani.map(({ kljuc }) => kljuc));
  const ostali = [...propusteni]
    .filter(([kljuc]) => !prikazani.has(kljuc))
    .map(([kljuc, { termin_id, datum }]) => {
      const { vrsta, pocetak } = terminiKolegija.find(({ id }) => id === termin_id);
      return { kljuc, termin_id, vrsta, izvorni_datum: datum, datum, pocetak, izostao: true };
    });

  return [...odrzani, ...ostali].sort(
    (a, b) => a.datum.localeCompare(b.datum) || a.pocetak - b.pocetak
  );
}

export function usporediIzostanke(preuzeti, { kolegiji, termini, iznimke, izostanci }) {
  const nazivi = new Map(kolegiji.map(({ id, naziv }) => [id, naziv]));
  const opisi = (naziv, { vrsta, dan, pocetak }) => JSON.stringify([naziv, vrsta, dan, pocetak]);
  const poOpisu = new Map(
    termini.map((termin) => [opisi(nazivi.get(termin.kolegij_id), termin), termin.id])
  );
  const otkazani = new Set(
    iznimke
      .filter(({ vrsta }) => vrsta === 'otkazano')
      .map(({ termin_id, izvorni_datum }) => kljucDolaska(termin_id, izvorni_datum))
  );
  const povezani = new Set();
  const novi = new Map();

  for (const { naziv, termini: preuzetiTermini } of preuzeti) {
    for (const termin of preuzetiTermini) {
      const termin_id = poOpisu.get(opisi(naziv, termin));
      if (!termin_id || !termin.izostanci) continue;
      povezani.add(termin_id);
      for (const datum of termin.izostanci) {
        const kljuc = kljucDolaska(termin_id, datum);
        if (!otkazani.has(kljuc)) novi.set(kljuc, { termin_id, datum });
      }
    }
  }

  const postojeci = new Set(izostanci.map((i) => kljucDolaska(i.termin_id, i.datum)));
  return {
    povezano: povezani.size > 0,
    dodani: [...novi].filter(([kljuc]) => !postojeci.has(kljuc)).map(([, izostanak]) => izostanak),
    uklonjeni: izostanci.filter(
      (i) => povezani.has(i.termin_id) && !novi.has(kljucDolaska(i.termin_id, i.datum))
    ),
  };
}
