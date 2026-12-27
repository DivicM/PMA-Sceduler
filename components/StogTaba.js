import { Stack, useTheme } from 'expo-router';
import { Platform } from 'react-native';
import { opcijeZaglavlja } from '../styles/navigacija';
import GumbIzbornika from './GumbIzbornika';
import GumbPomocnika from './GumbPomocnika';

export default function StogTaba({ naslov, velikNaslov = true }) {
  const { colors } = useTheme();
  const stakleno = Platform.OS === 'ios' && velikNaslov;

  return (
    <Stack
      screenOptions={{
        ...(stakleno
          ? { headerLargeTitleEnabled: true, headerLargeTitleShadowVisible: false }
          : { ...opcijeZaglavlja(colors), headerTransparent: false }),
        headerLeft: () => <GumbIzbornika />,
        headerRight: () => <GumbPomocnika />,
      }}
    >
      <Stack.Screen name="index" options={{ title: naslov }} />
    </Stack>
  );
}
