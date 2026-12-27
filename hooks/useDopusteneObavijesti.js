import { useEffect, useState } from 'react';
import { obavijestiSuDopustene } from '../components/obavijesti';
import { useSada } from './useSada';

export function useDopusteneObavijesti(potrebne) {
  const sada = useSada();
  const [dopustene, setDopustene] = useState(null);

  useEffect(() => {
    if (!potrebne) return undefined;
    let aktivan = true;

    async function provjeri() {
      try {
        const odgovor = await obavijestiSuDopustene();
        if (aktivan) setDopustene(odgovor);
      } catch (greska) {
        console.warn('Dozvola za obavijesti nije provjerena', greska);
      }
    }

    provjeri();
    return () => {
      aktivan = false;
    };
  }, [potrebne, sada]);

  return dopustene;
}
