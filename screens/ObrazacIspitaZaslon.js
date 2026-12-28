import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect } from 'react';
import Gumb from '../components/Gumb';
import IzborKolegija from '../components/IzborKolegija';
import Obrazac from '../components/Obrazac';
import PoljaVremena from '../components/PoljaVremena';
import Polje from '../components/Polje';
import PoljeBiranja from '../components/PoljeBiranja';
import Poruka from '../components/Poruka';
import { potvrdiPreklapanja } from '../components/potvrdi';
import { useRaspored } from '../context/RasporedContext';
import { useObrazac } from '../hooks/useObrazac';
import { izDatea } from '../logika/datum';
import { procitajId } from '../logika/id';
import { provjeriIspit } from '../logika/ispit';
import { NAJDULJI_NAZIV } from '../logika/kolegij';
import { slozRaspored } from '../logika/raspored';

export default function ObrazacIspitaZaslon() {
  const { id: parametar, kolegij } = useLocalSearchParams();
  const navigation = useNavigation();
  const router = useRouter();
  const { kolegiji, termini, iznimke, ispiti, neradni, spremiIspit } = useRaspored();
  const uredivanje = parametar !== undefined;
  const postojeci = ispiti.find(({ id }) => id === procitajId(parametar));
  const { unos, setUnos, greske, zauzet, promijeni, predaj } = useObrazac(
    () =>
      postojeci ?? {
        kolegij_id: procitajId(kolegij),
        naziv: '',
        datum: izDatea(new Date()),
        pocetak: 480,
        kraj: 570,
        dvorana: '',
      }
  );

  useEffect(() => {
    if (uredivanje) navigation.setOptions({ title: 'Uredi ispit' });
  }, [navigation, uredivanje]);

  if (uredivanje && !postojeci) {
    return (
      <Poruka naslov="Ispit nije pronađen" opis="Poveznica je neispravna ili je ispit obrisan." />
    );
  }

  async function spremi(zapis) {
    const ostalo = slozRaspored({
      termini,
      iznimke,
      neradni,
      ispiti: ispiti.filter(({ id }) => id !== zapis.id),
      od: zapis.datum,
      doDatuma: zapis.datum,
    });
    const id = (await potvrdiPreklapanja([zapis], ostalo, kolegiji)) && (await spremiIspit(zapis));
    if (id) router.back();
    return id;
  }

  return (
    <Obrazac>
      <IzborKolegija
        odabrano={unos.kolegij_id}
        onOdaberi={promijeni('kolegij_id')}
        greska={greske.kolegij_id}
      />
      <Polje
        oznaka="Naziv"
        value={unos.naziv}
        onChangeText={promijeni('naziv')}
        greska={greske.naziv}
        maxLength={NAJDULJI_NAZIV}
        placeholder="npr. 1. kolokvij"
      />
      <PoljeBiranja
        oznaka="Datum"
        nacin="date"
        vrijednost={unos.datum}
        onPromijeni={promijeni('datum')}
      />
      <PoljaVremena unos={unos} setUnos={setUnos} promijeni={promijeni} greska={greske.kraj} />
      <Polje
        oznaka="Dvorana (neobavezno)"
        value={unos.dvorana}
        onChangeText={promijeni('dvorana')}
        maxLength={50}
      />
      <Gumb
        naslov={zauzet ? 'Pričekaj…' : 'Spremi'}
        onemogucen={zauzet}
        onPress={() => predaj(provjeriIspit, spremi)}
      />
    </Obrazac>
  );
}
