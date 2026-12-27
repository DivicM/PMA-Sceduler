import { Children } from 'react';
import { StyleSheet, View } from 'react-native';

export default function RedPolja({ children }) {
  return (
    <View style={stil.red}>
      {Children.map(children, (polje) => (
        <View style={stil.polje}>{polje}</View>
      ))}
    </View>
  );
}

const stil = StyleSheet.create({
  red: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  polje: { flexGrow: 1, flexBasis: 140 },
});
