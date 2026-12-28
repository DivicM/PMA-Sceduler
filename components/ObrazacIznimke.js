import { useNavigation, useRouter, useTheme } from 'expo-router';
import { useEffect } from 'react';
import { Text } from 'react-native';
import { useRaspored } from '../context/RasporedContext';
import { useObrazac } from '../hooks/useObrazac';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { slozRaspored } from '../logika/raspored';
import { nazivVrste, provjeriPremjestaj } from '../logika/termin';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import Obrazac from './Obrazac';
import PoljaVremena from './PoljaVremena';
import Polje from './Polje';
import PoljeBiranja from './PoljeBiranja';
import { potvrdiPreklapanja } from './potvrdi';

export default function ObrazacIznimke({ termin, datum }) {
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, termini, iznimke, ispiti, neradni, spremiIznimku } = useRaspored();
  const kolegij = kolegiji.find(({ id }) => id === termin.kolegij_id);
  const iznimka = iznimke.find(
    ({ termin_id, izvorni_datum }) => termin_id === termin.id && izvorni_datum === datum
  );
  const { unos, setUnos, greske, zauzet, promijeni, predaj } = useObrazac({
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
      neradni,
      od: zapis.datum,
      doDatuma: zapis.datum,
    }).filter(({ termin_id, izvorni_datum }) => termin_id !== termin.id || izvorni_datum !== datum);
    if (!(await potvrdiPreklapanja([zapis], ostale, kolegiji))) return false;

    const uspjelo = await spremiIznimku({
      termin_id: termin.id,
      izvorni_datum: datum,
      vrsta: 'premjesteno',
      novi_datum: zapis.datum,
      novi_pocetak: zapis.pocetak,
      novi_kraj: zapis.kraj,
      nova_dvorana: zapis.dvorana,
    });
    if (uspjelo) router.back();
    return uspjelo;
  }

  return (
    <Obrazac>
      <Text accessibilityRole="header" style={[stilovi.naslov, { color: colors.text }]}>
        {kolegij.naziv}
      </Text>
      <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
        {`${nazivVrste(termin.vrsta)}, ${oblikujDanIDatum(datum)}, ${oblikujRaspon(termin)}`}
      </Text>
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
    </Obrazac>
  );
}
