import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { nazivDana, oblikujDanIDatum } from '../logika/datum';
import { kraticaDana } from '../logika/tjedan';

export const SIRINA_SATI = 30;

export default function ZaglavljeTjedna({ dani, danas, neradni, puniNazivi }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        stil.red,
        { backgroundColor: colors.background, borderColor: colors.border },
      ]}
    >
      {dani.map((dan) => {
        const jeDanas = dan === danas;
        const boja = neradni.has(dan) ? colors.pogreska : jeDanas ? colors.primary : colors.text;
        return (
          <View
            key={dan}
            accessible
            accessibilityRole="header"
            accessibilityLabel={`${oblikujDanIDatum(dan)}${jeDanas ? ', danas' : ''}`}
            style={[stil.dan, { borderColor: jeDanas ? colors.primary : 'transparent' }]}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[stil.naziv, { color: boja }]}
            >
              {puniNazivi ? nazivDana(dan) : kraticaDana(dan)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[stil.broj, { color: boja }]}>
              {Number(dan.slice(8))}.
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const stil = StyleSheet.create({
  red: { flexDirection: 'row', paddingLeft: SIRINA_SATI, borderBottomWidth: 1 },
  dan: { flex: 1, alignItems: 'center', paddingVertical: 4, borderBottomWidth: 3 },
  naziv: { fontSize: 12, fontWeight: '600' },
  broj: { fontSize: 17, fontWeight: '700' },
});
