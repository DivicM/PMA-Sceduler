import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { oblikujDanIDatum } from '../logika/datum';
import { opisiIzostanke } from '../logika/izostanci';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import { potvrdi } from './potvrdi';

export default function PopisIzostanaka({ izostanci, dopusteno, onObrisi }) {
  const { colors } = useTheme();
  const { tekst, upozorenje } = opisiIzostanke(izostanci.length, dopusteno);

  async function ukloni({ termin_id, datum }) {
    const potvrdeno = await potvrdi({
      naslov: 'Ukloniti izostanak?',
      opis: oblikujDanIDatum(datum),
      gumb: 'Ukloni',
      opasno: true,
    });
    if (potvrdeno) await onObrisi(termin_id, datum);
  }

  return (
    <View style={stil.popis}>
      <Text accessibilityRole="header" style={[stilovi.oznaka, { color: colors.text }]}>
        {tekst}
      </Text>
      {upozorenje && (
        <Text style={[stilovi.oznaka, { color: colors.pogreska }]}>{upozorenje}</Text>
      )}
      {izostanci.map((izostanak) => (
        <View key={`${izostanak.termin_id}-${izostanak.datum}`} style={stil.red}>
          <Text style={[stilovi.tekst, stil.datum, { color: colors.text }]}>
            {oblikujDanIDatum(izostanak.datum)}
          </Text>
          <Gumb
            naslov="Ukloni"
            accessibilityLabel={`Ukloni izostanak, ${oblikujDanIDatum(izostanak.datum)}`}
            onPress={() => ukloni(izostanak)}
          />
        </View>
      ))}
    </View>
  );
}

const stil = StyleSheet.create({
  popis: { gap: 8 },
  red: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  datum: { flex: 1 },
});
