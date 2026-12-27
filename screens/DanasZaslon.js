import { useRouter, useTheme } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import Gumb from '../components/Gumb';
import KarticaPojave from '../components/KarticaPojave';
import Poruka from '../components/Poruka';
import { useRaspored } from '../context/RasporedContext';
import { useSada } from '../hooks/useSada';
import { izDatea, minuteIzDatea, oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { nadiPauze, slozRaspored } from '../logika/raspored';
import { stilovi } from '../styles/stilovi';

export default function DanasZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, termini, iznimke } = useRaspored();
  const sada = useSada();
  const danas = izDatea(sada);
  const minuta = minuteIzDatea(sada);

  if (kolegiji.length === 0) {
    return (
      <Poruka naslov={oblikujDanIDatum(danas)} opis="Raspored je prazan. Prvo dodaj kolegij.">
        <Gumb naslov="Dodaj kolegij" onPress={() => router.push('/obrasci/kolegij')} />
      </Poruka>
    );
  }

  const pojave = slozRaspored({ termini, iznimke, od: danas, doDatuma: danas });
  const pauze = nadiPauze(pojave);

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        {oblikujDanIDatum(danas)}
      </Text>
      {pojave.map((pojava) => (
        <KarticaPojave
          key={pojava.kljuc}
          pojava={pojava}
          kolegij={kolegiji.find(({ id }) => id === pojava.kolegij_id)}
          uTijeku={pojava.pocetak <= minuta && minuta < pojava.kraj}
        />
      ))}
      {pojave.length === 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Danas nema termina.</Text>
      )}
      {pauze.length > 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Pauze: {pauze.map(oblikujRaspon).join(', ')}
        </Text>
      )}
      <Gumb naslov="Dodaj termin" onPress={() => router.push('/obrasci/termin')} />
    </ScrollView>
  );
}
