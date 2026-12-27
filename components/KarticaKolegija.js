import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { stilovi } from '../styles/stilovi';
import GumbOmiljeni from './GumbOmiljeni';
import Plocica from './Plocica';

export default function KarticaKolegija({ kolegij, omiljen, onPromijeniOmiljeni }) {
  const { colors } = useTheme();
  const { id, naziv, profesor, boja } = kolegij;

  return (
    <View style={stil.red}>
      <Link href={`/kolegiji/${id}`} asChild>
        <Pressable
          accessibilityLabel={[naziv, profesor].filter(Boolean).join(', ')}
          accessibilityHint="Otvara detalje kolegija"
          style={stil.sadrzaj}
        >
          <Plocica boja={boja} naziv={naziv} />
          <View style={stilovi.ispuna}>
            {profesor !== '' && (
              <Text style={[stilovi.sitno, { color: colors.prigusen }]}>{profesor}</Text>
            )}
            <Text style={[stilovi.oznaka, { color: colors.text }]}>{naziv}</Text>
          </View>
        </Pressable>
      </Link>
      <GumbOmiljeni naziv={naziv} omiljen={omiljen} onPress={() => onPromijeniOmiljeni(id)} />
    </View>
  );
}

const stil = StyleSheet.create({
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
