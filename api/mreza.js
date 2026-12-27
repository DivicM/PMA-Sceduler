const NAJDULJE_CEKANJE_MS = 15000;

export class MreznaGreska extends Error {
  constructor(poruka, { status, cause } = {}) {
    super(poruka, { cause });
    this.status = status;
  }
}

export async function dohvatiJson(url, opcije) {
  const prekid = new AbortController();
  const mjerac = setTimeout(() => prekid.abort(), NAJDULJE_CEKANJE_MS);

  try {
    const odgovor = await fetch(url, { ...opcije, signal: prekid.signal });
    if (!odgovor.ok) {
      throw new MreznaGreska(`Servis je odgovorio pogreškom ${odgovor.status}.`, {
        status: odgovor.status,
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
