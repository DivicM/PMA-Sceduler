import {
  Accuracy,
  getCurrentPositionAsync,
  getForegroundPermissionsAsync,
  hasServicesEnabledAsync,
  requestForegroundPermissionsAsync,
  reverseGeocodeAsync,
} from 'expo-location';
import { Alert } from 'react-native';
import { oblikujAdresu, uTocku } from '../logika/karta';
import { zatraziDozvolu } from './dozvola';

const NAJDULJE_CEKANJE_MS = 20000;

async function ocitajPolozaj() {
  let mjerac;
  const istek = new Promise((_, odbij) => {
    mjerac = setTimeout(() => odbij(new Error('Isteklo je čekanje lokacije')), NAJDULJE_CEKANJE_MS);
  });
  try {
    const { coords } = await Promise.race([
      getCurrentPositionAsync({ accuracy: Accuracy.High }),
      istek,
    ]);
    return { sirina: coords.latitude, duzina: coords.longitude, tocnost: coords.accuracy ?? 0 };
  } finally {
    clearTimeout(mjerac);
  }
}

export async function dohvatiLokacijuAkoSmije() {
  try {
    const { granted } = await getForegroundPermissionsAsync();
    return granted && (await hasServicesEnabledAsync()) ? await ocitajPolozaj() : null;
  } catch (greska) {
    console.warn(greska);
    return null;
  }
}

export async function dohvatiAdresu(lokacija) {
  try {
    return oblikujAdresu((await reverseGeocodeAsync(uTocku(lokacija)))[0]);
  } catch (greska) {
    console.warn(greska);
    return null;
  }
}

export async function dohvatiLokaciju() {
  try {
    const dopusteno = await zatraziDozvolu(requestForegroundPermissionsAsync, {
      naslov: 'Lokacija nije dopuštena',
      opis: 'Bez dozvole se udaljenost od faksa ne može izračunati. Ostatak aplikacije radi.',
    });
    if (!dopusteno) return null;

    if (!(await hasServicesEnabledAsync())) {
      Alert.alert('Lokacija je isključena', 'Uključi usluge lokacije u postavkama uređaja.');
      return null;
    }

    return await ocitajPolozaj();
  } catch (greska) {
    console.warn(greska);
    Alert.alert('Lokacija nije dostupna', 'Pokušaj ponovno na otvorenom ili pokraj prozora.');
    return null;
  }
}
