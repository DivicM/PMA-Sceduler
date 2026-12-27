import { Ionicons } from '@react-native-vector-icons/ionicons';
import { ThemeProvider } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { getFocusedRouteNameFromRoute } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import GumbIzbornika from '../components/GumbIzbornika';
import Podsjetnici from '../components/Podsjetnici';
import { PostavkeProvider, usePostavke } from '../context/PostavkeContext';
import { RasporedProvider } from '../context/RasporedContext';
import { opcijeZaglavlja } from '../styles/navigacija';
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

const opcijeIzbornika = (boje) => ({
  ...opcijeZaglavlja(boje),
  headerLeft: () => <GumbIzbornika />,
  headerLeftContainerStyle: { paddingLeft: 8 },
  headerTitleAlign: 'center',
  drawerStyle: { backgroundColor: boje.background },
  drawerActiveTintColor: boje.primary,
  drawerActiveBackgroundColor: boje.naglasakBlagi,
  drawerInactiveTintColor: boje.text,
  drawerItemStyle: { borderRadius: 26 },
  drawerLabelStyle: { fontSize: 16, fontWeight: '600' },
});

export default function KorijenskiLayout() {
  return (
    <PostavkeProvider>
      <Navigacija />
    </PostavkeProvider>
  );
}

function Navigacija() {
  const { tema } = usePostavke();
  const temaUredaja = useColorScheme();
  const tamna = (tema === 'auto' ? temaUredaja : tema) === 'dark';

  const temaPrikaza = tamna ? tamnaTema : svijetlaTema;
  const boje = temaPrikaza.colors;

  return (
    <ThemeProvider value={temaPrikaza}>
      <StatusBar style={tamna ? 'light' : 'dark'} />
      <RasporedProvider>
        <Podsjetnici />
        <Drawer screenOptions={opcijeIzbornika(boje)}>
          <Drawer.Screen name="(glavno)" options={opcijeGlavnog} />
          <Drawer.Screen
            name="racun"
            options={{ title: 'AAI@EduHr račun', drawerIcon: ikona('person-circle-outline') }}
          />
          <Drawer.Screen
            name="fokus"
            options={{ title: 'Fokus', drawerIcon: ikona('timer-outline') }}
          />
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
