import { usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { useZapis } from '../hooks/useZapis';
import { dohvatiBiljesku, spremiBiljesku } from '../storage/prilozi';
import Gumb from './Gumb';
import OkvirPolja from './OkvirPolja';
import Polje from './Polje';
import { potvrdi } from './potvrdi';

export default function Biljeska({ kolegijId }) {
  const { zapisi, zakljucan } = useZapis();
  const [pokusaj, setPokusaj] = useState(0);
  const [greska, setGreska] = useState(false);
  const [spremljeno, setSpremljeno] = useState(null);
  const [tekst, setTekst] = useState('');
  const promijenjeno = spremljeno !== null && tekst !== spremljeno;

  useEffect(() => {
    let aktivan = true;

    async function ucitaj() {
      try {
        const biljeska = await dohvatiBiljesku(kolegijId);
        if (!aktivan) return;
        setSpremljeno(biljeska);
        setTekst(biljeska);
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

  usePreventRemove(promijenjeno, async ({ repeat }) => {
    const odbaci = await potvrdi({
      naslov: 'Odbaciti promjene?',
      opis: 'Bilješka nije spremljena.',
      gumb: 'Odbaci',
      opasno: true,
    });
    if (!odbaci) return;
    setTekst(spremljeno);
    repeat();
  });

  if (greska) {
    return (
      <OkvirPolja oznaka="Bilješka" greska="Bilješka se ne može učitati.">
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

  if (spremljeno === null) return <ActivityIndicator accessibilityLabel="Učitavanje bilješke" />;

  const spremi = () =>
    zapisi(async () => {
      await spremiBiljesku(kolegijId, tekst);
      setSpremljeno(tekst);
    });

  return (
    <>
      <Polje
        oznaka="Bilješka"
        bezNatpisa
        value={tekst}
        onChangeText={setTekst}
        multiline
        textAlignVertical="top"
        placeholder="Upiši bilješku uz kolegij"
        style={stil.unos}
      />
      <Gumb
        naslov={promijenjeno ? 'Spremi bilješku' : 'Bilješka je spremljena'}
        sporedan={!promijenjeno}
        onemogucen={!promijenjeno}
        onPress={spremi}
      />
    </>
  );
}

const stil = StyleSheet.create({ unos: { minHeight: 120 } });
