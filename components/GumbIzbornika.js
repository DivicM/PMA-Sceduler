import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation, useTheme } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function GumbIzbornika() {
  const navigation = useNavigation();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Otvori izbornik"
      onPress={() => navigation.openDrawer()}
      style={stil.gumb}
    >
      <Ionicons name="menu" size={26} color={colors.text} />
    </Pressable>
  );
}

const stil = StyleSheet.create({
  gumb: {
    minWidth: NAJMANJI_DODIR,
    minHeight: NAJMANJI_DODIR,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
