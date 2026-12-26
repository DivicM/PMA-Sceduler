import { useHeaderHeight } from 'expo-router/react-navigation';
import { KeyboardAvoidingView, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { stilovi } from '../styles/stilovi';

export default function Obrazac({ children }) {
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={stilovi.ispuna}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={useHeaderHeight()}
        style={stilovi.ispuna}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={stilovi.sadrzaj}>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
