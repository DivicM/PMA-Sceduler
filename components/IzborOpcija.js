import { useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

const NAJVISE_SEGMENATA = 3;

export default function IzborOpcija({ oznaka, opcije, odabrano, onOdaberi }) {
  const { colors } = useTheme();
  const segmenti = opcije.length <= NAJVISE_SEGMENATA && opcije.every(({ boja }) => !boja);
  const podloga = segmenti ? colors.segmentOdabran : colors.naglasak;
  const tekst = segmenti ? colors.text : colors.naPrimarnoj;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={oznaka}
      style={
        segmenti
          ? [stil.segmenti, stilovi.kapsula, { backgroundColor: colors.segment }]
          : stil.oblacici
      }
    >
      {opcije.map(({ vrijednost, naziv, boja }) => {
        const aktivna = vrijednost === odabrano;
        return (
          <Pressable
            key={vrijednost}
            accessibilityRole="radio"
            accessibilityState={{ checked: aktivna }}
            onPress={() => onOdaberi(vrijednost)}
            style={[
              stil.opcija,
              stilovi.kapsula,
              segmenti ? stil.segment : { backgroundColor: colors.card },
              aktivna && { backgroundColor: podloga },
            ]}
          >
            {boja && (
              <View style={[stil.uzorak, { backgroundColor: boja, borderColor: colors.card }]} />
            )}
            <Text
              style={[
                stil.tekst,
                segmenti && stilovi.sredisnjiTekst,
                aktivna && stil.odabran,
                { color: aktivna ? tekst : colors.text },
              ]}
            >
              {naziv}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const stil = StyleSheet.create({
  oblacici: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segmenti: { flexDirection: 'row', flexGrow: 1, padding: 2 },
  opcija: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: NAJMANJI_DODIR,
    paddingHorizontal: 16,
  },
  segment: { flexGrow: 1, flexShrink: 1, justifyContent: 'center', paddingHorizontal: 8 },
  uzorak: { width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  tekst: { fontSize: 16, lineHeight: 21, flexShrink: 1 },
  odabran: { fontWeight: '600' },
});
