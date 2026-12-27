import { useRouter, useTheme } from 'expo-router';
import { ActivityIndicator, RefreshControl, ScrollView, Text } from 'react-native';
import Gumb from '../components/Gumb';
import Iksica from '../components/Iksica';
import KarticaRacuna from '../components/KarticaRacuna';
import Napomena from '../components/Napomena';
import Odjeljak from '../components/Odjeljak';
import Poruka from '../components/Poruka';
import Radnje from '../components/Radnje';
import { usePostavke } from '../context/PostavkeContext';
import { useMenza } from '../hooks/useMenza';
import { oblikujDatum } from '../logika/datum';
import { stilovi } from '../styles/stilovi';

export default function MenzaZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const { racun } = usePostavke();
  const { menza, preuzeto, izKopije, greska, ucitava, osvjezi } = useMenza(racun?.adresa);

  if (!racun) {
    return (
      <Poruka
        ikona="restaurant-outline"
        naslov="Stanje na X-ici"
        opis="Za demo stanje prijavi se AAI@EduHr adresom."
      >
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
      contentInsetAdjustmentBehavior="automatic"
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
      <Iksica
        raspolozivo={menza.raspolozivo}
        iznos={menza.iznos}
        od={menza.od}
        doDatuma={menza.doDatuma}
      />
      <Napomena>Demo podaci: iznosi i računi su izmišljeni.</Napomena>
      {izKopije && (
        <Napomena vazna>
          {`Novo stanje nije dostupno. Prikazano je ono od ${oblikujDatum(preuzeto)}`}
        </Napomena>
      )}
      <Odjeljak
        naslov="Zadnji računi"
        radnja={{
          naslov: ucitava ? 'Osvježavam…' : 'Osvježi',
          onPress: ucitava ? undefined : osvjezi,
        }}
      >
        {menza.racuni.length === 0 ? (
          <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Nema računa.</Text>
        ) : (
          <Radnje>
            {menza.racuni.map(({ id, ...podaci }) => (
              <KarticaRacuna key={id} {...podaci} />
            ))}
          </Radnje>
        )}
      </Odjeljak>
    </ScrollView>
  );
}
