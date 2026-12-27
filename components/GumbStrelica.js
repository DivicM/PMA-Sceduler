import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function GumbStrelica({ smjer, naslov, onPress }) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={naslov}
      onPress={onPress}
      style={stil.gumb}
    >
      <Ionicons name={`chevron-${smjer}`} size={26} color={colors.primary} />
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
