import { createContext, use, useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { dohvatiNazivePraznika } from '../api/praznici';
import { useZapis } from '../hooks/useZapis';
import { izDatea } from '../logika/datum';
import { izostanciKolegija, opisiIzostanke } from '../logika/izostanci';
import { poredajKolegije } from '../logika/kolegij';
import { slozOglednePodatke } from '../logika/ogledniPodaci';
import * as baza from '../storage/baza';
import { dohvatiOmiljene, spremiOmiljene } from '../storage/postavke';
import { obrisiPriloge } from '../storage/prilozi';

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
  const [vrijemeUcenja, setVrijemeUcenja] = useState(new Map());
  const [neradni, setNeradni] = useState(new Map());
  const [prijedlog, setPrijedlog] = useState(null);
  const { zapisi, zakljucan } = useZapis();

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
          spremljenoUcenje,
        ] = await Promise.all([
          baza.dohvatiKolegije(),
          dohvatiOmiljene(),
          baza.dohvatiTermine(),
          baza.dohvatiIznimke(),
          baza.dohvatiIspite(),
          baza.dohvatiIzostanke(),
          baza.dohvatiVrijemeUcenja(),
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
        setVrijemeUcenja(
          new Map(spremljenoUcenje.map(({ kolegij_id, sekunde }) => [kolegij_id, sekunde]))
        );
        setStanje('spremno');
        zakljucan.current = false;
      } catch (greska) {
        console.error(greska);
        if (aktivan) setStanje('greska');
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
      zakljucan.current = true;
    };
  }, [pokusaj, zakljucan]);

  const dodajNeradne = useCallback(
    (nazivi) =>
      setNeradni((prije) =>
        [...nazivi].every(([datum, naziv]) => prije.get(datum) === naziv)
          ? prije
          : new Map([...prije, ...nazivi])
      ),
    []
  );

  useEffect(() => {
    let aktivan = true;

    async function ucitajGodinu(godina) {
      try {
        const nazivi = await dohvatiNazivePraznika(godina, godina);
        if (aktivan) dodajNeradne(nazivi);
      } catch (greska) {
        console.warn(greska);
      }
    }

    const godina = new Date().getFullYear();
    for (const pomak of [0, -1, 1]) ucitajGodinu(String(godina + pomak));
    return () => {
      aktivan = false;
    };
  }, [dodajNeradne]);

  function upozoriNaIzostanke(noviIzostanci, termin_id) {
    const { kolegij_id } = termini.find(({ id }) => id === termin_id);
    const { naziv, dopusteni_izostanci } = kolegiji.find(({ id }) => id === kolegij_id);
    const { length } = izostanciKolegija({ termini, izostanci: noviIzostanci }, kolegij_id);
    const { prekoraceno, tekst } = opisiIzostanke(length, dopusteni_izostanci);
    if (prekoraceno) Alert.alert('Previše izostanaka', `${naziv}\n${tekst}.`);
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

  const spremiIznimke = (nove) =>
    zapisi(async () => {
      await baza.spremiIznimke(nove);
      for (const iznimka of nove) {
        zamijeniIznimku(iznimka);
        if (iznimka.vrsta === 'otkazano') makniIzostanak(iznimka.termin_id, iznimka.izvorni_datum);
      }
      return true;
    });

  async function ocistiPriloge(idevi, naslov) {
    const ishodi = await Promise.allSettled(idevi.map(obrisiPriloge));
    const neuspjeli = ishodi.filter(({ status }) => status === 'rejected');
    if (neuspjeli.length === 0) return;
    for (const { reason } of neuspjeli) console.error(reason);
    Alert.alert(naslov, 'Neke bilješke ili fotografije ostale su na uređaju.');
  }

  function ucitajPonovno() {
    setStanje('ucitavanje');
    setPokusaj((broj) => broj + 1);
  }

  const vrijednost = {
    stanje,
    kolegiji,
    omiljeni,
    termini,
    iznimke,
    ispiti,
    izostanci,
    vrijemeUcenja,
    neradni,
    dodajNeradne,
    prijedlog,
    setPrijedlog,
    ucitajPonovno,
    ucitajOglednePodatke: () =>
      zapisi(async () => {
        await baza.upisiOglednePodatke(slozOglednePodatke(izDatea(new Date())));
        ucitajPonovno();
        return true;
      }),
    zamijeniRaspored: (noviKolegiji) =>
      zapisi(async () => {
        const stari = await baza.zamijeniRaspored(noviKolegiji);
        setPrijedlog(null);
        await ocistiPriloge(stari, 'Raspored je zamijenjen');
        setPokusaj((broj) => broj + 1);
        return true;
      }),
    spremiSesiju: (sesija) =>
      zapisi(async () => {
        const id = await baza.spremiSesiju(sesija);
        const { kolegij_id, trajanje_sekundi } = sesija;
        setVrijemeUcenja((prije) =>
          new Map(prije).set(kolegij_id, (prije.get(kolegij_id) ?? 0) + trajanje_sekundi)
        );
        return id;
      }),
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
        await ocistiPriloge([id], 'Kolegij je obrisan');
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
    spremiIznimke,
    otkaziPojavu: (termin_id, izvorni_datum) =>
      spremiIznimke([{ termin_id, izvorni_datum, vrsta: 'otkazano' }]),
    dodajIzostanak: (termin_id, datum) =>
      zapisi(async () => {
        await baza.dodajIzostanak(termin_id, datum);
        setIzostanci((prije) =>
          [...prije, { termin_id, datum }].sort((a, b) => (a.datum > b.datum ? 1 : -1))
        );
        upozoriNaIzostanke([...izostanci, { termin_id, datum }], termin_id);
        return true;
      }),
    obrisiIzostanak: (termin_id, datum) =>
      zapisi(async () => {
        await baza.obrisiIzostanak(termin_id, datum);
        makniIzostanak(termin_id, datum);
        return true;
      }),
    uskladiIzostanke: ({ dodani, uklonjeni }) =>
      zapisi(async () => {
        await baza.uskladiIzostanke({ dodani, uklonjeni });
        const promijenjeni = [...dodani, ...uklonjeni];
        setIzostanci((prije) =>
          [
            ...prije.filter(
              (stari) =>
                !promijenjeni.some(({ termin_id, datum }) => jeIzostanakZa(termin_id, datum)(stari))
            ),
            ...dodani,
          ].sort((a, b) => a.datum.localeCompare(b.datum))
        );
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
