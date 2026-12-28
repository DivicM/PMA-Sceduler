import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { opisiIzostanke } from '../logika/izostanci';
import { stilovi } from '../styles/stilovi';
import GumbOmiljeni from './GumbOmiljeni';
import Oznaka from './Oznaka';
import Plocica from './Plocica';

export default function KarticaKolegija({ kolegij, omiljen, brojIzostanaka, onPromijeniOmiljeni }) {
  const { colors } = useTheme();
  const { id, naziv, profesor, boja, dopusteni_izostanci } = kolegij;
  const { tekst, prekoraceno } = opisiIzostanke(brojIzostanaka, dopusteni_izostanci);

  return (
    <View style={stil.red}>
      <Link href={`/kolegiji/${id}`} asChild>
        <Pressable
          accessibilityLabel={[naziv, profesor, prekoraceno && tekst].filter(Boolean).join(', ')}
          accessibilityHint="Otvara detalje kolegija"
          style={stil.sadrzaj}
        >
          <Plocica boja={boja} naziv={naziv} />
          <View style={stilovi.ispuna}>
            {profesor !== '' && (
              <Text style={[stilovi.sitno, { color: colors.prigusen }]}>{profesor}</Text>
            )}
            <Text style={[stilovi.oznaka, { color: colors.text }]}>{naziv}</Text>
            {prekoraceno && (
              <View style={stil.oznaka}>
                <Oznaka vrsta="pogreska">{tekst}</Oznaka>
              </View>
            )}
          </View>
        </Pressable>
      </Link>
      <GumbOmiljeni naziv={naziv} omiljen={omiljen} onPress={() => onPromijeniOmiljeni(id)} />
    </View>
  );
}

const stil = StyleSheet.create({
  oznaka: { paddingTop: 6 },
  red: { flexDirection: 'row', alignItems: 'center', paddingRight: 6 },
  sadrzaj: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 68,
    paddingLeft: 16,
    paddingVertical: 10,
  },
});
