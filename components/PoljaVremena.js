import { pomakniPocetak } from '../logika/termin';
import PoljeBiranja from './PoljeBiranja';

export default function PoljaVremena({ unos, setUnos, promijeni, greska }) {
  return (
    <>
      <PoljeBiranja
        oznaka="Početak"
        nacin="time"
        vrijednost={unos.pocetak}
        onPromijeni={(pocetak) => setUnos((prije) => pomakniPocetak(prije, pocetak))}
      />
      <PoljeBiranja
        oznaka="Kraj"
        nacin="time"
        vrijednost={unos.kraj}
        onPromijeni={promijeni('kraj')}
        greska={greska}
      />
    </>
  );
}
