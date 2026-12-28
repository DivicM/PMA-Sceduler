import { useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import IzborOpcija from '../components/IzborOpcija';
import KarticaKolegija from '../components/KarticaKolegija';
import PrazanRaspored from '../components/PrazanRaspored';
import Radnje, { UVLAKA } from '../components/Radnje';
import { useRaspored } from '../context/RasporedContext';
import { izostanciKolegija } from '../logika/izostanci';
import { stilovi } from '../styles/stilovi';

const FILTRI = [
  { vrijednost: 'svi', naziv: 'Svi' },
  { vrijednost: 'omiljeni', naziv: 'Omiljeni' },
];

export default function KolegijiZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const raspored = useRaspored();
  const { kolegiji, omiljeni, promijeniOmiljeni } = raspored;
  const [filtar, setFiltar] = useState('svi');

  if (kolegiji.length === 0) return <PrazanRaspored naslov="Još nema kolegija" />;

  const prikazani =
    filtar === 'svi' ? kolegiji : kolegiji.filter(({ id }) => omiljeni.includes(id));

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={stilovi.sadrzaj}
    >
      <View style={stil.vrh}>
        <IzborOpcija
          oznaka="Prikaz kolegija"
          opcije={FILTRI}
          odabrano={filtar}
          onOdaberi={setFiltar}
        />
        <Gumb
          naslov="Dodaj"
          ikona="add"
          accessibilityLabel="Dodaj kolegij"
          onPress={() => router.push('/obrasci/kolegij')}
        />
      </View>
      {prikazani.length > 0 && (
        <Radnje uvlaka={UVLAKA.plocica}>
          {prikazani.map((kolegij) => (
            <KarticaKolegija
              key={kolegij.id}
              kolegij={kolegij}
              omiljen={omiljeni.includes(kolegij.id)}
              brojIzostanaka={izostanciKolegija(raspored, kolegij.id).length}
              onPromijeniOmiljeni={promijeniOmiljeni}
            />
          ))}
        </Radnje>
      )}
      {prikazani.length === 0 && (
        <Text style={[stilovi.tekst, stilovi.sredisnjiTekst, { color: colors.prigusen }]}>
          Nema omiljenih kolegija. Označi ih dodirom na srce.
        </Text>
      )}
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  vrh: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
});
