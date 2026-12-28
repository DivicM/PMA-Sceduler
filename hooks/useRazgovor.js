import { useEffect, useRef, useState } from 'react';
import { pitajPomocnika } from '../api/pomocnik';
import { dohvatiNazivePraznika } from '../api/praznici';
import { preuzmiMenzu } from '../api/racun';
import { dohvatiAdresu, dohvatiLokacijuAkoSmije } from '../components/lokacija';
import { potvrdi } from '../components/potvrdi';
import { usePostavke } from '../context/PostavkeContext';
import { useRaspored } from '../context/RasporedContext';
import { GreskaRazgovora, vodiRazgovor } from '../logika/razgovor';
import { dohvatiBiljesku } from '../storage/prilozi';

const UPOZORENJE = {
  naslov: 'Podaci se šalju Googleu',
  opis: 'Uz pitanje se šalju nazivi kolegija i podaci potrebni za odgovor: raspored, ispiti, dolasci, vrijeme učenja, bilješka, stanje na X-ici i računi menze, adresa faksa, udaljenost od njega ili postavke. Adresa kojom se prijavljuješ i točna lokacija ne šalju se. Google ih može koristiti za poboljšanje svojih proizvoda. Ne upisuj osobne podatke.',
  gumb: 'Razumijem, pošalji',
};

async function dohvatiPraznike(od, doDatuma) {
  try {
    return await dohvatiNazivePraznika(od, doDatuma);
  } catch (greska) {
    console.warn(greska);
    return new Map();
  }
}

export function useRazgovor() {
  const postavke = usePostavke();
  const { pristanakPodaci, promijeniPostavke } = postavke;
  const raspored = useRaspored();
  const [unos, setUnos] = useState('');
  const [poruke, setPoruke] = useState([]);
  const [greska, setGreska] = useState(null);
  const [ceka, setCeka] = useState(false);
  const povijest = useRef([]);
  const prekinut = useRef(false);

  useEffect(() => {
    prekinut.current = false;
    return () => {
      prekinut.current = true;
    };
  }, []);

  const dodaj = (poruka) => setPoruke((prije) => [...prije, { ...poruka, id: prije.length }]);

  async function odgovori(pitanje) {
    setGreska(null);
    try {
      const ishod = await vodiRazgovor({
        povijest: povijest.current,
        pitanje,
        podaci: {
          raspored,
          postavke,
          dohvatiPraznike,
          dohvatiAdresu,
          preuzmiMenzu,
          dohvatiPolozaj: dohvatiLokacijuAkoSmije,
          procitajBiljesku: dohvatiBiljesku,
        },
        posalji: (koraci) => pitajPomocnika(koraci, raspored.kolegiji),
        jePrekinut: () => prekinut.current,
      });
      if (!ishod) return;
      povijest.current = ishod.koraci;
      dodaj({ autor: 'pomocnik', pitanje, ...ishod.odgovor });
    } catch (uhvacena) {
      console.warn(uhvacena);
      setGreska({
        pitanje,
        tekst:
          uhvacena instanceof GreskaRazgovora
            ? uhvacena.message
            : 'Pitanje nije obrađeno. Pokušaj ponovno.',
      });
    }
  }

  async function posalji(pitanje) {
    setCeka(true);
    const smije =
      pristanakPodaci ||
      ((await potvrdi(UPOZORENJE)) && (await promijeniPostavke({ pristanakPodaci: true })));
    if (smije) {
      setUnos('');
      dodaj({ autor: 'korisnik', tekst: pitanje });
      await odgovori(pitanje);
    }
    setCeka(false);
  }

  async function ponovi() {
    setCeka(true);
    await odgovori(greska.pitanje);
    setCeka(false);
  }

  return { poruke, greska, ceka, unos, setUnos, posalji, ponovi };
}
