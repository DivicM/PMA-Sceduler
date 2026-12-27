import { useTheme } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { izTocke, podrucje, uTocku } from '../logika/karta';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import ListKarte from './ListKarte';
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
    <ListKarte naslov="Gdje je faks?" onZatvori={onZatvori}>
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
        <Gumb naslov="Spremi lokaciju faksa" onemogucen={!odabrana || sprema} onPress={spremi} />
      </View>
    </ListKarte>
  );
}

const stil = StyleSheet.create({
  dno: { gap: 12, padding: 16 },
});
