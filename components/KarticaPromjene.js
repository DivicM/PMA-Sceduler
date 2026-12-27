import { useTheme } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { RADNJE } from '../logika/alati';
import { izDatea, oblikujDanIDatum, oblikujRaspon } from '../logika/datum';
import { nazivVrste } from '../logika/termin';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import IzborKolegija from './IzborKolegija';
import IzborOpcija from './IzborOpcija';
import OkvirPolja from './OkvirPolja';
import PoljaVremena from './PoljaVremena';
import Polje from './Polje';
import PoljeBiranja from './PoljeBiranja';

const NAJVISE_PONUDENIH = 8;

export default function KarticaPromjene({ promjena, pojave, greske = {}, setPromjena, onIzbaci }) {
  const { colors } = useTheme();
  const { radnja, kolegij_id, kljuc, pojava, datum, dvorana } = promjena;
  const promijeni = (polje) => (vrijednost) =>
    setPromjena((prije) => ({ ...prije, [polje]: vrijednost }));
  const ponudene = pojave
    .filter((moguca) => moguca.kolegij_id === kolegij_id)
    .filter((moguca, redni) => redni < NAJVISE_PONUDENIH || moguca.kljuc === kljuc);

  return (
    <View style={[stil.kartica, stilovi.ploha, { borderColor: colors.border }]}>
      <OkvirPolja oznaka="Promjena">
        <IzborOpcija
          oznaka="Vrsta promjene"
          opcije={RADNJE}
          odabrano={radnja}
          onOdaberi={promijeni('radnja')}
        />
      </OkvirPolja>
      <IzborKolegija
        odabrano={kolegij_id}
        onOdaberi={(id) =>
          setPromjena((prije) =>
            prije.kolegij_id === id ? prije : { ...prije, kolegij_id: id, kljuc: null }
          )
        }
        greska={greske.kolegij_id}
      />
      {kolegij_id && (
        <OkvirPolja
          oznaka={ponudene.length > 0 ? 'Termin koji se mijenja' : 'Nema nadolazećih termina'}
          greska={greske.kljuc}
        >
          <IzborOpcija
            oznaka="Termin koji se mijenja"
            opcije={ponudene.map((moguca) => ({
              vrijednost: moguca.kljuc,
              naziv: `${nazivVrste(moguca.vrsta)}, ${oblikujDanIDatum(moguca.datum)}, ${oblikujRaspon(moguca)}`,
            }))}
            odabrano={kljuc}
            onOdaberi={promijeni('kljuc')}
          />
        </OkvirPolja>
      )}
      {radnja === 'premjestaj' && (
        <>
          <PoljeBiranja
            oznaka="Novi datum"
            nacin="date"
            vrijednost={datum}
            pocetna={pojava?.datum ?? izDatea(new Date())}
            onPromijeni={promijeni('datum')}
            greska={greske.datum}
          />
          <PoljaVremena
            unos={promjena}
            setUnos={setPromjena}
            promijeni={promijeni}
            greska={greske.kraj}
            greskaPocetka={greske.pocetak}
          />
          <Polje
            oznaka="Dvorana (neobavezno)"
            value={dvorana}
            onChangeText={promijeni('dvorana')}
            maxLength={50}
          />
        </>
      )}
      {onIzbaci && <Gumb naslov="Izbaci ovu promjenu" opasan onPress={onIzbaci} />}
    </View>
  );
}

const stil = StyleSheet.create({
  kartica: { gap: 12, padding: 16, borderWidth: 1 },
});
