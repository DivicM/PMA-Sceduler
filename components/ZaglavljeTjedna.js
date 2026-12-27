import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { nazivDana, oblikujDanIDatum } from '../logika/datum';
import { kraticaDana } from '../logika/tjedan';

export const SIRINA_SATI = 26;

export default function ZaglavljeTjedna({ dani, danas, neradni, puniNazivi }) {
  const { colors } = useTheme();

  return (
    <View style={[stil.red, { backgroundColor: colors.background, borderColor: colors.border }]}>
      {dani.map((dan) => {
        const jeDanas = dan === danas;
        const boja = neradni.has(dan) ? colors.pogreska : colors.text;
        return (
          <View
            key={dan}
            accessible
            accessibilityRole="header"
            accessibilityLabel={`${oblikujDanIDatum(dan)}${jeDanas ? ', danas' : ''}`}
            style={stil.dan}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[stil.naziv, { color: jeDanas ? colors.primary : colors.prigusen }]}
            >
              {puniNazivi ? nazivDana(dan) : kraticaDana(dan)}
            </Text>
            <View style={[stil.krug, jeDanas && { backgroundColor: colors.naglasak }]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[stil.broj, { color: jeDanas ? colors.naPrimarnoj : boja }]}
              >
                {Number(dan.slice(8))}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const stil = StyleSheet.create({
  red: { flexDirection: 'row', paddingLeft: SIRINA_SATI, borderBottomWidth: 1 },
  dan: { flex: 1, alignItems: 'center', gap: 2, paddingTop: 4, paddingBottom: 6 },
  naziv: { fontSize: 13, fontWeight: '600' },
  krug: { minWidth: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  broj: { fontSize: 18, fontWeight: '700' },
});
