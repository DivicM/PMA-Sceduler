import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Alert } from 'react-native';
import { PREFIKS_PODSJETNIKA } from '../logika/podsjetnici';
import { zatraziDozvolu } from './dozvola';

const KANAL = 'podsjetnici';

setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const pripremiKanal = () =>
  setNotificationChannelAsync(KANAL, {
    name: 'Podsjetnici na nastavu i ispite',
    importance: AndroidImportance.HIGH,
  });

export const obavijestiSuDopustene = async () => (await getPermissionsAsync()).granted;

export async function omoguciObavijesti() {
  try {
    await pripremiKanal();
    return await zatraziDozvolu(requestPermissionsAsync, {
      naslov: 'Obavijesti nisu dopuštene',
      opis: 'Bez dozvole podsjetnici ne mogu stići. Ostatak aplikacije radi.',
    });
  } catch (greska) {
    console.warn('Obavijesti nisu dostupne', greska);
    Alert.alert('Podsjetnici nisu dostupni', 'Ovaj uređaj trenutačno ne može zakazati obavijesti.');
    return false;
  }
}

async function zamijeniObavijesti(podsjetnici) {
  const zakazane = await getAllScheduledNotificationsAsync();
  await Promise.all(
    zakazane
      .filter(({ identifier }) => identifier.startsWith(PREFIKS_PODSJETNIKA))
      .map(({ identifier }) => cancelScheduledNotificationAsync(identifier))
  );
  if (podsjetnici.length === 0 || !(await obavijestiSuDopustene())) return;

  await pripremiKanal();
  for (const { id, vrijeme, naslov, tekst } of podsjetnici) {
    if (vrijeme > new Date()) {
      await scheduleNotificationAsync({
        identifier: id,
        content: { title: naslov, body: tekst, sound: true },
        trigger: { type: SchedulableTriggerInputTypes.DATE, date: vrijeme, channelId: KANAL },
      });
    }
  }
}

let red = Promise.resolve();

export function uskladiObavijesti(podsjetnici) {
  red = red
    .then(() => zamijeniObavijesti(podsjetnici))
    .catch((greska) => console.warn('Podsjetnici nisu usklađeni', greska));
  return red;
}
