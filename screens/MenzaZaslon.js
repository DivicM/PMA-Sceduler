import { useRouter, useTheme } from 'expo-router';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import KarticaRacuna from '../components/KarticaRacuna';
import Poruka from '../components/Poruka';
import { usePostavke } from '../context/PostavkeContext';
import { useMenza } from '../hooks/useMenza';
import { oblikujDatum } from '../logika/datum';
import { oblikujEure } from '../logika/preuzeto';
import { stilovi } from '../styles/stilovi';

export default function MenzaZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const { racun } = usePostavke();
  const { menza, preuzeto, izKopije, greska, ucitava, osvjezi } = useMenza(racun?.adresa);

  if (!racun) {
    return (
      <Poruka naslov="Stanje na X-ici" opis="Za demo stanje prijavi se AAI@EduHr adresom.">
        <Gumb naslov="Otvori prijavu" onPress={() => router.navigate('/racun')} />
      </Poruka>
    );
  }

  if (!menza) {
    return ucitava ? (
      <Poruka naslov="Učitavanje stanja">
        <ActivityIndicator size="large" color={colors.primary} />
      </Poruka>
    ) : (
      <Poruka naslov="Stanje se ne može učitati" opis={greska}>
        <Gumb naslov="Pokušaj ponovno" onPress={osvjezi} />
      </Poruka>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={stilovi.sadrzaj}
      refreshControl={
        <RefreshControl
          refreshing={ucitava}
          onRefresh={osvjezi}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <View
        accessible
        style={[stil.stanje, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Raspoloživo na X-ici</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} style={[stil.iznos, { color: colors.primary }]}>
          {oblikujEure(menza.raspolozivo)}
        </Text>
        <Text style={[stilovi.tekst, stilovi.sredisnjiTekst, { color: colors.text }]}>
          {`od ${oblikujEure(menza.iznos)} za ${oblikujDatum(menza.od)} – ${oblikujDatum(menza.doDatuma)}`}
        </Text>
      </View>
      <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
        Demo podaci: iznosi i računi su izmišljeni.
      </Text>
      {izKopije && (
        <Text style={[stilovi.oznaka, { color: colors.pogreska }]}>
          {`Novo stanje nije dostupno. Prikazano je ono od ${oblikujDatum(preuzeto)}`}
        </Text>
      )}
      <Gumb naslov={ucitava ? 'Osvježavam…' : 'Osvježi'} onemogucen={ucitava} onPress={osvjezi} />
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        Zadnji računi
      </Text>
      {menza.racuni.map(({ id, ...podaci }) => (
        <KarticaRacuna key={id} {...podaci} />
      ))}
      {menza.racuni.length === 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Nema računa.</Text>
      )}
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  stanje: { alignItems: 'center', padding: 16, borderWidth: 1, borderRadius: 10, gap: 4 },
  iznos: { fontSize: 44, fontWeight: '700' },
});
