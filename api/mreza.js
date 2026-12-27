const NAJDULJE_CEKANJE_MS = 15000;

export class MreznaGreska extends Error {
  constructor(poruka, { status, tijelo, cause } = {}) {
    super(poruka, { cause });
    this.status = status;
    this.tijelo = tijelo;
  }
}

export async function dohvatiJson(url, opcije, cekanje = NAJDULJE_CEKANJE_MS) {
  const prekid = new AbortController();
  const mjerac = setTimeout(() => prekid.abort(), cekanje);

  try {
    const odgovor = await fetch(url, { ...opcije, signal: prekid.signal });
    if (!odgovor.ok) {
      throw new MreznaGreska(`Servis je odgovorio pogreškom ${odgovor.status}.`, {
        status: odgovor.status,
        tijelo: await odgovor.json().catch(() => null),
      });
    }
    return await odgovor.json();
  } catch (greska) {
    if (greska instanceof MreznaGreska) throw greska;
    if (greska instanceof SyntaxError) {
      throw new MreznaGreska('Servis je vratio neispravne podatke.', { cause: greska });
    }
    throw new MreznaGreska('Nema veze s internetom ili servis ne odgovara.', { cause: greska });
  } finally {
    clearTimeout(mjerac);
  }
}
