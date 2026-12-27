import { useNavigation, useRouter, useTheme } from 'expo-router';
import { useEffect } from 'react';
import { Text } from 'react-native';
import { useRaspored } from '../context/RasporedContext';
import { useObrazac } from '../hooks/useObrazac';
import { izDatea, oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { slozRaspored } from '../logika/raspored';
import { nazivVrste, provjeriPremjestaj } from '../logika/termin';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import Obrazac from './Obrazac';
import PoljaVremena from './PoljaVremena';
import Polje from './Polje';
import PoljeBiranja from './PoljeBiranja';
import { potvrdi, potvrdiPreklapanja } from './potvrdi';

export default function ObrazacIznimke({ termin, datum }) {
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const {
    kolegiji,
    termini,
    iznimke,
    ispiti,
    izostanci,
    spremiIznimku,
    ukloniIznimku,
    otkaziPojavu,
    dodajIzostanak,
    obrisiIzostanak,
  } = useRaspored();
  const kolegij = kolegiji.find(({ id }) => id === termin.kolegij_id);
  const iznimka = iznimke.find(
    ({ termin_id, izvorni_datum }) => termin_id === termin.id && izvorni_datum === datum
  );
  const izostao = izostanci.some(
    (izostanak) => izostanak.termin_id === termin.id && izostanak.datum === datum
  );
  const odrzanoIliDanas = (iznimka?.novi_datum ?? datum) <= izDatea(new Date());
  const { unos, setUnos, greske, zauzet, promijeni, predaj, izvrsi } = useObrazac({
    datum: iznimka?.novi_datum ?? datum,
    pocetak: iznimka?.novi_pocetak ?? termin.pocetak,
    kraj: iznimka?.novi_kraj ?? termin.kraj,
    dvorana: iznimka?.nova_dvorana ?? termin.dvorana,
  });

  useEffect(() => {
    navigation.setOptions({ title: 'Jedan termin' });
  }, [navigation]);

  async function premjesti(zapis) {
    const ostale = slozRaspored({
      termini,
      iznimke,
      ispiti,
      od: zapis.datum,
      doDatuma: zapis.datum,
    }).filter(
      ({ termin_id, izvorni_datum }) => termin_id !== termin.id || izvorni_datum !== datum
    );
    if (!(await potvrdiPreklapanja([zapis], ostale, kolegiji))) return false;

    return zavrsi(
      spremiIznimku({
        termin_id: termin.id,
        izvorni_datum: datum,
        vrsta: 'premjesteno',
        novi_datum: zapis.datum,
        novi_pocetak: zapis.pocetak,
        novi_kraj: zapis.kraj,
        nova_dvorana: zapis.dvorana,
      })
    );
  }

  async function zavrsi(zapis) {
    const uspjelo = await zapis;
    if (uspjelo) router.back();
    return uspjelo;
  }

  const otkazi = () =>
    izvrsi(async () => {
      const potvrdeno = await potvrdi({
        naslov: 'Otkazati ovaj termin?',
        opis: `${kolegij.naziv}, ${oblikujDanIDatum(datum)}. Ostali tjedni ostaju isti.`,
        gumb: 'Otkaži termin',
        opasno: true,
      });
      return potvrdeno && zavrsi(otkaziPojavu(termin.id, datum));
    });

  return (
    <Obrazac>
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        {kolegij.naziv}
      </Text>
      <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
        {`${nazivVrste(termin.vrsta)}, ${oblikujDanIDatum(datum)}, ${oblikujRaspon(termin)}`}
      </Text>
      {iznimka && (
        <Gumb
          naslov={iznimka.vrsta === 'otkazano' ? 'Poništi otkazivanje' : 'Vrati na redovni termin'}
          onemogucen={zauzet}
          onPress={() => izvrsi(() => zavrsi(ukloniIznimku(termin.id, datum)))}
        />
      )}
      {(izostao || (odrzanoIliDanas && iznimka?.vrsta !== 'otkazano')) && (
        <Gumb
          naslov={izostao ? 'Poništi izostanak' : 'Zabilježi izostanak'}
          onemogucen={zauzet}
          onPress={() =>
            izvrsi(() => zavrsi((izostao ? obrisiIzostanak : dodajIzostanak)(termin.id, datum)))
          }
        />
      )}
      <PoljeBiranja
        oznaka="Novi datum"
        nacin="date"
        vrijednost={unos.datum}
        onPromijeni={promijeni('datum')}
      />
      <PoljaVremena unos={unos} setUnos={setUnos} promijeni={promijeni} greska={greske.kraj} />
      <Polje
        oznaka="Dvorana (neobavezno)"
        value={unos.dvorana}
        onChangeText={promijeni('dvorana')}
        maxLength={50}
      />
      <Gumb
        naslov="Spremi za ovaj datum"
        onemogucen={zauzet}
        onPress={() => predaj(provjeriPremjestaj, premjesti)}
      />
      {iznimka?.vrsta !== 'otkazano' && (
        <Gumb naslov="Otkaži ovaj termin" opasan onemogucen={zauzet} onPress={otkazi} />
      )}
      <Gumb
        naslov="Uredi sve tjedne"
        onemogucen={zauzet}
        onPress={() =>
          router.replace({ pathname: '/obrasci/termin', params: { id: termin.id } })
        }
      />
    </Obrazac>
  );
}
