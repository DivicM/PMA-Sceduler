import { useRef } from 'react';
import { Alert } from 'react-native';

export function useZapis() {
  const zakljucan = useRef(true);

  async function zapisi(posao, poruka = 'Podaci su ostali kakvi su bili. Pokušaj ponovno.') {
    if (zakljucan.current) return undefined;
    zakljucan.current = true;
    try {
      return await posao();
    } catch (greska) {
      console.error(greska);
      Alert.alert('Promjena nije spremljena', poruka);
      return undefined;
    } finally {
      zakljucan.current = false;
    }
  }

  return { zapisi, zakljucan };
}
