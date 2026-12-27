import { Link, useLocalSearchParams, useRouter, useTheme } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import Gumb from '../components/Gumb';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import { useRaspored } from '../context/RasporedContext';
import { useSada } from '../hooks/useSada';
import { izDatea, oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { procitajId } from '../logika/id';
import { nadiPojavu, opisiStanje } from '../logika/raspored';
import { nazivVrste } from '../logika/termin';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function DogadajZaslon() {
  const parametri = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();
  const raspored = useRaspored();
  const danas = izDatea(useSada());
  const pojava = nadiPojavu(raspored, procitajId(parametri.id), parametri.datum);

  if (!pojava) {
    return (
      <Poruka naslov="Događaj nije pronađen" opis="Termin je obrisan ili mu je promijenjen dan." />
    );
  }

  const { kolegiji, izostanci, ukloniIznimku, otkaziPojavu, dodajIzostanak, obrisiIzostanak } =
    raspored;
  const { termin_id, izvorni_datum, datum, dvorana } = pojava;
  const kolegij = kolegiji.find(({ id }) => id === pojava.kolegij_id);
  const otkazano = pojava.stanje === 'otkazano';
  const izostao = izostanci.some(
    (izostanak) => izostanak.termin_id === termin_id && izostanak.datum === izvorni_datum
  );
  const stanje = opisiStanje(pojava);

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
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        {nazivVrste(pojava.vrsta)}
      </Text>
      <Link
        href={`/kolegiji/${kolegij.id}`}
        style={[stilovi.oznaka, stil.poveznica, { color: colors.primary }]}
      >
        {kolegij.naziv}
      </Link>
      {stanje && (
        <Text style={[stilovi.oznaka, { color: otkazano ? colors.pogreska : colors.primary }]}>
          {stanje}
        </Text>
      )}
      <Text style={[stilovi.tekst, { color: colors.text }]}>{oblikujDanIDatum(datum)}</Text>
      <Text style={[stilovi.tekst, { color: colors.text }]}>{oblikujRaspon(pojava)}</Text>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Dvorana: {dvorana || 'nije upisana'}
      </Text>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Profesor: {kolegij.profesor || 'nije upisan'}
      </Text>
      {izostao && (
        <Text style={[stilovi.oznaka, { color: colors.pogreska }]}>Izostanak zabilježen</Text>
      )}
      {(izostao || (!otkazano && datum <= danas)) && (
        <Gumb
          naslov={izostao ? 'Poništi izostanak' : 'Zabilježi izostanak'}
          onPress={() => (izostao ? obrisiIzostanak : dodajIzostanak)(termin_id, izvorni_datum)}
        />
      )}
      {stanje && (
        <Gumb
          naslov={otkazano ? 'Poništi otkazivanje' : 'Vrati na redovni termin'}
          onPress={() => ukloniIznimku(termin_id, izvorni_datum)}
        />
      )}
      <Gumb
        naslov="Premjesti ili promijeni dvoranu"
        onPress={() =>
          router.push({
            pathname: '/obrasci/termin',
            params: { id: termin_id, datum: izvorni_datum },
          })
        }
      />
      <Gumb
        naslov="Uredi sve tjedne"
        onPress={() => router.push({ pathname: '/obrasci/termin', params: { id: termin_id } })}
      />
      {!otkazano && <Gumb naslov="Otkaži ovaj termin" opasan onPress={otkazi} />}
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  poveznica: { minHeight: NAJMANJI_DODIR, paddingVertical: 10 },
});
