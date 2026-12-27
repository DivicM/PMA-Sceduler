import { useTheme } from 'expo-router';
import { Text } from 'react-native';
import { oblikujDanIDatum } from '../logika/datum';
import { opisiIzostanke } from '../logika/izostanci';
import { stilovi } from '../styles/stilovi';
import Napomena from './Napomena';
import Odjeljak from './Odjeljak';
import Radnje, { Radnja } from './Radnje';
import { potvrdi } from './potvrdi';

export default function PopisIzostanaka({ izostanci, dopusteno, onObrisi }) {
  const { colors } = useTheme();
  const { tekst, upozorenje } = opisiIzostanke(izostanci.length, dopusteno);

  async function ukloni({ termin_id, datum }) {
    const potvrdeno = await potvrdi({
      naslov: 'Ukloniti izostanak?',
      opis: oblikujDanIDatum(datum),
      gumb: 'Ukloni',
      opasno: true,
    });
    if (potvrdeno) await onObrisi(termin_id, datum);
  }

  return (
    <Odjeljak naslov="Izostanci">
      <Text style={[stilovi.tekst, { color: colors.text }]}>{tekst}</Text>
      {upozorenje && <Napomena vazna>{upozorenje}</Napomena>}
      {izostanci.length > 0 && (
        <Radnje>
          {izostanci.map((izostanak) => (
            <Radnja
              key={`${izostanak.termin_id}-${izostanak.datum}`}
              naslov={oblikujDanIDatum(izostanak.datum)}
              desno="Ukloni"
              accessibilityLabel={`Ukloni izostanak, ${oblikujDanIDatum(izostanak.datum)}`}
              onPress={() => ukloni(izostanak)}
            />
          ))}
        </Radnje>
      )}
    </Odjeljak>
  );
}
