import { procitajOdgovor } from '../logika/praznici';
import { dohvatiKopijuPraznika, spremiKopijuPraznika } from '../storage/postavke';
import { dohvatiJson, MreznaGreska } from './mreza';

const ADRESA = 'https://date.nager.at/api/v3/PublicHolidays';

async function preuzmiPraznike(godina) {
  const praznici = procitajOdgovor(await dohvatiJson(`${ADRESA}/${godina}/HR`));
  if (!praznici) throw new MreznaGreska('Servis je vratio neispravne podatke.');
  try {
    await spremiKopijuPraznika(godina, praznici);
  } catch (greska) {
    console.warn('Kopija praznika nije spremljena', greska);
  }
  return praznici;
}

export async function dohvatiPraznike(godina) {
  try {
    return { praznici: await preuzmiPraznike(godina), kopija: null };
  } catch (greska) {
    const kopija = await dohvatiKopijuPraznika(godina);
    if (!kopija) throw greska;
    return {
      praznici: kopija.praznici,
      kopija: { spremljeno: kopija.spremljeno, razlog: greska.message },
    };
  }
}

export async function dohvatiNeradneDane(godina) {
  const kopija = await dohvatiKopijuPraznika(godina);
  return kopija ? kopija.praznici : preuzmiPraznike(godina);
}

export async function dohvatiNazivePraznika(od, doDatuma) {
  const godine = new Set([od.slice(0, 4), doDatuma.slice(0, 4)]);
  const popisi = await Promise.all([...godine].map(dohvatiNeradneDane));
  return new Map(popisi.flat().map(({ datum, naziv }) => [datum, naziv]));
}
