import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { oblikujDatum, oblikujRaspon } from '../logika/datum';
import { nazivVrste } from '../logika/termin';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function KarticaPojave({ pojava, kolegij, uTijeku = false }) {
  const { colors } = useTheme();
  const { termin_id, datum, izvorni_datum, vrsta, dvorana, stanje } = pojava;
  const otkazano = stanje === 'otkazano';
  const oznaka = {
    otkazano: 'Otkazano',
    premjesteno:
      datum === izvorni_datum
        ? 'Promijenjeno za ovaj datum'
        : `Premješteno, izvorno ${oblikujDatum(izvorni_datum)}`,
  }[stanje];

  return (
    <Link
      href={{ pathname: '/obrasci/termin', params: { id: termin_id, datum: izvorni_datum } }}
      asChild
    >
      <Pressable
        accessibilityHint="Otkazivanje, premještanje ili uređivanje"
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
          {oblikujRaspon(pojava)}
        </Text>
        <Text style={[stilovi.tekst, otkazano && stil.precrtano, { color: colors.text }]}>
          {kolegij.naziv}
        </Text>
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          {[nazivVrste(vrsta), dvorana].filter(Boolean).join(' · ')}
        </Text>
        {oznaka && (
          <Text style={[stilovi.oznaka, { color: otkazano ? colors.pogreska : colors.primary }]}>
            {oznaka}
          </Text>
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
