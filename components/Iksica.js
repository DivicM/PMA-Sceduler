import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { oblikujDatum } from '../logika/datum';
import { oblikujEure } from '../logika/preuzeto';
import { stilovi } from '../styles/stilovi';
import Plocica from './Plocica';

export default function Iksica({ raspolozivo, iznos, od, doDatuma }) {
  const { colors } = useTheme();
  const udio = iznos > 0 ? Math.min(1, raspolozivo / iznos) : 0;
  const sitno = [stilovi.sitno, stilovi.brojke, { color: colors.prigusen }];

  return (
    <View accessible style={[stil.kartica, stilovi.ploha, { backgroundColor: colors.card }]}>
      <View style={stil.vrh}>
        <Plocica boja="zelena" ikona="card" />
        <View style={stilovi.ispuna}>
          <Text style={sitno}>Raspoloživo na X-ici</Text>
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[stil.iznos, stilovi.brojke, { color: colors.text }]}
          >
            {oblikujEure(raspolozivo)}
          </Text>
        </View>
      </View>
      <View style={[stil.traka, { backgroundColor: colors.segment }]}>
        <View
          style={[
            stil.preostalo,
            { width: `${Math.round(udio * 100)}%`, backgroundColor: colors.uspjeh },
          ]}
        />
      </View>
      <Text style={sitno}>
        {`od ${oblikujEure(iznos)} za ${oblikujDatum(od)} – ${oblikujDatum(doDatuma)}`}
      </Text>
    </View>
  );
}

const stil = StyleSheet.create({
  kartica: { gap: 12, padding: 16 },
  vrh: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iznos: { fontSize: 34, lineHeight: 41, fontWeight: '700' },
  traka: { height: 6, borderRadius: 3, overflow: 'hidden' },
  preostalo: { height: '100%', borderRadius: 3 },
});
