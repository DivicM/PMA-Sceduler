import IzborOpcija from '../components/IzborOpcija';
import LokacijaFaksa from '../components/LokacijaFaksa';
import Obrazac from '../components/Obrazac';
import OkvirPolja from '../components/OkvirPolja';
import PostavkaPodsjetnika from '../components/PostavkaPodsjetnika';
import { usePostavke } from '../context/PostavkeContext';
import { TEME } from '../logika/postavke';

export default function PostavkeZaslon() {
  const { tema, promijeniPostavke } = usePostavke();

  return (
    <Obrazac>
      <OkvirPolja oznaka="Tema">
        <IzborOpcija
          oznaka="Tema"
          opcije={TEME}
          odabrano={tema}
          onOdaberi={(odabrana) => promijeniPostavke({ tema: odabrana })}
        />
      </OkvirPolja>
      <PostavkaPodsjetnika />
      <LokacijaFaksa />
    </Obrazac>
  );
}
