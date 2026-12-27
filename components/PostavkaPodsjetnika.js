import { useTheme } from 'expo-router';
import { Text } from 'react-native';
import { usePostavke } from '../context/PostavkeContext';
import { useDopusteneObavijesti } from '../hooks/useDopusteneObavijesti';
import { VREMENA_PODSJETNIKA } from '../logika/podsjetnici';
import { stilovi } from '../styles/stilovi';
import IzborOpcija from './IzborOpcija';
import { omoguciObavijesti } from './obavijesti';
import OkvirPolja from './OkvirPolja';

export default function PostavkaPodsjetnika() {
  const { colors } = useTheme();
  const { podsjetnik, promijeniPostavke } = usePostavke();
  const dopustene = useDopusteneObavijesti(podsjetnik > 0);

  async function odaberi(vrijednost) {
    if (vrijednost && !(await omoguciObavijesti())) return;
    await promijeniPostavke({ podsjetnik: vrijednost });
  }

  return (
    <OkvirPolja
      oznaka="Podsjetnici na nastavu i ispite"
      greska={
        podsjetnik > 0 && dopustene === false
          ? 'Obavijesti su isključene u postavkama uređaja, pa podsjetnici ne stižu.'
          : null
      }
    >
      <IzborOpcija
        oznaka="Vrijeme podsjetnika"
        opcije={VREMENA_PODSJETNIKA}
        odabrano={podsjetnik}
        onOdaberi={odaberi}
      />
      <Text style={[stilovi.sitno, { color: colors.prigusen }]}>
        Zakazuju se za sljedećih 7 dana. Otvori aplikaciju barem jednom tjedno da se obnove.
      </Text>
    </OkvirPolja>
  );
}
