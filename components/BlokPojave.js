import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { opisiStanje, rutaPojave } from '../logika/raspored';
import { nazivVrste } from '../logika/termin';
import { kratica } from '../logika/tjedan';
import { stilovi } from '../styles/stilovi';

const KRATKE_VRSTE = { predavanje: 'Pred.', vjezbe: 'Vježbe', ispit: 'Ispit' };
const KRATKA_STANJA = { otkazano: 'Otkazano', premjesteno: 'Promjena' };

function izgled(pojava, boja, colors) {
  if (pojava.stanje === 'otkazano') {
    return { podloga: 'transparent', rub: colors.border, tekst: colors.prigusen };
  }
  if (pojava.vrsta === 'ispit') {
    return {
      podloga: colors.kolegiji[boja],
      rub: colors.kolegiji[boja],
      tekst: colors.naPrimarnoj,
    };
  }
  return { podloga: colors.markeri[boja], rub: `${colors.kolegiji[boja]}66`, tekst: colors.text };
}

export default function BlokPojave({ pojava, kolegij, izostao, polozaj }) {
  const { colors } = useTheme();
  const { podloga, rub, tekst } = izgled(pojava, kolegij.boja, colors);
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
          { backgroundColor: podloga, borderColor: rub },
        ])}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[stil.naziv, otkazano && stilovi.precrtano, { color: tekst }]}
        >
          {kratica(kolegij.naziv)}
        </Text>
        {oznaka && (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
            style={[stil.tekst, stil.oznaka, { color: otkazano ? colors.pogreska : tekst }]}
          >
            {oznaka}
          </Text>
        )}
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[stil.tekst, { color: tekst }]}>
          {KRATKE_VRSTE[pojava.vrsta]}
        </Text>
        <Text numberOfLines={2} maxFontSizeMultiplier={1.2} style={[stil.tekst, { color: tekst }]}>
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
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderWidth: 1,
    borderRadius: 8,
    borderCurve: 'continuous',
  },
  naziv: { fontSize: 15, lineHeight: 19, fontWeight: '700' },
  tekst: { fontSize: 12, lineHeight: 15 },
  oznaka: { fontSize: 11, fontWeight: '700' },
});
