import { useTheme } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function OznakaPraznika({ naziv }) {
  const { colors } = useTheme();

  return (
    <Text
      style={[stilovi.oznaka, stil.oznaka, { color: colors.pogreska, borderColor: colors.pogreska }]}
    >
      Neradni dan: {naziv}
    </Text>
  );
}

const stil = StyleSheet.create({
  oznaka: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderRadius: 10,
  },
});
