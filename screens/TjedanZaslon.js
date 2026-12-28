import { useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Gumb from '../components/Gumb';
import GumbStrelica from '../components/GumbStrelica';
import MrezaTjedna from '../components/MrezaTjedna';
import Napomena from '../components/Napomena';
import OznakaPraznika from '../components/OznakaPraznika';
import PoljeBiranja from '../components/PoljeBiranja';
import PotezTjedna from '../components/PotezTjedna';
import PrazanRaspored from '../components/PrazanRaspored';
import ZaglavljeTjedna from '../components/ZaglavljeTjedna';
import { useRaspored } from '../context/RasporedContext';
import { useNeradniDani } from '../hooks/useNeradniDani';
import { useRasporedRazdoblja } from '../hooks/useRasporedRazdoblja';
import { useSada } from '../hooks/useSada';
import { dodajDane, izDatea, minuteIzDatea, nazivDana, pocetakTjedna } from '../logika/datum';
import { daniPrikaza, oblikujTjedan } from '../logika/tjedan';
import { stilovi } from '../styles/stilovi';

const SIRINA_PUNIH_NAZIVA = 700;

export default function TjedanZaslon() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { kolegiji } = useRaspored();
  const [{ odabrani, smjer }, setPrikaz] = useState({ odabrani: null, smjer: 0 });
  const sada = useSada();
  const danas = izDatea(sada);
  const datum = odabrani ?? danas;
  const od = pocetakTjedna(datum);
  const nedjelja = dodajDane(od, 6);
  const stavke = useRasporedRazdoblja(od, nedjelja);
  const { nazivi: neradni, nedostupno } = useNeradniDani(od, nedjelja);

  if (kolegiji.length === 0) return <PrazanRaspored naslov="Raspored po tjednima" />;

  const dani = daniPrikaza(od, stavke.map(({ pojava }) => pojava));
  const odaberi = (novi) => setPrikaz({ odabrani: novi, smjer: 0 });
  const pomakni = (novi) =>
    setPrikaz((prije) => ({
      odabrani: dodajDane(prije.odabrani ?? danas, 7 * novi),
      smjer: novi,
    }));

  return (
    <ScrollView
      stickyHeaderIndices={[1]}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={stil.sadrzaj}
    >
      <View style={stil.vrh}>
        <View style={stil.red}>
          <GumbStrelica smjer="back" naslov="Prethodni tjedan" onPress={() => pomakni(-1)} />
          <Text
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            style={[stilovi.naslov, stilovi.sredisnjiTekst, stilovi.ispuna, { color: colors.text }]}
          >
            {oblikujTjedan(od, dani.at(-1))}
          </Text>
          <GumbStrelica smjer="forward" naslov="Sljedeći tjedan" onPress={() => pomakni(1)} />
        </View>
        <View style={[stil.red, stil.odabir]}>
          <PoljeBiranja
            oznaka="Idi na datum"
            bezNatpisa
            nacin="date"
            vrijednost={datum}
            onPromijeni={odaberi}
          />
          {od !== pocetakTjedna(danas) && (
            <Gumb naslov="Ovaj tjedan" sporedan onPress={() => odaberi(null)} />
          )}
        </View>
        {dani
          .filter((dan) => neradni.has(dan))
          .map((dan) => (
            <OznakaPraznika key={dan} naziv={`${neradni.get(dan)} (${nazivDana(dan)})`} />
          ))}
        {nedostupno && (
          <Napomena>Praznici nisu učitani, pa neradni dani nisu označeni.</Napomena>
        )}
        {stavke.length === 0 && (
          <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
            U ovom tjednu nema termina.
          </Text>
        )}
      </View>
      <ZaglavljeTjedna
        dani={dani}
        danas={danas}
        neradni={neradni}
        puniNazivi={width >= SIRINA_PUNIH_NAZIVA}
      />
      <PotezTjedna tjedan={od} smjer={smjer} onPomakni={pomakni}>
        <MrezaTjedna
          dani={dani}
          stavke={stavke}
          neradni={neradni}
          danas={danas}
          minuta={minuteIzDatea(sada)}
        />
      </PotezTjedna>
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  sadrzaj: { paddingHorizontal: 8, paddingBottom: 16 },
  vrh: { gap: 8, paddingVertical: 8 },
  red: { flexDirection: 'row', alignItems: 'center' },
  odabir: { flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
});
