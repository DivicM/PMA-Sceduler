import { useRouter } from 'expo-router';
import { useRaspored } from '../context/RasporedContext';
import Gumb from './Gumb';
import Poruka from './Poruka';

export default function PrazanRaspored({ naslov }) {
  const router = useRouter();
  const { ucitajOglednePodatke } = useRaspored();

  return (
    <Poruka naslov={naslov} opis="Raspored je prazan. Prvo dodaj kolegij.">
      <Gumb naslov="Dodaj kolegij" onPress={() => router.push('/obrasci/kolegij')} />
      <Gumb naslov="Učitaj ogledne podatke" onPress={ucitajOglednePodatke} />
    </Poruka>
  );
}
