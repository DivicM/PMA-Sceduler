import { useTheme } from 'expo-router';
import { StyleSheet, TextInput } from 'react-native';
import { stilovi } from '../styles/stilovi';
import OkvirPolja from './OkvirPolja';

export default function Polje({ oznaka, bezNatpisa = false, greska, style, ...svojstva }) {
  const { colors } = useTheme();

  return (
    <OkvirPolja oznaka={bezNatpisa ? null : oznaka} greska={greska}>
      <TextInput
        accessibilityLabel={greska ? `${oznaka}. ${greska}` : oznaka}
        inputAccessoryViewButtonLabel="Gotovo"
        placeholderTextColor={colors.prigusen}
        style={[
          stil.unos,
          stilovi.polje,
          {
            color: colors.text,
            backgroundColor: colors.card,
            borderColor: greska ? colors.pogreska : colors.card,
          },
          style,
        ]}
        {...svojstva}
      />
    </OkvirPolja>
  );
}

const stil = StyleSheet.create({
  unos: {
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    fontSize: 17,
  },
});
