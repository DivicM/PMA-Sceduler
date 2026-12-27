import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useRouter, useTheme } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function GumbPomocnika() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Pitaj pomoćnika"
      onPress={() => router.push('/razgovor')}
      style={stil.gumb}
    >
      <Ionicons name="chatbubble-ellipses-outline" size={24} color={colors.text} />
    </Pressable>
  );
}

const stil = StyleSheet.create({
  gumb: {
    minWidth: NAJMANJI_DODIR,
    minHeight: NAJMANJI_DODIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
