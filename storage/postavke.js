import AsyncStorage from '@react-native-async-storage/async-storage';

const KLJUC_OMILJENIH = 'omiljeniKolegiji';

async function procitajJson(kljuc) {
  const tekst = await AsyncStorage.getItem(kljuc);
  try {
    return JSON.parse(tekst);
  } catch (greska) {
    console.warn(`Neispravan zapis pod ključem ${kljuc}`, greska);
    return null;
  }
}

export async function dohvatiOmiljene() {
  const zapis = await procitajJson(KLJUC_OMILJENIH);
  return Array.isArray(zapis) ? zapis.filter(Number.isInteger) : [];
}

export function spremiOmiljene(idevi) {
  return AsyncStorage.setItem(KLJUC_OMILJENIH, JSON.stringify(idevi));
}
