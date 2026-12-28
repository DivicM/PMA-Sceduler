import { openDatabaseAsync } from 'expo-sqlite';

const VERZIJA_SHEME = 1;

const SHEMA = `
  CREATE TABLE kolegiji (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    naziv TEXT NOT NULL CHECK (length(trim(naziv)) > 0),
    profesor TEXT NOT NULL DEFAULT '',
    boja TEXT NOT NULL,
    dopusteni_izostanci INTEGER CHECK (dopusteni_izostanci >= 0)
  );
  CREATE TABLE termini (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kolegij_id INTEGER NOT NULL REFERENCES kolegiji(id) ON DELETE CASCADE,
    vrsta TEXT NOT NULL CHECK (vrsta IN ('predavanje', 'vjezbe')),
    dan INTEGER NOT NULL CHECK (dan BETWEEN 1 AND 7),
    pocetak INTEGER NOT NULL CHECK (pocetak BETWEEN 0 AND 1439),
    kraj INTEGER NOT NULL CHECK (kraj BETWEEN 1 AND 1440),
    dvorana TEXT NOT NULL DEFAULT '',
    ponavljanje INTEGER NOT NULL CHECK (ponavljanje IN (1, 2)),
    vrijedi_od TEXT NOT NULL,
    vrijedi_do TEXT NOT NULL,
    CHECK (pocetak < kraj),
    CHECK (vrijedi_od <= vrijedi_do)
  );
  CREATE TABLE iznimke (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    termin_id INTEGER NOT NULL REFERENCES termini(id) ON DELETE CASCADE,
    izvorni_datum TEXT NOT NULL,
    vrsta TEXT NOT NULL CHECK (vrsta IN ('otkazano', 'premjesteno')),
    novi_datum TEXT,
    novi_pocetak INTEGER,
    novi_kraj INTEGER,
    nova_dvorana TEXT,
    UNIQUE (termin_id, izvorni_datum),
    CHECK (
      vrsta = 'otkazano'
      OR (novi_datum IS NOT NULL AND novi_pocetak IS NOT NULL
        AND novi_kraj IS NOT NULL AND novi_pocetak < novi_kraj)
    )
  );
  CREATE TABLE ispiti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kolegij_id INTEGER NOT NULL REFERENCES kolegiji(id) ON DELETE CASCADE,
    naziv TEXT NOT NULL,
    datum TEXT NOT NULL,
    pocetak INTEGER NOT NULL,
    kraj INTEGER NOT NULL,
    dvorana TEXT NOT NULL DEFAULT '',
    CHECK (pocetak < kraj)
  );
  CREATE TABLE izostanci (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    termin_id INTEGER NOT NULL REFERENCES termini(id) ON DELETE CASCADE,
    datum TEXT NOT NULL,
    UNIQUE (termin_id, datum)
  );
  CREATE TABLE sesije (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kolegij_id INTEGER NOT NULL REFERENCES kolegiji(id) ON DELETE CASCADE,
    pocetak TEXT NOT NULL,
    trajanje_sekundi INTEGER NOT NULL CHECK (trajanje_sekundi > 0)
  );
  CREATE INDEX termini_kolegij ON termini(kolegij_id);
  CREATE INDEX ispiti_datum ON ispiti(datum);
  CREATE INDEX ispiti_kolegij ON ispiti(kolegij_id);
  CREATE INDEX sesije_kolegij ON sesije(kolegij_id);
`;

let veza;

async function otvoriBazu() {
  const baza = await openDatabaseAsync('raspored.db');
  await baza.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const { user_version: verzija } = await baza.getFirstAsync('PRAGMA user_version');

  if (verzija < VERZIJA_SHEME) {
    await baza.withTransactionAsync(async () => {
      await baza.execAsync(SHEMA);
      await baza.execAsync(`PRAGMA user_version = ${VERZIJA_SHEME}`);
    });
  }

  return baza;
}

function dohvatiBazu() {
  veza ??= otvoriBazu().catch((greska) => {
    veza = undefined;
    throw greska;
  });
  return veza;
}

const STUPCI = {
  kolegiji: ['naziv', 'profesor', 'boja', 'dopusteni_izostanci'],
  termini: [
    'kolegij_id',
    'vrsta',
    'dan',
    'pocetak',
    'kraj',
    'dvorana',
    'ponavljanje',
    'vrijedi_od',
    'vrijedi_do',
  ],
  ispiti: ['kolegij_id', 'naziv', 'datum', 'pocetak', 'kraj', 'dvorana'],
  sesije: ['kolegij_id', 'pocetak', 'trajanje_sekundi'],
};

async function dohvatiZapise(tablica) {
  const baza = await dohvatiBazu();
  return baza.getAllAsync(`SELECT id, ${STUPCI[tablica].join(', ')} FROM ${tablica}`);
}

async function spremiZapis(tablica, zapis) {
  const baza = await dohvatiBazu();
  const stupci = STUPCI[tablica];
  const vrijednosti = stupci.map((stupac) => zapis[stupac]);

  if (!zapis.id) {
    const { lastInsertRowId } = await baza.runAsync(
      `INSERT INTO ${tablica} (${stupci.join(', ')}) VALUES (${stupci.map(() => '?').join(', ')})`,
      vrijednosti
    );
    return lastInsertRowId;
  }

  const { changes } = await baza.runAsync(
    `UPDATE ${tablica} SET ${stupci.map((stupac) => `${stupac} = ?`).join(', ')} WHERE id = ?`,
    [...vrijednosti, zapis.id]
  );
  if (!changes) throw new Error(`Zapis ${zapis.id} ne postoji u tablici ${tablica}`);
  return zapis.id;
}

