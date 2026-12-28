import { useEffect } from 'react';
import { usePostavke } from '../context/PostavkeContext';
import { useRaspored } from '../context/RasporedContext';
import { useDopusteneObavijesti } from '../hooks/useDopusteneObavijesti';
import { useSada } from '../hooks/useSada';
import { izDatea } from '../logika/datum';
import { slozPodsjetnike } from '../logika/podsjetnici';
import { uskladiObavijesti } from './obavijesti';

export default function Podsjetnici() {
  const { podsjetnik } = usePostavke();
  const { stanje, kolegiji, termini, iznimke, ispiti, neradni } = useRaspored();
  const danas = izDatea(useSada());
  const dopustene = useDopusteneObavijesti(podsjetnik > 0);

  useEffect(() => {
    if (stanje !== 'spremno') return;
    uskladiObavijesti(
      slozPodsjetnike({ kolegiji, termini, iznimke, ispiti, neradni }, podsjetnik, new Date())
    );
  }, [stanje, kolegiji, termini, iznimke, ispiti, neradni, podsjetnik, danas, dopustene]);

  return null;
}
