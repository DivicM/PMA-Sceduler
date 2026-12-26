import { StyleSheet } from 'react-native';

export const NAJMANJI_DODIR = 44;

export const stilovi = StyleSheet.create({
  ispuna: { flex: 1 },
  sadrzaj: { flexGrow: 1, padding: 16, gap: 12 },
  sredina: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
  naslov: { fontSize: 20, fontWeight: '700' },
  oznaka: { fontSize: 16, fontWeight: '600' },
  tekst: { fontSize: 16, lineHeight: 23 },
  sredisnjiTekst: { textAlign: 'center' },
});
