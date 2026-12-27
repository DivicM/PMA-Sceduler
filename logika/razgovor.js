import { izvrsiAlat } from './alati';

const NAJVISE_KRUGOVA = 5;
const NAJVISE_PITANJA = 6;

export class GreskaRazgovora extends Error {}

const jePitanje = ({ type }) => type === 'user_input';
const jePoziv = ({ type }) => type === 'function_call';

export function skratiPovijest(koraci) {
  const pocetci = koraci.flatMap((korak, redni) => (jePitanje(korak) ? [redni] : []));
  return koraci.slice(pocetci.at(-NAJVISE_PITANJA) ?? 0);
}

const procitajTekst = (koraci) =>
  koraci
    .filter(({ type }) => type === 'model_output')
    .flatMap(({ content }) => (Array.isArray(content) ? content : []))
    .map((dio) => (typeof dio?.text === 'string' ? dio.text : ''))
    .join('')
    .trim();

const neispravno = () => new GreskaRazgovora('Odgovor nije upotrebljiv. Pokušaj drugačije pitati.');

export async function vodiRazgovor({ povijest, pitanje, podaci, posalji, jePrekinut }) {
  const koraci = skratiPovijest([...povijest, { type: 'user_input', content: pitanje }]);
  let pojave = [];
  let prijedlog = null;

  for (let krug = 0; krug < NAJVISE_KRUGOVA; krug += 1) {
    const novi = await posalji(koraci);
    if (jePrekinut()) return null;
    if (!Array.isArray(novi) || !novi.every((korak) => typeof korak?.type === 'string')) {
      throw neispravno();
    }
    koraci.push(...novi);

    const pozivi = novi.filter(jePoziv);
    if (pozivi.length === 0) {
      const tekst = procitajTekst(novi);
      if (!tekst) throw neispravno();
      return { koraci, odgovor: { tekst, pojave, prijedlog } };
    }

    const ishodi = await Promise.all(pozivi.map((poziv) => izvrsiAlat(poziv, podaci)));
    const procitane = ishodi.flatMap((ishod) => ishod.pojave ?? []);
    if (ishodi.some((ishod) => ishod.pojave)) {
      pojave = [...new Map(procitane.map((pojava) => [pojava.kljuc, pojava])).values()];
    }
    ishodi.forEach((ishod, redni) => {
      const { name, id } = pozivi[redni];
      if (ishod.prijedlog) prijedlog = [...(prijedlog ?? []), ...ishod.prijedlog];
      koraci.push({
        type: 'function_result',
        name,
        call_id: id,
        result: [{ type: 'text', text: JSON.stringify(ishod.rezultat) }],
      });
    });
  }

  throw neispravno();
}
