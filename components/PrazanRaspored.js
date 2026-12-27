import { useRouter } from 'expo-router';
import { useRaspored } from '../context/RasporedContext';
import Gumb from './Gumb';
import Poruka from './Poruka';

export default function PrazanRaspored({ naslov }) {
  const router = useRouter();
  const { ucitajOglednePodatke } = useRaspored();

  return (
    <Poruka
      ikona="calendar-outline"
      naslov={naslov}
      opis="Raspored je prazan. Preuzmi ga ili dodaj prvi kolegij."
    >
      <Gumb naslov="Preuzmi AAI@EduHr raspored" onPress={() => router.navigate('/racun')} />
      <Gumb naslov="Dodaj kolegij" sporedan onPress={() => router.push('/obrasci/kolegij')} />
      <Gumb naslov="Učitaj ogledne podatke" sporedan onPress={ucitajOglednePodatke} />
    </Poruka>
  );
}
