import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';

const NAZIV_OZNAKE = 'oznakaUredaja';
const NAZIV_STAROG_KLJUCA = 'geminiKljuc';

const novaOznaka = () =>
  Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

export async function dohvatiOznaku() {
  const spremljena = await getItemAsync(NAZIV_OZNAKE);
  if (spremljena) return spremljena;

  const oznaka = novaOznaka();
  await setItemAsync(NAZIV_OZNAKE, oznaka);
  await deleteItemAsync(NAZIV_STAROG_KLJUCA);
  return oznaka;
}
