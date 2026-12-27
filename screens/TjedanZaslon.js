import { useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Gumb from '../components/Gumb';
import KarticaPojave from '../components/KarticaPojave';
import OznakaPraznika from '../components/OznakaPraznika';
import { useNeradniDani } from '../hooks/useNeradniDani';
import { useRasporedRazdoblja } from '../hooks/useRasporedRazdoblja';
import { useSada } from '../hooks/useSada';
import { dodajDane, izDatea, oblikujDanIDatum, oblikujDatum, pocetakTjedna } from '../logika/datum';
import { stilovi } from '../styles/stilovi';

const SIRINA_DVA_STUPCA = 700;

export default function TjedanZaslon() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [pomak, setPomak] = useState(0);
  const danas = izDatea(useSada());
  const od = dodajDane(pocetakTjedna(danas), pomak * 7);
  const doDatuma = dodajDane(od, 6);
  const stavke = useRasporedRazdoblja(od, doDatuma);
  const neradni = useNeradniDani(od, doDatuma);
  const dani = Array.from({ length: 7 }, (_, i) => dodajDane(od, i));

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <Text
        accessibilityRole="header"
        style={[stilovi.naslov, stilovi.sredisnjiTekst, { color: colors.text }]}
      >
        {oblikujDatum(od)} – {oblikujDatum(doDatuma)}
      </Text>
      <View style={stil.gumbi}>
        <Gumb naslov="Prethodni" onPress={() => setPomak((broj) => broj - 1)} />
        <Gumb naslov="Ovaj tjedan" onemogucen={pomak === 0} onPress={() => setPomak(0)} />
        <Gumb naslov="Sljedeći" onPress={() => setPomak((broj) => broj + 1)} />
      </View>
      {neradni.nedostupno && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Praznici nisu učitani, pa neradni dani nisu označeni.
        </Text>
      )}
      <View style={stil.dani}>
        {dani.map((dan) => {
          const stavkeDana = stavke.filter(({ pojava }) => pojava.datum === dan);
          return (
            <View key={dan} style={[stil.dan, width >= SIRINA_DVA_STUPCA && stil.polovica]}>
              <Text
                accessibilityRole="header"
                style={[stilovi.oznaka, { color: dan === danas ? colors.primary : colors.text }]}
              >
                {oblikujDanIDatum(dan)}
                {dan === danas && ' (danas)'}
              </Text>
              {neradni.nazivi.has(dan) && <OznakaPraznika naziv={neradni.nazivi.get(dan)} />}
              {stavkeDana.map((stavka) => (
                <KarticaPojave key={stavka.pojava.kljuc} {...stavka} />
              ))}
              {stavkeDana.length === 0 && (
                <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Nema termina</Text>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  gumbi: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  dani: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  dan: { width: '100%', gap: 8 },
  polovica: { width: '50%', paddingHorizontal: 8 },
});
