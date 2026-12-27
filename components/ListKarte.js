import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from 'expo-router';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NAJMANJI_DODIR, stilovi } from '../styles/stilovi';

export default function ListKarte({ naslov, onZatvori, children }) {
  const { colors } = useTheme();

  return (
    <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onZatvori}>
      <SafeAreaProvider>
        <SafeAreaView
          edges={['top', 'bottom', 'left', 'right']}
          style={[stilovi.ispuna, { backgroundColor: colors.background }]}
        >
          <View style={stil.vrh}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zatvori kartu"
              onPress={onZatvori}
              style={[stil.zatvori, stilovi.kapsula, { backgroundColor: colors.card }]}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
            <Text
              accessibilityRole="header"
              style={[
                stilovi.oznaka,
                stilovi.ispuna,
                stilovi.sredisnjiTekst,
                { color: colors.text },
              ]}
            >
              {naslov}
            </Text>
            <View style={stil.zatvori} />
          </View>
          {children}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const stil = StyleSheet.create({
  vrh: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  zatvori: {
    width: NAJMANJI_DODIR,
    height: NAJMANJI_DODIR,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
