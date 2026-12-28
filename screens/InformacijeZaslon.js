import Poruka from '../components/Poruka';

export default function InformacijeZaslon() {
  return (
    <Poruka
      ikona="calendar-outline"
      naslov="Moj raspored"
      opis={
        'Studentski raspored, kolokviji, bilješke i fotografije na jednom mjestu. Podaci se spremaju na ovom uređaju.\n\nPraznike objavljuje servis date.nager.at. Lokacije menzi: © suradnici OpenStreetMapa i Studentski centar Split. Pomoćnik koristi Google Gemini i šalje mu samo podatke potrebne za odgovor, nikad adresu za prijavu ni točnu lokaciju. Razgovor se ne sprema.\n\nPrijava, preuzeti raspored i stanje menze su demo. Aplikacija nije povezana sa sustavima AAI@EduHr, ISSP i Scheduly.'
      }
    />
  );
}
