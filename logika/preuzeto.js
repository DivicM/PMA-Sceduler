import { jeDatum } from './datum';
import { VRSTE_TERMINA } from './termin';

const NAJVISE_ZAPISA = 200;

const jeTekst = (vrijednost) => typeof vrijednost === 'string';
const jeNaziv = (vrijednost) => jeTekst(vrijednost) && vrijednost.trim() !== '';
const jeBroj = (vrijednost, od = 0, doBroja = Number.MAX_SAFE_INTEGER) =>
  Number.isInteger(vrijednost) && vrijednost >= od && vrijednost <= doBroja;
const jePopis = (vrijednost, jeIspravan) =>
  Array.isArray(vrijednost) && vrijednost.length <= NAJVISE_ZAPISA && vrijednost.every(jeIspravan);

const jeRaspon = ({ pocetak, kraj }) => jeBroj(pocetak, 0, 1439) && jeBroj(kraj, pocetak + 1, 1440);

const jeTermin = (termin) =>
  VRSTE_TERMINA.some(({ vrijednost }) => vrijednost === termin?.vrsta) &&
  jeBroj(termin.dan, 1, 7) &&
  jeRaspon(termin) &&
  jeTekst(termin.dvorana) &&
  jeBroj(termin.ponavljanje, 1, 2) &&
  jeDatum(termin.vrijedi_od) &&
  jeDatum(termin.vrijedi_do) &&
  termin.vrijedi_od <= termin.vrijedi_do &&
  jePopis(termin.otkazano ?? [], jeDatum) &&
  jePopis(termin.izostanci ?? [], jeDatum);

const jeIspit = (ispit) =>
  jeNaziv(ispit?.naziv) && jeDatum(ispit.datum) && jeRaspon(ispit) && jeTekst(ispit.dvorana);

const jeKolegij = (kolegij) =>
  jeNaziv(kolegij?.naziv) &&
  jeTekst(kolegij.profesor) &&
  (kolegij.dopusteni_izostanci === null || jeBroj(kolegij.dopusteni_izostanci, 0, 99)) &&
  jePopis(kolegij.termini, jeTermin) &&
  jePopis(kolegij.ispiti, jeIspit);

export function procitajPreuzetiRaspored(odgovor, boje) {
  if (!jePopis(odgovor?.kolegiji, jeKolegij) || odgovor.kolegiji.length === 0) return null;
  return odgovor.kolegiji.map((kolegij, i) => ({
    ...kolegij,
    boja: boje[i % boje.length],
    sesije: [],
  }));
}

const jeStavka = (stavka) => jeNaziv(stavka?.naziv) && jeBroj(stavka.cijena);

const jeRacun = (racun) =>
  jeNaziv(racun?.id) &&
  jeDatum(racun.datum) &&
  jeBroj(racun.vrijeme, 0, 1439) &&
  jeTekst(racun.restoran) &&
  jeBroj(racun.subvencija) &&
  jePopis(racun.stavke, jeStavka);

export const jeMenza = (zapis) =>
  jeDatum(zapis?.od) &&
  jeDatum(zapis.doDatuma) &&
  jeBroj(zapis.iznos) &&
  jeBroj(zapis.raspolozivo) &&
  jePopis(zapis.racuni, jeRacun);

export const zbrojiStavke = (stavke) => stavke.reduce((zbroj, { cijena }) => zbroj + cijena, 0);

export const oblikujEure = (centi) => `${(centi / 100).toFixed(2).replace('.', ',')} €`;

export const procitajKopijuMenze = (zapis, adresa) =>
  zapis?.adresa === adresa && jeDatum(zapis.preuzeto) && jeMenza(zapis.menza)
    ? { menza: zapis.menza, preuzeto: zapis.preuzeto }
    : null;
