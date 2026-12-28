import { useTheme } from 'expo-router';
import { useRaspored } from '../context/RasporedContext';
import PadajuciIzbor from './PadajuciIzbor';

export default function IzborKolegija({ odabrano, onOdaberi, greska, onOtvoren }) {
  const { colors } = useTheme();
  const { kolegiji } = useRaspored();

  return (
    <PadajuciIzbor
      oznaka="Kolegij"
      opcije={kolegiji.map(({ id, naziv, boja }) => ({
        vrijednost: id,
        naziv,
        boja: colors.kolegiji[boja],
      }))}
      odabrano={odabrano}
      onOdaberi={onOdaberi}
      greska={greska}
      onOtvoren={onOtvoren}
    />
  );
}
