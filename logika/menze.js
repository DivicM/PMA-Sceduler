import { izracunajUdaljenost } from './udaljenost';

const DOMET_M = 15000;

export const MENZE = [
  { naziv: 'Kampus', adresa: 'Cvite Fiskovića 3', sirina: 43.51181, duzina: 16.46602 },
  { naziv: 'Indeks', adresa: 'Svačićeva 8', sirina: 43.51179, duzina: 16.43743 },
  { naziv: 'Hostel Spinut', adresa: 'Spinutska ulica 2', sirina: 43.51475, duzina: 16.42407 },
  { naziv: 'FGAG', adresa: 'Matice hrvatske 15', sirina: 43.5111, duzina: 16.46486 },
  { naziv: 'STOP', adresa: 'Ruđera Boškovića 32', sirina: 43.51162, duzina: 16.46941 },
  { naziv: 'Ekonomski fakultet', adresa: 'Cvite Fiskovića 5', sirina: 43.51236, duzina: 16.46737 },
  { naziv: 'Kantun C', adresa: 'Šoltanska 2', sirina: 43.50538, duzina: 16.46701 },
  { naziv: 'S.O.S', adresa: 'Kopilica 5', sirina: 43.52317, duzina: 16.45076 },
];

export const menzeUBlizini = (faks, polozaj) =>
  MENZE.filter((menza) => izracunajUdaljenost(menza, faks) <= DOMET_M)
    .map((menza) => ({ ...menza, udaljenost: izracunajUdaljenost(menza, polozaj ?? faks) }))
    .sort((a, b) => a.udaljenost - b.udaljenost);
