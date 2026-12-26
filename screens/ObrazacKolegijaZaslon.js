import { useLocalSearchParams, useNavigation, useRouter, useTheme } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import Gumb from '../components/Gumb';
import IzborOpcija from '../components/IzborOpcija';
import Obrazac from '../components/Obrazac';
import Polje from '../components/Polje';
import Poruka from '../components/Poruka';
import { useRaspored } from '../context/RasporedContext';
import { procitajId } from '../logika/id';
import { NAJDULJI_NAZIV, provjeriKolegij } from '../logika/kolegij';
import { stilovi } from '../styles/stilovi';
import { BOJE_KOLEGIJA } from '../styles/teme';

export default function ObrazacKolegijaZaslon() {
  const { id: parametar } = useLocalSearchParams();
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, spremiKolegij } = useRaspored();
  const uredivanje = parametar !== undefined;
  const postojeci = kolegiji.find(({ id }) => id === procitajId(parametar));

  const [unos, setUnos] = useState({
    naziv: postojeci?.naziv ?? '',
    profesor: postojeci?.profesor ?? '',
    boja: postojeci?.boja ?? BOJE_KOLEGIJA[0].vrijednost,
    izostanci: String(postojeci?.dopusteni_izostanci ?? ''),
  });
  const [greske, setGreske] = useState({});
  const [sprema, setSprema] = useState(false);
  const poljeProfesor = useRef(null);
  const poljeIzostanci = useRef(null);

  useEffect(() => {
    if (uredivanje) navigation.setOptions({ title: 'Uredi kolegij' });
  }, [navigation, uredivanje]);

  if (uredivanje && !postojeci) {
    return (
      <Poruka naslov="Kolegij nije pronađen" opis="Poveznica je neispravna ili je kolegij obrisan." />
    );
  }

  const promijeni = (polje) => (vrijednost) => {
    setUnos((prije) => ({ ...prije, [polje]: vrijednost }));
    setGreske((prije) => ({ ...prije, [polje]: undefined }));
  };

  async function spremi() {
    const provjera = provjeriKolegij(unos);
    setGreske(provjera.greske);
    if (!provjera.ispravno) return;

    setSprema(true);
    const id = await spremiKolegij({ ...provjera.kolegij, id: postojeci?.id });
    if (!id) setSprema(false);
    else if (uredivanje) router.back();
    else router.replace(`/kolegiji/${id}`);
  }

  return (
    <Obrazac>
      <Polje
        oznaka="Naziv"
        value={unos.naziv}
        onChangeText={promijeni('naziv')}
        greska={greske.naziv}
        maxLength={NAJDULJI_NAZIV}
        placeholder="npr. Baze podataka"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => poljeProfesor.current.focus()}
      />
      <Polje
        ref={poljeProfesor}
        oznaka="Profesor (neobavezno)"
        value={unos.profesor}
        onChangeText={promijeni('profesor')}
        maxLength={NAJDULJI_NAZIV}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => poljeIzostanci.current.focus()}
      />
      <Polje
        ref={poljeIzostanci}
        oznaka="Dopušteni broj izostanaka (neobavezno)"
        value={unos.izostanci}
        onChangeText={promijeni('izostanci')}
        greska={greske.izostanci}
        keyboardType="number-pad"
        maxLength={2}
      />
      <Text style={[stilovi.oznaka, { color: colors.text }]}>Boja</Text>
      <IzborOpcija
        oznaka="Boja kolegija"
        opcije={BOJE_KOLEGIJA.map((boja) => ({ ...boja, boja: colors.kolegiji[boja.vrijednost] }))}
        odabrano={unos.boja}
        onOdaberi={promijeni('boja')}
      />
      <Gumb naslov={sprema ? 'Spremanje…' : 'Spremi'} onemogucen={sprema} onPress={spremi} />
    </Obrazac>
  );
}
