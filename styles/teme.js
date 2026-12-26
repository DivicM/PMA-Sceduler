import { DarkTheme, DefaultTheme } from 'expo-router';

export const BOJE_KOLEGIJA = [
  { vrijednost: 'plava', naziv: 'Plava' },
  { vrijednost: 'zelena', naziv: 'Zelena' },
  { vrijednost: 'crvena', naziv: 'Crvena' },
  { vrijednost: 'narancasta', naziv: 'Narančasta' },
  { vrijednost: 'ljubicasta', naziv: 'Ljubičasta' },
  { vrijednost: 'tirkizna', naziv: 'Tirkizna' },
  { vrijednost: 'ruzicasta', naziv: 'Ružičasta' },
  { vrijednost: 'siva', naziv: 'Siva' },
];

export const svijetlaTema = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2456A6',
    background: '#F4F6FA',
    card: '#FFFFFF',
    text: '#17202E',
    border: '#D5DBE5',
    notification: '#C62839',
    prigusen: '#566176',
    naPrimarnoj: '#FFFFFF',
    pogreska: '#B3261E',
    kolegiji: {
      plava: '#2F6FDE',
      zelena: '#2E8B57',
      crvena: '#CF3B3B',
      narancasta: '#D9730D',
      ljubicasta: '#7E4FC9',
      tirkizna: '#0F8C94',
      ruzicasta: '#C93F86',
      siva: '#687385',
    },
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
    notification: '#FF7A88',
    prigusen: '#A9B4C5',
    naPrimarnoj: '#10141B',
    pogreska: '#FFB4AB',
    kolegiji: {
      plava: '#7BA7F7',
      zelena: '#6CC795',
      crvena: '#F08585',
      narancasta: '#F2A65A',
      ljubicasta: '#B796EE',
      tirkizna: '#5CC5CC',
      ruzicasta: '#EE8DBD',
      siva: '#A3AEBF',
    },
  },
};
