import { useTheme } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { usePostavke } from '../context/PostavkeContext';
import { stilovi } from '../styles/stilovi';
import Gumb from './Gumb';
import OkvirPolja from './OkvirPolja';
import Polje from './Polje';
import { potvrdi } from './potvrdi';

export default function GeminiKljuc() {
  const { colors } = useTheme();
  const { imaKljuc, spremiKljuc, obrisiKljuc } = usePostavke();
  const [unos, setUnos] = useState('');
  const [greska, setGreska] = useState(null);

  async function spremi() {
    const kljuc = unos.trim();
    if (!/^\S{20,200}$/.test(kljuc)) {
      setGreska('Zalijepi cijeli ključ, bez razmaka.');
      return;
    }
    if (await spremiKljuc(kljuc)) setUnos('');
  }

  async function obrisi() {
    const potvrdeno = await potvrdi({
      naslov: 'Obrisati Gemini ključ?',
      opis: 'Pametno polje neće raditi dok ne upišeš novi ključ.',
      gumb: 'Obriši',
      opasno: true,
    });
    if (potvrdeno) await obrisiKljuc();
  }

  if (imaKljuc) {
    return (
      <OkvirPolja oznaka="Gemini ključ">
        <Text style={[stilovi.tekst, { color: colors.prigusen }]}>
          Ključ je spremljen u zaštićenu pohranu uređaja.
        </Text>
        <Gumb naslov="Obriši ključ" opasan onPress={obrisi} />
      </OkvirPolja>
    );
  }

  return (
    <>
      <Polje
        oznaka="Gemini ključ (neobavezno)"
        value={unos}
        onChangeText={(tekst) => {
          setUnos(tekst);
          setGreska(null);
        }}
        greska={greska}
        placeholder="Zalijepi ključ iz Google AI Studija"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Gumb naslov="Spremi ključ" onPress={spremi} />
    </>
  );
}
