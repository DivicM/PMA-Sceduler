import { useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import Gumb from '../components/Gumb';
import IzborOpcija from '../components/IzborOpcija';
import KarticaKolegija from '../components/KarticaKolegija';
import Poruka from '../components/Poruka';
import { useRaspored } from '../context/RasporedContext';
import { stilovi } from '../styles/stilovi';

const FILTRI = [
  { vrijednost: 'svi', naziv: 'Svi' },
  { vrijednost: 'omiljeni', naziv: 'Omiljeni' },
];

export default function KolegijiZaslon() {
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, omiljeni, promijeniOmiljeni } = useRaspored();
  const [filtar, setFiltar] = useState('svi');

  const gumbDodaj = (
    <Gumb naslov="Dodaj kolegij" onPress={() => router.push('/obrasci/kolegij')} />
  );

  if (kolegiji.length === 0) {
    return (
      <Poruka naslov="Još nema kolegija" opis="Dodaj prvi kolegij i počni slagati raspored.">
        {gumbDodaj}
      </Poruka>
    );
  }

  const prikazani =
    filtar === 'svi' ? kolegiji : kolegiji.filter(({ id }) => omiljeni.includes(id));

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      {gumbDodaj}
      <IzborOpcija
        oznaka="Prikaz kolegija"
        opcije={FILTRI}
        odabrano={filtar}
        onOdaberi={setFiltar}
      />
      {prikazani.map((kolegij) => (
        <KarticaKolegija
          key={kolegij.id}
          kolegij={kolegij}
          omiljen={omiljeni.includes(kolegij.id)}
          onPromijeniOmiljeni={promijeniOmiljeni}
        />
      ))}
      {prikazani.length === 0 && (
        <Text style={[stilovi.tekst, stilovi.sredisnjiTekst, { color: colors.prigusen }]}>
          Nema omiljenih kolegija. Označi ih dodirom na srce.
        </Text>
      )}
    </ScrollView>
  );
}
