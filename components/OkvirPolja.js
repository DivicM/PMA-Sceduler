import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function OkvirPolja({ oznaka, greska, style, children }) {
  const { colors } = useTheme();

  return (
    <View style={[stil.okvir, style]}>
      {oznaka && <Text style={[stilovi.oznaka, { color: colors.text }]}>{oznaka}</Text>}
      {children}
      {greska && (
        <Text accessibilityLiveRegion="polite" style={[stilovi.sitno, { color: colors.pogreska }]}>
          {greska}
        </Text>
      )}
    </View>
  );
}

const stil = StyleSheet.create({ okvir: { gap: 6 } });
