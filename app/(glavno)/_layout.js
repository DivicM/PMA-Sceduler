import { Stack } from 'expo-router';
import GumbDanas from '../../components/GumbDanas';

const opcijeDetalja = { headerRight: () => <GumbDanas /> };

export default function StackLayout() {
  return (
    <Stack screenOptions={{ headerBackTitle: 'Natrag' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="kolegiji/[id]" options={{ title: 'Kolegij', ...opcijeDetalja }} />
      <Stack.Screen name="ispiti/[id]" options={{ title: 'Ispit', ...opcijeDetalja }} />
      <Stack.Screen name="obrasci/kolegij" options={{ title: 'Novi kolegij' }} />
      <Stack.Screen name="obrasci/termin" options={{ title: 'Novi termin' }} />
      <Stack.Screen name="obrasci/ispit" options={{ title: 'Novi ispit' }} />
      <Stack.Screen name="pregled-promjena" options={{ title: 'Pregled promjena' }} />
    </Stack>
  );
}
