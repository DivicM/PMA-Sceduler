import { Link, useLocalSearchParams, useNavigation, useRouter, useTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import Gumb from '../components/Gumb';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import { useRaspored } from '../context/RasporedContext';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { procitajId } from '../logika/id';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function DetaljiIspitaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, ispiti, obrisiIspit } = useRaspored();
  const [brise, setBrise] = useState(false);
  const ispit = ispiti.find((i) => i.id === id);

  useEffect(() => {
    if (!brise) navigation.setOptions({ title: ispit?.naziv ?? 'Ispit nije pronađen' });
  }, [navigation, ispit?.naziv, brise]);

  if (!ispit) {
    return brise ? null : (
      <Poruka naslov="Ispit nije pronađen" opis="Poveznica je neispravna ili je ispit obrisan." />
    );
  }

  const kolegij = kolegiji.find((k) => k.id === ispit.kolegij_id);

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
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        {ispit.naziv}
      </Text>
      <Link
        href={`/kolegiji/${kolegij.id}`}
        style={[stilovi.tekst, stil.poveznica, { color: colors.primary }]}
      >
        {kolegij.naziv}
      </Link>
      <Text style={[stilovi.tekst, { color: colors.text }]}>{oblikujDanIDatum(ispit.datum)}</Text>
      <Text style={[stilovi.tekst, { color: colors.text }]}>{oblikujRaspon(ispit)}</Text>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Dvorana: {ispit.dvorana || 'nije upisana'}
      </Text>
      <Gumb
        naslov="Uredi ispit"
        onPress={() => router.push({ pathname: '/obrasci/ispit', params: { id } })}
      />
      <Gumb naslov="Obriši ispit" opasan onemogucen={brise} onPress={obrisi} />
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  poveznica: { minHeight: NAJMANJI_DODIR, paddingVertical: 10 },
});
