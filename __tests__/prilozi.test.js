import { File, Paths } from 'expo-file-system';
import { jeHttpsAdresa, prepoznajSliku } from '../logika/prilozi';
import {
  dodajFotografije,
  dohvatiBiljesku,
  dohvatiFotografije,
  obrisiFotografiju,
  obrisiPriloge,
  preuzmiFotografiju,
  spremiBiljesku,
} from '../storage/prilozi';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13]);
const bajtovi = (tekst) => Uint8Array.from(tekst, (znak) => znak.charCodeAt(0));

async function novaSlika(naziv) {
  const slika = new File(Paths.cache, naziv);
  await slika.write(PNG);
  return slika;
}

test('prihvaća samo HTTPS adrese', () => {
  expect(jeHttpsAdresa('https://fakultet.hr/ploca.jpg')).toBe(true);
  for (const adresa of ['http://a.hr/x.jpg', 'https://', 'https://a b.hr', 'file:///x.jpg', '']) {
    expect(jeHttpsAdresa(adresa)).toBe(false);
  }
});

test('prepoznaje sliku po sadržaju, a ne po nazivu', () => {
  expect(prepoznajSliku(PNG)).toBe('.png');
  expect(prepoznajSliku(bajtovi('\xff\xd8\xff\xe0'))).toBe('.jpg');
  expect(prepoznajSliku(bajtovi('RIFF0000WEBP'))).toBe('.webp');
  expect(prepoznajSliku(bajtovi('0000ftypheic'))).toBe('.heic');
  expect(prepoznajSliku(bajtovi('<!DOCTYPE html>'))).toBe(null);
  expect(prepoznajSliku(new Uint8Array())).toBe(null);
});

test('bilješke su odvojene po kolegiju i mogu se zamijeniti', async () => {
  expect(await dohvatiBiljesku(1)).toBe('');
  await spremiBiljesku(1, 'Prva');
  await spremiBiljesku(11, 'Jedanaesta');
  await spremiBiljesku(1, 'Šđčćž');
  expect(await dohvatiBiljesku(1)).toBe('Šđčćž');
  expect(await dohvatiBiljesku(11)).toBe('Jedanaesta');
});

test('fotografija se kopira, a brisanje kopije ne dira original', async () => {
  const izvor = await novaSlika('odabrana.png');
  expect(await dohvatiFotografije(2)).toEqual([]);
  await dodajFotografije(2, [izvor.uri, izvor.uri]);
  const [prva, druga] = await dohvatiFotografije(2);
  expect(prva.uri).toContain('/kolegiji/2/fotografije/');
  await obrisiFotografiju(2, prva.naziv);
  expect(await dohvatiFotografije(2)).toEqual([druga]);
  expect(izvor.exists).toBe(true);
});

test('brisanje priloga jednog kolegija ne dira drugi', async () => {
  const izvor = await novaSlika('zajednicka.png');
  await spremiBiljesku(3, 'Treća');
  await spremiBiljesku(33, 'Trideset treća');
  await dodajFotografije(3, [izvor.uri]);
  await dodajFotografije(33, [izvor.uri]);
  await obrisiPriloge(3);
  await obrisiPriloge(3);
  expect([await dohvatiBiljesku(3), await dohvatiFotografije(3)]).toEqual(['', []]);
  expect(await dohvatiBiljesku(33)).toBe('Trideset treća');
  expect(await dohvatiFotografije(33)).toHaveLength(1);
});

describe('preuzimanje', () => {
  const lazniOdgovor = (sadrzaj) =>
    jest.spyOn(File, 'downloadFileAsync').mockImplementation(async (_, odrediste) => {
      await odrediste.write(sadrzaj);
      return odrediste;
    });

  test('sprema sliku s nastavkom prema sadržaju', async () => {
    lazniOdgovor(PNG);
    await preuzmiFotografiju(4, 'https://primjer.hr/slika');
    expect((await dohvatiFotografije(4))[0].naziv).toMatch(/\.png$/);
  });

  test('odbija stranicu koja nije slika i briše privremenu datoteku', async () => {
    const preuzimanje = lazniOdgovor('<html></html>');
    await expect(preuzmiFotografiju(5, 'https://primjer.hr/x.jpg')).rejects.toThrow();
    expect(await dohvatiFotografije(5)).toEqual([]);
    expect(preuzimanje.mock.lastCall[1].exists).toBe(false);
  });
});
