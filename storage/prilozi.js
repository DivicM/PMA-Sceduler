import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { prepoznajSliku } from '../logika/prilozi';

const BAJTOVA_ZA_PREPOZNAVANJE = 16;

const mapaKolegija = (kolegijId) => new Directory(Paths.document, 'kolegiji', String(kolegijId));
const mapaFotografija = (kolegijId) => new Directory(mapaKolegija(kolegijId), 'fotografije');
const datotekaBiljeske = (kolegijId) => new File(mapaKolegija(kolegijId), 'biljeska.txt');

const stvoriMapu = (mapa) => mapa.create({ intermediates: true, idempotent: true });

export async function dohvatiBiljesku(kolegijId) {
  const datoteka = datotekaBiljeske(kolegijId);
  return datoteka.exists ? datoteka.text() : '';
}

export async function spremiBiljesku(kolegijId, tekst) {
  stvoriMapu(mapaKolegija(kolegijId));
  const nova = new File(mapaKolegija(kolegijId), 'biljeska.nova');
  await nova.write(tekst);
  await nova.move(datotekaBiljeske(kolegijId), { overwrite: true });
}

export async function dohvatiFotografije(kolegijId) {
  const mapa = mapaFotografija(kolegijId);
  if (!mapa.exists) return [];
  return mapa
    .list()
    .filter((stavka) => stavka instanceof File)
    .map(({ name, uri }) => ({ naziv: name, uri }))
    .sort((a, b) => b.naziv.localeCompare(a.naziv));
}

export async function dodajFotografije(kolegijId, adrese) {
  const mapa = mapaFotografija(kolegijId);
  const vrijeme = Date.now();
  stvoriMapu(mapa);

  for (const [i, adresa] of adrese.entries()) {
    const izvor = new File(adresa);
    await izvor.copy(new File(mapa, `${vrijeme}-${i}${izvor.extension || '.jpg'}`));
  }
}

async function procitajPocetak(datoteka) {
  const rucka = datoteka.open(FileMode.ReadOnly);
  try {
    return await rucka.readBytes(BAJTOVA_ZA_PREPOZNAVANJE);
  } finally {
    rucka.close();
  }
}

export async function preuzmiFotografiju(kolegijId, adresa) {
  const vrijeme = Date.now();
  const privremena = new File(Paths.cache, `preuzimanje-${vrijeme}`);

  try {
    await File.downloadFileAsync(adresa, privremena);
    const nastavak = prepoznajSliku(await procitajPocetak(privremena));
    if (!nastavak) throw new Error('Preuzeta datoteka nije podržana slika');

    const mapa = mapaFotografija(kolegijId);
    stvoriMapu(mapa);
    await privremena.copy(new File(mapa, `${vrijeme}-0${nastavak}`));
  } finally {
    if (privremena.exists) privremena.delete();
  }
}

export async function obrisiFotografiju(kolegijId, naziv) {
  const fotografija = new File(mapaFotografija(kolegijId), naziv);
  if (fotografija.exists) fotografija.delete();
}

export async function obrisiPriloge(kolegijId) {
  const mapa = mapaKolegija(kolegijId);
  if (mapa.exists) mapa.delete();
}
