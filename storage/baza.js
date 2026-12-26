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

export async function dohvatiKolegije() {
  const baza = await dohvatiBazu();
  return baza.getAllAsync('SELECT id, naziv, profesor, boja, dopusteni_izostanci FROM kolegiji');
}

export async function spremiKolegij({ id, naziv, profesor, boja, dopusteni_izostanci }) {
  const baza = await dohvatiBazu();
  const vrijednosti = [naziv, profesor, boja, dopusteni_izostanci];

  if (!id) {
    const { lastInsertRowId } = await baza.runAsync(
      'INSERT INTO kolegiji (naziv, profesor, boja, dopusteni_izostanci) VALUES (?, ?, ?, ?)',
      vrijednosti
    );
    return lastInsertRowId;
  }

  const { changes } = await baza.runAsync(
    'UPDATE kolegiji SET naziv = ?, profesor = ?, boja = ?, dopusteni_izostanci = ? WHERE id = ?',
    [...vrijednosti, id]
  );
  if (!changes) throw new Error(`Kolegij ${id} ne postoji`);
  return id;
}

export async function obrisiKolegij(id) {
  const baza = await dohvatiBazu();
  await baza.runAsync('DELETE FROM kolegiji WHERE id = ?', [id]);
}
