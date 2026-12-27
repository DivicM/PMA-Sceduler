import { useTheme } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import GumbStrelica from '../components/GumbStrelica';
import Poruka from '../components/Poruka';
import { usePraznici } from '../hooks/usePraznici';
import { nazivDana, oblikujDatum } from '../logika/datum';
import { stilovi } from '../styles/stilovi';

function RedPraznika({ datum, naziv, prvi, zadnji }) {
  const { colors } = useTheme();

  return (
    <View
      accessible
      style={[
        stil.red,
        { backgroundColor: colors.card, borderColor: colors.border },
        prvi && stil.prvi,
        zadnji && stil.zadnji,
      ]}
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
        renderItem={({ item, index }) => (
          <RedPraznika {...item} prvi={index === 0} zadnji={index === praznici.length - 1} />
        )}
        contentContainerStyle={stil.popis}
        ListHeaderComponent={
          kopija && (
            <View style={stil.kopija}>
              <Text style={[stilovi.tekst, { color: colors.text }]}>
                Prikazani su podaci spremljeni {oblikujDatum(kopija.spremljeno)} {kopija.razlog}
              </Text>
              <Gumb naslov="Pokušaj ponovno" sporedan onPress={pokusajPonovno} />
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
        <GumbStrelica
          smjer="back"
          naslov="Prethodna godina"
          onPress={() => setGodina(godina - 1)}
        />
        <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
          {godina}.
        </Text>
        <GumbStrelica
          smjer="forward"
          naslov="Sljedeća godina"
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  popis: { padding: 16, paddingBottom: 32 },
  kopija: { gap: 8, marginBottom: 12 },
  red: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderCurve: 'continuous',
  },
  prvi: { borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  zadnji: { borderBottomLeftRadius: 26, borderBottomRightRadius: 26, borderBottomWidth: 0 },
});
