import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect } from 'react';
import Poruka from '../components/Poruka';
import { procitajId } from '../logika/id';

export default function DetaljiIspitaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ title: id ? `Ispit ${id}` : 'Ispit nije pronađen' });
  }, [navigation, id]);

  if (!id) {
    return <Poruka naslov="Ispit nije pronađen" opis="Poveznica je neispravna ili je zapis obrisan." />;
  }

  return <Poruka naslov={`Ispit ${id}`} opis="Ovdje će biti detalji." />;
}
