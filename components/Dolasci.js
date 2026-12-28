import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { preuzmiRaspored } from '../api/racun';
import { usePostavke } from '../context/PostavkeContext';
import { useRaspored } from '../context/RasporedContext';
import { useSada } from '../hooks/useSada';
import { izDatea, minuteIzDatea, oblikujDanIDatum, oblikujVrijeme } from '../logika/datum';
import { opisiIzostanke, slozDolaske, usporediIzostanke } from '../logika/izostanci';
import { VRSTE_TERMINA } from '../logika/termin';
import { stilovi } from '../styles/stilovi';
import Napomena from './Napomena';
import Odjeljak from './Odjeljak';
import { potvrdi } from './potvrdi';

const MNOZINA = { predavanje: 'Predavanja', vjezbe: 'Vježbe' };

const kratkiDatum = (datum) => `${Number(datum.slice(8))}. ${Number(datum.slice(5, 7))}.`;

export default function Dolasci({ kolegij }) {
  const { colors } = useTheme();
  const raspored = useRaspored();
  const { racun } = usePostavke();
  const sada = useSada();
  const [osvjezava, setOsvjezava] = useState(false);
  const dolasci = slozDolaske(raspored, kolegij.id, izDatea(sada), minuteIzDatea(sada));
  const { tekst, upozorenje, prekoraceno } = opisiIzostanke(
    dolasci.filter(({ izostao }) => izostao).length,
    kolegij.dopusteni_izostanci
  );
  const skupine = VRSTE_TERMINA.map(({ vrijednost }) => ({
    vrsta: vrijednost,
    termini: dolasci.filter(({ vrsta }) => vrsta === vrijednost),
  })).filter(({ termini }) => termini.length > 0);

  const promijeni = ({ izostao, termin_id, izvorni_datum }) =>
    (izostao ? raspored.obrisiIzostanak : raspored.dodajIzostanak)(termin_id, izvorni_datum);

  async function osvjezi() {
    setOsvjezava(true);
    try {
      const { povezano, ...razlike } = usporediIzostanke(await preuzmiRaspored(), raspored);
      if (!povezano) {
        Alert.alert('Nema podataka o dolascima', 'Račun nema dolaske za termine u ovom rasporedu.');
        return;
      }
      const broj = razlike.uklonjeni.length;
      const smije =
        broj === 0 ||
        (await potvrdi({
          naslov: 'Zamijeniti ručno upisane izostanke?',
          opis: `Izostanci kojih nema na računu uklonit će se iz svih kolegija. Ukupno: ${broj}.`,
          gumb: 'Zamijeni',
          opasno: true,
        }));
      if (smije) await raspored.uskladiIzostanke(razlike);
    } catch (greska) {
      console.warn(greska);
      Alert.alert('Dolasci nisu osvježeni', greska.message);
    } finally {
      setOsvjezava(false);
    }
  }

  return (
    <Odjeljak
      naslov="Dolasci"
      radnja={
        racun && {
          naslov: osvjezava ? 'Osvježavam…' : 'Osvježi',
          opis: 'Osvježi dolaske s računa',
          onPress: osvjezava ? undefined : osvjezi,
        }
      }
    >
      {upozorenje && (
        <View
          accessibilityLiveRegion="polite"
          style={[stil.upozorenje, stilovi.polje, { backgroundColor: colors.pogreskaBlaga }]}
        >
          <Napomena vazna>{upozorenje}</Napomena>
        </View>
      )}
      <View style={[stil.kartica, stilovi.ploha, { backgroundColor: colors.card }]}>
        <Text style={[stilovi.oznaka, { color: prekoraceno ? colors.pogreska : colors.text }]}>
          {tekst}
        </Text>
        {skupine.map(({ vrsta, termini }) => (
          <View key={vrsta} style={stil.skupina}>
            <Text style={[stilovi.sitno, { color: colors.prigusen }]}>{MNOZINA[vrsta]}</Text>
            <View style={stil.tablica}>
              {termini.map((termin) => {
                const { kljuc, datum, pocetak, izostao } = termin;
                const boja = izostao ? colors.pogreska : colors.uspjeh;
                return (
                  <Pressable
                    key={kljuc}
                    accessibilityRole="button"
                    accessibilityLabel={`${oblikujDanIDatum(datum)}, ${oblikujVrijeme(pocetak)}: ${izostao ? 'izostanak' : 'prisutnost'}`}
                    accessibilityHint={izostao ? 'Označava prisutnost' : 'Bilježi izostanak'}
                    disabled={osvjezava}
                    onPress={() => promijeni(termin)}
                    style={({ pressed }) => [
                      stil.polje,
                      { backgroundColor: izostao ? colors.pogreskaBlaga : colors.uspjehBlagi },
                      pressed && stil.pritisnuto,
                    ]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.4}
                      style={[stil.datum, stilovi.brojke, { color: boja }]}
                    >
                      {kratkiDatum(datum)}
                    </Text>
                    <Ionicons name={izostao ? 'close' : 'checkmark'} size={16} color={boja} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
          {dolasci.length === 0
            ? 'Ovdje će se pojaviti datumi održane nastave.'
            : 'Zeleno je prisutnost, crveno izostanak. Dodirni datum za promjenu.'}
          {racun && ' Osvježi preuzima izostanke s demo računa za sve kolegije.'}
        </Text>
      </View>
    </Odjeljak>
  );
}

const stil = StyleSheet.create({
  upozorenje: { padding: 12 },
  kartica: { gap: 14, padding: 16 },
  skupina: { gap: 8 },
  tablica: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  polje: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 58,
    minHeight: 52,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  datum: { fontSize: 14, lineHeight: 19, fontWeight: '600' },
  pritisnuto: { opacity: 0.6 },
});
