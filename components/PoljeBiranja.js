import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useTheme } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import {
  izDatea,
  minuteIzDatea,
  minuteUDate,
  oblikujDanIDatum,
  oblikujVrijeme,
  uDate,
} from '../logika/datum';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';
import OkvirPolja from './OkvirPolja';

const NACINI = {
  date: { uPrikaz: uDate, izPrikaza: izDatea, oblikuj: oblikujDanIDatum },
  time: { uPrikaz: minuteUDate, izPrikaza: minuteIzDatea, oblikuj: oblikujVrijeme },
};

export default function PoljeBiranja({ oznaka, nacin, vrijednost, pocetna, onPromijeni, greska }) {
  const { colors, dark } = useTheme();
  const { uPrikaz, izPrikaza, oblikuj } = NACINI[nacin];
  const prazno = vrijednost === null;
  const naAndroidu = Platform.OS === 'android';
  const ispis = prazno ? 'Odaberi' : oblikuj(vrijednost);
  const biranje = {
    mode: nacin,
    value: uPrikaz(vrijednost ?? pocetna),
    onValueChange: (_, date) => onPromijeni(izPrikaza(date)),
  };

  return (
    <OkvirPolja oznaka={oznaka} greska={greska}>
      {!naAndroidu && !prazno ? (
        <DateTimePicker
          {...biranje}
          accessibilityLabel={oznaka}
          display="compact"
          locale="hr-HR"
          themeVariant={dark ? 'dark' : 'light'}
          accentColor={colors.primary}
          style={stil.izbornik}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${oznaka}: ${ispis}`}
          onPress={() =>
            naAndroidu
              ? DateTimePickerAndroid.open({ ...biranje, is24Hour: true, firstDayOfWeek: 1 })
              : onPromijeni(pocetna)
          }
          style={[stil.gumb, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[stilovi.tekst, { color: colors.text }]}>{ispis}</Text>
        </Pressable>
      )}
    </OkvirPolja>
  );
}

const stil = StyleSheet.create({
  izbornik: { alignSelf: 'flex-start', minHeight: NAJMANJI_DODIR },
  gumb: {
    minHeight: NAJMANJI_DODIR,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
});
