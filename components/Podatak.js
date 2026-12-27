import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function Podatak({ ikona, naziv, vrijednost }) {
  const { colors } = useTheme();

  return (
    <View accessible accessibilityLabel={`${naziv}: ${vrijednost}`} style={stil.red}>
      <Ionicons name={ikona} size={22} color={colors.prigusen} />
      <Text style={[stilovi.tekst, { color: colors.text }]}>{naziv}</Text>
      <Text style={[stilovi.tekst, stilovi.brojke, stil.vrijednost, { color: colors.prigusen }]}>
        {vrijednost}
      </Text>
    </View>
  );
}

const stil = StyleSheet.create({
  red: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  vrijednost: { flex: 1, textAlign: 'right' },
});
