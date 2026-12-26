import { Link, useRouter } from 'expo-router';
import Gumb from '../components/Gumb';
import Poruka from '../components/Poruka';

export default function KolegijiZaslon() {
  const router = useRouter();

  return (
    <Poruka naslov="Kolegiji" opis="Ovdje će biti popis kolegija. Gumbi zasad služe za provjeru navigacije.">
      <Gumb naslov="Dodaj kolegij" onPress={() => router.push('/obrasci/kolegij')} />
      <Link href="/kolegiji/1" asChild>
        <Gumb naslov="Otvori probni kolegij" />
      </Link>
      <Link href="/ispiti/1" asChild>
        <Gumb naslov="Otvori probni ispit" />
      </Link>
      <Link href="/kolegiji/abc" asChild>
        <Gumb naslov="Otvori neispravan ID" />
      </Link>
    </Poruka>
  );
}
