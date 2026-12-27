import { useLocalSearchParams, useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Biljeska from '../components/Biljeska';
import Fotografije from '../components/Fotografije';
import GumbOmiljeni from '../components/GumbOmiljeni';
import Obrazac from '../components/Obrazac';
import Odjeljak from '../components/Odjeljak';
import Plocica from '../components/Plocica';
import Podatak from '../components/Podatak';
import PopisIzostanaka from '../components/PopisIzostanaka';
import Poruka from '../components/Poruka';
import { potvrdi } from '../components/potvrdi';
import Radnje, { Radnja, UVLAKA } from '../components/Radnje';
import { useRaspored } from '../context/RasporedContext';
import { oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { oblikujTrajanje } from '../logika/fokus';
import { procitajId } from '../logika/id';
import { nazivVrste, opisiTermin } from '../logika/termin';
import { stilovi } from '../styles/stilovi';

export default function DetaljiKolegijaZaslon() {
  const id = procitajId(useLocalSearchParams().id);
  const router = useRouter();
  const { colors } = useTheme();
  const {
    kolegiji,
    termini,
    ispiti,
    izostanci,
    vrijemeUcenja,
    omiljeni,
    promijeniOmiljeni,
    obrisiKolegij,
    obrisiIzostanak,
  } = useRaspored();
  const [brise, setBrise] = useState(false);
  const kolegij = kolegiji.find((k) => k.id === id);

  if (!kolegij) {
    return brise ? null : (
      <Poruka naslov="Kolegij nije pronađen" opis="Poveznica je neispravna ili je kolegij obrisan." />
    );
  }

  async function obrisi() {
    const potvrdeno = await potvrdi({
      naslov: 'Obrisati kolegij?',
      opis: `Kolegij „${kolegij.naziv}” trajno se briše, zajedno s terminima, ispitima, bilješkom i fotografijama.`,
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
    <Obrazac>
      <View style={stil.zaglavlje}>
        <Plocica boja={kolegij.boja} naziv={kolegij.naziv} />
        <Text style={[stilovi.tekst, stilovi.ispuna, { color: colors.prigusen }]}>
          {kolegij.profesor || 'Profesor nije upisan'}
        </Text>
        <GumbOmiljeni
          naziv={kolegij.naziv}
          omiljen={omiljeni.includes(id)}
          onPress={() => promijeniOmiljeni(id)}
        />
      </View>
      <Text accessibilityRole="header" style={[stilovi.veliki, { color: colors.text }]}>
        {kolegij.naziv}
      </Text>
      <Radnje>
        <Podatak
          ikona="timer-outline"
          naziv="Vrijeme učenja"
          vrijednost={oblikujTrajanje(vrijemeUcenja.get(id) ?? 0)}
        />
      </Radnje>
      <Odjeljak
        naslov="Termini"
        radnja={{
          naslov: 'Dodaj',
          opis: 'Dodaj termin',
          onPress: () => router.push({ pathname: '/obrasci/termin', params: { kolegij: id } }),
        }}
      >
        {terminiKolegija.length === 0 ? (
          <Text style={[stilovi.tekst, { color: colors.prigusen }]}>Još nema termina.</Text>
        ) : (
          <Radnje>
            {terminiKolegija.map((termin) => (
              <Radnja
                key={termin.id}
                naslov={nazivVrste(termin.vrsta)}
                opis={opisiTermin(termin)}
                vodi
                accessibilityHint="Uređivanje svih tjedana"
                onPress={() =>
                  router.push({ pathname: '/obrasci/termin', params: { id: termin.id } })
                }
              />
            ))}
          </Radnje>
        )}
      </Odjeljak>
      <Odjeljak
        naslov="Kolokviji i ispiti"
        radnja={{
          naslov: 'Dodaj',
          opis: 'Dodaj kolokvij ili ispit',
          onPress: () => router.push({ pathname: '/obrasci/ispit', params: { kolegij: id } }),
        }}
      >
        {ispitiKolegija.length === 0 ? (
          <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
            Još nema kolokvija ni ispita.
          </Text>
        ) : (
          <Radnje>
            {ispitiKolegija.map((ispit) => (
              <Radnja
                key={ispit.id}
                naslov={ispit.naziv}
                opis={`${oblikujDanIDatum(ispit.datum)}, ${oblikujRaspon(ispit)}`}
                vodi
                onPress={() => router.push(`/ispiti/${ispit.id}`)}
              />
            ))}
          </Radnje>
        )}
      </Odjeljak>
      <PopisIzostanaka
        izostanci={izostanciKolegija}
        dopusteno={kolegij.dopusteni_izostanci}
        onObrisi={obrisiIzostanak}
      />
      <Odjeljak naslov="Bilješka">
        <Biljeska key={`biljeska-${id}`} kolegijId={id} />
      </Odjeljak>
      <Odjeljak naslov="Fotografije">
        <Fotografije key={`fotografije-${id}`} kolegijId={id} />
      </Odjeljak>
      <Odjeljak naslov="Upravljanje">
        <Radnje uvlaka={UVLAKA.ikona}>
          <Radnja
            ikona="create-outline"
            naslov="Uredi kolegij"
            vodi
            onPress={() => router.push({ pathname: '/obrasci/kolegij', params: { id } })}
          />
          <Radnja
            ikona="trash-outline"
            naslov="Obriši kolegij"
            opasan
            disabled={brise}
            onPress={obrisi}
          />
        </Radnje>
      </Odjeljak>
    </Obrazac>
  );
}

const stil = StyleSheet.create({
  zaglavlje: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
