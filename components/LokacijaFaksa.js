import { useTheme } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { usePostavke } from '../context/PostavkeContext';
import { oblikujUdaljenost } from '../logika/udaljenost';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import KartaFaksa from './KartaFaksa';
import { dohvatiLokaciju } from './lokacija';
import OdabirNaKarti from './OdabirNaKarti';
import OkvirPolja from './OkvirPolja';
import { potvrdi } from './potvrdi';

function opisiLokaciju(faks) {
  if (!faks) {
    return 'Odaberi faks na karti ili spremi trenutačnu lokaciju kad budeš tamo. Čuva se samo na ovom uređaju.';
  }
  return faks.tocnost > 0
    ? `Lokacija je spremljena, uz točnost od ±${oblikujUdaljenost(faks.tocnost)}.`
    : 'Lokacija je odabrana na karti.';
}

export default function LokacijaFaksa() {
  const { colors } = useTheme();
  const { faks, promijeniPostavke } = usePostavke();
  const [trazi, setTrazi] = useState(false);
  const [biraNaKarti, setBiraNaKarti] = useState(false);

  async function spremi() {
    setTrazi(true);
    const lokacija = await dohvatiLokaciju();
    if (lokacija) await promijeniPostavke({ faks: lokacija });
    setTrazi(false);
  }

  async function spremiSKarte(lokacija) {
    if (await promijeniPostavke({ faks: lokacija })) setBiraNaKarti(false);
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
      <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
        {opisiLokaciju(faks)}
      </Text>
      {faks && <KartaFaksa faks={faks} />}
      <Gumb
        naslov={faks ? 'Promijeni na karti' : 'Odaberi na karti'}
        ikona="map-outline"
        sporedan
        onPress={() => setBiraNaKarti(true)}
      />
      <Gumb
        naslov={trazi ? 'Tražim lokaciju…' : 'Spremi trenutačnu lokaciju kao faks'}
        ikona="location-outline"
        sporedan
        onemogucen={trazi}
        onPress={spremi}
      />
      {faks && (
        <Gumb naslov="Ukloni lokaciju faksa" opasan onemogucen={trazi} onPress={ukloni} />
      )}
      {biraNaKarti && (
        <OdabirNaKarti
          pocetna={faks}
          onSpremi={spremiSKarte}
          onZatvori={() => setBiraNaKarti(false)}
        />
      )}
    </OkvirPolja>
  );
}
