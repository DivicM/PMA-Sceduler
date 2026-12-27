import { Link, useLocalSearchParams, useNavigation, useRouter, useTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Gumb from '../components/Gumb';
import GumbOmiljeni from '../components/GumbOmiljeni';
import PopisIzostanaka from '../components/PopisIzostanaka';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import { useRaspored } from '../context/RasporedContext';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { procitajId } from '../logika/id';
import { nazivVrste, opisiTermin } from '../logika/termin';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function DetaljiKolegijaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const navigation = useNavigation();
  const router = useRouter();
  const { colors } = useTheme();
  const {
    kolegiji,
    termini,
    ispiti,
    izostanci,
    omiljeni,
    promijeniOmiljeni,
    obrisiKolegij,
    obrisiIzostanak,
  } = useRaspored();
  const [brise, setBrise] = useState(false);
  const kolegij = kolegiji.find((k) => k.id === id);

  useEffect(() => {
    if (!brise) navigation.setOptions({ title: kolegij?.naziv ?? 'Kolegij nije pronađen' });
  }, [navigation, kolegij?.naziv, brise]);

  if (!kolegij) {
    return brise ? null : (
      <Poruka naslov="Kolegij nije pronađen" opis="Poveznica je neispravna ili je kolegij obrisan." />
    );
  }

  async function obrisi() {
    const potvrdeno = await potvrdi({
      naslov: 'Obrisati kolegij?',
      opis: `Kolegij „${kolegij.naziv}” i svi njegovi podaci trajno se brišu.`,
      gumb: 'Obriši',
      opasno: true,
    });
    if (!potvrdeno) return;

    setBrise(true);
    if (await obrisiKolegij(id)) router.back();
    else setBrise(false);
  }

  const terminiKolegija = termini
    .filter(({ kolegij_id }) => kolegij_id === id)
    .sort((a, b) => a.dan - b.dan || a.pocetak - b.pocetak);
  const ispitiKolegija = ispiti
    .filter(({ kolegij_id }) => kolegij_id === id)
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.pocetak - b.pocetak);
  const izostanciKolegija = izostanci.filter(({ termin_id }) =>
    terminiKolegija.some((termin) => termin.id === termin_id)
  );

  return (
    <ScrollView contentContainerStyle={stilovi.sadrzaj}>
      <View style={stil.zaglavlje}>
        <View style={[stil.boja, { backgroundColor: colors.kolegiji[kolegij.boja] }]} />
        <Text accessibilityRole="header" style={[stilovi.naslov, stil.naziv, { color: colors.text }]}>
          {kolegij.naziv}
        </Text>
        <GumbOmiljeni
          naziv={kolegij.naziv}
          omiljen={omiljeni.includes(id)}
          onPress={() => promijeniOmiljeni(id)}
        />
      </View>
      <Text style={[stilovi.tekst, { color: colors.text }]}>
        Profesor: {kolegij.profesor || 'nije upisan'}
      </Text>
      <PopisIzostanaka
        izostanci={izostanciKolegija}
        dopusteno={kolegij.dopusteni_izostanci}
        onObrisi={obrisiIzostanak}
      />
      <Text accessibilityRole="header" style={[stilovi.oznaka, { color: colors.text }]}>
        Termini
      </Text>
      {terminiKolegija.map((termin) => (
        <Link
          key={termin.id}
          href={{ pathname: '/obrasci/termin', params: { id: termin.id } }}
          accessibilityHint="Uređivanje svih tjedana"
          style={[stilovi.tekst, stil.termin, { color: colors.primary }]}
        >
          {`${nazivVrste(termin.vrsta)}: ${opisiTermin(termin)}`}
        </Link>
      ))}
      {terminiKolegija.length === 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Još nema termina.</Text>
      )}
      <Gumb
        naslov="Dodaj termin"
        onPress={() => router.push({ pathname: '/obrasci/termin', params: { kolegij: id } })}
      />
      <Text accessibilityRole="header" style={[stilovi.oznaka, { color: colors.text }]}>
        Kolokviji i ispiti
      </Text>
      {ispitiKolegija.map((ispit) => (
        <Link
          key={ispit.id}
          href={`/ispiti/${ispit.id}`}
          style={[stilovi.tekst, stil.termin, { color: colors.primary }]}
        >
          {`${ispit.naziv}: ${oblikujDanIDatum(ispit.datum)}, ${oblikujRaspon(ispit)}`}
        </Link>
      ))}
      {ispitiKolegija.length === 0 && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Još nema kolokvija ni ispita.
        </Text>
      )}
      <Gumb
        naslov="Dodaj kolokvij ili ispit"
        onPress={() => router.push({ pathname: '/obrasci/ispit', params: { kolegij: id } })}
      />
      <Gumb
        naslov="Uredi kolegij"
        onPress={() => router.push({ pathname: '/obrasci/kolegij', params: { id } })}
      />
      <Gumb naslov="Obriši kolegij" opasan onemogucen={brise} onPress={obrisi} />
    </ScrollView>
  );
}

const stil = StyleSheet.create({
  zaglavlje: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  boja: { width: 20, height: 20, borderRadius: 10 },
  naziv: { flex: 1 },
  termin: { minHeight: NAJMANJI_DODIR, paddingVertical: 10 },
});
