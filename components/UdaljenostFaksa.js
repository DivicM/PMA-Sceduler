import { Link, useTheme } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePostavke } from '../context/PostavkeContext';
import { izracunajUdaljenost, oblikujUdaljenost } from '../logika/udaljenost';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import { dohvatiLokaciju } from './lokacija';

export default function UdaljenostFaksa() {
  const { colors } = useTheme();
  const { faks } = usePostavke();
  const [trazi, setTrazi] = useState(false);
  const [polozaj, setPolozaj] = useState(null);

  if (!faks) {
    return (
      <Link href="/postavke" style={[stilovi.tekst, stil.poveznica, { color: colors.primary }]}>
        Spremi lokaciju faksa u Postavkama za izračun udaljenosti
      </Link>
    );
  }

  async function izmjeri() {
    setTrazi(true);
    setPolozaj(await dohvatiLokaciju());
    setTrazi(false);
  }

  return (
    <View style={stil.okvir}>
      <Gumb
        naslov={trazi ? 'Tražim lokaciju…' : 'Koliko sam daleko?'}
        onemogucen={trazi}
        onPress={izmjeri}
      />
      {polozaj && (
        <View accessibilityLiveRegion="polite">
          <Text style={[stilovi.oznaka, { color: colors.text }]}>
            Do faksa: {oblikujUdaljenost(izracunajUdaljenost(polozaj, faks))}
          </Text>
          <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
            Zračna udaljenost, a ne vrijeme putovanja. Procijenjena točnost: ±
            {oblikujUdaljenost(polozaj.tocnost + faks.tocnost)}.
          </Text>
        </View>
      )}
    </View>
  );
}

const stil = StyleSheet.create({
  okvir: { gap: 8 },
  poveznica: { minHeight: NAJMANJI_DODIR, paddingVertical: 10 },
});
