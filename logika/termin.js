import { DANI, oblikujRaspon, razlikaDana } from './datum';
import { prvaPojava } from './raspored';

export const VRSTE_TERMINA = [
  { vrijednost: 'predavanje', naziv: 'Predavanje' },
  { vrijednost: 'vjezbe', naziv: 'Vježbe' },
];

export const PONAVLJANJA = [
  { vrijednost: 1, naziv: 'Svaki tjedan' },
  { vrijednost: 2, naziv: 'Svaki drugi tjedan' },
];

const NAJDULJE_TRAJANJE_DANA = 366;
const ZADNJA_MINUTA = 1439;

const nazivOpcije = (opcije, vrijednost) =>
  opcije.find((opcija) => opcija.vrijednost === vrijednost).naziv;

export const nazivVrste = (vrsta) => nazivOpcije(VRSTE_TERMINA, vrsta);

export const opisiTermin = (termin) =>
  [
    `${nazivOpcije(DANI, termin.dan)} ${oblikujRaspon(termin)}`,
    nazivOpcije(PONAVLJANJA, termin.ponavljanje).toLowerCase(),
    termin.dvorana,
  ]
    .filter(Boolean)
    .join(' · ');

export const pomakniPocetak = (unos, pocetak) => ({
  ...unos,
  pocetak,
  kraj:
    unos.kraj > unos.pocetak
      ? Math.min(pocetak + unos.kraj - unos.pocetak, ZADNJA_MINUTA)
      : unos.kraj,
});

const greskaVremena = ({ pocetak, kraj }) =>
  kraj > pocetak ? {} : { kraj: 'Kraj mora biti nakon početka.' };

const rezultat = (zapis, greske) => ({
  zapis,
  greske,
  ispravno: Object.keys(greske).length === 0,
});

export function provjeriTermin(unos) {
  const { kolegij_id, vrijedi_od, vrijedi_do } = unos;
  const greske = greskaVremena(unos);
  const trajanje = razlikaDana(vrijedi_od, vrijedi_do);

  if (!kolegij_id) greske.kolegij_id = 'Odaberi kolegij.';
  if (trajanje < 0) {
    greske.vrijedi_do = 'Zadnji dan mora biti nakon prvoga.';
  } else if (trajanje > NAJDULJE_TRAJANJE_DANA) {
    greske.vrijedi_do = 'Razdoblje može trajati najviše godinu dana.';
  } else if (prvaPojava(unos) > vrijedi_do) {
    greske.vrijedi_do = 'U ovom razdoblju nema odabranog dana u tjednu.';
  }

  return rezultat({ ...unos, dvorana: unos.dvorana.trim() }, greske);
}

export const provjeriPremjestaj = (unos) =>
  rezultat({ ...unos, dvorana: unos.dvorana.trim() }, greskaVremena(unos));
