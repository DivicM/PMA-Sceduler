import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';

export default function GumbOmiljeni({ naziv, omiljen, onPress }) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={`Omiljeni kolegij: ${naziv}`}
      accessibilityState={{ checked: omiljen }}
      onPress={onPress}
      style={stil.gumb}
    >
      <Ionicons
        name={omiljen ? 'heart' : 'heart-outline'}
        size={26}
        color={omiljen ? colors.notification : colors.prigusen}
      />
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
