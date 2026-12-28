import { dodajDane, pocetakTjedna } from '../../logika/datum';
import { prvaPojava } from '../../logika/raspored';

function semestar(danas) {
  const [godina, mjesec] = danas.split('-').map(Number);
  if (mjesec >= 3 && mjesec <= 9) {
    return { vrijedi_od: `${godina}-03-01`, vrijedi_do: `${godina}-09-30` };
  }
  const pocetna = mjesec >= 10 ? godina : godina - 1;
  return { vrijedi_od: `${pocetna}-10-01`, vrijedi_do: dodajDane(`${pocetna + 1}-03-01`, -1) };
}

export function slozDemoRaspored(danas) {
  const razdoblje = semestar(danas);
  const ponedjeljak = pocetakTjedna(danas);
  const termin = (
    vrsta,
    dan,
    pocetak,
    kraj,
    dvorana,
    { ponavljanje = 1, propusteno = [] } = {}
  ) => ({
    vrsta,
    dan,
    pocetak,
    kraj,
    dvorana,
    ponavljanje,
    ...razdoblje,
    izostanci: propusteno
      .map((tjedan) => dodajDane(prvaPojava({ dan, ...razdoblje }), 7 * tjedan))
      .filter((datum) => datum < danas),
  });
  const ispit = (naziv, pomak, pocetak, kraj, dvorana) => ({
    naziv,
    datum: dodajDane(ponedjeljak, pomak),
    pocetak,
    kraj,
    dvorana,
  });

  return [
    {
      naziv: 'Programiranje mobilnih aplikacija',
      profesor: 'Luka Perić',
      dopusteni_izostanci: 3,
      termini: [
        termin('predavanje', 1, 600, 720, 'B3-17', { propusteno: [2] }),
        termin('vjezbe', 3, 720, 840, 'Praktikum 2'),
      ],
      ispiti: [ispit('Obrana projekta', 23, 960, 1080, 'Praktikum 2')],
    },
    {
      naziv: 'Baze podataka',
      profesor: 'Petra Novak',
      dopusteni_izostanci: 3,
      termini: [
        termin('predavanje', 2, 480, 600, 'A101', { propusteno: [1] }),
        termin('vjezbe', 4, 600, 720, 'Praktikum 1', { propusteno: [9] }),
      ],
      ispiti: [
        ispit('1. kolokvij', -18, 1020, 1110, 'A101'),
        ispit('2. kolokvij', 10, 1020, 1110, 'A101'),
      ],
    },
    {
      naziv: 'Računalne mreže',
      profesor: 'Tomislav Babić',
      dopusteni_izostanci: 2,
      termini: [
        termin('predavanje', 3, 480, 600, 'A203', { propusteno: [1, 9] }),
        termin('vjezbe', 5, 480, 600, 'Praktikum 3', { propusteno: [3] }),
      ],
      ispiti: [ispit('Kolokvij', 4, 780, 870, 'A203')],
    },
    {
      naziv: 'Operacijski sustavi',
      profesor: 'Ivana Horvat',
      dopusteni_izostanci: 3,
      termini: [
        {
          ...termin('predavanje', 2, 720, 840, 'A101', { propusteno: [3] }),
          otkazano: [dodajDane(ponedjeljak, 8)],
        },
        termin('vjezbe', 4, 840, 960, 'Praktikum 1', { ponavljanje: 2 }),
      ],
      ispiti: [],
    },
    {
      naziv: 'Vjerojatnost i statistika',
      profesor: 'Nikola Kovač',
      dopusteni_izostanci: 4,
      termini: [
        termin('predavanje', 1, 780, 900, 'B1-05'),
        termin('vjezbe', 5, 615, 705, 'B1-05', { propusteno: [2] }),
      ],
      ispiti: [ispit('Kolokvij', 14, 960, 1080, 'B1-05')],
    },
    {
      naziv: 'Engleski jezik struke',
      profesor: 'Marija Jurić',
      dopusteni_izostanci: null,
      termini: [termin('predavanje', 4, 495, 585, 'C2-08', { propusteno: [1] })],
      ispiti: [],
    },
  ];
}
