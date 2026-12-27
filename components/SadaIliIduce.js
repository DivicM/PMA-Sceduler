import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { rutaPojave } from '../logika/raspored';
import { opisiCekanje, oblikujMinute } from '../logika/sada';
import { nazivVrste } from '../logika/termin';
import { stilovi } from '../styles/stilovi';
import Oznaka from './Oznaka';
import Plocica from './Plocica';

export default function SadaIliIduce({ pojava, kolegij, danas, minuta }) {
  const { colors } = useTheme();
  const traje = pojava.datum === danas && pojava.pocetak <= minuta;
  const proteklo = (minuta - pojava.pocetak) / (pojava.kraj - pojava.pocetak);
  const uvod = traje
    ? `Traje još ${oblikujMinute(pojava.kraj - minuta)}`
    : opisiCekanje(pojava, danas, minuta);
  const vrijeme = oblikujRaspon(pojava);

  return (
    <Link href={rutaPojave(pojava)} asChild>
      <Pressable
        accessibilityHint="Otvara detalje"
        style={StyleSheet.flatten([stil.blok, stilovi.ploha, { backgroundColor: colors.card }])}
      >
        <View style={stil.vrh}>
          <Plocica boja={kolegij.boja} naziv={kolegij.naziv} />
          <View style={stilovi.ispuna}>
            <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
              {[pojava.naziv ?? nazivVrste(pojava.vrsta), pojava.dvorana]
                .filter(Boolean)
                .join(', ')}
            </Text>
            <Text style={[stilovi.naslov, { color: colors.text }]}>{kolegij.naziv}</Text>
          </View>
        </View>
        <View style={stil.stanje}>
          <Oznaka vrsta={traje ? 'uspjeh' : 'naglasak'}>{uvod}</Oznaka>
          <Text style={[stilovi.sitno, stilovi.brojke, { color: colors.prigusen }]}>
            {pojava.datum === danas ? vrijeme : `${oblikujDanIDatum(pojava.datum)}, ${vrijeme}`}
          </Text>
        </View>
        {traje && (
          <View style={[stil.traka, { backgroundColor: colors.segment }]}>
            <View
              style={[
                stil.proteklo,
                { width: `${Math.round(proteklo * 100)}%`, backgroundColor: colors.uspjeh },
              ]}
            />
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const stil = StyleSheet.create({
  blok: { padding: 16, gap: 14 },
  vrh: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stanje: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  traka: { height: 6, borderRadius: 3, overflow: 'hidden' },
  proteklo: { height: '100%', borderRadius: 3 },
});
