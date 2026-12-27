import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { oblikujDanIDatum, oblikujVrijeme } from '../logika/datum';
import { oblikujEure, zbrojiStavke } from '../logika/preuzeto';
import { stilovi } from '../styles/stilovi';

export default function KarticaRacuna({ datum, vrijeme, restoran, subvencija, stavke }) {
  const { colors } = useTheme();
  const placeno = Math.max(0, zbrojiStavke(stavke) - subvencija);
  const redovi = [
    ...stavke.map(({ naziv, cijena }) => [naziv, oblikujEure(cijena)]),
    ['Subvencija', `−${oblikujEure(subvencija)}`],
  ];

  return (
    <View accessible style={stil.racun}>
      <Text style={[stilovi.sitno, stilovi.brojke, { color: colors.prigusen }]}>
        {`${restoran}, ${oblikujVrijeme(vrijeme)}`}
      </Text>
      <View style={stil.red}>
        <Text style={[stilovi.oznaka, stilovi.ispuna, { color: colors.text }]}>
          {oblikujDanIDatum(datum)}
        </Text>
        <Text style={[stilovi.oznaka, stilovi.brojke, { color: colors.text }]}>
          {oblikujEure(placeno)}
        </Text>
      </View>
      <View style={stil.stavke}>
        {redovi.map(([naziv, iznos], i) => (
          <View key={i} style={stil.red}>
            <Text style={[stilovi.sitno, stilovi.ispuna, { color: colors.prigusen }]}>{naziv}</Text>
            <Text style={[stilovi.sitno, stilovi.brojke, { color: colors.prigusen }]}>{iznos}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const stil = StyleSheet.create({
  racun: { padding: 16 },
  red: { flexDirection: 'row', gap: 12 },
  stavke: { marginTop: 8 },
});
