import {
  Accuracy,
  getCurrentPositionAsync,
  hasServicesEnabledAsync,
  requestForegroundPermissionsAsync,
} from 'expo-location';
import { Alert } from 'react-native';
import { zatraziDozvolu } from './dozvola';

const NAJDULJE_CEKANJE_MS = 20000;

async function ocitajPolozaj() {
  let mjerac;
  const istek = new Promise((_, odbij) => {
    mjerac = setTimeout(() => odbij(new Error('Isteklo je čekanje lokacije')), NAJDULJE_CEKANJE_MS);
  });
  try {
    return await Promise.race([getCurrentPositionAsync({ accuracy: Accuracy.High }), istek]);
  } finally {
    clearTimeout(mjerac);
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

    const { latitude, longitude, accuracy } = (await ocitajPolozaj()).coords;
    return { sirina: latitude, duzina: longitude, tocnost: accuracy ?? 0 };
  } catch (greska) {
    console.warn(greska);
    Alert.alert('Lokacija nije dostupna', 'Pokušaj ponovno na otvorenom ili pokraj prozora.');
    return null;
  }
}
