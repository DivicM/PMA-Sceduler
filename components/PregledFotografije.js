import { useTheme } from 'expo-router';
import { Image, Modal, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';

export default function PregledFotografije({ fotografija, onZatvori, onObrisi }) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();

  return (
    <Modal visible animationType="fade" onRequestClose={onZatvori}>
      <SafeAreaProvider>
        <SafeAreaView style={[stilovi.ispuna, { backgroundColor: colors.background }]}>
          <ScrollView
            maximumZoomScale={4}
            centerContent
            contentContainerStyle={stil.slika}
            style={stilovi.ispuna}
          >
            <Image
              source={{ uri: fotografija.uri }}
              accessibilityLabel="Uvećana fotografija"
              resizeMode="contain"
              style={{ width, height: height * 0.7 }}
            />
          </ScrollView>
          <View style={stil.gumbi}>
            <Gumb naslov="Zatvori" sporedan onPress={onZatvori} />
            <Gumb naslov="Obriši fotografiju" opasan onPress={onObrisi} />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const stil = StyleSheet.create({
  slika: { flexGrow: 1, justifyContent: 'center' },
  gumbi: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, padding: 16 },
});
