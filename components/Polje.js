import { useTheme } from 'expo-router';
import { StyleSheet, TextInput } from 'react-native';
import { NAJMANJI_DODIR } from '../styles/stilovi';
import OkvirPolja from './OkvirPolja';

export default function Polje({ oznaka, greska, style, ...svojstva }) {
  const { colors } = useTheme();

  return (
    <OkvirPolja oznaka={oznaka} greska={greska}>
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
          style,
        ]}
        {...svojstva}
      />
    </OkvirPolja>
  );
}

const stil = StyleSheet.create({
  unos: {
    minHeight: NAJMANJI_DODIR,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 10,
    fontSize: 16,
  },
});
