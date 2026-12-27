import { createContext, use, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { poredajKolegije } from '../logika/kolegij';
import * as baza from '../storage/baza';
import { dohvatiOmiljene, spremiOmiljene } from '../storage/postavke';

const RasporedContext = createContext(null);

const zamijeniPoId = (popis, zapis) => [...popis.filter(({ id }) => id !== zapis.id), zapis];

const jeIzostanakZa = (termin_id, datum) => (izostanak) =>
  izostanak.termin_id === termin_id && izostanak.datum === datum;

const jeIznimkaZa = (termin_id, izvorni_datum) => (iznimka) =>
  iznimka.termin_id === termin_id && iznimka.izvorni_datum === izvorni_datum;

export function RasporedProvider({ children }) {
  const [stanje, setStanje] = useState('ucitavanje');
  const [pokusaj, setPokusaj] = useState(0);
  const [kolegiji, setKolegiji] = useState([]);
  const [omiljeni, setOmiljeni] = useState([]);
  const [termini, setTermini] = useState([]);
  const [iznimke, setIznimke] = useState([]);
  const [ispiti, setIspiti] = useState([]);
  const [izostanci, setIzostanci] = useState([]);
  const zapisZakljucan = useRef(true);

  useEffect(() => {
    let aktivan = true;

    async function ucitaj() {
      try {
        const [
          spremljeniKolegiji,
          spremljeniOmiljeni,
          spremljeniTermini,
          spremljeneIznimke,
          spremljeniIspiti,
          spremljeniIzostanci,
        ] = await Promise.all([
          baza.dohvatiKolegije(),
          dohvatiOmiljene(),
          baza.dohvatiTermine(),
          baza.dohvatiIznimke(),
          baza.dohvatiIspite(),
          baza.dohvatiIzostanke(),
        ]);
        if (!aktivan) return;
        setKolegiji(poredajKolegije(spremljeniKolegiji));
        setOmiljeni(
          spremljeniOmiljeni.filter((id) => spremljeniKolegiji.some((kolegij) => kolegij.id === id))
        );
        setTermini(spremljeniTermini);
        setIznimke(spremljeneIznimke);
        setIspiti(spremljeniIspiti);
        setIzostanci(spremljeniIzostanci);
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

  function zadrziTermine(uvjet) {
    const preostali = termini.filter(uvjet);
    setTermini(preostali);
    const imaTermin = ({ termin_id }) => preostali.some(({ id }) => id === termin_id);
    setIznimke((prije) => prije.filter(imaTermin));
    setIzostanci((prije) => prije.filter(imaTermin));
  }

  function zamijeniIznimku(iznimka) {
    const jeIsta = jeIznimkaZa(iznimka.termin_id, iznimka.izvorni_datum);
    setIznimke((prije) => [...prije.filter((druga) => !jeIsta(druga)), iznimka]);
  }

  function makniIzostanak(termin_id, datum) {
    const jeTrazeni = jeIzostanakZa(termin_id, datum);
    setIzostanci((prije) => prije.filter((izostanak) => !jeTrazeni(izostanak)));
  }

  const vrijednost = {
    stanje,
    kolegiji,
    omiljeni,
    termini,
    iznimke,
    ispiti,
    izostanci,
    ucitajPonovno() {
      setStanje('ucitavanje');
      setPokusaj((broj) => broj + 1);
    },
    spremiKolegij: (kolegij) =>
      zapisi(async () => {
        const id = await baza.spremiKolegij(kolegij);
        setKolegiji((prije) => poredajKolegije(zamijeniPoId(prije, { ...kolegij, id })));
        return id;
      }),
    obrisiKolegij: (id) =>
      zapisi(async () => {
        await baza.obrisiKolegij(id);
        setKolegiji((prije) => prije.filter((kolegij) => kolegij.id !== id));
        zadrziTermine(({ kolegij_id }) => kolegij_id !== id);
        setIspiti((prije) => prije.filter(({ kolegij_id }) => kolegij_id !== id));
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
    spremiTermin: (termin) =>
      zapisi(async () => {
        const id = await baza.spremiTermin(termin);
        setTermini((prije) => zamijeniPoId(prije, { ...termin, id }));
        return id;
      }),
    obrisiTermin: (id) =>
      zapisi(async () => {
        await baza.obrisiTermin(id);
        zadrziTermine((termin) => termin.id !== id);
        return true;
      }),
    spremiIznimku: (iznimka) =>
      zapisi(async () => {
        await baza.spremiIznimku(iznimka);
        zamijeniIznimku(iznimka);
        return true;
      }),
    otkaziPojavu: (termin_id, izvorni_datum) =>
      zapisi(async () => {
        await baza.otkaziPojavu(termin_id, izvorni_datum);
        zamijeniIznimku({ termin_id, izvorni_datum, vrsta: 'otkazano' });
        makniIzostanak(termin_id, izvorni_datum);
        return true;
      }),
    dodajIzostanak: (termin_id, datum) =>
      zapisi(async () => {
        await baza.dodajIzostanak(termin_id, datum);
        setIzostanci((prije) =>
          [...prije, { termin_id, datum }].sort((a, b) => (a.datum > b.datum ? 1 : -1))
        );
        return true;
      }),
    obrisiIzostanak: (termin_id, datum) =>
      zapisi(async () => {
        await baza.obrisiIzostanak(termin_id, datum);
        makniIzostanak(termin_id, datum);
        return true;
      }),
    spremiIspit: (ispit) =>
      zapisi(async () => {
        const id = await baza.spremiIspit(ispit);
        setIspiti((prije) => zamijeniPoId(prije, { ...ispit, id }));
        return id;
      }),
    obrisiIspit: (id) =>
      zapisi(async () => {
        await baza.obrisiIspit(id);
        setIspiti((prije) => prije.filter((ispit) => ispit.id !== id));
        return true;
      }),
    ukloniIznimku: (termin_id, izvorni_datum) =>
      zapisi(async () => {
        await baza.obrisiIznimku(termin_id, izvorni_datum);
        const jeUklonjena = jeIznimkaZa(termin_id, izvorni_datum);
        setIznimke((prije) => prije.filter((iznimka) => !jeUklonjena(iznimka)));
        return true;
      }),
  };

  return <RasporedContext value={vrijednost}>{children}</RasporedContext>;
}

export function useRaspored() {
  return use(RasporedContext);
}
