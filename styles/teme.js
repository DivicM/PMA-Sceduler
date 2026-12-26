import { DarkTheme, DefaultTheme } from 'expo-router';

export const svijetlaTema = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2456A6',
    background: '#F4F6FA',
    card: '#FFFFFF',
    text: '#17202E',
    border: '#D5DBE5',
    prigusen: '#566176',
    naPrimarnoj: '#FFFFFF',
  },
};

export const tamnaTema = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#8DB4F5',
    background: '#10141B',
    card: '#1A202A',
    text: '#EDF1F7',
    border: '#333D4C',
    prigusen: '#A9B4C5',
    naPrimarnoj: '#10141B',
  },
};
