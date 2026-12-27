import { useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { obuhvati, podrucje } from '../logika/karta';
import { oblikujUdaljenost } from '../logika/udaljenost';
import KartaOkolice from './KartaOkolice';
import ListKarte from './ListKarte';
import Napomena from './Napomena';
import Radnje, { Radnja, UVLAKA } from './Radnje';

export default function PregledOkolice({ faks, polozaj, menze, onZatvori }) {
  const karta = useRef(null);
  const pokazi = (lokacija) => karta.current?.animateToRegion(podrucje(lokacija));

  return (
    <ListKarte naslov="Faks i menze" onZatvori={onZatvori}>
      <KartaOkolice
        ref={karta}
        faks={faks}
        polozaj={polozaj}
        menze={menze}
        initialRegion={obuhvati(polozaj ? [faks, polozaj] : [faks, ...menze])}
      />
      <ScrollView style={stil.popis} contentContainerStyle={stil.sadrzaj}>
        <Radnje uvlaka={UVLAKA.mala}>
          <Radnja boja="plava" ikona="school" naslov="Moj faks" onPress={() => pokazi(faks)} />
          {polozaj && (
            <Radnja
              boja="zelena"
              ikona="navigate"
              naslov="Moja lokacija"
              onPress={() => pokazi(polozaj)}
            />
          )}
          {menze.map((menza) => (
            <Radnja
              key={menza.naziv}
              boja="narancasta"
              ikona="restaurant"
              naslov={menza.naziv}
              opis={menza.adresa}
              desno={oblikujUdaljenost(menza.udaljenost)}
              onPress={() => pokazi(menza)}
            />
          ))}
        </Radnje>
        <Napomena>
          {menze.length === 0
            ? 'Popis menzi zasad postoji samo za Split.'
            : `Zračna udaljenost od ${polozaj ? 'tvoje lokacije' : 'faksa'}. Lokacije su iz podataka OpenStreetMapa i popisa Studentskog centra Split.`}
        </Napomena>
      </ScrollView>
    </ListKarte>
  );
}

const stil = StyleSheet.create({
  popis: { flex: 1 },
  sadrzaj: { gap: 12, padding: 16 },
});
