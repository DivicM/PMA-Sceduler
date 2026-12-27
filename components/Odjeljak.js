import { useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function Odjeljak({ naslov, radnja, children }) {
  const { colors } = useTheme();

  return (
    <View style={stil.odjeljak}>
      <View style={stil.vrh}>
        <Text
          accessibilityRole="header"
          style={[stilovi.naslov, stilovi.ispuna, { color: colors.text }]}
        >
          {naslov}
        </Text>
        {radnja && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={radnja.opis}
            onPress={radnja.onPress}
            style={({ pressed }) => [stil.radnja, pressed && stil.pritisnut]}
          >
            <Text style={[stilovi.oznaka, { color: colors.primary }]}>{radnja.naslov}</Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

const stil = StyleSheet.create({
  odjeljak: { gap: 8, marginTop: 12 },
  vrh: { flexDirection: 'row', alignItems: 'center', minHeight: NAJMANJI_DODIR },
  radnja: {
    minHeight: NAJMANJI_DODIR,
    minWidth: NAJMANJI_DODIR,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  pritisnut: { opacity: 0.6 },
});
