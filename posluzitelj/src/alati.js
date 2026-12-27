const tekst = (description) => ({ type: 'string', description });
const izbor = (vrijednosti, description) => ({ type: 'string', enum: vrijednosti, description });

const alat = (name, description, properties = {}, required = []) => ({
  type: 'function',
  name,
  description,
  parameters: { type: 'object', properties, required },
});

export const ALATI = [
  alat(
    'dohvatiRaspored',
    'Čita predavanja, vježbe, kolokvije i ispite u razdoblju, zajedno s otkazanima i premještenima. Bez vrste i kolegija, za najviše 31 dan, vraća i slobodno vrijeme po danima.',
    {
      od: tekst('Prvi dan, YYYY-MM-DD'),
      do: tekst('Zadnji dan, YYYY-MM-DD, najviše 366 dana nakon prvoga'),
      vrsta: izbor(['predavanje', 'vjezbe', 'ispit'], 'Samo ta vrsta. Kolokviji su vrsta ispit.'),
      kolegij: tekst('Samo taj kolegij, točan naziv s popisa'),
    },
    ['od', 'do']
  ),
  alat(
    'dohvatiKolegije',
    'Čita podatke o svim kolegijima: profesora, broj zabilježenih i dopuštenih izostanaka i vrijeme učenja.'
  ),
  alat(
    'dohvatiBiljesku',
    'Čita studentovu bilješku uz jedan kolegij.',
    { kolegij: tekst('Točan naziv kolegija s popisa') },
    ['kolegij']
  ),
  alat(
    'predloziPromjene',
    'Priprema otkazivanje ili premještanje postojećih termina nastave koje student zatim pregledava i potvrđuje. Otkazivanje s nadoknadom jedna je promjena s radnjom premjestaj. Podatak koji nije poznat izostavi.',
    {
      promjene: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            radnja: izbor(['otkazivanje', 'premjestaj'], 'Što se događa s terminom'),
            kolegij: tekst('Točan naziv kolegija s popisa'),
            vrsta: izbor(['predavanje', 'vjezbe'], 'Vrsta nastave'),
            datum: tekst('Datum termina koji se mijenja, YYYY-MM-DD'),
            noviDatum: tekst('Novi datum, YYYY-MM-DD'),
            noviPocetak: tekst('Novi početak, HH:MM'),
            noviKraj: tekst('Novi kraj, HH:MM'),
            dvorana: tekst('Nova dvorana'),
          },
          required: ['radnja'],
        },
      },
    },
    ['promjene']
  ),
];
