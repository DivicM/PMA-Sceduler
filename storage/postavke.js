import AsyncStorage from '@react-native-async-storage/async-storage';
import { izDatea } from '../logika/datum';
import { procitajPostavke } from '../logika/postavke';
import { procitajKopiju } from '../logika/praznici';

const KLJUC_OMILJENIH = 'omiljeniKolegiji';
const KLJUC_POSTAVKI = 'postavke';
const kljucPraznika = (godina) => `praznici-${godina}`;

async function procitajJson(kljuc) {
  const tekst = await AsyncStorage.getItem(kljuc);
  try {
    return JSON.parse(tekst);
  } catch (greska) {
    console.warn(`Neispravan zapis pod ključem ${kljuc}`, greska);
    return null;
  }
}

const zapisiJson = (kljuc, vrijednost) => AsyncStorage.setItem(kljuc, JSON.stringify(vrijednost));

export async function dohvatiOmiljene() {
  const zapis = await procitajJson(KLJUC_OMILJENIH);
  return Array.isArray(zapis) ? zapis.filter(Number.isInteger) : [];
}

export const spremiOmiljene = (idevi) => zapisiJson(KLJUC_OMILJENIH, idevi);

export const dohvatiPostavke = async () => procitajPostavke(await procitajJson(KLJUC_POSTAVKI));

export const spremiPostavke = (postavke) => zapisiJson(KLJUC_POSTAVKI, postavke);

export const dohvatiKopijuPraznika = async (godina) =>
  procitajKopiju(await procitajJson(kljucPraznika(godina)));

export const spremiKopijuPraznika = (godina, praznici) =>
  zapisiJson(kljucPraznika(godina), { spremljeno: izDatea(new Date()), praznici });
