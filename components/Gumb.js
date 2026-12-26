import { useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function Gumb({ naslov, onemogucen = false, opasan = false, ...svojstva }) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: onemogucen }}
      disabled={onemogucen}
      style={({ pressed }) => [
        stil.gumb,
        { backgroundColor: opasan ? colors.pogreska : colors.primary },
        (pressed || onemogucen) && stil.prigusen,
      ]}
      {...svojstva}
    >
      <Text style={[stil.tekst, { color: colors.naPrimarnoj }]}>{naslov}</Text>
    </Pressable>
  );
}

const stil = StyleSheet.create({
  gumb: {
    minHeight: NAJMANJI_DODIR,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  prigusen: { opacity: 0.6 },
  tekst: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
