import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import NaslovKolegija from '../components/NaslovKolegija';
import Oznaka from '../components/Oznaka';
import Podatak from '../components/Podatak';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import Radnje, { Radnja, UVLAKA } from '../components/Radnje';
import { useRaspored } from '../context/RasporedContext';
import { useSada } from '../hooks/useSada';
import { izDatea, oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { procitajId } from '../logika/id';
import { nadiPojavu, opisiStanje } from '../logika/raspored';
import { nazivVrste } from '../logika/termin';
import { stilovi } from '../styles/stilovi';

export default function DogadajZaslon() {
  const parametri = useLocalSearchParams();
  const router = useRouter();
  const raspored = useRaspored();
  const danas = izDatea(useSada());
  const pojava = nadiPojavu(raspored, procitajId(parametri.id), parametri.datum);

  if (!pojava) {
    return (
      <Poruka naslov="Događaj nije pronađen" opis="Termin je obrisan ili mu je promijenjen dan." />
    );
  }

  const {
    kolegiji,
    izostanci,
    spremiIznimku,
    ukloniIznimku,
    otkaziPojavu,
    dodajIzostanak,
    obrisiIzostanak,
  } = raspored;
  const { termin_id, izvorni_datum, datum, dvorana } = pojava;
  const kolegij = kolegiji.find(({ id }) => id === pojava.kolegij_id);
  const otkazano = pojava.stanje === 'otkazano';
  const izostao = izostanci.some(
    (izostanak) => izostanak.termin_id === termin_id && izostanak.datum === izvorni_datum
  );
  const stanje = opisiStanje(pojava);

  const odrziUnatocPrazniku = () =>
    spremiIznimku({
      termin_id,
      izvorni_datum,
      vrsta: 'premjesteno',
      novi_datum: datum,
      novi_pocetak: pojava.pocetak,
      novi_kraj: pojava.kraj,
      nova_dvorana: dvorana,
    });

  async function otkazi() {
    const potvrdeno = await potvrdi({
      naslov: 'Otkazati ovaj termin?',
      opis: `${kolegij.naziv}, ${oblikujDanIDatum(datum)}. Ostali tjedni ostaju isti.`,
      gumb: 'Otkaži termin',
      opasno: true,
    });
    if (potvrdeno) await otkaziPojavu(termin_id, izvorni_datum);
  }

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <NaslovKolegija kolegij={kolegij} naslov={nazivVrste(pojava.vrsta)} precrtan={otkazano}>
        {stanje && <Oznaka vrsta={otkazano ? 'pogreska' : 'naglasak'}>{stanje}</Oznaka>}
        {izostao && <Oznaka>Izostanak zabilježen</Oznaka>}
      </NaslovKolegija>
      <Radnje uvlaka={UVLAKA.ikona}>
        <Podatak ikona="calendar-outline" naziv="Datum" vrijednost={oblikujDanIDatum(datum)} />
        <Podatak ikona="time-outline" naziv="Vrijeme" vrijednost={oblikujRaspon(pojava)} />
        <Podatak ikona="location-outline" naziv="Dvorana" vrijednost={dvorana || 'nije upisana'} />
        <Podatak
          ikona="person-outline"
          naziv="Profesor"
          vrijednost={kolegij.profesor || 'nije upisan'}
        />
      </Radnje>
      <Radnje uvlaka={UVLAKA.ikona}>
        {(izostao || (!otkazano && datum <= danas)) && (
          <Radnja
            ikona={izostao ? 'arrow-undo-outline' : 'person-remove-outline'}
            naslov={izostao ? 'Poništi izostanak' : 'Zabilježi izostanak'}
            onPress={() => (izostao ? obrisiIzostanak : dodajIzostanak)(termin_id, izvorni_datum)}
          />
        )}
        {pojava.praznik && (
          <Radnja
            ikona="checkmark-circle-outline"
            naslov="Nastava se ipak održava"
            opis="Samo za ovaj datum"
            onPress={odrziUnatocPrazniku}
          />
        )}
        {stanje && !pojava.praznik && (
          <Radnja
            ikona="refresh-outline"
            naslov={otkazano ? 'Poništi otkazivanje' : 'Vrati na redovni termin'}
            onPress={() => ukloniIznimku(termin_id, izvorni_datum)}
          />
        )}
        <Radnja
          ikona="swap-horizontal-outline"
          naslov="Premjesti ili promijeni dvoranu"
          opis="Samo za ovaj datum"
          vodi
          onPress={() =>
            router.push({
              pathname: '/obrasci/termin',
              params: { id: termin_id, datum: izvorni_datum },
            })
          }
        />
        <Radnja
          ikona="create-outline"
          naslov="Uredi sve tjedne"
          vodi
          onPress={() => router.push({ pathname: '/obrasci/termin', params: { id: termin_id } })}
        />
        {!otkazano && (
          <Radnja
            ikona="close-circle-outline"
            naslov="Otkaži ovaj termin"
            opasan
            onPress={otkazi}
          />
        )}
      </Radnje>
    </ScrollView>
  );
}
