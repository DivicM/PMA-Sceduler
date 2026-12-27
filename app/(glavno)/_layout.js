import { Stack, useTheme } from 'expo-router';
import { ActivityIndicator, Platform } from 'react-native';
import Gumb from '../../components/Gumb';
import GumbDanas from '../../components/GumbDanas';
import GumbZatvori from '../../components/GumbZatvori';
import Poruka from '../../components/Poruka';
import { useRaspored } from '../../context/RasporedContext';
import { opcijeZaglavlja } from '../../styles/navigacija';

const opcijeDetalja = { headerRight: () => <GumbDanas /> };
const opcijeObrasca = {
  presentation: 'modal',
  gestureEnabled: false,
  ...(Platform.OS === 'ios' && { headerLeft: () => <GumbZatvori /> }),
};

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
    <Stack
      screenOptions={{
        ...opcijeZaglavlja(colors),
        headerBackTitle: 'Natrag',
        headerTransparent: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="kolegiji/[id]" options={{ title: 'Kolegij', ...opcijeDetalja }} />
      <Stack.Screen name="dogadaj" options={{ title: 'Događaj', ...opcijeDetalja }} />
      <Stack.Screen name="ispiti/[id]" options={{ title: 'Ispit', ...opcijeDetalja }} />
      <Stack.Screen name="obrasci/kolegij" options={{ title: 'Novi kolegij', ...opcijeObrasca }} />
      <Stack.Screen name="obrasci/termin" options={{ title: 'Novi termin', ...opcijeObrasca }} />
      <Stack.Screen name="obrasci/ispit" options={{ title: 'Novi ispit', ...opcijeObrasca }} />
      <Stack.Screen name="razgovor" options={{ title: 'Pomoćnik' }} />
      <Stack.Screen name="pregled-promjena" options={{ title: 'Pregled promjena' }} />
    </Stack>
  );
}
