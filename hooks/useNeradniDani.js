import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { dohvatiNeradneDane } from '../api/praznici';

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
        const popisi = await Promise.all(
          [...new Set([prvaGodina, zadnjaGodina])].map(dohvatiNeradneDane)
        );
        const nazivi = new Map(popisi.flat().map(({ datum, naziv }) => [datum, naziv]));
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
