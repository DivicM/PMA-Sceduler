import { useRaspored } from '../context/RasporedContext';
import IzborOpcija from './IzborOpcija';
import OkvirPolja from './OkvirPolja';

export default function IzborKolegija({ odabrano, onOdaberi, greska }) {
  const { kolegiji } = useRaspored();

  return (
    <OkvirPolja oznaka="Kolegij" greska={greska}>
      <IzborOpcija
        oznaka="Kolegij"
        opcije={kolegiji.map(({ id, naziv }) => ({ vrijednost: id, naziv }))}
        odabrano={odabrano}
        onOdaberi={onOdaberi}
      />
    </OkvirPolja>
  );
}
