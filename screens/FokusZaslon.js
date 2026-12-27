import { useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import IzborKolegija from '../components/IzborKolegija';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import { useRaspored } from '../context/RasporedContext';
import { useFokus } from '../hooks/useFokus';
import { izracunajTrajanje, oblikujStopericu } from '../logika/fokus';
import { stilovi } from '../styles/stilovi';

export default function FokusZaslon() {
  const { colors } = useTheme();
  const { stanje, kolegiji, spremiSesiju } = useRaspored();
  const { sesija, senzor, priprema, tece, trajanjeMs, zapocni, pokreni, pauziraj, zatvori } =
    useFokus();
  const [odabrani, setOdabrani] = useState(null);
  const [greska, setGreska] = useState(null);
  const [sprema, setSprema] = useState(false);

  if (!sesija) {
    if (kolegiji.length === 0) {
      return (
        <Poruka
          naslov="Fokus"
          opis={
            stanje === 'spremno'
              ? 'Za mjerenje učenja prvo dodaj kolegij.'
              : 'Raspored još nije učitan.'
          }
        />
      );
    }

    const kreni = () =>
      kolegiji.some(({ id }) => id === odabrani)
        ? zapocni(odabrani)
        : setGreska('Odaberi kolegij.');

    return (
      <ScrollView contentContainerStyle={stilovi.sadrzaj}>
        <Text style={[stilovi.tekst, { color: colors.text }]}>
          Vrijeme teče dok mobitel leži ravno i mirno, a pauzira se kad ga podigneš.
        </Text>
        <IzborKolegija
          odabrano={odabrani}
          onOdaberi={(id) => {
            setOdabrani(id);
            setGreska(null);
          }}
          greska={greska}
        />
        <Gumb naslov="Pokreni učenje" ikona="play" onemogucen={priprema} onPress={kreni} />
      </ScrollView>
    );
  }

  const kolegij = kolegiji.find(({ id }) => id === sesija.kolegijId);
  const uputa = senzor
    ? 'Položi mobitel ravno na stol da vrijeme krene.'
    : 'Senzor nije dostupan, pa vrijeme pokrećeš i pauziraš ručno.';

  async function zavrsi() {
    const sekunde = Math.floor(izracunajTrajanje(sesija, Date.now()) / 1000);
    pauziraj();
    setSprema(true);
    const spremljeno =
      sekunde === 0 ||
      (await spremiSesiju({
        kolegij_id: sesija.kolegijId,
        pocetak: sesija.pocetak,
        trajanje_sekundi: sekunde,
      }));
    if (spremljeno) zatvori();
    setSprema(false);
  }

  async function odbaci() {
    const potvrdeno = await potvrdi({
      naslov: 'Odbaciti sesiju?',
      opis: 'Izmjereno vrijeme neće se spremiti.',
      gumb: 'Odbaci',
      opasno: true,
    });
    if (potvrdeno) zatvori();
  }

  return (
    <ScrollView contentContainerStyle={stilovi.sredina}>
      <Text
        accessibilityRole="header"
        style={[stilovi.naslov, stilovi.sredisnjiTekst, { color: colors.text }]}
      >
        {kolegij?.naziv ?? 'Kolegij je obrisan'}
      </Text>
      <Text
        accessibilityRole="timer"
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[stil.stoperica, { color: tece ? colors.primary : colors.prigusen }]}
      >
        {oblikujStopericu(trajanjeMs)}
      </Text>
      <Text
        accessibilityLiveRegion="polite"
        style={[stilovi.oznaka, stilovi.sredisnjiTekst, { color: colors.text }]}
      >
        {tece ? 'Vrijeme teče' : 'Pauzirano'}
      </Text>
      {(!senzor || !tece) && (
        <Text style={[stilovi.tekst, stilovi.sredisnjiTekst, { color: colors.prigusen }]}>
          {uputa}
        </Text>
      )}
      <View style={stil.gumbi}>
        {!senzor && (
          <Gumb naslov={tece ? 'Pauziraj' : 'Nastavi'} sporedan onPress={tece ? pauziraj : pokreni} />
        )}
        <Gumb naslov="Završi i spremi" onemogucen={sprema || !kolegij} onPress={zavrsi} />
        <Gumb naslov="Odbaci" opasan onemogucen={sprema} onPress={odbaci} />
      </View>
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  stoperica: {
    fontSize: 56,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  gumbi: { gap: 12 },
});
