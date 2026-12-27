import { Alert } from 'react-native';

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
