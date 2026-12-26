import { useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function IzborOpcija({ oznaka, opcije, odabrano, onOdaberi }) {
  const { colors } = useTheme();

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={oznaka} style={stil.red}>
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
              {
                backgroundColor: aktivna ? colors.primary : colors.card,
                borderColor: aktivna ? colors.primary : colors.border,
              },
            ]}
          >
            {boja && (
              <View style={[stil.uzorak, { backgroundColor: boja, borderColor: colors.card }]} />
            )}
            <Text style={[stil.tekst, { color: aktivna ? colors.naPrimarnoj : colors.text }]}>
              {naziv}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const stil = StyleSheet.create({
  red: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcija: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: NAJMANJI_DODIR,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
  uzorak: { width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  tekst: { fontSize: 16, flexShrink: 1 },
});
