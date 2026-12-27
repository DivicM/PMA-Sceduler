import { useTheme } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';

const TABOVI = [
  {
    name: '(danas)',
    naslov: 'Danas',
    sf: 'calendar.day.timeline.left',
    src: {
      default: require('../../../assets/tabovi/danas.png'),
      selected: require('../../../assets/tabovi/danas-odabran.png'),
    },
  },
  {
    name: 'tjedan',
    naslov: 'Tjedan',
    sf: 'calendar',
    src: {
      default: require('../../../assets/tabovi/tjedan.png'),
      selected: require('../../../assets/tabovi/tjedan-odabran.png'),
    },
  },
  {
    name: 'kolegiji',
    naslov: 'Kolegiji',
    sf: { default: 'book', selected: 'book.fill' },
    src: {
      default: require('../../../assets/tabovi/kolegiji.png'),
      selected: require('../../../assets/tabovi/kolegiji-odabran.png'),
    },
  },
  {
    name: 'menza',
    naslov: 'Menza',
    sf: 'fork.knife',
    src: {
      default: require('../../../assets/tabovi/menza.png'),
      selected: require('../../../assets/tabovi/menza-odabran.png'),
    },
  },
];

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <NativeTabs
      minimizeBehavior="never"
      tintColor={colors.primary}
      backgroundColor={colors.card}
      indicatorColor={colors.segment}
      labelVisibilityMode="labeled"
    >
      {TABOVI.map(({ name, naslov, sf, src }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Icon sf={sf} src={src} />
          <NativeTabs.Trigger.Label>{naslov}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
