import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import ObrazacIznimke from '../components/ObrazacIznimke';
import ObrazacTermina from '../components/ObrazacTermina';
import Poruka from '../components/Poruka';
import { useRaspored } from '../context/RasporedContext';
import { jeDatum } from '../logika/datum';
import { procitajId } from '../logika/id';
import { jePojava } from '../logika/raspored';

export default function ObrazacTerminaZaslon() {
  const { id, datum, kolegij } = useLocalSearchParams();
  const { termini } = useRaspored();
  const [termin] = useState(() => termini.find((t) => t.id === procitajId(id)));

  if (id === undefined) return <ObrazacTermina kolegijId={procitajId(kolegij)} />;

  if (!termin || (datum !== undefined && !(jeDatum(datum) && jePojava(termin, datum)))) {
    return <Poruka naslov="Termin nije pronađen" opis="Termin je obrisan ili mu je promijenjen dan." />;
  }

  return datum === undefined ? (
    <ObrazacTermina termin={termin} />
  ) : (
    <ObrazacIznimke termin={termin} datum={datum} />
  );
}
