import AsyncStorage from '@react-native-async-storage/async-storage';
import { izDatea } from '../logika/datum';
import { procitajPostavke } from '../logika/postavke';
import { procitajKopiju } from '../logika/praznici';
import { procitajKopijuMenze } from '../logika/preuzeto';

const KLJUC_OMILJENIH = 'omiljeniKolegiji';
const KLJUC_POSTAVKI = 'postavke';
const KLJUC_MENZE = 'menza';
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

export const dohvatiKopijuMenze = async (adresa) =>
  procitajKopijuMenze(await procitajJson(KLJUC_MENZE), adresa);

export const spremiKopijuMenze = (kopija) => zapisiJson(KLJUC_MENZE, kopija);

export const obrisiKopijuMenze = () => AsyncStorage.removeItem(KLJUC_MENZE);
