import { createContext, use, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { useZapis } from '../hooks/useZapis';
import { POCETNE_POSTAVKE } from '../logika/postavke';
import { dohvatiKljuc, obrisiKljuc, spremiKljuc } from '../storage/kljuc';
import { dohvatiPostavke, spremiPostavke } from '../storage/postavke';

const PostavkeContext = createContext(null);

export function PostavkeProvider({ children }) {
  const [postavke, setPostavke] = useState(null);
  const [imaKljuc, setImaKljuc] = useState(false);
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
      let kljuc = null;
      try {
        kljuc = await dohvatiKljuc();
      } catch (greska) {
        console.warn('Gemini ključ se ne može pročitati', greska);
      }
      if (!aktivan) return;
      setImaKljuc(Boolean(kljuc));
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
    imaKljuc,
    spremiKljuc: (kljuc) =>
      zapisi(async () => {
        await spremiKljuc(kljuc);
        setImaKljuc(true);
        return true;
      }),
    obrisiKljuc: () =>
      zapisi(async () => {
        await obrisiKljuc();
        setImaKljuc(false);
        return true;
      }),
    promijeniPostavke: (izmjene) =>
      zapisi(async () => {
        const nove = { ...postavke, ...izmjene };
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
