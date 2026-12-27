import { useTheme } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { uTocku } from '../logika/karta';
import { stilovi } from '../styles/stilovi';

export default function KartaOkolice({ faks, polozaj, menze, ...svojstva }) {
  const { colors, dark } = useTheme();

  return (
    <MapView
      showsUserLocation={polozaj !== null}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      userInterfaceStyle={dark ? 'dark' : 'light'}
      style={stilovi.ispuna}
      {...svojstva}
    >
      {menze.map((menza) => (
        <Marker
          key={menza.naziv}
          coordinate={uTocku(menza)}
          title={`Menza ${menza.naziv}`}
          description={menza.adresa}
          pinColor={colors.kolegiji.narancasta}
        />
      ))}
      <Marker coordinate={uTocku(faks)} title="Moj faks" pinColor={colors.naglasak} zIndex={1} />
    </MapView>
  );
}