async function obrisiZapis(tablica, id) {
  const baza = await dohvatiBazu();
  await baza.runAsync(`DELETE FROM ${tablica} WHERE id = ?`, [id]);
}

export const dohvatiKolegije = () => dohvatiZapise('kolegiji');
export const spremiKolegij = (kolegij) => spremiZapis('kolegiji', kolegij);
export const obrisiKolegij = (id) => obrisiZapis('kolegiji', id);

export const dohvatiTermine = () => dohvatiZapise('termini');
export const spremiTermin = (termin) => spremiZapis('termini', termin);
export const obrisiTermin = (id) => obrisiZapis('termini', id);

export async function dohvatiIznimke() {
  const baza = await dohvatiBazu();
  return baza.getAllAsync(
    `SELECT termin_id, izvorni_datum, vrsta, novi_datum, novi_pocetak, novi_kraj, nova_dvorana
     FROM iznimke`
  );
}

export const dohvatiIspite = () => dohvatiZapise('ispiti');
export const spremiIspit = (ispit) => spremiZapis('ispiti', ispit);
export const obrisiIspit = (id) => obrisiZapis('ispiti', id);

export const spremiSesiju = (sesija) => spremiZapis('sesije', sesija);

export async function dohvatiVrijemeUcenja() {
  const baza = await dohvatiBazu();
  return baza.getAllAsync(
    'SELECT kolegij_id, SUM(trajanje_sekundi) AS sekunde FROM sesije GROUP BY kolegij_id'
  );
}

export async function dohvatiIzostanke() {
  const baza = await dohvatiBazu();
  return baza.getAllAsync('SELECT termin_id, datum FROM izostanci ORDER BY datum');
}

export async function dodajIzostanak(termin_id, datum) {
  const baza = await dohvatiBazu();
  await baza.runAsync('INSERT INTO izostanci (termin_id, datum) VALUES (?, ?)', [termin_id, datum]);
}

export async function obrisiIzostanak(termin_id, datum) {
  const baza = await dohvatiBazu();
  await baza.runAsync('DELETE FROM izostanci WHERE termin_id = ? AND datum = ?', [
    termin_id,
    datum,
  ]);
}

export async function uskladiIzostanke({ dodani, uklonjeni }) {
  const baza = await dohvatiBazu();
  await baza.withTransactionAsync(async () => {
    for (const { termin_id, datum } of uklonjeni) await obrisiIzostanak(termin_id, datum);
    for (const { termin_id, datum } of dodani) {
      await baza.runAsync('INSERT OR IGNORE INTO izostanci (termin_id, datum) VALUES (?, ?)', [
        termin_id,
        datum,
      ]);
    }
  });
}

export async function spremiIznimke(iznimke) {
  const baza = await dohvatiBazu();
  await baza.withTransactionAsync(async () => {
    for (const iznimka of iznimke) {
      await spremiIznimku(iznimka);
      if (iznimka.vrsta === 'otkazano') {
        await obrisiIzostanak(iznimka.termin_id, iznimka.izvorni_datum);
      }
    }
  });
}

export async function spremiIznimku(iznimka) {
  const baza = await dohvatiBazu();
  await baza.runAsync(
    `INSERT INTO iznimke
       (termin_id, izvorni_datum, vrsta, novi_datum, novi_pocetak, novi_kraj, nova_dvorana)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (termin_id, izvorni_datum) DO UPDATE SET
       vrsta = excluded.vrsta,
       novi_datum = excluded.novi_datum,
       novi_pocetak = excluded.novi_pocetak,
       novi_kraj = excluded.novi_kraj,
       nova_dvorana = excluded.nova_dvorana`,
    [
      iznimka.termin_id,
      iznimka.izvorni_datum,
      iznimka.vrsta,
      iznimka.novi_datum ?? null,
      iznimka.novi_pocetak ?? null,
      iznimka.novi_kraj ?? null,
      iznimka.nova_dvorana ?? null,
    ]
  );
}

export async function obrisiIznimku(termin_id, izvorni_datum) {
  const baza = await dohvatiBazu();
  await baza.runAsync('DELETE FROM iznimke WHERE termin_id = ? AND izvorni_datum = ?', [
    termin_id,
    izvorni_datum,
  ]);
}

async function upisiKolegije(kolegiji) {
  for (const { termini, ispiti, sesije, ...kolegij } of kolegiji) {
    const kolegij_id = await spremiKolegij(kolegij);
    for (const { izostanci = [], otkazano = [], ...termin } of termini) {
      const termin_id = await spremiTermin({ ...termin, kolegij_id });
      for (const datum of izostanci) await dodajIzostanak(termin_id, datum);
      for (const izvorni_datum of otkazano) {
        await spremiIznimku({ termin_id, izvorni_datum, vrsta: 'otkazano' });
      }
    }
    for (const ispit of ispiti) await spremiIspit({ ...ispit, kolegij_id });
    for (const sesija of sesije) await spremiSesiju({ ...sesija, kolegij_id });
  }
}

export async function zamijeniRaspored(kolegiji) {
  const baza = await dohvatiBazu();
  const stari = await dohvatiKolegije();
  await baza.withTransactionAsync(async () => {
    await baza.runAsync('DELETE FROM kolegiji');
    await upisiKolegije(kolegiji);
  });
  return stari.map(({ id }) => id);
}

export async function upisiOglednePodatke(kolegiji) {
  const baza = await dohvatiBazu();
  await baza.withTransactionAsync(async () => {
    if (await baza.getFirstAsync('SELECT id FROM kolegiji LIMIT 1')) {
      throw new Error('Ogledni podaci mogu se učitati samo u praznu bazu');
    }
    await upisiKolegije(kolegiji);
  });
}
