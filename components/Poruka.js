import { useTheme } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function Poruka({ naslov, opis, children }) {
  const { colors } = useTheme();

  return (
    <ScrollView contentContainerStyle={stilovi.sredina}>
      <Text
        accessibilityRole="header"
        style={[stilovi.naslov, stilovi.sredisnjiTekst, { color: colors.text }]}
      >
        {naslov}
      </Text>
      {opis && (
        <Text style={[stilovi.tekst, stilovi.sredisnjiTekst, { color: colors.prigusen }]}>
          {opis}
        </Text>
      )}
      {children}
    </ScrollView>
  );
}
