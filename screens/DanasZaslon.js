import { useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import KarticaPojave from '../components/KarticaPojave';
import OznakaPraznika from '../components/OznakaPraznika';
import Poruka from '../components/Poruka';
import { useRaspored } from '../context/RasporedContext';
import { useNeradniDani } from '../hooks/useNeradniDani';
import { useRasporedRazdoblja } from '../hooks/useRasporedRazdoblja';
import { useSada } from '../hooks/useSada';
import { izDatea, minuteIzDatea, oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { nadiPauze, nadiSljedecu } from '../logika/raspored';
import { stilovi } from '../styles/stilovi';

const PRETRAGE = [
  { vrsta: 'predavanje', naziv: 'Sljedeće predavanje', prazno: 'Nema sljedećeg predavanja.' },
  { vrsta: 'ispit', naziv: 'Idući kolokvij', prazno: 'Nema upisanog kolokvija ni ispita.' },
];

export default function DanasZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const raspored = useRaspored();
  const [pretraga, setPretraga] = useState(null);
  const sada = useSada();
  const danas = izDatea(sada);
  const minuta = minuteIzDatea(sada);
  const stavke = useRasporedRazdoblja(danas, danas);
  const neradni = useNeradniDani(danas, danas);

  if (raspored.kolegiji.length === 0) {
    return (
      <Poruka naslov={oblikujDanIDatum(danas)} opis="Raspored je prazan. Prvo dodaj kolegij.">
        <Gumb naslov="Dodaj kolegij" onPress={() => router.push('/obrasci/kolegij')} />
      </Poruka>
    );
  }

  const pauze = nadiPauze(stavke.map(({ pojava }) => pojava));
  const sljedeca = pretraga && nadiSljedecu(raspored, pretraga.vrsta, danas, minuta);

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <View style={stil.gumbi}>
        {PRETRAGE.map((opcija) => (
          <Gumb key={opcija.vrsta} naslov={opcija.naziv} onPress={() => setPretraga(opcija)} />
        ))}
      </View>
      {pretraga && (
        <View accessibilityLiveRegion="polite" style={stil.rezultat}>
          <Text style={[stilovi.oznaka, { color: colors.text }]}>{pretraga.naziv}</Text>
          {sljedeca ? (
            <KarticaPojave
              pojava={sljedeca}
              kolegij={raspored.kolegiji.find(({ id }) => id === sljedeca.kolegij_id)}
              prikaziDatum
            />
          ) : (
            <Text style={[stilovi.tekst, { color: colors.prigusen }]}>{pretraga.prazno}</Text>
          )}
        </View>
      )}
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        {oblikujDanIDatum(danas)}
      </Text>
      {neradni.nazivi.has(danas) && <OznakaPraznika naziv={neradni.nazivi.get(danas)} />}
      {neradni.nedostupno && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Praznici nisu učitani, pa neradni dani nisu označeni.
        </Text>
      )}
      {stavke.map((stavka) => (
        <KarticaPojave
          key={stavka.pojava.kljuc}
          {...stavka}
          uTijeku={stavka.pojava.pocetak <= minuta && minuta < stavka.pojava.kraj}
        />
      ))}
      {stavke.length === 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Danas nema termina.</Text>
      )}
      {pauze.length > 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Pauze: {pauze.map(oblikujRaspon).join(', ')}
        </Text>
      )}
      <Gumb naslov="Dodaj termin" onPress={() => router.push('/obrasci/termin')} />
      <Gumb naslov="Dodaj kolokvij ili ispit" onPress={() => router.push('/obrasci/ispit')} />
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  gumbi: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rezultat: { gap: 8 },
});
