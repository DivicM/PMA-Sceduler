import { dodajDane, pocetakTjedna } from './datum';

export function slozOglednePodatke(danas) {
  const ponedjeljak = pocetakTjedna(danas);
  const razdoblje = {
    vrijedi_od: dodajDane(ponedjeljak, -28),
    vrijedi_do: dodajDane(ponedjeljak, 83),
  };
  const termin = (vrsta, dan, pocetak, kraj, dvorana, ponavljanje = 1) => ({
    vrsta,
    dan,
    pocetak,
    kraj,
    dvorana,
    ponavljanje,
    ...razdoblje,
  });

  return [
    {
      naziv: 'Baze podataka',
      profesor: 'Ana Anić',
      boja: 'plava',
      dopusteni_izostanci: 3,
      termini: [
        {
          ...termin('predavanje', 1, 540, 660, 'A101'),
          izostanci: [dodajDane(ponedjeljak, -7)],
          otkazano: [dodajDane(ponedjeljak, 7)],
        },
        termin('vjezbe', 3, 720, 840, 'L2'),
      ],
      ispiti: [
        {
          naziv: '1. kolokvij',
          datum: dodajDane(danas, 9),
          pocetak: 960,
          kraj: 1050,
          dvorana: 'A101',
        },
      ],
      sesije: [{ pocetak: `${dodajDane(danas, -1)}T17:00:00.000Z`, trajanje_sekundi: 2700 }],
    },
    {
      naziv: 'Programiranje mobilnih aplikacija',
      profesor: 'Marko Marić',
      boja: 'zelena',
      dopusteni_izostanci: 2,
      termini: [
        termin('predavanje', 2, 600, 720, 'B12'),
        termin('vjezbe', 4, 840, 960, 'L4', 2),
      ],
      ispiti: [
        {
          naziv: 'Obrana projekta',
          datum: dodajDane(danas, 21),
          pocetak: 600,
          kraj: 660,
          dvorana: 'B12',
        },
      ],
      sesije: [],
    },
    {
      naziv: 'Računalne mreže',
      profesor: 'Iva Ivić',
      boja: 'narancasta',
      dopusteni_izostanci: null,
      termini: [
        termin('predavanje', 3, 480, 600, 'A203'),
        termin('vjezbe', 5, 600, 690, 'L1'),
      ],
      ispiti: [],
      sesije: [],
    },
  ];
}
