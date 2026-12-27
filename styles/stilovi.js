import { StyleSheet } from 'react-native';

export const NAJMANJI_DODIR = 44;

export const stilovi = StyleSheet.create({
  ispuna: { flex: 1 },
  sadrzaj: { flexGrow: 1, padding: 16, paddingBottom: 32, gap: 12 },
  sredina: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 64, paddingBottom: 32, gap: 12 },
  ploha: { borderRadius: 22, borderCurve: 'continuous' },
  polje: { borderRadius: 16, borderCurve: 'continuous' },
  kapsula: { borderRadius: 999, borderCurve: 'continuous' },
  veliki: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  naslov: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  oznaka: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  tekst: { fontSize: 17, lineHeight: 22 },
  sitno: { fontSize: 15, lineHeight: 20 },
  brojke: { fontVariant: ['tabular-nums'] },
  precrtano: { textDecorationLine: 'line-through' },
  sredisnjiTekst: { textAlign: 'center' },
});
