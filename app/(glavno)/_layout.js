import { Stack, useTheme } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import Gumb from '../../components/Gumb';
import GumbDanas from '../../components/GumbDanas';
import Poruka from '../../components/Poruka';
import { useRaspored } from '../../context/RasporedContext';

const opcijeDetalja = { headerRight: () => <GumbDanas /> };

export default function StackLayout() {
  const { colors } = useTheme();
  const { stanje, ucitajPonovno } = useRaspored();

  if (stanje === 'ucitavanje') {
    return (
      <Poruka naslov="Učitavanje rasporeda">
        <ActivityIndicator size="large" color={colors.primary} />
      </Poruka>
    );
  }

  if (stanje === 'greska') {
    return (
      <Poruka naslov="Raspored se ne može učitati" opis="Podaci na uređaju nisu promijenjeni.">
        <Gumb naslov="Pokušaj ponovno" onPress={ucitajPonovno} />
      </Poruka>
    );
  }

  return (
    <Stack screenOptions={{ headerBackTitle: 'Natrag', headerTransparent: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="kolegiji/[id]" options={{ title: 'Kolegij', ...opcijeDetalja }} />
      <Stack.Screen name="dogadaj" options={{ title: 'Događaj', ...opcijeDetalja }} />
      <Stack.Screen name="ispiti/[id]" options={{ title: 'Ispit', ...opcijeDetalja }} />
      <Stack.Screen name="obrasci/kolegij" options={{ title: 'Novi kolegij' }} />
      <Stack.Screen name="obrasci/termin" options={{ title: 'Novi termin' }} />
      <Stack.Screen name="obrasci/ispit" options={{ title: 'Novi ispit' }} />
      <Stack.Screen name="razgovor" options={{ title: 'Pomoćnik' }} />
      <Stack.Screen name="pregled-promjena" options={{ title: 'Pregled promjena' }} />
    </Stack>
  );
}
