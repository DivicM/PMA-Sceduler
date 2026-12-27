import { useHeaderHeight } from 'expo-router/react-navigation';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { stilovi } from '../styles/stilovi';

export default function Obrazac({ children }) {
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={stilovi.ispuna}>
      <KeyboardAvoidingView
        behavior="padding"
        enabled={Platform.OS === 'android'}
        keyboardVerticalOffset={useHeaderHeight()}
        style={stilovi.ispuna}
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[stilovi.sadrzaj, stil.razmak]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({ razmak: { gap: 18 } });
