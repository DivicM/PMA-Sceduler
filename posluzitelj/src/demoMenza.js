import { danUTjednu, dodajDane, razlikaDana } from '../../logika/datum';

const PRIKAZANO_DANA = 14;
const NAJDULJE_RAZDOBLJE = 17;
const IZNOS_RAZDOBLJA = 6000;
const PRVI_DAN = '2026-01-01';

const RESTORANI = ['Demo menza Kampus', 'Demo menza Centar'];
const OBROCI = [
  {
    vrijeme: 745,
    subvencija: 260,
    stavke: [
      { naziv: 'Juha od rajčice', cijena: 60 },
      { naziv: 'Pileći odrezak', cijena: 210 },
      { naziv: 'Riža', cijena: 70 },
    ],
  },
  {
    vrijeme: 800,
    subvencija: 230,
    stavke: [
      { naziv: 'Tjestenina bolognese', cijena: 240 },
      { naziv: 'Zelena salata', cijena: 60 },
    ],
  },
  {
    vrijeme: 1130,
    subvencija: 210,
    stavke: [
      { naziv: 'Rižoto s povrćem', cijena: 200 },
      { naziv: 'Jogurt', cijena: 70 },
    ],
  },
  {
    vrijeme: 775,
    subvencija: 290,
    stavke: [
      { naziv: 'Varivo od graha', cijena: 190 },
      { naziv: 'Riblji file', cijena: 150 },
      { naziv: 'Jabuka', cijena: 40 },
    ],
  },
  {
    vrijeme: 1105,
    subvencija: 180,
    stavke: [
      { naziv: 'Omlet sa sirom', cijena: 170 },
      { naziv: 'Kruh', cijena: 20 },
      { naziv: 'Čaj', cijena: 40 },
    ],
  },
];

function nadiRazdoblje(danas) {
  const mjesec = danas.slice(0, 7);
  if (danas.slice(8) < '15') return { od: `${mjesec}-01`, doDatuma: `${mjesec}-14` };
  const iduciMjesec = dodajDane(`${mjesec}-28`, 4).slice(0, 7);
  return { od: `${mjesec}-15`, doDatuma: dodajDane(`${iduciMjesec}-01`, -1) };
}

function slozRacun(datum) {
  const redni = Math.abs(razlikaDana(PRVI_DAN, datum));
  if (danUTjednu(datum) > 5 || redni % 6 === 0) return [];
  return [
    {
      id: `demo-${datum}`,
      datum,
      restoran: RESTORANI[redni % RESTORANI.length],
      ...OBROCI[redni % OBROCI.length],
    },
  ];
}

export function slozDemoMenzu(danas) {
  const { od, doDatuma } = nadiRazdoblje(danas);
  const racuni = Array.from({ length: NAJDULJE_RAZDOBLJE }, (_, i) =>
    dodajDane(danas, -i - 1)
  ).flatMap(slozRacun);
  const iskoristeno = racuni
    .filter(({ datum }) => datum >= od)
    .reduce((zbroj, { subvencija }) => zbroj + subvencija, 0);

  return {
    od,
    doDatuma,
    iznos: IZNOS_RAZDOBLJA,
    raspolozivo: IZNOS_RAZDOBLJA - iskoristeno,
    racuni: racuni.filter(({ datum }) => datum >= dodajDane(danas, -PRIKAZANO_DANA)),
  };
}
