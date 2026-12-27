import { useTheme } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { podrucje, uTocku } from '../logika/karta';
import { stilovi } from '../styles/stilovi';

export default function KartaFaksa({ faks }) {
  const { colors, dark } = useTheme();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Karta s označenim faksom"
      pointerEvents="none"
      style={[stil.okvir, stilovi.ploha]}
    >
      <MapView
        liteMode
        region={podrucje(faks)}
        userInterfaceStyle={dark ? 'dark' : 'light'}
        style={stilovi.ispuna}
      >
        <Marker coordinate={uTocku(faks)} pinColor={colors.primary} />
      </MapView>
    </View>
  );
}

const stil = StyleSheet.create({ okvir: { height: 160, overflow: 'hidden' } });
