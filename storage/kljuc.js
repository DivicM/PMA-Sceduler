import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';

const NAZIV_KLJUCA = 'geminiKljuc';

export const dohvatiKljuc = () => getItemAsync(NAZIV_KLJUCA);
export const spremiKljuc = (kljuc) => setItemAsync(NAZIV_KLJUCA, kljuc);
export const obrisiKljuc = () => deleteItemAsync(NAZIV_KLJUCA);
