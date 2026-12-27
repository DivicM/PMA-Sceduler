import { useRouter, useTheme } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import KarticaPojave from '../components/KarticaPojave';
import Napomena from '../components/Napomena';
import Odjeljak from '../components/Odjeljak';
import OznakaPraznika from '../components/OznakaPraznika';
import PrazanRaspored from '../components/PrazanRaspored';
import Radnje, { Radnja, UVLAKA } from '../components/Radnje';
import SadaIliIduce from '../components/SadaIliIduce';
import UdaljenostFaksa from '../components/UdaljenostFaksa';
import { useRaspored } from '../context/RasporedContext';
import { useNeradniDani } from '../hooks/useNeradniDani';
import { useRasporedRazdoblja } from '../hooks/useRasporedRazdoblja';
import { useSada } from '../hooks/useSada';
import { izDatea, minuteIzDatea, oblikujDanIDatum } from '../logika/datum';
import { nadiPauze } from '../logika/raspored';
import { nadiSadaIliIduce, oblikujMinute, umetniPauze } from '../logika/sada';
import { stilovi } from '../styles/stilovi';

export default function DanasZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const raspored = useRaspored();
  const sada = useSada();
  const danas = izDatea(sada);
  const minuta = minuteIzDatea(sada);
  const stavke = useRasporedRazdoblja(danas, danas);
  const neradni = useNeradniDani(danas, danas);

  if (raspored.kolegiji.length === 0) {
    return <PrazanRaspored naslov={oblikujDanIDatum(danas)} />;
  }

  const nadiKolegij = ({ kolegij_id }) => raspored.kolegiji.find(({ id }) => id === kolegij_id);
  const redovi = umetniPauze(stavke, nadiPauze(stavke.map(({ pojava }) => pojava)));
  const istaknuta = nadiSadaIliIduce(raspored, danas, minuta);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={stilovi.sadrzaj}
    >
      <Text accessibilityRole="header" style={[stilovi.oznaka, { color: colors.prigusen }]}>
        {oblikujDanIDatum(danas)}
      </Text>
      {neradni.nazivi.has(danas) && <OznakaPraznika naziv={neradni.nazivi.get(danas)} />}
      {neradni.nedostupno && (
        <Napomena>Praznici nisu učitani, pa neradni dani nisu označeni.</Napomena>
      )}
      {istaknuta && (
        <SadaIliIduce
          pojava={istaknuta}
          kolegij={nadiKolegij(istaknuta)}
          danas={danas}
          minuta={minuta}
        />
      )}
      <Odjeljak naslov="Današnji raspored">
        {stavke.length === 0 ? (
          <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Danas nema termina.</Text>
        ) : (
          <Radnje uvlaka={UVLAKA.plocica}>
            {redovi.map(({ pauza, ...stavka }) =>
              pauza ? (
                <Text
                  key={`pauza-${pauza.pocetak}`}
                  style={[stilovi.sitno, stil.pauza, { color: colors.prigusen }]}
                >
                  Pauza {oblikujMinute(pauza.kraj - pauza.pocetak)}
                </Text>
              ) : (
                <KarticaPojave
                  key={stavka.pojava.kljuc}
                  pojava={stavka.pojava}
                  kolegij={stavka.kolegij}
                  izostao={stavka.izostao}
                  uTijeku={stavka.pojava.pocetak <= minuta && minuta < stavka.pojava.kraj}
                />
              )
            )}
          </Radnje>
        )}
      </Odjeljak>
      <Odjeljak naslov="Dodaj u raspored">
        <Radnje uvlaka={UVLAKA.mala}>
          <Radnja
            ikona="time"
            boja="plava"
            naslov="Dodaj termin"
            vodi
            onPress={() => router.push('/obrasci/termin')}
          />
          <Radnja
            ikona="school"
            boja="ljubicasta"
            naslov="Dodaj kolokvij ili ispit"
            vodi
            onPress={() => router.push('/obrasci/ispit')}
          />
        </Radnje>
      </Odjeljak>
      <UdaljenostFaksa />
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  pauza: { paddingLeft: UVLAKA.plocica, paddingVertical: 8 },
});
