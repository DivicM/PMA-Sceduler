import { Alert } from 'react-native';
import { nadiPreklapanja, opisiPreklapanja } from '../logika/raspored';

export const potvrdi = ({ naslov, opis, gumb, opasno = false }) =>
  new Promise((odgovori) => {
    Alert.alert(naslov, opis, [
      { text: 'Odustani', style: 'cancel', onPress: () => odgovori(false) },
      {
        text: gumb,
        style: opasno ? 'destructive' : 'default',
        onPress: () => odgovori(true),
      },
    ]);
  });

export async function potvrdiPreklapanja(nove, postojece, kolegiji) {
  const preklapanja = nadiPreklapanja(nove, postojece);
  return (
    preklapanja.length === 0 ||
    potvrdi({
      naslov: 'Termin se preklapa',
      opis: opisiPreklapanja(preklapanja, kolegiji),
      gumb: 'Spremi svejedno',
    })
  );
}
