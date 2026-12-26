import { Ionicons } from '@react-native-vector-icons/ionicons';
import { ThemeProvider } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { getFocusedRouteNameFromRoute } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import GumbIzbornika from '../components/GumbIzbornika';
import { RasporedProvider } from '../context/RasporedContext';
import { svijetlaTema, tamnaTema } from '../styles/teme';

const ikona = (name) =>
  function IkonaIzbornika({ color, size }) {
    return <Ionicons name={name} color={color} size={size} />;
  };

const opcijeGlavnog = ({ route }) => ({
  title: 'Raspored',
  headerShown: false,
  drawerIcon: ikona('calendar-outline'),
  swipeEnabled: (getFocusedRouteNameFromRoute(route) ?? '(tabs)') === '(tabs)',
});

export default function KorijenskiLayout() {
  const tema = useColorScheme() === 'dark' ? tamnaTema : svijetlaTema;

  return (
    <ThemeProvider value={tema}>
      <StatusBar style="auto" />
      <RasporedProvider>
        <Drawer screenOptions={{ headerLeft: () => <GumbIzbornika /> }}>
          <Drawer.Screen name="(glavno)" options={opcijeGlavnog} />
          <Drawer.Screen
            name="praznici"
            options={{ title: 'Praznici', drawerIcon: ikona('flag-outline') }}
          />
          <Drawer.Screen
            name="postavke"
            options={{ title: 'Postavke', drawerIcon: ikona('settings-outline') }}
          />
          <Drawer.Screen
            name="informacije"
            options={{ title: 'Informacije', drawerIcon: ikona('information-circle-outline') }}
          />
        </Drawer>
      </RasporedProvider>
    </ThemeProvider>
  );
}
