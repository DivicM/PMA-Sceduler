import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import NaslovKolegija from '../components/NaslovKolegija';
import Oznaka from '../components/Oznaka';
import Podatak from '../components/Podatak';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import Radnje, { Radnja, UVLAKA } from '../components/Radnje';
import { useRaspored } from '../context/RasporedContext';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { procitajId } from '../logika/id';
import { opisiStanje } from '../logika/raspored';
import { stilovi } from '../styles/stilovi';

export default function DetaljiIspitaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const router = useRouter();
  const { kolegiji, ispiti, neradni, obrisiIspit } = useRaspored();
  const [brise, setBrise] = useState(false);
  const ispit = ispiti.find((i) => i.id === id);

  if (!ispit) {
    return brise ? null : (
      <Poruka naslov="Ispit nije pronađen" opis="Poveznica je neispravna ili je ispit obrisan." />
    );
  }

  const kolegij = kolegiji.find((k) => k.id === ispit.kolegij_id);

  const praznik = neradni.get(ispit.datum);

  async function obrisi() {
    const potvrdeno = await potvrdi({
      naslov: 'Obrisati ispit?',
      opis: `${kolegij.naziv}, ${ispit.naziv}, ${oblikujDanIDatum(ispit.datum)}`,
      gumb: 'Obriši',
      opasno: true,
    });
    if (!potvrdeno) return;

    setBrise(true);
    if (await obrisiIspit(id)) router.back();
    else setBrise(false);
  }

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <NaslovKolegija kolegij={kolegij} naslov={ispit.naziv} precrtan={Boolean(praznik)}>
        {praznik && <Oznaka vrsta="pogreska">{opisiStanje({ praznik })}</Oznaka>}
      </NaslovKolegija>
      <Radnje uvlaka={UVLAKA.ikona}>
        <Podatak
          ikona="calendar-outline"
          naziv="Datum"
          vrijednost={oblikujDanIDatum(ispit.datum)}
        />
        <Podatak ikona="time-outline" naziv="Vrijeme" vrijednost={oblikujRaspon(ispit)} />
        <Podatak
          ikona="location-outline"
          naziv="Dvorana"
          vrijednost={ispit.dvorana || 'nije upisana'}
        />
      </Radnje>
      <Radnje uvlaka={UVLAKA.ikona}>
        <Radnja
          ikona="create-outline"
          naslov="Uredi ispit"
          vodi
          onPress={() => router.push({ pathname: '/obrasci/ispit', params: { id } })}
        />
        <Radnja
          ikona="trash-outline"
          naslov="Obriši ispit"
          opasan
          disabled={brise}
          onPress={obrisi}
        />
      </Radnje>
    </ScrollView>
  );
}
