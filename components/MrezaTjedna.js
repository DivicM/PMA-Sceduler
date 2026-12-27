import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { rasporediDan, rasponSati } from '../logika/tjedan';
import BlokPojave from './BlokPojave';
import { SIRINA_SATI } from './ZaglavljeTjedna';

const VISINA_SATA = 60;
const RUB = 8;

const visina = (minute) => (minute / 60) * VISINA_SATA;
const postotak = (dio, cijelo) => `${(dio / cijelo) * 100}%`;

export default function MrezaTjedna({ dani, stavke, neradni, danas, minuta }) {
  const { colors } = useTheme();
  const stupci = dani.map((dan) => {
    const stavkeDana = stavke.filter(({ pojava }) => pojava.datum === dan);
    const blokovi = rasporediDan(stavkeDana.map(({ pojava }) => pojava));
    return { dan, stavkeDana, blokovi };
  });
  const { prvi, zadnji } = rasponSati(stupci.flatMap(({ blokovi }) => blokovi));
  const sati = Array.from({ length: zadnji - prvi + 1 }, (_, i) => prvi + i);
  const odVrha = (minute) => RUB + visina(minute - prvi * 60);

  return (
    <View style={[stil.mreza, { height: odVrha(zadnji * 60) + RUB }]}>
      {sati.map((sat) => (
        <View
          key={sat}
          style={[stil.crta, { top: odVrha(sat * 60), backgroundColor: colors.border }]}
        />
      ))}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={stil.sati}
      >
        {sati.map((sat) => (
          <Text
            key={sat}
            maxFontSizeMultiplier={1.2}
            style={[
              stil.sat,
              { top: odVrha(sat * 60) - RUB, color: colors.prigusen },
            ]}
          >
            {String(sat).padStart(2, '0')}
          </Text>
        ))}
      </View>
      {stupci.map(({ dan, stavkeDana, blokovi }) => (
        <View key={dan} style={[stil.stupac, { borderColor: colors.border }]}>
          {neradni.has(dan) && (
            <View style={[stil.neradni, { backgroundColor: colors.pogreska }]} />
          )}
          {stavkeDana.map((stavka, i) => {
            const { pocetak, kraj, stupac, stupaca } = blokovi[i];
            return (
              <BlokPojave
                key={stavka.pojava.kljuc}
                {...stavka}
                polozaj={{
                  top: odVrha(pocetak) + 1,
                  height: visina(kraj - pocetak) - 1,
                  left: postotak(stupac, stupaca),
                  width: postotak(1, stupaca),
                }}
              />
            );
          })}
          {dan === danas && minuta >= prvi * 60 && minuta <= zadnji * 60 && (
            <View
              pointerEvents="none"
              style={[stil.sada, { top: odVrha(minuta) - 1, backgroundColor: colors.pogreska }]}
            />
          )}
        </View>
      ))}
    </View>
  );
}

const stil = StyleSheet.create({
  mreza: { flexDirection: 'row' },
  crta: {
    position: 'absolute',
    left: SIRINA_SATI,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  sati: { width: SIRINA_SATI },
  sat: { position: 'absolute', left: 0, right: 6, fontSize: 12, lineHeight: 16, textAlign: 'right' },
  stupac: { flex: 1, borderLeftWidth: StyleSheet.hairlineWidth },
  neradni: { ...StyleSheet.absoluteFill, opacity: 0.1 },
  sada: { position: 'absolute', left: 0, right: 0, height: 2 },
});
