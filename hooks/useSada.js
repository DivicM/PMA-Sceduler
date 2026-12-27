import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const RAZMAK_MS = 30000;

export function useSada() {
  const [sada, setSada] = useState(() => new Date());

  useEffect(() => {
    const osvjezi = () => setSada(new Date());
    const mjerac = setInterval(osvjezi, RAZMAK_MS);
    const pretplata = AppState.addEventListener('change', (stanje) => {
      if (stanje === 'active') osvjezi();
    });

    return () => {
      clearInterval(mjerac);
      pretplata.remove();
    };
  }, []);

  return sada;
}
