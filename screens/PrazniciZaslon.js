import { useTheme } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import Poruka from '../components/Poruka';
import { usePraznici } from '../hooks/usePraznici';
import { nazivDana, oblikujDatum } from '../logika/datum';
import { stilovi } from '../styles/stilovi';

function RedPraznika({ datum, naziv }) {
  const { colors } = useTheme();

  return (
    <View
      accessible
      style={[stil.red, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Text style={[stilovi.oznaka, { color: colors.text }]}>{naziv}</Text>
      <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
        {nazivDana(datum)}, {oblikujDatum(datum)}
      </Text>
    </View>
  );
}

export default function PrazniciZaslon() {
  const { colors } = useTheme();
  const [godina, setGodina] = useState(() => new Date().getFullYear());
  const { ucitava, greska, praznici, kopija, pokusajPonovno } = usePraznici(godina);

  const prikaziSadrzaj = () => {
    if (ucitava) {
      return (
        <Poruka naslov="Učitavanje praznika">
          <ActivityIndicator size="large" color={colors.primary} />
        </Poruka>
      );
    }

    if (greska) {
      return (
        <Poruka naslov="Praznici se ne mogu dohvatiti" opis={greska}>
          <Gumb naslov="Pokušaj ponovno" onPress={pokusajPonovno} />
        </Poruka>
      );
    }

    return (
      <FlatList
        data={praznici}
        keyExtractor={({ datum }) => datum}
        renderItem={({ item }) => <RedPraznika {...item} />}
        contentContainerStyle={stilovi.sadrzaj}
        ListHeaderComponent={
          kopija && (
            <View style={stil.kopija}>
              <Text style={[stilovi.tekst, { color: colors.text }]}>
                Prikazani su podaci spremljeni {oblikujDatum(kopija.spremljeno)} {kopija.razlog}
              </Text>
              <Gumb naslov="Pokušaj ponovno" onPress={pokusajPonovno} />
            </View>
          )
        }
        ListEmptyComponent={
          <Text style={[stilovi.tekst, stilovi.sredisnjiTekst, { color: colors.prigusen }]}>
            Za ovu godinu nema praznika.
          </Text>
        }
      />
    );
  };

  return (
    <View style={stilovi.ispuna}>
      <View style={stil.godine}>
        <Gumb
          naslov="Prethodna"
          accessibilityLabel="Prethodna godina"
          onPress={() => setGodina(godina - 1)}
        />
        <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
          {godina}.
        </Text>
        <Gumb
          naslov="Sljedeća"
          accessibilityLabel="Sljedeća godina"
          onPress={() => setGodina(godina + 1)}
        />
      </View>
      {prikaziSadrzaj()}
    </View>
  );
}

const stil = StyleSheet.create({
  godine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  kopija: { gap: 8 },
  red: { paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderRadius: 10 },
});
