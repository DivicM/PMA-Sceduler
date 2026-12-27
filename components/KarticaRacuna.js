import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { oblikujDanIDatum, oblikujVrijeme } from '../logika/datum';
import { oblikujEure, zbrojiStavke } from '../logika/preuzeto';
import { stilovi } from '../styles/stilovi';

export default function KarticaRacuna({ datum, vrijeme, restoran, subvencija, stavke }) {
  const { colors } = useTheme();
  const placeno = Math.max(0, zbrojiStavke(stavke) - subvencija);

  return (
    <View
      accessible
      style={[stil.kartica, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Text style={[stilovi.oznaka, { color: colors.text }]}>
        {`${oblikujDanIDatum(datum)} u ${oblikujVrijeme(vrijeme)}`}
      </Text>
      <Text style={[stilovi.tekst, { color: colors.prigusen }]}>{restoran}</Text>
      {stavke.map(({ naziv, cijena }, i) => (
        <View key={i} style={stil.red}>
          <Text style={[stilovi.tekst, stil.naziv, { color: colors.text }]}>{naziv}</Text>
          <Text style={[stilovi.tekst, { color: colors.text }]}>{oblikujEure(cijena)}</Text>
        </View>
      ))}
      <Text style={[stilovi.oznaka, { color: colors.text }]}>
        {`Plaćeno ${oblikujEure(placeno)}, subvencija ${oblikujEure(subvencija)}`}
      </Text>
    </View>
  );
}

const stil = StyleSheet.create({
  kartica: { padding: 12, borderWidth: 1, borderRadius: 10, gap: 2 },
  red: { flexDirection: 'row', gap: 12 },
  naziv: { flex: 1 },
});
