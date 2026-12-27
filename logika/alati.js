import { dodajDane, jeDatum, nazivDana, oblikujRaspon, razlikaDana } from './datum';
import { oblikujTrajanje } from './fokus';
import { slobodnaRazdoblja, slozRaspored } from './raspored';
import { VRSTE_TERMINA } from './termin';

export const RADNJE = [
  { vrijednost: 'otkazivanje', naziv: 'Otkazivanje' },
  { vrijednost: 'premjestaj', naziv: 'Premještanje' },
];

const NAJVISE_DANA = 366;
const DANA_SA_SLOBODNIM = 31;
const NAJVISE_STAVKI = 150;
const NAJDULJA_BILJESKA = 6000;
const POCETAK_DANA = 480;
const KRAJ_DANA = 1200;
const VRSTE_POJAVA = [...VRSTE_TERMINA, { vrijednost: 'ispit' }];

class NeispravanPoziv extends Error {}

const jeOpcija = (opcije) => (vrijednost) =>
  opcije.some((opcija) => opcija.vrijednost === vrijednost);

function procitaj(argumenti, polje, jeIspravno, opis) {
  const vrijednost = argumenti[polje] ?? null;
  if (vrijednost !== null && !jeIspravno(vrijednost)) {
    throw new NeispravanPoziv(`Polje ${polje} nije ispravno. ${opis}`);
  }
  return vrijednost;
}

const procitajDatum = (argumenti, polje) =>
  procitaj(argumenti, polje, jeDatum, 'Potreban je postojeći datum u obliku YYYY-MM-DD.');

function procitajVrijeme(argumenti, polje) {
  const vrijeme = procitaj(
    argumenti,
    polje,
    (tekst) => /^([01]\d|2[0-3]):[0-5]\d$/.test(tekst),
    'Potrebno je vrijeme u obliku HH:MM.'
  );
  if (vrijeme === null) return null;
  const [sati, minute] = vrijeme.split(':').map(Number);
  return sati * 60 + minute;
}

const procitajVrstu = (argumenti, opcije) =>
  procitaj(argumenti, 'vrsta', jeOpcija(opcije), 'Vrsta ne postoji.');

const pojednostavi = (naziv) => naziv.trim().toLowerCase();

function procitajKolegije(argumenti, kolegiji) {
  const naziv = procitaj(
    argumenti,
    'kolegij',
    (vrijednost) => typeof vrijednost === 'string',
    'Potreban je naziv kolegija.'
  );
  if (naziv === null) return [];
  const pronadeni = kolegiji.filter(
    (kolegij) => pojednostavi(kolegij.naziv) === pojednostavi(naziv)
  );
  if (pronadeni.length === 0) {
    throw new NeispravanPoziv(`Kolegij "${naziv}" nije u rasporedu. Koristi naziv s popisa.`);
  }
  return pronadeni.map(({ id }) => id);
}

const izbaciPrazno = (zapis) =>
  Object.fromEntries(
    Object.entries(zapis).filter(([, vrijednost]) => vrijednost !== undefined && vrijednost !== '')
  );

const opisiPojavu = ({ pojava, kolegij }) =>
  izbaciPrazno({
    vrijeme: oblikujRaspon(pojava),
    kolegij: kolegij.naziv,
    vrsta: pojava.vrsta,
    naziv: pojava.naziv,
    dvorana: pojava.dvorana,
    stanje: pojava.stanje === 'redovno' ? undefined : pojava.stanje,
    izvorniDatum: pojava.stanje === 'premjesteno' ? pojava.izvorni_datum : undefined,
  });

