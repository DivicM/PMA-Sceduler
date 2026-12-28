import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { dohvatiNazivePraznika } from '../api/praznici';
import { useRaspored } from '../context/RasporedContext';

export function useNeradniDani(od, doDatuma) {
  const uFokusu = useIsFocused();
  const { neradni, dodajNeradne } = useRaspored();
  const [nedostupno, setNedostupno] = useState(false);
  const prvaGodina = od.slice(0, 4);
  const zadnjaGodina = doDatuma.slice(0, 4);

  useEffect(() => {
    if (!uFokusu) return undefined;
    let aktivan = true;

    async function ucitaj() {
      try {
        const nazivi = await dohvatiNazivePraznika(prvaGodina, zadnjaGodina);
        if (!aktivan) return;
        dodajNeradne(nazivi);
        setNedostupno(false);
      } catch (greska) {
        console.warn(greska);
        if (aktivan) setNedostupno(true);
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
    };
  }, [uFokusu, prvaGodina, zadnjaGodina, dodajNeradne]);

  return { nazivi: neradni, nedostupno };
}
