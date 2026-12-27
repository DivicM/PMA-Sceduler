import { ScrollView } from 'react-native';
import IzborOpcija from '../components/IzborOpcija';
import OkvirPolja from '../components/OkvirPolja';
import { usePostavke } from '../context/PostavkeContext';
import { TEME } from '../logika/postavke';
import { stilovi } from '../styles/stilovi';

export default function PostavkeZaslon() {
  const { tema, promijeniPostavke } = usePostavke();

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <OkvirPolja oznaka="Tema">
        <IzborOpcija
          oznaka="Tema"
          opcije={TEME}
          odabrano={tema}
          onOdaberi={(odabrana) => promijeniPostavke({ tema: odabrana })}
        />
      </OkvirPolja>
    </ScrollView>
  );
}
