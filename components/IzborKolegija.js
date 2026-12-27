import { useTheme } from 'expo-router';
import { useRaspored } from '../context/RasporedContext';
import IzborOpcija from './IzborOpcija';
import OkvirPolja from './OkvirPolja';

export default function IzborKolegija({ odabrano, onOdaberi, greska }) {
  const { colors } = useTheme();
  const { kolegiji } = useRaspored();

  return (
    <OkvirPolja oznaka="Kolegij" greska={greska}>
      <IzborOpcija
        oznaka="Kolegij"
        opcije={kolegiji.map(({ id, naziv, boja }) => ({
          vrijednost: id,
          naziv,
          boja: colors.kolegiji[boja],
        }))}
        odabrano={odabrano}
        onOdaberi={onOdaberi}
      />
    </OkvirPolja>
  );
}
