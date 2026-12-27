import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { preuzmiMenzu } from '../api/racun';

export function useMenza(adresa) {
  const vidljiv = useIsFocused();
  const [otvoren, setOtvoren] = useState(vidljiv);
  const [pokusaj, setPokusaj] = useState(0);
  const [rezultat, setRezultat] = useState(null);
  const zahtjev = `${adresa}-${pokusaj}`;

  if (vidljiv && !otvoren) setOtvoren(true);

  useEffect(() => {
    if (!adresa || !otvoren) return undefined;
    let aktivan = true;

    async function ucitaj() {
      let novi;
      try {
        novi = await preuzmiMenzu(adresa);
      } catch (greska) {
        console.warn(greska);
        novi = { greska: greska.message };
      } finally {
        if (aktivan) setRezultat({ ...novi, adresa, zahtjev });
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
    };
  }, [adresa, otvoren, zahtjev]);

  return {
    ...(rezultat?.adresa === adresa ? rezultat : null),
    ucitava: rezultat?.zahtjev !== zahtjev,
    osvjezi: () => setPokusaj((broj) => broj + 1),
  };
}
