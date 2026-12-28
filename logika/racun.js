import { jeDatum } from './datum';
import { rezultat } from './provjera';

const ADRESA = /^[^\s@]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+hr$/;

export function provjeriAdresu(unos) {
  const adresa = unos.trim().toLowerCase();
  return rezultat(
    { adresa },
    ADRESA.test(adresa) ? {} : { adresa: 'Upiši adresu ustanove, npr. ime@pmfst.hr.' }
  );
}

export function imeIzAdrese(adresa = '') {
  const [ime] = adresa.split('@')[0].split(/[^a-z]/);
  return ime.length > 1 ? ime[0].toUpperCase() + ime.slice(1) : '';
}

export const procitajRacun = (zapis) =>
  typeof zapis?.adresa === 'string' && ADRESA.test(zapis.adresa) && jeDatum(zapis.osvjezeno)
    ? { adresa: zapis.adresa, osvjezeno: zapis.osvjezeno }
    : null;
