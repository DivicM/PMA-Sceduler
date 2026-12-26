import { createContext, use, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { poredajKolegije } from '../logika/kolegij';
import * as baza from '../storage/baza';
import { dohvatiOmiljene, spremiOmiljene } from '../storage/postavke';

const RasporedContext = createContext(null);

export function RasporedProvider({ children }) {
  const [stanje, setStanje] = useState('ucitavanje');
  const [pokusaj, setPokusaj] = useState(0);
  const [kolegiji, setKolegiji] = useState([]);
  const [omiljeni, setOmiljeni] = useState([]);
  const zapisZakljucan = useRef(true);

  useEffect(() => {
    let aktivan = true;

    async function ucitaj() {
      try {
        const [spremljeniKolegiji, spremljeniOmiljeni] = await Promise.all([
          baza.dohvatiKolegije(),
          dohvatiOmiljene(),
        ]);
        if (!aktivan) return;
        setKolegiji(poredajKolegije(spremljeniKolegiji));
        setOmiljeni(
          spremljeniOmiljeni.filter((id) => spremljeniKolegiji.some((kolegij) => kolegij.id === id))
        );
        setStanje('spremno');
        zapisZakljucan.current = false;
      } catch (greska) {
        console.error(greska);
        if (aktivan) setStanje('greska');
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
      zapisZakljucan.current = true;
    };
  }, [pokusaj]);

  async function zapisi(posao) {
    if (zapisZakljucan.current) return undefined;
    zapisZakljucan.current = true;
    try {
      return await posao();
    } catch (greska) {
      console.error(greska);
      Alert.alert('Promjena nije spremljena', 'Podaci su ostali kakvi su bili. Pokušaj ponovno.');
      return undefined;
    } finally {
      zapisZakljucan.current = false;
    }
  }

  const vrijednost = {
    stanje,
    kolegiji,
    omiljeni,
    ucitajPonovno() {
      setStanje('ucitavanje');
      setPokusaj((broj) => broj + 1);
    },
    spremiKolegij: (kolegij) =>
      zapisi(async () => {
        const id = await baza.spremiKolegij(kolegij);
        setKolegiji((prije) =>
          poredajKolegije([...prije.filter((k) => k.id !== id), { ...kolegij, id }])
        );
        return id;
      }),
    obrisiKolegij: (id) =>
      zapisi(async () => {
        await baza.obrisiKolegij(id);
        setKolegiji((prije) => prije.filter((kolegij) => kolegij.id !== id));
        return true;
      }),
    promijeniOmiljeni: (id) =>
      zapisi(async () => {
        const novi = omiljeni.includes(id)
          ? omiljeni.filter((omiljeniId) => omiljeniId !== id)
          : [...omiljeni, id];
        await spremiOmiljene(novi);
        setOmiljeni(novi);
        return true;
      }),
  };

  return <RasporedContext value={vrijednost}>{children}</RasporedContext>;
}

export function useRaspored() {
  return use(RasporedContext);
}
