import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useRouter, useTheme } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Gumb from '../components/Gumb';
import KarticaPojave from '../components/KarticaPojave';
import Polje from '../components/Polje';
import Radnje, { Radnja, UVLAKA } from '../components/Radnje';
import { useRaspored } from '../context/RasporedContext';
import { useRazgovor } from '../hooks/useRazgovor';
import { stilovi } from '../styles/stilovi';

const NAJVISE_KARTICA = 5;
const PRIMJERI = [
  'Što imam sutra?',
  'Kad mi je idući kolokvij?',
  'Kad sam slobodan u petak?',
  'Koliko imam izostanaka?',
];

function Poruka({ poruka }) {
  const router = useRouter();
  const { colors } = useTheme();
  const { kolegiji, setPrijedlog } = useRaspored();
  const { autor, tekst, pitanje, prijedlog, pojave = [] } = poruka;
  const moja = autor === 'korisnik';
  const kartice = pojave
    .map((pojava) => ({ pojava, kolegij: kolegiji.find(({ id }) => id === pojava.kolegij_id) }))
    .filter(({ kolegij }) => kolegij);

  return (
    <View style={stil.poruka}>
      <View
        style={[
          stil.oblak,
          moja
            ? { alignSelf: 'flex-end', backgroundColor: colors.naglasak }
            : { alignSelf: 'flex-start', backgroundColor: colors.card },
        ]}
      >
        <Text
          selectable
          accessibilityLabel={`${moja ? 'Ti' : 'Pomoćnik'}: ${tekst}`}
          style={[stilovi.tekst, { color: moja ? colors.naPrimarnoj : colors.text }]}
        >
          {tekst}
        </Text>
      </View>
      {kartice.length > 0 && (
        <Radnje uvlaka={UVLAKA.plocica}>
          {kartice.slice(0, NAJVISE_KARTICA).map((stavka) => (
            <KarticaPojave key={stavka.pojava.kljuc} {...stavka} prikaziDatum />
          ))}
        </Radnje>
      )}
      {kartice.length > NAJVISE_KARTICA && (
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Prikazano je prvih {NAJVISE_KARTICA} od ukupno {kartice.length}.
        </Text>
      )}
      {prijedlog && (
        <Gumb
          naslov="Pregledaj promjene"
          onPress={() => {
            setPrijedlog({ tekst: pitanje, promjene: prijedlog });
            router.push('/pregled-promjena');
          }}
        />
      )}
    </View>
  );
}

export default function RazgovorZaslon() {
  const { colors } = useTheme();
  const popis = useRef(null);
  const { poruke, greska, ceka, unos, setUnos, posalji, ponovi } = useRazgovor();
  const nemoguceSlanje = ceka || !unos.trim();

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={useHeaderHeight()}
      style={stilovi.ispuna}
    >
      <SafeAreaView edges={['bottom', 'left', 'right']} style={stilovi.ispuna}>
        <FlatList
          ref={popis}
          data={poruke}
          keyExtractor={({ id }) => String(id)}
          renderItem={({ item }) => <Poruka poruka={item} />}
          onContentSizeChange={() => popis.current?.scrollToEnd({ animated: true })}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={stilovi.sadrzaj}
          style={stilovi.ispuna}
          ListEmptyComponent={
            <View style={stil.poruka}>
              <Text style={[stilovi.tekst, { color: colors.text }]}>
                Pitaj o svom rasporedu ili zalijepi obavijest o promjeni nastave. Razgovor se ne
                sprema i briše se kad ga zatvoriš.
              </Text>
              <Radnje>
                {PRIMJERI.map((primjer) => (
                  <Radnja
                    key={primjer}
                    naslov={primjer}
                    vodi
                    disabled={ceka}
                    onPress={() => posalji(primjer)}
                  />
                ))}
              </Radnje>
            </View>
          }
          ListFooterComponent={
            <View accessibilityLiveRegion="polite" style={stil.poruka}>
              {ceka && (
                <ActivityIndicator accessibilityLabel="Čekam odgovor" color={colors.primary} />
              )}
              {greska && !ceka && (
                <>
                  <Text style={[stilovi.tekst, { color: colors.pogreska }]}>{greska.tekst}</Text>
                  <Gumb naslov="Pokušaj ponovno" sporedan onPress={ponovi} />
                </>
              )}
            </View>
          }
        />
        <View style={stil.unos}>
          <View style={stilovi.ispuna}>
            <Polje
              oznaka="Tvoje pitanje"
              bezNatpisa
              value={unos}
              onChangeText={setUnos}
              placeholder="Pitaj ili zalijepi obavijest"
              multiline
              maxLength={2000}
              style={stil.polje}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pošalji"
            accessibilityState={{ disabled: nemoguceSlanje }}
            disabled={nemoguceSlanje}
            onPress={() => posalji(unos.trim())}
            style={({ pressed }) => [
              stil.slanje,
              { backgroundColor: colors.naglasak },
              (pressed || nemoguceSlanje) && stil.prigusen,
            ]}
          >
            <Ionicons name="arrow-up" size={24} color={colors.naPrimarnoj} />
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const stil = StyleSheet.create({
  poruka: { gap: 8 },
  oblak: { maxWidth: '90%', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22 },
  unos: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  slanje: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
  },
  prigusen: { opacity: 0.45 },
  polje: { maxHeight: 120, borderRadius: 25, paddingTop: 13, textAlignVertical: 'top' },
});
