import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { kratica } from '../logika/tjedan';

export default function Plocica({ boja, naziv, ikona, mala = false }) {
  const { colors } = useTheme();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[stil.plocica, mala && stil.mala, { backgroundColor: colors.kolegiji[boja] }]}
    >
      {ikona ? (
        <Ionicons name={ikona} size={mala ? 18 : 22} color={colors.naPrimarnoj} />
      ) : (
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={[mala ? stil.sitnaKratica : stil.kratica, { color: colors.naPrimarnoj }]}
        >
          {kratica(naziv)}
        </Text>
      )}
    </View>
  );
}

const stil = StyleSheet.create({
  plocica: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  mala: { width: 32, height: 32, paddingHorizontal: 3, borderRadius: 8 },
  kratica: { fontSize: 15, fontWeight: '700' },
  sitnaKratica: { fontSize: 11, fontWeight: '700' },
});
