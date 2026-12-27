import { jeDatum } from './datum';

const PRECIZNI_NAZIVI = {
  'Easter Sunday': 'Uskrs',
  'Easter Monday': 'Uskrsni ponedjeljak',
};

const jePraznik = (praznik) =>
  jeDatum(praznik?.datum) && typeof praznik.naziv === 'string' && praznik.naziv !== '';

const provjeriPopis = (praznici) =>
  praznici.every(jePraznik)
    ? [...praznici].sort((a, b) => a.datum.localeCompare(b.datum))
    : null;

export function procitajOdgovor(odgovor) {
  if (!Array.isArray(odgovor)) return null;
  return provjeriPopis(
    odgovor.map((stavka) => ({
      datum: stavka?.date,
      naziv: PRECIZNI_NAZIVI[stavka?.name] ?? stavka?.localName,
    }))
  );
}

export function procitajKopiju(zapis) {
  if (!jeDatum(zapis?.spremljeno) || !Array.isArray(zapis.praznici)) return null;
  const praznici = provjeriPopis(zapis.praznici);
  return praznici && { spremljeno: zapis.spremljeno, praznici };
}
