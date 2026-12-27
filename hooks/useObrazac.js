import { useState } from 'react';

export function useObrazac(pocetniUnos) {
  const [unos, setUnos] = useState(pocetniUnos);
  const [greske, setGreske] = useState({});
  const [zauzet, setZauzet] = useState(false);

  async function izvrsi(posao) {
    setZauzet(true);
    if (!(await posao())) setZauzet(false);
  }

  async function predaj(provjeri, spremi) {
    const { zapis, greske: noveGreske, ispravno } = provjeri(unos);
    setGreske(noveGreske);
    if (ispravno) await izvrsi(() => spremi(zapis));
  }

  const promijeni = (polje) => (vrijednost) => {
    setUnos((prije) => ({ ...prije, [polje]: vrijednost }));
    setGreske((prije) => ({ ...prije, [polje]: undefined }));
  };

  return { unos, setUnos, greske, zauzet, promijeni, predaj, izvrsi };
}
