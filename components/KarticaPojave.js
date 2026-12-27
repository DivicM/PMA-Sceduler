import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { oblikujDanIDatum, oblikujVrijeme } from '../logika/datum';
import { opisiStanje, rutaPojave } from '../logika/raspored';
import { nazivVrste } from '../logika/termin';
import { stilovi } from '../styles/stilovi';
import Oznaka from './Oznaka';
import Plocica from './Plocica';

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
  const traje = uTijeku && !otkazano;

  return (
    <Link href={rutaPojave(pojava)} asChild>
      <Pressable accessibilityHint="Otvara detalje" style={stil.red}>
        <Plocica boja={otkazano ? 'siva' : kolegij.boja} naziv={kolegij.naziv} />
        <View style={stilovi.ispuna}>
          {prikaziDatum && (
            <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
              {oblikujDanIDatum(datum)}
            </Text>
          )}
          <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
            {[naziv ?? nazivVrste(vrsta), dvorana].filter(Boolean).join(', ')}
          </Text>
          <Text
            style={[
              stilovi.oznaka,
              otkazano && stilovi.precrtano,
              { color: otkazano ? colors.prigusen : colors.text },
            ]}
          >
            {kolegij.naziv}
          </Text>
          {(oznaka || izostao || traje) && (
            <View style={stil.oznake}>
              {traje && <Oznaka vrsta="uspjeh">Upravo traje</Oznaka>}
              {oznaka && <Oznaka vrsta={otkazano ? 'pogreska' : 'naglasak'}>{oznaka}</Oznaka>}
              {izostao && <Oznaka>Izostanak zabilježen</Oznaka>}
            </View>
          )}
        </View>
        <View style={stil.vrijeme}>
          <Text style={[stilovi.oznaka, stilovi.brojke, { color: colors.text }]}>
            {oblikujVrijeme(pojava.pocetak)}
          </Text>
          <Text style={[stilovi.sitno, stilovi.brojke, { color: colors.prigusen }]}>
            {oblikujVrijeme(pojava.kraj)}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const stil = StyleSheet.create({
  red: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  oznake: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 6 },
  vrijeme: { alignItems: 'flex-end' },
});
