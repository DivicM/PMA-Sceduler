# Obrana projekta

## Faza 1: temelj i navigacija

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `app/_layout.js` | Korijen aplikacije: tema i Drawer (bočni izbornik) |
| `app/(glavno)/_layout.js` | Stack: detalji i obrasci otvaraju se iznad tabova |
| `app/(glavno)/(tabs)/_layout.js` | Četiri taba s ikonama |
| `screens/` | Sadržaj zaslona; datoteke u `app/` samo ga povezuju s rutom |
| `components/GumbIzbornika.js` | Otvara Drawer iz `headerLeft` |
| `components/GumbDanas.js` | Vraća na početni tab iz `headerRight` |
| `styles/teme.js` | Boje svijetle i tamne teme na jednom mjestu |
| `logika/id.js` | Provjerava je li `id` iz adrese pozitivan cijeli broj |

### Put podatka od dodira do zaslona

1. Dodir na "Otvori probni kolegij" aktivira `Link` s adresom `/kolegiji/1`.
2. Expo Router adresu povezuje s datotekom `app/(glavno)/kolegiji/[id].js`. Zagrade u nazivu mape znače grupu i ne ulaze u adresu.
3. Stack dodaje zaslon iznad tabova.
4. `useLocalSearchParams` vraća `{ id: '1' }`. Parametar je uvijek tekst, pa ga `procitajId` provjerava i pretvara u broj.
5. `useEffect` preko `navigation.setOptions` postavlja naslov.
6. Za `/kolegiji/abc` `procitajId` vraća `null` i prikazuje se poruka.

Pohrane u ovoj fazi još nema.

### Zašto ovako

- **Drawer → Stack → Tabs:** Stack je iznad tabova, pa detalji prekriju traku s tabovima i imaju standardni povratak. Alternativa je zaseban Stack u svakom tabu, ali bi se tada isti detalji morali ponavljati.
- **Jedno zaglavlje:** Drawer ga skriva za `(glavno)`, a Stack za `(tabs)`. Zaglavlje uvijek crta navigator koji je najbliži zaslonu.
- **`dismissTo('/')` umjesto `navigate('/')`:** u ovoj verziji Routera `navigate` dodaje nove tabove iznad detalja, pa bi povratak s Danas ponovno otvorio detalj. `dismissTo` zatvara zaslone dok ne dođe do Danas.
- **Boje kroz `ThemeProvider`:** zaglavlja, tabovi i vlastite komponente čitaju iste boje s `useTheme`. Alternativa je vlastiti Context, ali bi isti podatak postojao na dva mjesta.
- **Drawer se povlačenjem otvara samo na tabovima:** na detaljima bi smetao iOS povratku povlačenjem s ruba.

### Moguća pitanja

**Koja je razlika između `push`, `replace` i `back`?**
`push` dodaje zaslon na stog, `replace` zamjenjuje trenutačni, a `back` uklanja najgornji.

**Zašto je `setOptions` u `useEffect`, a ne izravno u komponenti?**
Mijenja stanje navigatora, a to je popratni učinak. Tijekom crtanja komponenta ne smije mijenjati drugu komponentu. Učinak se ponavlja samo kad se promijeni `id`.

**Kako gumb u tabu otvara Drawer kad mu Drawer nije izravni roditelj?**
Navigacijski objekt ugniježđenog zaslona ima i metode nadređenih navigatora, pa `openDrawer()` dolazi do Drawera.

### Vježba

U `app/(glavno)/(tabs)/_layout.js` promijeni ikonu taba Fokus iz `timer` u `hourglass`. Ikona se mijenja i kad je tab odabran i kad nije, jer se naziv s nastavkom `-outline` slaže iz iste vrijednosti.
