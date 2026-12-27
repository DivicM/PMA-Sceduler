import { pomakniPocetak } from '../logika/termin';
import PoljeBiranja from './PoljeBiranja';
import RedPolja from './RedPolja';

const POCETNO_VRIJEME = 480;
const TRAJANJE = 90;

export default function PoljaVremena({ unos, setUnos, promijeni, greska, greskaPocetka }) {
  return (
    <RedPolja>
      <PoljeBiranja
        oznaka="Početak"
        nacin="time"
        vrijednost={unos.pocetak}
        pocetna={POCETNO_VRIJEME}
        greska={greskaPocetka}
        onPromijeni={(pocetak) => setUnos((prije) => pomakniPocetak(prije, pocetak))}
      />
      <PoljeBiranja
        oznaka="Kraj"
        nacin="time"
        vrijednost={unos.kraj}
        pocetna={Math.min((unos.pocetak ?? POCETNO_VRIJEME) + TRAJANJE, 1439)}
        onPromijeni={promijeni('kraj')}
        greska={greska}
      />
    </RedPolja>
  );
}
