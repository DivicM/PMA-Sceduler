import { DANI, danUTjednu, dodajDane, oblikujDatum } from './datum';

const KRAJ_DANA = 1440;
const NAJKRACI_PRIKAZ = 45;
const PRVI_SAT = 8;
const ZADNJI_SAT = 20;

export function kratica(naziv) {
  const rijeci = naziv.trim().split(/\s+/);
  const vazne = rijeci.filter((rijec) => rijec.length > 2 || /^\d/.test(rijec));
  return vazne.length > 1
    ? vazne
        .slice(0, 5)
        .map((rijec) => Array.from(rijec)[0].toUpperCase())
        .join('')
    : Array.from(vazne[0] ?? rijeci[0])
        .slice(0, 6)
        .join('');
}

export const kraticaDana = (datum) => DANI[danUTjednu(datum) - 1].naziv.slice(0, 3);

export function oblikujTjedan(od, doDatuma) {
  const [godina, mjesec, dan] = od.split('-').map(Number);
  const kraj = oblikujDatum(doDatuma);
  if (od.slice(0, 7) === doDatuma.slice(0, 7)) return `${dan}. – ${kraj}`;
  if (od.slice(0, 4) === doDatuma.slice(0, 4)) return `${dan}. ${mjesec}. – ${kraj}`;
  return `${dan}. ${mjesec}. ${godina}. – ${kraj}`;
}

export function daniPrikaza(ponedjeljak, pojave) {
  const zadnji = Math.max(5, ...pojave.map(({ datum }) => danUTjednu(datum)));
  return Array.from({ length: zadnji }, (_, i) => dodajDane(ponedjeljak, i));
}

export function rasporediDan(pojave) {
  let skupina = [];
  let krajSkupine = 0;
  let krajeviStupaca = [];

  return pojave.map((pojava) => {
    const pocetak = Math.min(pojava.pocetak, KRAJ_DANA - NAJKRACI_PRIKAZ);
    const kraj = Math.max(pojava.kraj, pocetak + NAJKRACI_PRIKAZ);

    if (pocetak >= krajSkupine) {
      skupina = [];
      krajeviStupaca = [];
    }
    const slobodan = krajeviStupaca.findIndex((krajStupca) => krajStupca <= pocetak);
    const stupac = slobodan === -1 ? krajeviStupaca.length : slobodan;
    krajeviStupaca[stupac] = kraj;
    krajSkupine = Math.max(krajSkupine, kraj);

    const blok = { kljuc: pojava.kljuc, pocetak, kraj, stupac, stupaca: 1 };
    skupina.push(blok);
    for (const clan of skupina) clan.stupaca = krajeviStupaca.length;
    return blok;
  });
}

export const rasponSati = (blokovi) => ({
  prvi: Math.min(PRVI_SAT, ...blokovi.map(({ pocetak }) => Math.floor(pocetak / 60))),
  zadnji: Math.max(ZADNJI_SAT, ...blokovi.map(({ kraj }) => Math.ceil(kraj / 60))),
});

const NAJMANJI_POTEZ = 60;
const NAJMANJI_BRZI_POTEZ = 25;
const BRZINA_POTEZA = 500;

export function smjerPoteza({ translationX, velocityX }) {
  const put = Math.abs(translationX);
  const brz = Math.abs(velocityX) >= BRZINA_POTEZA && translationX * velocityX > 0;
  return put >= NAJMANJI_POTEZ || (brz && put >= NAJMANJI_BRZI_POTEZ)
    ? -Math.sign(translationX)
    : 0;
}
