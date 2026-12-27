import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function Napomena({ vazna = false, children }) {
  const { colors } = useTheme();
  const boja = vazna ? colors.pogreska : colors.prigusen;

  return (
    <View style={stil.red}>
      <Ionicons
        name={vazna ? 'alert-circle-outline' : 'information-circle-outline'}
        size={20}
        color={boja}
      />
      <Text style={[stilovi.sitno, stilovi.ispuna, { color: boja }]}>{children}</Text>
    </View>
  );
}

const stil = StyleSheet.create({ red: { flexDirection: 'row', gap: 8 } });
