import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { opisiStanje, rutaPojave } from '../logika/raspored';
import { nazivVrste } from '../logika/termin';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function KarticaPojave({
  pojava,
  kolegij,
  uTijeku = false,
  izostao = false,
  prikaziDatum = false,
}) {
  const { colors } = useTheme();
  const { naziv, datum, vrsta, dvorana } = pojava;
  const otkazano = pojava.stanje === 'otkazano';
  const oznaka = opisiStanje(pojava);

  return (
    <Link href={rutaPojave(pojava)} asChild>
      <Pressable
        accessibilityHint="Otvara detalje"
        style={StyleSheet.flatten([
          stil.kartica,
          {
            backgroundColor: colors.card,
            borderColor: uTijeku ? colors.primary : colors.border,
            borderLeftColor: colors.kolegiji[kolegij.boja],
          },
        ])}
      >
        <Text style={[stilovi.oznaka, otkazano && stil.precrtano, { color: colors.text }]}>
          {prikaziDatum && `${oblikujDanIDatum(datum)}, `}
          {oblikujRaspon(pojava)}
        </Text>
        <Text style={[stilovi.tekst, otkazano && stil.precrtano, { color: colors.text }]}>
          {kolegij.naziv}
        </Text>
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          {[naziv ?? nazivVrste(vrsta), dvorana].filter(Boolean).join(' · ')}
        </Text>
        {oznaka && (
          <Text style={[stilovi.oznaka, { color: otkazano ? colors.pogreska : colors.primary }]}>
            {oznaka}
          </Text>
        )}
        {izostao && (
          <Text style={[stilovi.oznaka, { color: colors.pogreska }]}>Izostanak zabilježen</Text>
        )}
        {uTijeku && !otkazano && (
          <Text style={[stilovi.oznaka, { color: colors.primary }]}>Upravo traje</Text>
        )}
      </Pressable>
    </Link>
  );
}

const stil = StyleSheet.create({
  kartica: {
    minHeight: NAJMANJI_DODIR,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderLeftWidth: 8,
    borderRadius: 10,
  },
  precrtano: { textDecorationLine: 'line-through' },
});
