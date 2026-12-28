import { useRaspored } from '../context/RasporedContext';
import { slozRaspored } from '../logika/raspored';

export function useRasporedRazdoblja(od, doDatuma) {
  const { kolegiji, termini, iznimke, ispiti, izostanci, neradni } = useRaspored();

  return slozRaspored({ termini, iznimke, ispiti, neradni, od, doDatuma }).map((pojava) => ({
    pojava,
    kolegij: kolegiji.find(({ id }) => id === pojava.kolegij_id),
    izostao: izostanci.some(
      ({ termin_id, datum }) => termin_id === pojava.termin_id && datum === pojava.izvorni_datum
    ),
  }));
}
