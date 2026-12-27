import { useTheme } from 'expo-router';
import { Text } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function OznakaPraznika({ naziv }) {
  const { colors } = useTheme();

  return (
    <Text style={[stilovi.oznaka, { color: colors.pogreska }]}>Neradni dan: {naziv}</Text>
  );
}
