import { useTheme } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { usePostavke } from '../context/PostavkeContext';
import { oblikujUdaljenost } from '../logika/udaljenost';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import { dohvatiLokaciju } from './lokacija';
import OkvirPolja from './OkvirPolja';
import { potvrdi } from './potvrdi';

export default function LokacijaFaksa() {
  const { colors } = useTheme();
  const { faks, promijeniPostavke } = usePostavke();
  const [trazi, setTrazi] = useState(false);

  async function spremi() {
    setTrazi(true);
    const lokacija = await dohvatiLokaciju();
    if (lokacija) await promijeniPostavke({ faks: lokacija });
    setTrazi(false);
  }

  async function ukloni() {
    const potvrdeno = await potvrdi({
      naslov: 'Ukloniti lokaciju faksa?',
      opis: 'Udaljenost se više neće moći izračunati dok ne spremiš novu lokaciju.',
      gumb: 'Ukloni',
      opasno: true,
    });
    if (potvrdeno) await promijeniPostavke({ faks: null });
  }

  return (
    <OkvirPolja oznaka="Lokacija faksa">
      <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
        {faks
          ? `Lokacija je spremljena, uz točnost od ±${oblikujUdaljenost(faks.tocnost)}.`
          : 'Kad budeš na faksu, spremi trenutačnu lokaciju. Čuva se samo na ovom uređaju.'}
      </Text>
      <Gumb
        naslov={trazi ? 'Tražim lokaciju…' : 'Spremi trenutačnu lokaciju kao faks'}
        onemogucen={trazi}
        onPress={spremi}
      />
      {faks && (
        <Gumb naslov="Ukloni lokaciju faksa" opasan onemogucen={trazi} onPress={ukloni} />
      )}
    </OkvirPolja>
  );
}
