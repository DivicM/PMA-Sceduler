import { useNavigation, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useRaspored } from '../context/RasporedContext';
import { useObrazac } from '../hooks/useObrazac';
import { DANI, danUTjednu, dodajDane, izDatea } from '../logika/datum';
import { nadiPreklapanja, opisiPreklapanja, slozRaspored } from '../logika/raspored';
import { pomakniPocetak, PONAVLJANJA, provjeriTermin, VRSTE_TERMINA } from '../logika/termin';
import Gumb from './Gumb';
import IzborOpcija from './IzborOpcija';
import Obrazac from './Obrazac';
import OkvirPolja from './OkvirPolja';
import Polje from './Polje';
import PoljeBiranja from './PoljeBiranja';
import { potvrdi } from './potvrdi';

const TRAJANJE_SEMESTRA_DANA = 105;

function noviTermin(kolegij_id, zadnjiTermin) {
  const danas = izDatea(new Date());
  return {
    kolegij_id,
    vrsta: 'predavanje',
    dan: danUTjednu(danas),
    pocetak: 480,
    kraj: 570,
    dvorana: '',
    ponavljanje: 1,
    vrijedi_od: zadnjiTermin?.vrijedi_od ?? danas,
    vrijedi_do: zadnjiTermin?.vrijedi_do ?? dodajDane(danas, TRAJANJE_SEMESTRA_DANA),
  };
}

export default function ObrazacTermina({ termin, kolegijId }) {
  const navigation = useNavigation();
  const router = useRouter();
  const { kolegiji, termini, iznimke, spremiTermin, obrisiTermin } = useRaspored();
  const { unos, setUnos, greske, zauzet, promijeni, predaj, izvrsi } = useObrazac(
    () => termin ?? noviTermin(kolegijId, termini.at(-1))
  );

  useEffect(() => {
    if (termin) navigation.setOptions({ title: 'Uredi termin' });
  }, [navigation, termin]);

  async function spremi(zapis) {
    const razdoblje = { iznimke, od: zapis.vrijedi_od, doDatuma: zapis.vrijedi_do };
    const preklapanja = nadiPreklapanja(
      slozRaspored({ ...razdoblje, termini: [zapis] }),
      slozRaspored({ ...razdoblje, termini: termini.filter(({ id }) => id !== zapis.id) })
    );
    const nastavi =
      preklapanja.length === 0 ||
      (await potvrdi({
        naslov: 'Termin se preklapa',
        opis: opisiPreklapanja(preklapanja, kolegiji),
        gumb: 'Spremi svejedno',
      }));
    const id = nastavi && (await spremiTermin(zapis));
    if (id) router.back();
    return id;
  }

  const obrisi = () =>
    izvrsi(async () => {
      const potvrdeno = await potvrdi({
        naslov: 'Obrisati termin?',
        opis: 'Termin se briše iz svih tjedana, zajedno s njegovim izmjenama i izostancima.',
        gumb: 'Obriši',
        opasno: true,
      });
      const obrisano = potvrdeno && (await obrisiTermin(termin.id));
      if (obrisano) router.back();
      return obrisano;
    });

  return (
    <Obrazac>
      <OkvirPolja oznaka="Kolegij" greska={greske.kolegij_id}>
        <IzborOpcija
          oznaka="Kolegij"
          opcije={kolegiji.map(({ id, naziv }) => ({ vrijednost: id, naziv }))}
          odabrano={unos.kolegij_id}
          onOdaberi={promijeni('kolegij_id')}
        />
      </OkvirPolja>
      <OkvirPolja oznaka="Vrsta">
        <IzborOpcija
          oznaka="Vrsta termina"
          opcije={VRSTE_TERMINA}
          odabrano={unos.vrsta}
          onOdaberi={promijeni('vrsta')}
        />
      </OkvirPolja>
      <OkvirPolja oznaka="Dan">
        <IzborOpcija
          oznaka="Dan u tjednu"
          opcije={DANI}
          odabrano={unos.dan}
          onOdaberi={promijeni('dan')}
        />
      </OkvirPolja>
      <PoljeBiranja
        oznaka="Početak"
        nacin="time"
        vrijednost={unos.pocetak}
        onPromijeni={(pocetak) => setUnos((prije) => pomakniPocetak(prije, pocetak))}
      />
      <PoljeBiranja
        oznaka="Kraj"
        nacin="time"
        vrijednost={unos.kraj}
        onPromijeni={promijeni('kraj')}
        greska={greske.kraj}
      />
      <Polje
        oznaka="Dvorana (neobavezno)"
        value={unos.dvorana}
        onChangeText={promijeni('dvorana')}
        maxLength={50}
      />
      <OkvirPolja oznaka="Ponavljanje">
        <IzborOpcija
          oznaka="Ponavljanje"
          opcije={PONAVLJANJA}
          odabrano={unos.ponavljanje}
          onOdaberi={promijeni('ponavljanje')}
        />
      </OkvirPolja>
      <PoljeBiranja
        oznaka="Vrijedi od"
        nacin="date"
        vrijednost={unos.vrijedi_od}
        onPromijeni={promijeni('vrijedi_od')}
      />
      <PoljeBiranja
        oznaka="Vrijedi do"
        nacin="date"
        vrijednost={unos.vrijedi_do}
        onPromijeni={promijeni('vrijedi_do')}
        greska={greske.vrijedi_do}
      />
      <Gumb
        naslov={zauzet ? 'Pričekaj…' : 'Spremi'}
        onemogucen={zauzet}
        onPress={() => predaj(provjeriTermin, spremi)}
      />
      {termin && <Gumb naslov="Obriši termin" opasan onemogucen={zauzet} onPress={obrisi} />}
    </Obrazac>
  );
}
