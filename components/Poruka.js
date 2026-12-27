import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { ScrollView, Text } from 'react-native';
import { stilovi } from '../styles/stilovi';

export default function Poruka({ ikona, naslov, opis, children }) {
  const { colors } = useTheme();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={stilovi.sredina}
    >
      {ikona && (
        <Ionicons name={ikona} size={48} color={colors.primary} style={stilovi.sredisnjiTekst} />
      )}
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
