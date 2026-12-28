import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { smjerPoteza } from '../logika/tjedan';

const ULAZI = { [-1]: FadeInLeft.duration(200), 1: FadeInRight.duration(200) };

export default function PotezTjedna({ tjedan, smjer, onPomakni, children }) {
  const potez = usePanGesture({
    testID: 'potez-tjedna',
    disableReanimated: true,
    activeOffsetX: [-20, 20],
    failOffsetY: [-15, 15],
    onDeactivate: (dogadaj) => {
      const novi = dogadaj.canceled ? 0 : smjerPoteza(dogadaj);
      if (novi !== 0) onPomakni(novi);
    },
  });

  return (
    <GestureDetector gesture={potez}>
      <View collapsable={false} style={stil.okvir}>
        <Animated.View key={tjedan} entering={ULAZI[smjer]}>
          {children}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const stil = StyleSheet.create({ okvir: { overflow: 'hidden' } });
