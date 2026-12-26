import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect } from 'react';
import Poruka from '../components/Poruka';
import { procitajId } from '../logika/id';

export default function DetaljiKolegijaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ title: id ? `Kolegij ${id}` : 'Kolegij nije pronađen' });
  }, [navigation, id]);

  if (!id) {
    return <Poruka naslov="Kolegij nije pronađen" opis="Poveznica je neispravna ili je zapis obrisan." />;
  }

  return <Poruka naslov={`Kolegij ${id}`} opis="Ovdje će biti detalji." />;
}
