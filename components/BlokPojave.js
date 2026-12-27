import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { opisiStanje, rutaPojave } from '../logika/raspored';
import { nazivVrste } from '../logika/termin';
import { kratica } from '../logika/tjedan';

const KRATKE_VRSTE = { predavanje: 'Pred.', vjezbe: 'Vježbe', ispit: 'Ispit' };
const KRATKA_STANJA = { otkazano: 'Otkazano', premjesteno: 'Promjena' };

export default function BlokPojave({ pojava, kolegij, izostao, polozaj }) {
  const { colors } = useTheme();
  const boja = colors.kolegiji[kolegij.boja];
  const otkazano = pojava.stanje === 'otkazano';
  const oznaka = KRATKA_STANJA[pojava.stanje] ?? (izostao ? 'Izostanak' : null);
  const opis = [
    kolegij.naziv,
    pojava.naziv ?? nazivVrste(pojava.vrsta),
    oblikujDanIDatum(pojava.datum),
    oblikujRaspon(pojava),
    pojava.dvorana && `dvorana ${pojava.dvorana}`,
    opisiStanje(pojava),
    izostao && 'Izostanak zabilježen',
  ];

  return (
    <Link href={rutaPojave(pojava)} asChild>
      <Pressable
        accessibilityLabel={opis.filter(Boolean).join(', ')}
        accessibilityHint="Otvara detalje"
        style={StyleSheet.flatten([
          stil.blok,
          polozaj,
          { backgroundColor: colors.card, borderColor: boja },
          pojava.vrsta === 'ispit' && stil.ispit,
          otkazano && stil.otkazano,
        ])}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[stil.naziv, otkazano && stil.precrtano, { color: colors.text }]}
        >
          {kratica(kolegij.naziv)}
        </Text>
        {oznaka && (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
            style={[
              stil.tekst,
              stil.oznaka,
              { color: pojava.stanje === 'premjesteno' ? colors.primary : colors.pogreska },
            ]}
          >
            {oznaka}
          </Text>
        )}
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[stil.tekst, { color: colors.text }]}
        >
          {KRATKE_VRSTE[pojava.vrsta]}
        </Text>
        <Text
          numberOfLines={2}
          maxFontSizeMultiplier={1.2}
          style={[stil.tekst, { color: colors.prigusen }]}
        >
          {pojava.dvorana}
        </Text>
      </Pressable>
    </Link>
  );
}

const stil = StyleSheet.create({
  blok: {
    position: 'absolute',
    overflow: 'hidden',
    paddingHorizontal: 3,
    paddingVertical: 2,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 6,
  },
  ispit: { borderWidth: 2, borderLeftWidth: 4 },
  otkazano: { borderStyle: 'dashed' },
  naziv: { fontSize: 13, lineHeight: 17, fontWeight: '700' },
  tekst: { fontSize: 11, lineHeight: 15 },
  oznaka: { fontWeight: '700' },
  precrtano: { textDecorationLine: 'line-through' },
});
