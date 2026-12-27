import { Link, useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';
import Plocica from './Plocica';

export default function NaslovKolegija({ kolegij, naslov, precrtan = false, children }) {
  const { colors } = useTheme();

  return (
    <View style={stil.okvir}>
      <View style={stil.red}>
        <Plocica mala boja={kolegij.boja} naziv={kolegij.naziv} />
        <Link
          href={`/kolegiji/${kolegij.id}`}
          accessibilityHint="Otvara kolegij"
          style={[stilovi.tekst, stil.poveznica, { color: colors.prigusen }]}
        >
          {kolegij.naziv}
        </Link>
      </View>
      <Text
        accessibilityRole="header"
        style={[stilovi.veliki, precrtan && stilovi.precrtano, { color: colors.text }]}
      >
        {naslov}
      </Text>
      <View style={stil.oznake}>{children}</View>
    </View>
  );
}

const stil = StyleSheet.create({
  okvir: { gap: 4, paddingBottom: 4 },
  red: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  poveznica: { flex: 1, minHeight: NAJMANJI_DODIR, paddingVertical: 11 },
  oznake: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4 },
});
