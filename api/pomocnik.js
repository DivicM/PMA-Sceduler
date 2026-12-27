import Constants from 'expo-constants';
import { izDatea, minuteIzDatea, oblikujVrijeme } from '../logika/datum';
import { GreskaRazgovora } from '../logika/razgovor';
import { dohvatiOznaku } from '../storage/uredaj';
import { dohvatiJson, MreznaGreska } from './mreza';

const NAJDULJE_CEKANJE_MS = 40000;

const PORUKE = {
  kvota: 'Zajednička kvota je potrošena. Pokušaj kasnije.',
  prebrzo: 'Previše upita u kratkom vremenu. Pričekaj minutu.',
  preveliko: 'Razgovor je predug. Pokreni novi razgovor.',
  kljuc: 'Pomoćnik trenutačno nije dostupan jer ključ na poslužitelju nije ispravan.',
  gemini: 'Gemini trenutačno ne odgovara. Pokušaj ponovno za minutu.',
};

export async function pitajPomocnika(koraci, kolegiji) {
  const adresa = Constants.expoConfig?.extra?.posluzitelj;
  if (!adresa) throw new GreskaRazgovora('Adresa poslužitelja nije upisana u app.json.');
  const sada = new Date();

  try {
    const odgovor = await dohvatiJson(
      adresa,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-uredaj': await dohvatiOznaku() },
        body: JSON.stringify({
          danas: izDatea(sada),
          vrijeme: oblikujVrijeme(minuteIzDatea(sada)),
          kolegiji: kolegiji.map(({ naziv }) => naziv),
          koraci,
        }),
      },
      NAJDULJE_CEKANJE_MS
    );
    return odgovor?.koraci;
  } catch (greska) {
    if (!(greska instanceof MreznaGreska)) throw greska;
    throw new GreskaRazgovora(PORUKE[greska.tijelo?.greska] ?? greska.message, { cause: greska });
  }
}
