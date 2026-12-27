import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
} from 'expo-image-picker';
import { useTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useZapis } from '../hooks/useZapis';
import { jeHttpsAdresa } from '../logika/prilozi';
import {
  dodajFotografije,
  dohvatiFotografije,
  obrisiFotografiju,
  preuzmiFotografiju,
} from '../storage/prilozi';
import { stilovi } from '../styles/stilovi';
import { zatraziDozvolu } from './dozvola';
import Gumb from './Gumb';
import OkvirPolja from './OkvirPolja';
import Polje from './Polje';
import { potvrdi } from './potvrdi';
import PregledFotografije from './PregledFotografije';

const ODABIR = { mediaTypes: ['images'], quality: 0.8 };

export default function Fotografije({ kolegijId }) {
  const { colors } = useTheme();
  const { zapisi, zakljucan } = useZapis();
  const [pokusaj, setPokusaj] = useState(0);
  const [fotografije, setFotografije] = useState(null);
  const [greska, setGreska] = useState(false);
  const [radi, setRadi] = useState(false);
  const [adresa, setAdresa] = useState('');
  const [greskaAdrese, setGreskaAdrese] = useState(null);
  const [otvorena, setOtvorena] = useState(null);

  useEffect(() => {
    let aktivan = true;

    async function ucitaj() {
      try {
        const popis = await dohvatiFotografije(kolegijId);
        if (!aktivan) return;
        setFotografije(popis);
        zakljucan.current = false;
      } catch (uzrok) {
        console.error(uzrok);
        if (aktivan) setGreska(true);
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
      zakljucan.current = true;
    };
  }, [kolegijId, pokusaj, zakljucan]);

  if (greska) {
    return (
      <OkvirPolja oznaka="Fotografije" greska="Fotografije se ne mogu učitati.">
        <Gumb
          naslov="Pokušaj ponovno"
          onPress={() => {
            setGreska(false);
            setPokusaj((broj) => broj + 1);
          }}
        />
      </OkvirPolja>
    );
  }

  if (!fotografije) return <ActivityIndicator accessibilityLabel="Učitavanje fotografija" />;

  async function promijeni(posao, poruka) {
    setRadi(true);
    const uspjelo = await zapisi(async () => {
      if (!(await posao())) return false;
      setFotografije(await dohvatiFotografije(kolegijId));
      return true;
    }, poruka);
    setRadi(false);
    return uspjelo;
  }

  const dodaj = (odaberi) =>
    promijeni(async () => {
      const { canceled, assets } = await odaberi();
      if (canceled) return false;
      await dodajFotografije(
        kolegijId,
        assets.map(({ uri }) => uri)
      );
      return true;
    });

  const izGalerije = () =>
    dodaj(() => launchImageLibraryAsync({ ...ODABIR, allowsMultipleSelection: true }));

  const kamerom = () =>
    dodaj(async () => {
      const dopusteno = await zatraziDozvolu(requestCameraPermissionsAsync, {
        naslov: 'Kamera nije dopuštena',
        opis: 'Bez dozvole ne možeš slikati, ali možeš dodati sliku iz galerije.',
      });
      return dopusteno ? launchCameraAsync(ODABIR) : { canceled: true };
    });

  async function preuzmi() {
    const cista = adresa.trim();
    if (!jeHttpsAdresa(cista)) {
      setGreskaAdrese('Upiši punu adresu slike koja počinje s https://.');
      return;
    }
    const uspjelo = await promijeni(async () => {
      await preuzmiFotografiju(kolegijId, cista);
      return true;
    }, 'Slika nije preuzeta. Provjeri internetsku vezu i vodi li adresa izravno na sliku.');
    if (uspjelo) setAdresa('');
  }

  async function obrisi() {
    const potvrdeno = await potvrdi({
      naslov: 'Obrisati fotografiju?',
      opis: 'Briše se kopija u aplikaciji. Original u galeriji ostaje.',
      gumb: 'Obriši',
      opasno: true,
    });
    if (!potvrdeno) return;
    const obrisano = await promijeni(async () => {
      await obrisiFotografiju(kolegijId, otvorena.naziv);
      return true;
    });
    if (obrisano) setOtvorena(null);
  }

  return (
    <View style={stil.okvir}>
      <Text accessibilityRole="header" style={[stilovi.oznaka, { color: colors.text }]}>
        Fotografije
      </Text>
      <View style={stil.red}>
        {fotografije.map((fotografija, i) => (
          <Pressable
            key={fotografija.naziv}
            accessibilityRole="imagebutton"
            accessibilityLabel={`Fotografija ${i + 1} od ${fotografije.length}`}
            onPress={() => setOtvorena(fotografija)}
            style={stil.umanjena}
          >
            <Image source={{ uri: fotografija.uri }} style={stil.slika} />
          </Pressable>
        ))}
      </View>
      {fotografije.length === 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Još nema fotografija.</Text>
      )}
      {radi && <ActivityIndicator accessibilityLabel="Obrada fotografije" />}
      <View style={stil.red}>
        <Gumb naslov="Dodaj iz galerije" onemogucen={radi} onPress={izGalerije} />
        <Gumb naslov="Slikaj" onemogucen={radi} onPress={kamerom} />
      </View>
      <Polje
        oznaka="Adresa slike"
        value={adresa}
        onChangeText={(tekst) => {
          setAdresa(tekst);
          setGreskaAdrese(null);
        }}
        greska={greskaAdrese}
        placeholder="https://"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Gumb naslov="Preuzmi sliku" onemogucen={radi} onPress={preuzmi} />
      {otvorena && (
        <PregledFotografije
          fotografija={otvorena}
          onZatvori={() => setOtvorena(null)}
          onObrisi={obrisi}
        />
      )}
    </View>
  );
}

const stil = StyleSheet.create({
  okvir: { gap: 12 },
  red: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  umanjena: { width: '31%', aspectRatio: 1 },
  slika: { width: '100%', height: '100%', borderRadius: 8 },
});
