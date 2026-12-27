import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { dohvatiNazivePraznika } from '../api/praznici';

export function useNeradniDani(od, doDatuma) {
  const uFokusu = useIsFocused();
  const [neradni, setNeradni] = useState({ nazivi: new Map(), nedostupno: false });
  const prvaGodina = od.slice(0, 4);
  const zadnjaGodina = doDatuma.slice(0, 4);

  useEffect(() => {
    if (!uFokusu) return undefined;
    let aktivan = true;

    async function ucitaj() {
      try {
        const nazivi = await dohvatiNazivePraznika(prvaGodina, zadnjaGodina);
        if (aktivan) setNeradni({ nazivi, nedostupno: false });
      } catch (greska) {
        console.warn(greska);
        if (aktivan) setNeradni((prije) => ({ ...prije, nedostupno: true }));
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
    };
  }, [uFokusu, prvaGodina, zadnjaGodina]);

  return neradni;
}
