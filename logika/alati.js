import {
  dodajDane,
  izDatea,
  jeDatum,
  minuteIzDatea,
  nazivDana,
  oblikujRaspon,
  oblikujVrijeme,
  razlikaDana,
} from './datum';
import { oblikujTrajanje } from './fokus';
import { opisiIzostanke, slozDolaske } from './izostanci';
import { menzeUBlizini } from './menze';
import { VREMENA_PODSJETNIKA } from './podsjetnici';
import { TEME } from './postavke';
import { oblikujEure, zbrojiStavke } from './preuzeto';
import { slobodnaRazdoblja, slozRaspored } from './raspored';
import { VRSTE_TERMINA } from './termin';
import { izracunajUdaljenost, oblikujUdaljenost } from './udaljenost';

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

  const praznici = await dohvatiPraznike(od, doDatuma);
  const stavke = slozRaspored({ termini, iznimke, ispiti, neradni: praznici, od, doDatuma })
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
  const { kolegiji, termini, izostanci, omiljeni, vrijemeUcenja } = raspored;
  return {
    rezultat: {
      kolegiji: kolegiji.map(({ id, naziv, profesor, dopusteni_izostanci }) => {
        const idevi = termini.filter(({ kolegij_id }) => kolegij_id === id).map((t) => t.id);
        return izbaciPrazno({
          naziv,
          profesor,
          omiljen: omiljeni.includes(id) || undefined,
          izostanci: izostanci.filter(({ termin_id }) => idevi.includes(termin_id)).length,
          dopusteniIzostanci: dopusteni_izostanci ?? 'nije upisano',
          vrijemeUcenja: oblikujTrajanje(vrijemeUcenja.get(id) ?? 0),
        });
      }),
    },
  };
}

function dohvatiDolaske(argumenti, { raspored }) {
  const idevi = procitajKolegije(argumenti, raspored.kolegiji);
  const sada = new Date();
  const trazeni = raspored.kolegiji.filter(({ id }) => idevi.length === 0 || idevi.includes(id));
  return {
    rezultat: {
      kolegiji: trazeni.map(({ id, naziv, dopusteni_izostanci }) => {
        const dolasci = slozDolaske(raspored, id, izDatea(sada), minuteIzDatea(sada));
        const propusteni = dolasci.filter(({ izostao }) => izostao);
        return izbaciPrazno({
          naziv,
          prisutnost: dolasci.length - propusteni.length,
          izostanci: propusteni.map(({ datum, vrsta }) => ({ datum, vrsta })),
          dopusteniIzostanci: dopusteni_izostanci ?? 'nije upisano',
          upozorenje: opisiIzostanke(propusteni.length, dopusteni_izostanci).upozorenje ?? '',
        });
      }),
    },
  };
}

async function dohvatiMenzu(_, { postavke, preuzmiMenzu }) {
  if (!postavke.racun) {
    throw new NeispravanPoziv('Student nije prijavljen. Prijava je na zaslonu AAI@EduHr račun.');
  }
  const { menza, preuzeto } = await preuzmiMenzu(postavke.racun.adresa);
  return {
    rezultat: {
      napomena: 'Demo podaci, iznosi su izmišljeni.',
      stanjeNaDan: preuzeto,
      raspolozivo: oblikujEure(menza.raspolozivo),
      ukupno: oblikujEure(menza.iznos),
      razdoblje: { od: menza.od, do: menza.doDatuma },
      racuni: menza.racuni.map(({ datum, vrijeme, restoran, stavke, subvencija }) => ({
        datum,
        vrijeme: oblikujVrijeme(vrijeme),
        restoran,
        jela: stavke.map(({ naziv }) => naziv),
        placeno: oblikujEure(Math.max(0, zbrojiStavke(stavke) - subvencija)),
        subvencija: oblikujEure(subvencija),
      })),
    },
  };
}

async function dohvatiLokacije(_, { postavke, dohvatiAdresu, dohvatiPolozaj }) {
  const { faks } = postavke;
  if (!faks) throw new NeispravanPoziv('Faks nije odabran. Student ga bira na karti u Postavkama.');
  const [adresa, polozaj] = await Promise.all([dohvatiAdresu(faks), dohvatiPolozaj()]);
  return {
    rezultat: {
      faks: {
        pribliznaAdresa: adresa ?? 'Nije poznata. Za nju trebaju internet i dopuštena lokacija.',
        zracnaUdaljenostOdStudenta: polozaj
          ? oblikujUdaljenost(izracunajUdaljenost(polozaj, faks))
          : 'Nepoznata jer lokacija studenta nije dostupna.',
      },
      menze: menzeUBlizini(faks, polozaj).map(({ naziv, adresa: ulica, udaljenost }) => ({
        naziv,
        adresa: ulica,
        zracnaUdaljenost: oblikujUdaljenost(udaljenost),
      })),
      udaljenostMenziMjeriSeOd: polozaj ? 'studenta' : 'faksa',
    },
  };
}

const nadiNaziv = (opcije, trazena) =>
  opcije.find(({ vrijednost }) => vrijednost === trazena)?.naziv;

const dohvatiPostavke = (_, { postavke }) => ({
  rezultat: {
    tema: nadiNaziv(TEME, postavke.tema),
    podsjetnici: nadiNaziv(VREMENA_PODSJETNIKA, postavke.podsjetnik),
    faksOdabran: postavke.faks !== null,
    prijavljen: postavke.racun !== null,
    ...(postavke.racun && { rasporedPreuzet: postavke.racun.osvjezeno }),
  },
});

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

export const ALATI = {
  dohvatiRaspored,
  dohvatiKolegije,
  dohvatiDolaske,
  dohvatiMenzu,
  dohvatiLokacije,
  dohvatiPostavke,
  dohvatiBiljesku,
  predloziPromjene,
};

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
