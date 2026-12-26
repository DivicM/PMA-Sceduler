import { useRouter, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function GumbDanas() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Otvori zaslon Danas"
      onPress={() => router.dismissTo('/')}
      style={stil.gumb}
    >
      <Text maxFontSizeMultiplier={1.4} style={[stil.tekst, { color: colors.primary }]}>
        Danas
      </Text>
    </Pressable>
  );
}

const stil = StyleSheet.create({
  gumb: {
    minWidth: NAJMANJI_DODIR,
    minHeight: NAJMANJI_DODIR,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tekst: { fontSize: 16, fontWeight: '600' },
});
