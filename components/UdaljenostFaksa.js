import { useRouter, useTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePostavke } from '../context/PostavkeContext';
import { obuhvati } from '../logika/karta';
import { menzeUBlizini } from '../logika/menze';
import { izracunajUdaljenost, oblikujUdaljenost } from '../logika/udaljenost';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import KartaOkolice from './KartaOkolice';
import { dohvatiLokaciju, dohvatiLokacijuAkoSmije } from './lokacija';
import Odjeljak from './Odjeljak';
import PregledOkolice from './PregledOkolice';
import Radnje, { Radnja, UVLAKA } from './Radnje';

export default function UdaljenostFaksa() {
  const router = useRouter();
  const { colors } = useTheme();
  const { faks } = usePostavke();
  const [trazi, setTrazi] = useState(false);
  const [polozaj, setPolozaj] = useState(null);
  const [otvorena, setOtvorena] = useState(false);
  const imaFaks = faks !== null;

  useEffect(() => {
    if (!imaFaks) return undefined;
    let aktivan = true;

    async function ucitaj() {
      const lokacija = await dohvatiLokacijuAkoSmije();
      if (aktivan && lokacija) setPolozaj(lokacija);
    }

    ucitaj();
    return () => {
      aktivan = false;
    };
  }, [imaFaks]);

  if (!imaFaks) {
    return (
      <Odjeljak naslov="Udaljenost do faksa">
        <Radnje uvlaka={UVLAKA.mala}>
          <Radnja
            boja="plava"
            ikona="map"
            naslov="Odaberi faks u Postavkama"
            vodi
            onPress={() => router.navigate('/postavke')}
          />
        </Radnje>
      </Odjeljak>
    );
  }

  async function izmjeri() {
    setTrazi(true);
    const lokacija = await dohvatiLokaciju();
    if (lokacija) setPolozaj(lokacija);
    setTrazi(false);
  }

  const menze = menzeUBlizini(faks, polozaj);

  return (
    <Odjeljak naslov="Udaljenost do faksa">
      <View style={[stil.kartica, stilovi.ploha, { backgroundColor: colors.card }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Otvori kartu faksa i menzi"
          onPress={() => setOtvorena(true)}
        >
          <View pointerEvents="none" style={stil.karta}>
            <KartaOkolice
              liteMode
              faks={faks}
              polozaj={polozaj}
              menze={menze}
              region={obuhvati(polozaj ? [faks, polozaj] : [faks])}
            />
          </View>
        </Pressable>
        <View accessibilityLiveRegion="polite" style={stil.opis}>
          <Text style={[stilovi.oznaka, { color: colors.text }]}>
            {polozaj
              ? `Do faksa: ${oblikujUdaljenost(izracunajUdaljenost(polozaj, faks))}`
              : 'Tvoja lokacija još nije prikazana'}
          </Text>
          <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
            {polozaj
              ? `Zračna udaljenost, uz točnost od ±${oblikujUdaljenost(polozaj.tocnost + faks.tocnost)}. Dodirni kartu za menze.`
              : 'Dodirni kartu za menze u blizini faksa.'}
          </Text>
        </View>
      </View>
      <Gumb
        ikona="location-outline"
        sporedan
        naslov={trazi ? 'Tražim lokaciju…' : polozaj ? 'Osvježi lokaciju' : 'Koliko sam daleko?'}
        onemogucen={trazi}
        onPress={izmjeri}
      />
      {otvorena && (
        <PregledOkolice
          faks={faks}
          polozaj={polozaj}
          menze={menze}
          onZatvori={() => setOtvorena(false)}
        />
      )}
    </Odjeljak>
  );
}

const stil = StyleSheet.create({
  kartica: { overflow: 'hidden' },
  karta: { height: 180 },
  opis: { gap: 2, padding: 16 },
});
