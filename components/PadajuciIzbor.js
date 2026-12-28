import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';
import OkvirPolja from './OkvirPolja';

export default function PadajuciIzbor({
  oznaka,
  opcije,
  odabrano,
  onOdaberi,
  greska,
  premaGore = false,
  onOtvoren,
}) {
  const { colors } = useTheme();
  const [otvoren, setOtvoren] = useState(false);
  const odabrana = opcije.find(({ vrijednost }) => vrijednost === odabrano);
  const ispis = odabrana?.naziv ?? 'Odaberi';

  function prikazi(vidljiv) {
    Keyboard.dismiss();
    setOtvoren(vidljiv);
    onOtvoren?.(vidljiv);
  }

  function odaberi(vrijednost) {
    prikazi(false);
    onOdaberi(vrijednost);
  }

  return (
    <OkvirPolja oznaka={oznaka} greska={greska} style={otvoren && stil.iznad}>
      <View>
        {otvoren && (
          <Pressable
            accessible={false}
            testID="zatvori-izbor"
            onPress={() => prikazi(false)}
            style={stil.pozadina}
          />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[`${oznaka}: ${ispis}`, greska].filter(Boolean).join('. ')}
          accessibilityState={{ expanded: otvoren }}
          onPress={() => prikazi(!otvoren)}
          style={[
            stil.red,
            stil.polje,
            stilovi.polje,
            {
              backgroundColor: colors.card,
              borderColor: greska ? colors.pogreska : otvoren ? colors.primary : colors.card,
            },
          ]}
        >
          <Uzorak boja={odabrana?.boja} />
          <Text
            style={[
              stilovi.tekst,
              stilovi.ispuna,
              { color: odabrana ? colors.text : colors.prigusen },
            ]}
          >
            {ispis}
          </Text>
          <Ionicons
            name={otvoren ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.prigusen}
          />
        </Pressable>
        {otvoren && (
          <ScrollView
            nestedScrollEnabled
            accessibilityRole="radiogroup"
            accessibilityLabel={oznaka}
            keyboardShouldPersistTaps="handled"
            style={[
              stil.popis,
              premaGore ? stil.gore : stil.dolje,
              stilovi.polje,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {opcije.map(({ vrijednost, naziv, boja }, redni) => {
              const aktivna = vrijednost === odabrano;
              return (
                <Pressable
                  key={vrijednost}
                  accessibilityRole="radio"
                  accessibilityLabel={naziv}
                  accessibilityState={{ checked: aktivna }}
                  onPress={() => odaberi(vrijednost)}
                  style={({ pressed }) => [
                    stil.red,
                    redni > 0 && [stil.crta, { borderTopColor: colors.border }],
                    pressed && { backgroundColor: colors.segment },
                  ]}
                >
                  <Uzorak boja={boja} />
                  <Text
                    style={[
                      aktivna ? stilovi.oznaka : stilovi.tekst,
                      stilovi.ispuna,
                      { color: colors.text },
                    ]}
                  >
                    {naziv}
                  </Text>
                  {aktivna && <Ionicons name="checkmark" size={20} color={colors.primary} />}
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>
    </OkvirPolja>
  );
}

function Uzorak({ boja }) {
  return boja ? <View style={[stil.uzorak, { backgroundColor: boja }]} /> : null;
}

const stil = StyleSheet.create({
  iznad: { zIndex: 1 },
  pozadina: { position: 'absolute', top: -3000, bottom: -3000, left: -1000, right: -1000 },
  polje: { borderWidth: 1 },
  popis: {
    position: 'absolute',
    left: 0,
    right: 0,
    maxHeight: 320,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
  },
  dolje: { top: '100%', marginTop: 6 },
  gore: { bottom: '100%', marginBottom: 6 },
  red: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  crta: { borderTopWidth: StyleSheet.hairlineWidth },
  uzorak: { width: 16, height: 16, borderRadius: 8 },
});