async function dohvatiRaspored(argumenti, { raspored, dohvatiPraznike }) {
  const { kolegiji, termini, iznimke, ispiti } = raspored;
  const od = procitajDatum(argumenti, 'od');
  const doDatuma = procitajDatum(argumenti, 'do');
  const vrsta = procitajVrstu(argumenti, VRSTE_POJAVA);
  const idevi = procitajKolegije(argumenti, kolegiji);
  const razmak = od && doDatuma ? razlikaDana(od, doDatuma) : -1;
  if (razmak < 0 || razmak > NAJVISE_DANA) {
    throw new NeispravanPoziv(`Razdoblje mora imati od i do, najviše ${NAJVISE_DANA} dana.`);
  }

  const stavke = slozRaspored({ termini, iznimke, ispiti, od, doDatuma })
    .filter(
      (pojava) =>
        (!vrsta || pojava.vrsta === vrsta) &&
        (idevi.length === 0 || idevi.includes(pojava.kolegij_id))
    )
    .map((pojava) => ({ pojava, kolegij: kolegiji.find(({ id }) => id === pojava.kolegij_id) }));
  const poDatumu = new Map();
  for (const stavka of stavke.slice(0, NAJVISE_STAVKI)) {
    const { datum } = stavka.pojava;
    poDatumu.set(datum, [...(poDatumu.get(datum) ?? []), stavka]);
  }

  const praznici = await dohvatiPraznike(od, doDatuma);
  const saSlobodnim = !vrsta && idevi.length === 0 && razmak < DANA_SA_SLOBODNIM;
  const datumi = saSlobodnim
    ? Array.from({ length: razmak + 1 }, (_, pomak) => dodajDane(od, pomak))
    : [...poDatumu.keys()];

  return {
    rezultat: {
      dani: datumi.map((datum) => {
        const uDanu = poDatumu.get(datum) ?? [];
        return izbaciPrazno({
          datum,
          dan: nazivDana(datum),
          praznik: praznici.get(datum),
          stavke: uDanu.map(opisiPojavu),
          slobodno: saSlobodnim
            ? slobodnaRazdoblja(
                uDanu.map(({ pojava }) => pojava),
                POCETAK_DANA,
                KRAJ_DANA
              ).map(oblikujRaspon)
            : undefined,
        });
      }),
      ...(stavke.length > NAJVISE_STAVKI && { skraceno: 'Prikazan je samo početak razdoblja.' }),
    },
    pojave: stavke.map(({ pojava }) => pojava),
  };
}

function dohvatiKolegije(_, { raspored }) {
  const { kolegiji, termini, izostanci, vrijemeUcenja } = raspored;
  return {
    rezultat: {
      kolegiji: kolegiji.map(({ id, naziv, profesor, dopusteni_izostanci }) => {
        const idevi = termini.filter(({ kolegij_id }) => kolegij_id === id).map((t) => t.id);
        return izbaciPrazno({
          naziv,
          profesor,
          izostanci: izostanci.filter(({ termin_id }) => idevi.includes(termin_id)).length,
          dopusteniIzostanci: dopusteni_izostanci ?? 'nije upisano',
          vrijemeUcenja: oblikujTrajanje(vrijemeUcenja.get(id) ?? 0),
        });
      }),
    },
  };
}

async function dohvatiBiljesku(argumenti, { raspored, procitajBiljesku }) {
  const idevi = procitajKolegije(argumenti, raspored.kolegiji);
  if (idevi.length === 0) throw new NeispravanPoziv('Navedi kolegij.');
  const biljeske = await Promise.all(idevi.map(procitajBiljesku));
  const biljeska = biljeske.filter(Boolean).join('\n\n');
  return {
    rezultat: {
      biljeska: biljeska.slice(0, NAJDULJA_BILJESKA) || 'Bilješka je prazna.',
      ...(biljeska.length > NAJDULJA_BILJESKA && { skraceno: 'Prikazan je samo početak.' }),
    },
  };
}

function predloziPromjene({ promjene }, { raspored }) {
  if (!Array.isArray(promjene) || promjene.length === 0 || !promjene.every(Boolean)) {
    throw new NeispravanPoziv('Potrebna je barem jedna promjena.');
  }
  const prijedlog = promjene.map((promjena) => {
    const radnja = procitaj(promjena, 'radnja', jeOpcija(RADNJE), 'Radnja ne postoji.');
    if (!radnja) throw new NeispravanPoziv('Nedostaje radnja.');
    return {
      radnja,
      kolegiji: procitajKolegije(promjena, raspored.kolegiji),
      vrsta: procitajVrstu(promjena, VRSTE_TERMINA),
      datum: procitajDatum(promjena, 'datum'),
      novi_datum: procitajDatum(promjena, 'noviDatum'),
      novi_pocetak: procitajVrijeme(promjena, 'noviPocetak'),
      novi_kraj: procitajVrijeme(promjena, 'noviKraj'),
      nova_dvorana: procitaj(
        promjena,
        'dvorana',
        (dvorana) => typeof dvorana === 'string',
        'Dvorana mora biti tekst.'
      ),
    };
  });
  return {
    rezultat: { stanje: 'Prijedlog je prikazan studentu i čeka pregled. Ništa nije spremljeno.' },
    prijedlog,
  };
}

export const ALATI = { dohvatiRaspored, dohvatiKolegije, dohvatiBiljesku, predloziPromjene };

export async function izvrsiAlat({ name, arguments: argumenti }, podaci) {
  if (!Object.hasOwn(ALATI, name)) return { rezultat: { greska: 'Alat ne postoji.' } };
  try {
    return await ALATI[name](argumenti ?? {}, podaci);
  } catch (greska) {
    if (greska instanceof NeispravanPoziv) return { rezultat: { greska: greska.message } };
    console.error(greska);
    return { rezultat: { greska: 'Podaci se trenutačno ne mogu pročitati.' } };
  }
}
