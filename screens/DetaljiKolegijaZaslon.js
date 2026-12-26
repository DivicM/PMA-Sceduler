import { useLocalSearchParams, useNavigation, useRouter, useTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import GumbOmiljeni from '../components/GumbOmiljeni';
import Poruka from '../components/Poruka';
import { useRaspored } from '../context/RasporedContext';
import { procitajId } from '../logika/id';
import { stilovi } from '../styles/stilovi';

export default function DetaljiKolegijaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, omiljeni, promijeniOmiljeni, obrisiKolegij } = useRaspored();
  const [brise, setBrise] = useState(false);
  const kolegij = kolegiji.find((k) => k.id === id);

  useEffect(() => {
    if (!brise) navigation.setOptions({ title: kolegij?.naziv ?? 'Kolegij nije pronađen' });
  }, [navigation, kolegij?.naziv, brise]);

  if (!kolegij) {
    return brise ? null : (
      <Poruka naslov="Kolegij nije pronađen" opis="Poveznica je neispravna ili je kolegij obrisan." />
    );
  }

  async function obrisi() {
    setBrise(true);
    if (await obrisiKolegij(id)) router.back();
    else setBrise(false);
  }

  const potvrdiBrisanje = () =>
    Alert.alert(
      'Obrisati kolegij?',
      `Kolegij „${kolegij.naziv}” i svi njegovi podaci trajno se brišu.`,
      [
        { text: 'Odustani', style: 'cancel' },
        { text: 'Obriši', style: 'destructive', onPress: obrisi },
      ]
    );

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <View style={stil.zaglavlje}>
        <View style={[stil.boja, { backgroundColor: colors.kolegiji[kolegij.boja] }]} />
        <Text accessibilityRole="header" style={[stilovi.naslov, stil.naziv, { color: colors.text }]}>
          {kolegij.naziv}
        </Text>
        <GumbOmiljeni
          naziv={kolegij.naziv}
          omiljen={omiljeni.includes(id)}
          onPress={() => promijeniOmiljeni(id)}
        />
      </View>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Profesor: {kolegij.profesor || 'nije upisan'}
      </Text>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Dopušteni izostanci: {kolegij.dopusteni_izostanci ?? 'nije zadano'}
      </Text>
      <Gumb
        naslov="Uredi kolegij"
        onPress={() => router.push({ pathname: '/obrasci/kolegij', params: { id } })}
      />
      <Gumb naslov="Obriši kolegij" opasan onemogucen={brise} onPress={potvrdiBrisanje} />
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  zaglavlje: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  boja: { width: 20, height: 20, borderRadius: 10 },
  naziv: { flex: 1 },
});
