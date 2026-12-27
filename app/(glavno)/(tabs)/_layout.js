import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Tabs } from 'expo-router/js-tabs';
import GumbIzbornika from '../../../components/GumbIzbornika';
import GumbPomocnika from '../../../components/GumbPomocnika';

const TABOVI = [
  { name: 'index', title: 'Danas', ikona: 'today' },
  { name: 'tjedan', title: 'Tjedan', ikona: 'calendar' },
  { name: 'kolegiji', title: 'Kolegiji', ikona: 'book' },
  { name: 'menza', title: 'Menza', ikona: 'restaurant' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerLeft: () => <GumbIzbornika />,
        headerRight: () => <GumbPomocnika />,
      }}
    >
      {TABOVI.map(({ name, title, ikona }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? ikona : `${ikona}-outline`} color={color} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
