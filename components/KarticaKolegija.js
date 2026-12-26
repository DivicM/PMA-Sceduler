import { Link, useTheme } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';
import GumbOmiljeni from './GumbOmiljeni';

export default function KarticaKolegija({ kolegij, omiljen, onPromijeniOmiljeni }) {
  const { colors } = useTheme();
  const { id, naziv, profesor, boja } = kolegij;

  return (
    <View
      style={[
        stil.kartica,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderLeftColor: colors.kolegiji[boja],
        },
      ]}
    >
      <Link href={`/kolegiji/${id}`} asChild>
        <Pressable accessibilityHint="Otvara detalje kolegija" style={stil.sadrzaj}>
          <Text style={[stilovi.tekst, stil.naziv, { color: colors.text }]}>{naziv}</Text>
          {profesor !== '' && (
            <Text style={[stilovi.tekst, { color: colors.prigusen }]}>{profesor}</Text>
          )}
        </Pressable>
      </Link>
      <GumbOmiljeni naziv={naziv} omiljen={omiljen} onPress={() => onPromijeniOmiljeni(id)} />
    </View>
  );
}

const stil = StyleSheet.create({
  kartica: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 4,
    borderWidth: 1,
    borderLeftWidth: 8,
    borderRadius: 10,
  },
  sadrzaj: {
    flex: 1,
    minHeight: NAJMANJI_DODIR,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  naziv: { fontWeight: '600' },
});
