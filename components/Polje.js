import { useTheme } from 'expo-router';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function Polje({ oznaka, greska, ...svojstva }) {
  const { colors } = useTheme();

  return (
    <View style={stil.polje}>
      <Text style={[stilovi.oznaka, { color: colors.text }]}>{oznaka}</Text>
      <TextInput
        accessibilityLabel={greska ? `${oznaka}. ${greska}` : oznaka}
        inputAccessoryViewButtonLabel="Gotovo"
        placeholderTextColor={colors.prigusen}
        style={[
          stil.unos,
          {
            color: colors.text,
            backgroundColor: colors.card,
            borderColor: greska ? colors.pogreska : colors.border,
          },
        ]}
        {...svojstva}
      />
      {greska && (
        <Text accessibilityLiveRegion="polite" style={[stilovi.tekst, { color: colors.pogreska }]}>
          {greska}
        </Text>
      )}
    </View>
  );
}

const stil = StyleSheet.create({
  polje: { gap: 6 },
  unos: {
    minHeight: NAJMANJI_DODIR,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 10,
    fontSize: 16,
  },
});
