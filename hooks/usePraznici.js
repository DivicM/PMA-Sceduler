import { useEffect, useState } from 'react';
import { dohvatiPraznike } from '../api/praznici';

export function usePraznici(godina) {
  const [pokusaj, setPokusaj] = useState(0);
  const [rezultat, setRezultat] = useState(null);
  const zahtjev = `${godina}-${pokusaj}`;

  useEffect(() => {
    let aktivan = true;

    async function ucitaj() {
      let novi;
      try {
        novi = await dohvatiPraznike(godina);
      } catch (greska) {
        console.warn(greska);
        novi = { greska: greska.message };
      } finally {
        if (aktivan) setRezultat({ ...novi, zahtjev });
      }
    }

    ucitaj();
    return () => {
      aktivan = false;
    };
  }, [godina, zahtjev]);

  return {
    ...(rezultat?.zahtjev === zahtjev ? rezultat : { ucitava: true }),
    pokusajPonovno: () => setPokusaj((broj) => broj + 1),
  };
}
