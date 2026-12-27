import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function Gumb({
  naslov,
  ikona,
  onemogucen = false,
  opasan = false,
  sporedan = false,
  ...svojstva
}) {
  const { colors } = useTheme();
  const istaknut = !opasan && !sporedan;
  const boja = istaknut ? colors.naPrimarnoj : opasan ? colors.pogreska : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: onemogucen }}
      disabled={onemogucen}
      style={({ pressed }) => [
        stil.gumb,
        stilovi.kapsula,
        istaknut
          ? { backgroundColor: colors.naglasak }
          : { backgroundColor: opasan ? colors.pogreskaBlaga : colors.naglasakBlagi },
        pressed && stil.pritisnut,
        onemogucen && stil.onemogucen,
      ]}
      {...svojstva}
    >
      {ikona && <Ionicons name={ikona} size={20} color={boja} />}
      <Text style={[stil.tekst, { color: boja }]}>{naslov}</Text>
    </Pressable>
  );
}

const stil = StyleSheet.create({
  gumb: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    minWidth: NAJMANJI_DODIR,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  pritisnut: { opacity: 0.7 },
  onemogucen: { opacity: 0.45 },
  tekst: { fontSize: 17, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
});
