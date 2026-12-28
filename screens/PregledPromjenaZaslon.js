import { useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import Gumb from '../components/Gumb';
import KarticaPromjene from '../components/KarticaPromjene';
import Obrazac from '../components/Obrazac';
import OkvirPolja from '../components/OkvirPolja';
import Poruka from '../components/Poruka';
import { potvrdiPreklapanja } from '../components/potvrdi';
import { useRaspored } from '../context/RasporedContext';
import { izDatea } from '../logika/datum';
import { dopuniPromjenu, pripremiPromjene, provjeriPromjene } from '../logika/promjene';
import { nadiNadolazece, slozRaspored } from '../logika/raspored';
import { stilovi } from '../styles/stilovi';

function Pregled({ prijedlog }) {
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, termini, iznimke, ispiti, neradni, spremiIznimke, setPrijedlog } =
    useRaspored();
  const pojave = nadiNadolazece({ termini, iznimke, ispiti }, izDatea(new Date())).filter(
    ({ termin_id }) => termin_id
  );
  const [promjene, setPromjene] = useState(() => pripremiPromjene(prijedlog.promjene, pojave));
  const [provjereno, setProvjereno] = useState(false);
  const [zauzet, setZauzet] = useState(false);
  const dopunjene = promjene.map((promjena) => dopuniPromjenu(promjena, pojave));
  const { greske, ispravno, iznimke: nove } = provjeriPromjene(dopunjene);

  function zatvori() {
    setPrijedlog(null);
    router.back();
  }

  async function primijeni() {
    setProvjereno(true);
    if (!ispravno) return;
    setZauzet(true);

    const mijenjane = new Set(dopunjene.map(({ kljuc }) => kljuc));
    const premjestene = dopunjene.filter(({ radnja }) => radnja === 'premjestaj');
    const ostale = premjestene
      .map(({ datum }) => datum)
      .filter((datum, redni, svi) => svi.indexOf(datum) === redni)
      .flatMap((datum) =>
        slozRaspored({ termini, iznimke, ispiti, neradni, od: datum, doDatuma: datum })
      )
      .filter(({ kljuc }) => !mijenjane.has(kljuc));

    const spremljeno =
      (await potvrdiPreklapanja(premjestene, ostale, kolegiji)) && (await spremiIznimke(nove));
    if (spremljeno) zatvori();
    else setZauzet(false);
  }

  return (
    <Obrazac>
      <OkvirPolja oznaka="Tekst obavijesti">
        <Text selectable style={[stilovi.tekst, { color: colors.prigusen }]}>
          {prijedlog.tekst}
        </Text>
      </OkvirPolja>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Usporedi podatke s obaviješću, ispravi ih i dopuni ono što nedostaje.
      </Text>
      {dopunjene.map((promjena, redni) => (
        <KarticaPromjene
          key={promjena.id}
          promjena={promjena}
          pojave={pojave}
          greske={provjereno ? greske[redni] : undefined}
          setPromjena={(izmijeni) =>
            setPromjene((prije) =>
              prije.map((druga) => (druga.id === promjena.id ? izmijeni(druga) : druga))
            )
          }
          onIzbaci={
            promjene.length > 1
              ? () => setPromjene((prije) => prije.filter(({ id }) => id !== promjena.id))
              : undefined
          }
        />
      ))}
      <Gumb naslov="Primijeni" onemogucen={zauzet} onPress={primijeni} />
      <Gumb naslov="Odbaci" opasan onemogucen={zauzet} onPress={zatvori} />
    </Obrazac>
  );
}

export default function PregledPromjenaZaslon() {
  const { prijedlog } = useRaspored();
  const [otvoreni] = useState(prijedlog);

  return otvoreni ? (
    <Pregled prijedlog={otvoreni} />
  ) : (
    <Poruka naslov="Nema promjena za pregled" opis="Zalijepi obavijest u razgovor s pomoćnikom." />
  );
}
