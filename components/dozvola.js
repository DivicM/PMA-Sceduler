import { Alert, Linking } from 'react-native';
import { potvrdi } from './potvrdi';

export async function zatraziDozvolu(zatrazi, { naslov, opis }) {
  const { granted, canAskAgain } = await zatrazi();
  if (granted) return true;

  if (canAskAgain) {
    Alert.alert(naslov, opis);
  } else if (
    await potvrdi({
      naslov,
      opis: `${opis} Dozvolu možeš uključiti u postavkama uređaja.`,
      gumb: 'Otvori postavke',
    })
  ) {
    await Linking.openSettings();
  }
  return false;
}
