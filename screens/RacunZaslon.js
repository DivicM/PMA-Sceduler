import { useNavigation, useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { preuzmiRaspored } from '../api/racun';
import Gumb from '../components/Gumb';
import Napomena from '../components/Napomena';
import Obrazac from '../components/Obrazac';
import Podatak from '../components/Podatak';
import Polje from '../components/Polje';
import { potvrdi } from '../components/potvrdi';
import Radnje, { UVLAKA } from '../components/Radnje';
import { usePostavke } from '../context/PostavkeContext';
import { useRaspored } from '../context/RasporedContext';
import { izDatea, oblikujDatum } from '../logika/datum';
import { provjeriAdresu } from '../logika/racun';
import { obrisiKopijuMenze } from '../storage/postavke';
import { stilovi } from '../styles/stilovi';
import { BOJE_KOLEGIJA } from '../styles/teme';

const BOJE = BOJE_KOLEGIJA.map(({ vrijednost }) => vrijednost);

export default function RacunZaslon() {
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const { racun, promijeniPostavke } = usePostavke();
  const { stanje, kolegiji, zamijeniRaspored } = useRaspored();
  const [unos, setUnos] = useState('');
  const [greska, setGreska] = useState();
  const [preuzima, setPreuzima] = useState(false);
  const onemogucen = preuzima || stanje !== 'spremno';

  async function preuzmi(adresa) {
    const potvrdeno =
      kolegiji.length === 0 ||
      (await potvrdi({
        naslov: 'Zamijeniti cijeli raspored?',
        opis: `Trajno se brišu svi postojeći kolegiji (${kolegiji.length}), njihovi termini, ispiti, izostanci, vrijeme učenja, bilješke i fotografije.`,
        gumb: 'Obriši i preuzmi',
        opasno: true,
      }));
    if (!potvrdeno) return;

    setPreuzima(true);
    try {
      const zamijenjen = await zamijeniRaspored(await preuzmiRaspored(BOJE));
      if (zamijenjen) {
        await promijeniPostavke({ racun: { adresa, osvjezeno: izDatea(new Date()) } });
        setUnos('');
        if (navigation.isFocused()) router.dismissTo('/tjedan');
      }
    } catch (kvar) {
      console.warn(kvar);
      Alert.alert('Raspored nije preuzet', `${kvar.message} Postojeći raspored nije promijenjen.`);
    } finally {
      setPreuzima(false);
    }
  }

  function prijavi() {
    if (onemogucen) return;
    const { zapis, greske, ispravno } = provjeriAdresu(unos);
    setGreska(greske.adresa);
    if (ispravno) preuzmi(zapis.adresa);
  }

  async function odjavi() {
    const potvrdeno = await potvrdi({
      naslov: 'Odjaviti se?',
      opis: 'Adresa i stanje menze brišu se s uređaja, a preuzeti raspored ostaje.',
      gumb: 'Odjavi se',
    });
    if (!potvrdeno || !(await promijeniPostavke({ racun: null }))) return;
    try {
      await obrisiKopijuMenze();
    } catch (kvar) {
      console.warn('Kopija stanja menze nije obrisana', kvar);
    }
  }

  return (
    <Obrazac>
      <Text accessibilityRole="header" style={[stilovi.veliki, { color: colors.text }]}>
        {racun ? 'Prijavljeni račun' : 'Demo prijava'}
      </Text>
      <Napomena>
        Ovo je simulacija, a ne prava AAI@EduHr prijava. Raspored, izostanci i stanje menze su
        izmišljeni i dolaze s demo poslužitelja aplikacije. Adresa ostaje na ovom uređaju i nikome
        se ne šalje.
      </Napomena>
      {racun ? (
        <>
          <Radnje uvlaka={UVLAKA.ikona}>
            <Podatak ikona="mail-outline" naziv="Adresa" vrijednost={racun.adresa} />
            <Podatak
              ikona="calendar-outline"
              naziv="Raspored preuzet"
              vrijednost={oblikujDatum(racun.osvjezeno)}
            />
          </Radnje>
          <Gumb
            naslov={preuzima ? 'Preuzimam raspored…' : 'Preuzmi ponovno'}
            onemogucen={onemogucen}
            onPress={() => preuzmi(racun.adresa)}
          />
          <Gumb naslov="Odjavi se" sporedan onemogucen={onemogucen} onPress={odjavi} />
        </>
      ) : (
        <>
          <Polje
            oznaka="AAI@EduHr adresa"
            greska={greska}
            value={unos}
            onChangeText={(tekst) => {
              setUnos(tekst);
              setGreska(undefined);
            }}
            onSubmitEditing={prijavi}
            editable={!preuzima}
            placeholder="ime@pmfst.hr"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="go"
            maxLength={254}
          />
          <Text style={[stilovi.sitno, { color: colors.prigusen }]}>Lozinka nije potrebna.</Text>
          <Gumb
            naslov={preuzima ? 'Preuzimam raspored…' : 'Prijavi se'}
            onemogucen={onemogucen}
            onPress={prijavi}
          />
        </>
      )}
    </Obrazac>
  );
}
