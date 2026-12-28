import Constants from 'expo-constants';
import { izDatea } from '../logika/datum';
import { jeMenza, procitajPreuzetiRaspored } from '../logika/preuzeto';
import { dohvatiKopijuMenze, spremiKopijuMenze } from '../storage/postavke';
import { dohvatiOznaku } from '../storage/uredaj';
import { dohvatiJson, MreznaGreska } from './mreza';

async function dohvatiDemo(putanja) {
  const posluzitelj = Constants.expoConfig?.extra?.posluzitelj;
  if (!posluzitelj) throw new MreznaGreska('Adresa poslužitelja nije upisana u app.json.');
  return dohvatiJson(`${posluzitelj}/demo/${putanja}?danas=${izDatea(new Date())}`, {
    headers: { 'x-uredaj': await dohvatiOznaku() },
  });
}

const neispravanOdgovor = () => new MreznaGreska('Servis je vratio neispravne podatke.');

export async function preuzmiRaspored(boje = []) {
  const raspored = procitajPreuzetiRaspored(await dohvatiDemo('raspored'), boje);
  if (!raspored) throw neispravanOdgovor();
  return raspored;
}

export async function preuzmiMenzu(adresa) {
  let menza;
  try {
    menza = await dohvatiDemo('menza');
    if (!jeMenza(menza)) throw neispravanOdgovor();
  } catch (greska) {
    const kopija = await dohvatiKopijuMenze(adresa);
    if (!kopija) throw greska;
    console.warn(greska);
    return { ...kopija, izKopije: true };
  }

  const preuzeto = izDatea(new Date());
  try {
    await spremiKopijuMenze({ adresa, preuzeto, menza });
  } catch (greska) {
    console.warn('Kopija stanja menze nije spremljena', greska);
  }
  return { menza, preuzeto };
}
