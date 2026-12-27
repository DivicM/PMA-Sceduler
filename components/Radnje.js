import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { Children } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';
import Plocica from './Plocica';

export function Radnja({
  ikona,
  boja,
  naslov,
  opis,
  opasan = false,
  vodi = false,
  desno,
  ...svojstva
}) {
  const { colors } = useTheme();
  const bojaTeksta = opasan ? colors.pogreska : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [stil.radnja, pressed && { backgroundColor: colors.segment }]}
      {...svojstva}
    >
      {boja && <Plocica mala boja={boja} ikona={ikona} />}
      {ikona && !boja && (
        <Ionicons name={ikona} size={22} color={opasan ? bojaTeksta : colors.prigusen} />
      )}
      <View style={stilovi.ispuna}>
        <Text style={[stilovi.tekst, { color: bojaTeksta }]}>{naslov}</Text>
        {opis && <Text style={[stilovi.sitno, { color: colors.prigusen }]}>{opis}</Text>}
      </View>
      {desno && <Text style={[stilovi.oznaka, { color: colors.primary }]}>{desno}</Text>}
      {vodi && <Ionicons name="chevron-forward" size={18} color={colors.prigusen} />}
    </Pressable>
  );
}

export const UVLAKA = { tekst: 16, ikona: 52, mala: 62, plocica: 72 };

export default function Radnje({ uvlaka = UVLAKA.tekst, children }) {
  const { colors } = useTheme();

  return (
    <View style={[stil.popis, stilovi.ploha, { backgroundColor: colors.card }]}>
      {Children.toArray(children).map((dijete, i) => (
        <View key={dijete.key}>
          {i > 0 && (
            <View style={[stil.crta, { marginLeft: uvlaka, backgroundColor: colors.border }]} />
          )}
          {dijete}
        </View>
      ))}
    </View>
  );
}

const stil = StyleSheet.create({
  popis: { overflow: 'hidden' },
  crta: { height: StyleSheet.hairlineWidth },
  radnja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 54,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});
