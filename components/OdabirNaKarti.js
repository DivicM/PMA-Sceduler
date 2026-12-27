import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { izTocke, podrucje, uTocku } from '../logika/karta';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import { dohvatiLokaciju } from './lokacija';

export default function OdabirNaKarti({ pocetna, onSpremi, onZatvori }) {
  const { colors, dark } = useTheme();
  const karta = useRef(null);
  const [odabrana, setOdabrana] = useState(pocetna);
  const [trazi, setTrazi] = useState(false);
  const [sprema, setSprema] = useState(false);

  const odaberi = ({ nativeEvent }) => setOdabrana(izTocke(nativeEvent.coordinate));

  async function pokaziMene() {
    setTrazi(true);
    const lokacija = await dohvatiLokaciju();
    if (lokacija) karta.current?.animateToRegion(podrucje(lokacija));
    setTrazi(false);
  }

  async function spremi() {
    setSprema(true);
    await onSpremi(odabrana);
    setSprema(false);
  }

  return (
    <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onZatvori}>
      <SafeAreaProvider>
        <SafeAreaView
          edges={['top', 'bottom', 'left', 'right']}
          style={[stilovi.ispuna, { backgroundColor: colors.background }]}
        >
          <View style={stil.vrh}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zatvori kartu"
              onPress={onZatvori}
              style={[stil.zatvori, stilovi.kapsula, { backgroundColor: colors.card }]}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
            <Text
              accessibilityRole="header"
              style={[stilovi.oznaka, stilovi.ispuna, stilovi.sredisnjiTekst, { color: colors.text }]}
            >
              Gdje je faks?
            </Text>
            <View style={stil.zatvori} />
          </View>
          <MapView
            ref={karta}
            initialRegion={podrucje(pocetna)}
            onPress={odaberi}
            poiClickEnabled={false}
            toolbarEnabled={false}
            userInterfaceStyle={dark ? 'dark' : 'light'}
            style={stilovi.ispuna}
          >
            {odabrana && (
              <Marker
                draggable
                coordinate={uTocku(odabrana)}
                pinColor={colors.primary}
                onDragEnd={odaberi}
              />
            )}
          </MapView>
          <View style={stil.dno}>
            <Text
              accessibilityLiveRegion="polite"
              style={[stilovi.sitno, stilovi.sredisnjiTekst, { color: colors.prigusen }]}
            >
              {odabrana
                ? 'Za promjenu dodirni drugo mjesto ili povuci oznaku.'
                : 'Približi kartu i dodirni mjesto na kojem je faks.'}
            </Text>
            <Gumb
              naslov={trazi ? 'Tražim lokaciju…' : 'Pokaži gdje sam'}
              ikona="locate-outline"
              sporedan
              onemogucen={trazi}
              onPress={pokaziMene}
            />
            <Gumb
              naslov="Spremi lokaciju faksa"
              onemogucen={!odabrana || sprema}
              onPress={spremi}
            />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const stil = StyleSheet.create({
  vrh: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  zatvori: {
    width: NAJMANJI_DODIR,
    height: NAJMANJI_DODIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dno: { gap: 12, padding: 16 },
});
