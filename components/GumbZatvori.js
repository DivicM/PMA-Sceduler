import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useRouter, useTheme } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function GumbZatvori() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Zatvori"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={stil.gumb}
    >
      <Ionicons name="close" size={26} color={colors.text} />
    </Pressable>
  );
}

const stil = StyleSheet.create({
  gumb: {
    width: NAJMANJI_DODIR,
    height: NAJMANJI_DODIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
