import { useIsFocused } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import {
  izracunajTrajanje,
  jePolozen,
  novaSesija,
  obradiOcitanje,
  pauziraj,
  pokreni,
} from '../logika/fokus';

const RAZMAK_OCITANJA_MS = 200;
const OZNAKA_ZASLONA = 'fokus';

async function senzorJeDostupan() {
  try {
    return (
      (await Accelerometer.isAvailableAsync()) &&
      (await Accelerometer.requestPermissionsAsync()).granted
    );
  } catch (greska) {
    console.warn('Akcelerometar nije dostupan', greska);
    return false;
  }
}

const upozori = (greska) => console.warn('Zaslon se ne može zadržati upaljenim', greska);

export function useFokus() {
  const uFokusu = useIsFocused();
  const [sesija, setSesija] = useState(null);
  const [senzor, setSenzor] = useState(false);
  const [priprema, setPriprema] = useState(false);
  const [sada, setSada] = useState(() => Date.now());
  const postoji = sesija !== null;
  const tece = postoji && sesija.teceOd !== null;

  const promijeni = (radnja) => setSesija((prije) => prije && radnja(prije, Date.now()));

  useEffect(() => {
    if (!postoji) return undefined;
    const pauzirajSada = () => setSesija((prije) => prije && pauziraj(prije, Date.now()));
    if (!uFokusu) {
      pauzirajSada();
      return undefined;
    }

    const pretplataAplikacije = AppState.addEventListener('change', (stanje) => {
      if (stanje !== 'active') pauzirajSada();
    });
    let pretplataSenzora;
    if (senzor) {
      Accelerometer.setUpdateInterval(RAZMAK_OCITANJA_MS);
      pretplataSenzora = Accelerometer.addListener((ocitanje) => {
        if (AppState.currentState !== 'active') return;
        const polozen = jePolozen(ocitanje);
        setSesija((prije) => prije && obradiOcitanje(prije, polozen, Date.now()));
      });
    }

    return () => {
      pretplataAplikacije.remove();
      pretplataSenzora?.remove();
      pauzirajSada();
    };
  }, [postoji, senzor, uFokusu]);

  useEffect(() => {
    if (!postoji || !uFokusu) return undefined;
    activateKeepAwakeAsync(OZNAKA_ZASLONA).catch(upozori);
    return () => {
      deactivateKeepAwake(OZNAKA_ZASLONA).catch(upozori);
    };
  }, [postoji, uFokusu]);

  useEffect(() => {
    if (!tece) return undefined;
    const mjerac = setInterval(() => setSada(Date.now()), 1000);
    return () => clearInterval(mjerac);
  }, [tece]);

  async function zapocni(kolegijId) {
    setPriprema(true);
    const imaSenzor = await senzorJeDostupan();
    const nova = novaSesija(kolegijId, Date.now());
    setSenzor(imaSenzor);
    setSesija(imaSenzor ? nova : pokreni(nova, Date.now()));
    setPriprema(false);
  }

  return {
    sesija,
    senzor,
    priprema,
    tece,
    trajanjeMs: postoji ? izracunajTrajanje(sesija, sada) : 0,
    zapocni,
    pokreni: () => promijeni(pokreni),
    pauziraj: () => promijeni(pauziraj),
    zatvori: () => setSesija(null),
  };
}
