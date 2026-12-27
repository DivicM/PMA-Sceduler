import { createContext, use, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { useZapis } from '../hooks/useZapis';
import { POCETNE_POSTAVKE } from '../logika/postavke';
import { dohvatiPostavke, spremiPostavke } from '../storage/postavke';

const PostavkeContext = createContext(null);

export function PostavkeProvider({ children }) {
  const [postavke, setPostavke] = useState(null);
  const { zapisi, zakljucan } = useZapis();

  useEffect(() => {
    let aktivan = true;

    async function ucitaj() {
      let spremljene = POCETNE_POSTAVKE;
      try {
        spremljene = await dohvatiPostavke();
      } catch (greska) {
        console.warn('Postavke se ne mogu pročitati, koriste se početne', greska);
      }
      if (!aktivan) return;
      Appearance.setColorScheme(spremljene.tema);
      setPostavke(spremljene);
      zakljucan.current = false;
    }

    ucitaj();
    return () => {
      aktivan = false;
      zakljucan.current = true;
    };
  }, [zakljucan]);

  if (!postavke) return null;

  const vrijednost = {
    ...postavke,
    promijeniPostavke: (izmjene) =>
      zapisi(async () => {
        const nove = { ...(await dohvatiPostavke()), ...izmjene };
        await spremiPostavke(nove);
        if (izmjene.tema) Appearance.setColorScheme(izmjene.tema);
        setPostavke(nove);
        return true;
      }),
  };

  return <PostavkeContext value={vrijednost}>{children}</PostavkeContext>;
}

export function usePostavke() {
  return use(PostavkeContext);
}
