const MS_U_DANU = 86400000;

export const DANI = [
  { vrijednost: 1, naziv: 'Ponedjeljak' },
  { vrijednost: 2, naziv: 'Utorak' },
  { vrijednost: 3, naziv: 'Srijeda' },
  { vrijednost: 4, naziv: 'Četvrtak' },
  { vrijednost: 5, naziv: 'Petak' },
  { vrijednost: 6, naziv: 'Subota' },
  { vrijednost: 7, naziv: 'Nedjelja' },
];

const dvijeZnamenke = (broj) => String(broj).padStart(2, '0');

const slozi = (godina, mjesec, dan) =>
  `${String(godina).padStart(4, '0')}-${dvijeZnamenke(mjesec)}-${dvijeZnamenke(dan)}`;

const uUtc = (datum) => {
  const [godina, mjesec, dan] = datum.split('-').map(Number);
  return Date.UTC(godina, mjesec - 1, dan);
};

const izUtc = (ms) => {
  const datum = new Date(ms);
  return slozi(datum.getUTCFullYear(), datum.getUTCMonth() + 1, datum.getUTCDate());
};

export const jeDatum = (tekst) =>
  /^\d{4}-\d{2}-\d{2}$/.test(tekst) && izUtc(uUtc(tekst)) === tekst;

export const izDatea = (date) => slozi(date.getFullYear(), date.getMonth() + 1, date.getDate());

export const uDate = (datum) => {
  const [godina, mjesec, dan] = datum.split('-').map(Number);
  return new Date(godina, mjesec - 1, dan, 12);
};

export const minuteIzDatea = (date) => date.getHours() * 60 + date.getMinutes();

export const minuteUDate = (minute) => new Date(2000, 0, 1, Math.floor(minute / 60), minute % 60);

export const dodajDane = (datum, broj) => izUtc(uUtc(datum) + broj * MS_U_DANU);

export const razlikaDana = (od, doDatuma) => (uUtc(doDatuma) - uUtc(od)) / MS_U_DANU;

export const danUTjednu = (datum) => new Date(uUtc(datum)).getUTCDay() || 7;

export const pocetakTjedna = (datum) => dodajDane(datum, 1 - danUTjednu(datum));

export const nazivDana = (datum) => DANI[danUTjednu(datum) - 1].naziv;

export const oblikujVrijeme = (minute) =>
  `${dvijeZnamenke(Math.floor(minute / 60))}:${dvijeZnamenke(minute % 60)}`;

export const oblikujRaspon = ({ pocetak, kraj }) =>
  `${oblikujVrijeme(pocetak)}–${oblikujVrijeme(kraj)}`;

export const oblikujDatum = (datum) => {
  const [godina, mjesec, dan] = datum.split('-').map(Number);
  return `${dan}. ${mjesec}. ${godina}.`;
};

export const oblikujDanIDatum = (datum) => `${nazivDana(datum)}, ${oblikujDatum(datum)}`;
