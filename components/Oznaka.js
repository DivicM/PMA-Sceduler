import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';

const VRSTE = {
  naglasak: ['primary', 'naglasakBlagi'],
  uspjeh: ['uspjeh', 'uspjehBlagi'],
  pogreska: ['pogreska', 'pogreskaBlaga'],
  mirna: ['prigusen', 'segment'],
};

export default function Oznaka({ vrsta = 'mirna', children }) {
  const { colors } = useTheme();
  const [tekst, podloga] = VRSTE[vrsta];

  return (
    <View style={[stil.oznaka, stilovi.kapsula, { backgroundColor: colors[podloga] }]}>
      <Text style={[stil.tekst, stilovi.brojke, { color: colors[tekst] }]}>{children}</Text>
    </View>
  );
}

const stil = StyleSheet.create({
  oznaka: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3 },
  tekst: { fontSize: 14, lineHeight: 19, fontWeight: '600' },
});
