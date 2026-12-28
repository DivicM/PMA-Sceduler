# Obrana projekta

## Faza 1: temelj i navigacija

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `app/_layout.js` | Korijen aplikacije: tema i Drawer (bočni izbornik) |
| `app/(glavno)/_layout.js` | Stack: detalji i obrasci otvaraju se iznad tabova |
| `app/(glavno)/(tabs)/_layout.js` | Četiri nativna taba s ikonama |
| `components/StogTaba.js` | Zaglavlje svakog taba: naslov, izbornik i pomoćnik |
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
5. Naslov zaglavlja dolazi iz `options` u Stacku, a naziv kolegija piše u bloku na zaslonu. Obrasci pri uređivanju mijenjaju naslov s `navigation.setOptions` u `useEffect`.
6. Za `/kolegiji/abc` `procitajId` vraća `null` i prikazuje se poruka.

Pohrane u ovoj fazi još nema.

### Zašto ovako

- **Drawer → Stack → Tabs:** Stack je iznad tabova, pa detalji prekriju traku s tabovima i imaju standardni povratak. Svaki tab ima i svoj mali Stack, ali samo radi zaglavlja. Kad bi detalji bili u njima, isti bi se zasloni morali ponavljati u svakom tabu.
- **Jedno zaglavlje:** Drawer ga skriva za `(glavno)`, a Stack za `(tabs)`. Nativni tabovi nemaju svoje zaglavlje, pa ga crta `StogTaba`. Zaglavlje uvijek crta navigator koji je najbliži zaslonu.
- **`dismissTo('/')` umjesto `navigate('/')`:** u ovoj verziji Routera `navigate` dodaje nove tabove iznad detalja, pa bi povratak s Danas ponovno otvorio detalj. `dismissTo` zatvara zaslone dok ne dođe do Danas.
- **Boje kroz `ThemeProvider`:** zaglavlja, tabovi i vlastite komponente čitaju iste boje s `useTheme`. Alternativa je vlastiti Context, ali bi isti podatak postojao na dva mjesta.
- **Drawer se povlačenjem otvara samo na tabovima:** na detaljima bi smetao iOS povratku povlačenjem s ruba.

### Moguća pitanja

**Koja je razlika između `push`, `replace` i `back`?**
`push` dodaje zaslon na stog, `replace` zamjenjuje trenutačni, a `back` uklanja najgornji.

**Zašto je `setOptions` u `useEffect`, a ne izravno u komponenti?**
Mijenja stanje navigatora, a to je popratni učinak. Tijekom crtanja komponenta ne smije mijenjati drugu komponentu. Učinak se ponavlja samo kad se promijeni neka od njegovih ovisnosti.

**Kako gumb u tabu otvara Drawer kad mu Drawer nije izravni roditelj?**
Navigacijski objekt ugniježđenog zaslona ima i metode nadređenih navigatora, pa `openDrawer()` dolazi do Drawera.

### Vježba

U `app/(glavno)/(tabs)/_layout.js` promijeni `sf` taba Menza iz `'fork.knife'` u `{ default: 'cup.and.saucer', selected: 'cup.and.saucer.fill' }`. Na iPhoneu se promijene obična i odabrana ikona. Android i dalje koristi slike iz `src`.

## Faza 2: kolegiji, SQLite i Context

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `storage/baza.js` | Otvara SQLite bazu, stvara tablice i jedina sadrži SQL |
| `storage/postavke.js` | Čita i sprema ID-ove omiljenih kolegija u AsyncStorage |
| `context/RasporedContext.js` | Drži kolegije i omiljene u stanju i nadzire svaki zapis |
| `logika/kolegij.js` | Čiste funkcije: provjera unosa i poredak po hrvatskoj abecedi |
| `screens/ObrazacKolegijaZaslon.js` | Isti obrazac za unos i uređivanje |
| `components/KarticaKolegija.js` | Kartica koja dodir na srce javlja roditelju preko props funkcije |

### Put podatka od dodira do pohrane i zaslona

1. Dodir na "Spremi" poziva `spremi()` u obrascu.
2. `provjeriKolegij` provjerava unos. Ako nije ispravan, poruka se ispisuje uz polje i tu sve staje.
3. Context poziva `zapisi`, koji zaključava daljnje zapise.
4. `baza.spremiKolegij` izvršava `INSERT` ili `UPDATE` s parametrima `?`.
5. Tek nakon uspješnog zapisa mijenja se React stanje, pa se popis ponovno iscrtava.
6. Novi kolegij otvara detalje s `replace`, a uređivanje se vraća s `back`.

Pri pokretanju Context iz SQLitea čita kolegije, a iz AsyncStoragea omiljene. Dok to traje, `app/(glavno)/_layout.js` prikazuje učitavanje, a kod pogreške gumb "Pokušaj ponovno".

### Zašto ovako

- **SQLite za kolegije, AsyncStorage za omiljene:** kolegiji su povezani s terminima i ispitima pa trebaju relacije i upite. Omiljeni su samo kratak popis brojeva.
- **`useRef` za zaključavanje:** ref se mijenja odmah, a stanje tek pri sljedećem crtanju. Drugi brzi dodir bi sa samim stanjem još vidio staru vrijednost.
- **Prvo pohrana, pa stanje:** ako zapis ne uspije, zaslon i dalje prikazuje ono što je stvarno spremljeno.
- **`AUTOINCREMENT`:** ID obrisanog kolegija više se ne koristi, pa novi kolegij ne može naslijediti tuđu oznaku omiljenog ili kasnije tuđe fotografije.
- **`ON DELETE CASCADE`:** brisanjem kolegija baza sama briše njegove termine, ispite i sesije. To radi samo uz `PRAGMA foreign_keys = ON`, koji se uključuje pri svakom otvaranju baze.
- **`PRAGMA user_version`:** pamti verziju sheme, pa se tablice stvaraju samo jednom. Kasnija promjena tablica dobila bi verziju 2.
- **`[...kolegiji].sort()` umjesto `toSorted()`:** Hermes, JavaScript mehanizam u Expo Gou, ne podržava `toSorted`. Kopija je potrebna jer `sort` mijenja polje na kojem se pozove.
- **Boja se sprema kao naziv, npr. `plava`:** svaka tema za taj naziv ima svoju nijansu.
- **`overrides` u `package.json`:** drži `react-dom` na istoj verziji kao React. Bez toga npm odbija instalaciju zbog sukoba verzija.

- **Tipkovnica:** na iOS-u `ScrollView` s `automaticallyAdjustKeyboardInsets` sam dodaje prostor i pomiče polje iznad tipkovnice. Android to nema, pa ondje isti posao radi `KeyboardAvoidingView`. Kad bi na iOS-u radila oba, odmak bi se zbrojio.
- **`headerTransparent: false`:** na iOS-u 26 i novijem zaglavlje je inače prozirno i sadržaj počinje ispod njega, pa bi prvo polje pri otvaranju tipkovnice skliznulo pod zaglavlje.

### Moguća pitanja

**Zašto se u SQL koriste upitnici, a ne spajanje teksta?**
Uz `?` baza unos uvijek tretira kao vrijednost. Naziv poput `'); DROP TABLE kolegiji;--` sprema se kao običan tekst i ne može se izvršiti.

**Zašto funkcija u `useEffect` nije `async`?**
`async` funkcija vraća Promise, a React od učinka očekuje funkciju čišćenja ili ništa. Zato je `ucitaj` pomoćna funkcija unutar učinka. Oznaka `aktivan` sprječava da zastarjeli odgovor promijeni stanje.

**Zašto `[...prije.filter(...), novi]`, a ne `prije.push(novi)`?**
React uspoređuje reference. `push` mijenja isto polje, pa React ne bi vidio promjenu. Novo polje ima novu referencu.

### Vježba

Dodaj boju "Žuta": u `styles/teme.js` dodaj `{ vrijednost: 'zuta', naziv: 'Žuta' }` u `BOJE_KOLEGIJA` i ključ `zuta` u `kolegiji` i `markeri` obje teme. Obrazac se mijenja sam jer opcije crta s `map`.

## Faza 3: termini, Danas, Tjedan, iznimke i preklapanja

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `logika/datum.js` | Računanje s datumima oblika `YYYY-MM-DD` i ispis na hrvatskom |
| `logika/raspored.js` | Iz termina i iznimki slaže raspored, traži preklapanja i slobodna razdoblja |
| `logika/termin.js` | Provjera unosa termina i nazivi vrsta i ponavljanja |
| `components/ObrazacTermina.js` | Termin za sve tjedne |
| `screens/DogadajZaslon.js` | Detalji jednog termina: izostanak, otkazivanje, vraćanje |
| `components/ObrazacIznimke.js` | Premještanje ili nova dvorana za samo jedan datum |
| `components/PoljeBiranja.js` | Izvorni birač datuma i vremena za iOS i Android |
| `hooks/useObrazac.js` | Zajedničko stanje obrazaca: unos, pogreške i zauzetost |
| `hooks/useSada.js` | Trenutačno vrijeme; osvježava se i pri povratku iz pozadine |
| `__tests__/` | Testovi logike, pokreću se s `npm test` |

### Put podatka od dodira do pohrane i zaslona

1. Dodir na termin u Danas ili Tjednu otvara detalje, `/dogadaj?id=5&datum=2026-10-05`. Premještanje otvara `/obrasci/termin` s istim parametrima, a bez parametra `datum` taj obrazac uređuje sve tjedne.
2. "Otkaži ovaj termin" traži potvrdu, a zatim Context sprema iznimku u tablicu `iznimke`.
3. Nakon uspješnog zapisa mijenja se stanje `iznimke`.
4. Danas i Tjedan pozivaju `slozRaspored`, koji iz termina i iznimki ponovno računa raspored.
5. Kartica za taj datum prikazuje "Otkazano", a drugi tjedni ostaju isti.

### Zašto ovako

- **Sprema se pravilo, a ne svaki datum:** jedan red kaže "ponedjeljkom od listopada do siječnja". Alternativa je red za svaki tjedan, ali bi tada promjena dvorane mijenjala petnaestak redova.
- **Iznimke su u zasebnoj tablici:** termin ostaje netaknut, pa se otkazivanje poništava brisanjem jednog reda.
- **Raspored se računa, ne sprema u stanje:** ne može se dogoditi da prikaz i podaci ne odgovaraju.
- **Računanje s datumima ide kroz UTC:** dan u UTC-u uvijek ima 24 sata. Uz lokalno vrijeme bi promjena na ljetno vrijeme mogla pomaknuti datum.
- **"Svaki drugi tjedan" broji se od prvog održanog termina**, a ne od parnog tjedna u godini, pa ritam ostaje isti i nakon Nove godine.
- **Preklapanje je `početakA < krajB` i `početakB < krajA`:** zbog strogog znaka `<` termini 10:00–12:00 i 12:00–14:00 se ne preklapaju.
- **Birač datuma `@react-native-community/datetimepicker`:** korisnik ne može upisati nepostojeći datum. Uključen je u Expo Go.

### Moguća pitanja

**Zašto ne `new Date('2026-10-05')`?**
Takav tekst JavaScript tumači kao ponoć po UTC-u. U vremenskoj zoni iza UTC-a lokalni datum bio bi 4. listopada. Zato se godina, mjesec i dan čitaju zasebno.

**Kako premješten termin završi u drugom tjednu?**
`slozRaspored` ga izbacuje s izvornog datuma. Zatim zasebno traži premještene termine čiji je novi datum u prikazanom tjednu.

**Što radi funkcija čišćenja u `useSada`?**
Zaustavlja `setInterval` i uklanja pretplatu na `AppState`. Bez toga bi mjerač radio i nakon uklanjanja zaslona.

### Vježba

U `screens/DogadajZaslon.js` prikaži trajanje: ispod vremena dodaj `<Podatak ikona="hourglass-outline">Trajanje: {pojava.kraj - pojava.pocetak} min</Podatak>`.

## Faza 4: ispiti, izostanci i sljedeća obveza

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `screens/ObrazacIspitaZaslon.js` | Unos i uređivanje kolokvija ili ispita |
| `screens/DetaljiIspitaZaslon.js` | Detalji, uređivanje i brisanje ispita |
| `components/Dolasci.js` | Tablica održane nastave na detaljima kolegija: zeleno je prisutnost, crveno izostanak |
| `hooks/useRasporedRazdoblja.js` | Raspored za zadane datume, zajednički za Danas i Tjedan |
| `logika/sada.js` | `nadiSadaIliIduce` pronalazi što traje ili što je iduće |
| `logika/izostanci.js` | Slaganje tablice dolazaka te tekst i upozorenje o broju izostanaka |

### Put podatka od dodira do pohrane i zaslona

1. Dodir na zeleni datum u tablici dolazaka ili na "Zabilježi izostanak" u detaljima termina poziva `dodajIzostanak` iz Contexta.
2. `storage/baza.js` upisuje ID termina i izvorni datum u tablicu `izostanci`.
3. Nakon uspješnog zapisa mijenja se stanje, a kartica prikazuje "Izostanak zabilježen".
4. Detalji kolegija broje izostanke svih termina tog kolegija i uspoređuju ih s dopuštenim brojem.

Blok na vrhu zaslona Danas ne koristi mrežu. `nadiSadaIliIduce` računa iz podataka koji su pri pokretanju učitani iz SQLitea i mijenjaju se tek nakon uspješnog zapisa.

### Zašto ovako

- **Ispit u rasporedu ima isti oblik kao termin:** zato ista funkcija provjerava preklapanje predavanja, vježbi i ispita. Alternativa su zasebne provjere za svaku kombinaciju.
- **Izostanci dolaze i s demo računa:** stižu zajedno s rasporedom pri prijavi, a "Osvježi" u tablici dolazaka kasnije usklađuje samo izostanke. Bilješke, fotografije i ostatak rasporeda ostaju.
- **Povezivanje po nazivu kolegija, vrsti, danu i početku:** poslužitelj ne zna ID-eve iz naše baze. Termin koji je student sam dodao ili pomaknuo ne može se povezati, pa njegovi izostanci ostaju netaknuti (`usporediIzostanke`).
- **Račun ima prednost:** ručno upisan izostanak kojeg na računu nema uklanja se tek nakon potvrde.
- **Prisutnost se ne sprema:** svaki održani termin je zelen dok student ne zabilježi izostanak. Tako se upisuje samo iznimka, a ne svaki dolazak.
- **U tablici su samo termini koji su počeli i nisu otkazani:** `slozDolaske` koristi isti `slozRaspored` kao i Tjedan, pa praznici i otkazani termini ne ulaze.
- **Boja nije jedini znak:** uz nju su kvačica ili križić, a čitač zaslona izgovara "prisutnost" ili "izostanak".
- **Upozorenje pri prekoračenju:** prozor se pojavi čim se zabilježi izostanak iznad dopuštenog broja, a oznaka ostaje na kolegiju i u popisu kolegija. Ako broj nije upisan, upozorenja nema.
- **Broj izostanaka se ne sprema, nego broji:** spremljeni broj mogao bi se razići s popisom datuma.
- **Otkazivanje termina i brisanje izostanka su jedna transakcija:** ako jedan korak ne uspije, poništava se i drugi. Tako ne može ostati izostanak s predavanja koje nije održano.
- **`UNIQUE (termin_id, datum)`:** baza odbija dvostruki izostanak čak i ako bi se u aplikaciji potkrala pogreška.

### Moguća pitanja

**Što je transakcija i gdje je koristiš?**
Skupina promjena koja uspije u cijelosti ili se u cijelosti poništi. Koristi se u `otkaziPojavu` i pri stvaranju tablica.

**Zašto se izostanak veže uz termin i datum, a ne samo uz kolegij?**
Tako se zna na kojem je satu student izostao i ne može se isti sat zabilježiti dvaput. Kolegij se dobiva preko termina.

**Kako aplikacija zna da je predavanje već počelo?**
`useSada` svakih 30 sekundi daje novo vrijeme. `nadiSadaIliIduce` uspoređuje trenutačnu minutu s početkom i krajem svakog termina.

### Vježba

U `logika/izostanci.js` promijeni tekst upozorenja "Prekoračen je dopušteni broj izostanaka." i pogledaj ga na detaljima kolegija koji ima najveći dopušteni broj izostanaka. Zatim pokreni `npm test` i pronađi test koji to primjećuje.

## Faza 5: praznici, lokalna kopija, Postavke i tema

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `api/mreza.js` | Zajednički `fetch`: istek vremena, provjera statusa i razumljive pogreške |
| `api/praznici.js` | Dohvat praznika i odluka kada se koristi spremljena kopija |
| `logika/praznici.js` | Provjera i sređivanje odgovora servisa |
| `hooks/usePraznici.js` | Stanja zaslona: učitavanje, pogreška, podaci |
| `hooks/useNeradniDani.js` | Praznici za razdoblje koje zaslon prikazuje; popis se čuva u `RasporedContext` |
| `context/PostavkeContext.js` | Čita, čuva i mijenja postavke |
| `hooks/useZapis.js` | Zaključavanje zapisa, zajedničko za oba Contexta |

### Put podatka od servisa do zaslona i pohrane

1. Otvaranjem zaslona Praznici `usePraznici` poziva `dohvatiPraznike` za tekuću godinu.
2. `dohvatiJson` šalje zahtjev, provjerava `response.ok` i čita JSON.
3. `procitajOdgovor` provjerava svaki datum i naziv.
4. Ispravan popis sprema se u AsyncStorage pod ključem godine, npr. `praznici-2026`.
5. `FlatList` prikazuje praznike.
6. Ako dohvat ne uspije, prikazuje se spremljena kopija uz datum spremanja i razlog. Ako kopije nema, prikazuje se pogreška i gumb "Pokušaj ponovno".

Danas i Tjedan prvo čitaju kopiju, a mrežu koriste samo ako kopije za tu godinu nema.

### Zašto ovako

- **Zaslon Praznici prvo pita mrežu, a raspored prvo kopiju:** na popisu su važni svježi podaci, a oznake se moraju pojaviti odmah i bez interneta.
- **Kopija je po godini:** tjedan oko Nove godine treba praznike iz dvije godine.
- **Nastava na neradni dan prikazuje se kao otkazana:** računa se u `slozPojavu`, a u bazu se ništa ne upisuje. Zato vrijedi i za kasnije dodane termine.
- **Studentova odluka je jača od praznika:** premješten termin ostaje kakav jest, a "Nastava se ipak održava" sprema iznimku za taj datum.
- **Isto vrijedi za kolokvije i ispite:** oni nemaju iznimke, pa se vraćaju promjenom datuma.
- **`FlatList` umjesto `map`:** iscrtava samo vidljive retke. `map` je dovoljan za kratke popise poput gumba.
- **`Appearance.setColorScheme`:** uz naše boje mijenja i izvorne dijelove, npr. tipkovnicu i birač datuma.

### Moguća pitanja

**Zašto provjeravaš `response.ok` kad već imaš `try/catch`?**
`fetch` baca pogrešku samo kad odgovor uopće ne stigne. Za status 404 ili 500 odgovor je stigao, pa se bez provjere pogreška ne bi primijetila.

**Što se dogodi ako brzo promijenim godinu?**
Čišćenje učinka postavlja `aktivan` na `false`, pa stariji odgovor više ne mijenja stanje. Uz to se rezultat prikazuje samo ako pripada trenutačnom zahtjevu.

**Čemu služi `finally`?**
Izvršava se i nakon uspjeha i nakon pogreške. U `mreza.js` uvijek gasi mjerač isteka vremena, a u `usePraznici.js` završava učitavanje.

### Vježba

U `api/praznici.js` promijeni `HR` u `SI`, otvori Praznike i prijeđi na godinu koja još nije spremljena. Pojavit će se slovenski praznici. Zatim vrati `HR` i ponovno otvori istu godinu da se kopija zamijeni.

## Faza 6: bilješke i fotografije

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `storage/prilozi.js` | Jedino mjesto koje stvara, čita, kopira, preuzima i briše datoteke |
| `components/Biljeska.js` | Uređivanje bilješke i upozorenje na nespremljene promjene |
| `components/Fotografije.js` | Galerija, kamera, preuzimanje i popis fotografija |
| `components/PregledFotografije.js` | Uvećana fotografija i brisanje |
| `components/dozvola.js` | Traženje dozvole i otvaranje postavki uređaja |
| `logika/prilozi.js` | Provjera adrese i prepoznavanje slike |

### Put podatka od dodira do pohrane i zaslona

1. "Slikaj" traži dozvolu za kameru tek u tom trenutku.
2. Kamera vraća `{ canceled, assets }`. Ako je `canceled` istina, ništa se ne mijenja.
3. `dodajFotografije` po potrebi stvara mapu `kolegiji/<id>/fotografije/` i u nju kopira sliku.
4. Popis se ponovno čita iz mape, pa zaslon prikazuje kopije.

Kod preuzimanja slika prvo ide u privremenu mapu. Tek kad se po prvim bajtovima potvrdi da je to slika, kopira se uz kolegij. Privremena datoteka uvijek se briše u `finally`.

### Zašto ovako

- **Kopija u `Paths.document`:** birač daje privremenu datoteku koju sustav može obrisati. Naša kopija ostaje, a njezino brisanje ne dira original.
- **Putanje se ne spremaju u bazu:** na iOS-u se apsolutna putanja aplikacije može promijeniti nakon ažuriranja. Zato se mapa svaki put slaže iz ID-a kolegija.
- **Bilješka se prvo piše u `biljeska.nova`, pa preimenuje:** ako se aplikacija ugasi usred pisanja, stara bilješka ostaje cijela.
- **Prvo se briše kolegij u bazi, pa datoteke:** obrnuto bi pogreška u bazi ostavila kolegij bez bilješki i fotografija.
- **Slika se prepoznaje po sadržaju:** adresa s nastavkom `.jpg` može vratiti web stranicu s pogreškom.
- **Galerija nema pitanje za dozvolu:** sustavni birač aplikaciji daje samo odabrane slike, pa dozvola za cijelu galeriju nije potrebna.

Poznato ograničenje: Android ponekad ugasi aplikaciju dok je otvorena kamera. Tada se snimka ne vraća i treba slikati ponovno.

### Moguća pitanja

**Što znače `granted` i `canAskAgain`?**
`granted` govori je li dozvola dana. Ako nije, a `canAskAgain` je `false`, sustav više ne prikazuje pitanje. Tada nudimo otvaranje postavki uređaja.

**Zašto se koristi `await` uz `write` i `copy`?**
U SDK-u 58 su asinkroni. Bez `await` bi se popis pročitao prije nego što je kopiranje završilo, a pogreška se ne bi uhvatila.

**Zašto fotografije nisu u SQLiteu?**
Slike su velike i baza bi postala spora. Datotečni sustav je za to namijenjen, a mapa s ID-em kolegija dovoljna je veza.

### Vježba

U `components/Fotografije.js` promijeni `quality: 0.8` u `0.3`, dodaj istu sliku ponovno i usporedi oštrinu.

## Faza 7: uređaj (udaljenost i Fokus)

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `logika/udaljenost.js` | Zračna udaljenost (haversinova formula), ispis i provjera spremljene lokacije |
| `components/lokacija.js` | Dozvola, uključenost usluga lokacije i jedno očitanje s ograničenim čekanjem |
| `components/OdabirNaKarti.js`, `components/KartaFaksa.js` | Odabir faksa dodirom na karti i mali prikaz u Postavkama |
| `logika/karta.js` | Pretvara našu lokaciju u oblik koji traži karta i natrag te računa područje koje obuhvaća više točaka |
| `logika/menze.js` | Popis splitskih menzi i odabir onih do 15 km od faksa, od najbliže |
| `components/KartaOkolice.js`, `components/PregledOkolice.js` | Karta s faksom, menzama i mojom lokacijom na Danas i njezin veliki prikaz s popisom |
| `components/ListKarte.js` | Zajednički okvir velikih karata (naslov i gumb za zatvaranje) |
| `components/LokacijaFaksa.js`, `components/UdaljenostFaksa.js` | Spremanje faksa u Postavkama te karta i gumb "Koliko sam daleko?" na Danas |
| `logika/fokus.js` | Pravila sesije: kada mobitel leži, odgoda, pokretanje, pauza i trajanje |
| `hooks/useFokus.js` | Akcelerometar, budan zaslon, odlazak u pozadinu i čišćenje pretplata |
| `screens/FokusZaslon.js` | Izbor kolegija, štoperica, ručni način i spremanje |
| `logika/ogledniPodaci.js` | Ogledni raspored izračunat oko današnjeg datuma |

### Put podatka od dodira do pohrane i zaslona

1. "Pokreni učenje" provjerava senzor i stvara sesiju. Ona zasad postoji samo u stanju.
2. Akcelerometar oko pet puta u sekundi šalje `x`, `y` i `z`. `jePolozen` ih pretvara u da ili ne.
3. `obradiOcitanje` mijenja stanje tek kad novi položaj traje barem jednu sekundu.
4. "Završi i spremi" računa trajanje i zove `spremiSesiju` iz `RasporedContext`. Prvo se piše u tablicu `sesije`, a zatim se mijenja stanje.
5. Detalji kolegija odmah prikazuju novi zbroj. Nakon ponovnog pokretanja zbroj daje SQL upit sa `SUM` i `GROUP BY`.

### Zašto ovako

- **Trajanje iz vremenskih oznaka:** očitanja senzora i `setInterval` mogu kasniti. Interval samo osvježava prikaz, a trajanje je razlika dvaju vremena.
- **Vrijeme se računa od početka promjene položaja:** odgoda od jedne sekunde sprječava prekide zbog malog pomaka, ali se ne dodaje u učenje.
- **`Math.abs(z)`:** mobitel može ležati zaslonom gore ili dolje, a predznak ovisi i o platformi.
- **Pretplata ovisi i o `useIsFocused`:** kartice ostaju u memoriji pa čišćenje samo pri uklanjanju zaslona nije dovoljno.
- **Lokacija se čita jednokratno, bez stalnog praćenja:** praćenje u pozadini trošilo bi bateriju i tražilo širu dozvolu.
- **Karta (`react-native-maps`):** faks se može odabrati i od kuće, a ne samo na licu mjesta. Biblioteka nije na početnom popisu; dodana je jer React Native nema svoju kartu, a ova radi u Expo Go. Na iPhoneu koristi Apple karte. Samostalna Android aplikacija trebala bi Google Maps ključ.
- **Lokacija na Danas:** ako je dozvola već dana, položaj se čita sam jednom pri otvaranju. Ako nije, aplikacija ne traži dozvolu dok ne dodirnem "Koliko sam daleko?". Položaj se ne sprema.
- **Zašto se mala karta ne pomiče:** nalazi se u popisu koji se lista, pa bi hvatala prst. Dodir otvara veliku kartu.
- **Menze su samo za Split:** adrese su s popisa Studentskog centra Split, a koordinate iz OpenStreetMapa. Zapisane su u kodu jer se rijetko mijenjaju. Za faks izvan Splita menze se ne prikazuju. Podaci na tabu Menza i dalje su izmišljeni.
- **Karta bez interneta:** podloga se ne učita, ali spremljena lokacija i udaljenost i dalje rade.
- **Lokacija s karte ima točnost 0:** student je mjesto odabrao sam, pa nema pogreške GPS-a.
- **Točnosti se zbrajaju:** i lokacija faksa i trenutačna lokacija imaju svoju pogrešku.
- **Ogledni podaci upisuju se u jednoj transakciji:** ako jedan upis ne uspije, baza ostaje prazna. Uvjet da je prazna provjerava se i u bazi, a ne samo na gumbu.

Poznato ograničenje: ako se aplikacija potpuno ugasi usred sesije, nespremljeno vrijeme se gubi.

### Moguća pitanja

**Zašto je z oko 1 kad mobitel miruje?**
Akcelerometar u mirovanju mjeri učinak gravitacije, a jedinica je g. Kad mobitel leži ravno, gotovo cijela gravitacija je na osi z, a x i y su blizu nule.

**Što bi se dogodilo bez `remove()` na pretplati?**
Senzor bi nastavio slati očitanja i trošiti bateriju, a svaki novi ulazak dodao bi još jednu pretplatu.

**Kako aplikacija radi ako odbijem dozvolu?**
Kod Fokusa se nudi ručno pokretanje i pauza. Kod lokacije se prikazuje objašnjenje, a ako sustav više ne prikazuje pitanje, i put do postavki uređaja. Ostatak aplikacije radi.

### Vježba

U `logika/fokus.js` promijeni `ODGODA_MS` s `1000` na `3000` i kratko podigni mobitel tijekom učenja. Vrijeme se više neće pauzirati ako ga vratiš unutar tri sekunde. Zatim pokreni `npm test` i objasni zašto testovi odgode padaju.

## Faza 8: pomoćnik

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `posluzitelj/src/index.js` | Cloudflare Worker: čuva ključ, ograničava upite i zove Gemini |
| `posluzitelj/src/alati.js` | Opis alata koje model smije tražiti |
| `api/pomocnik.js` | Slanje poslužitelju i prijevod pogrešaka |
| `logika/razgovor.js` | Krug: pitanje, poziv alata, rezultat, odgovor |
| `logika/alati.js` | Provjera parametara i čitanje podataka na mobitelu |
| `hooks/useRazgovor.js`, `screens/RazgovorZaslon.js` | Poruke, čekanje, pogreška i prikaz |
| `logika/promjene.js`, `screens/PregledPromjenaZaslon.js` | Ispravljanje i potvrda predloženih promjena |
| `storage/uredaj.js` | Nasumična oznaka uređaja u SecureStoreu |

### Put podatka od dodira do pohrane i zaslona

1. Student pita "Imam li što 14. 2. u 18:00?". Aplikacija pitanje šalje poslužitelju, a on dodaje ključ i uputu.
2. Model ne zna raspored, pa traži alat `dohvatiRaspored` za taj datum.
3. Aplikacija provjerava parametre, čita podatke na mobitelu i šalje samo traženi dio.
4. Model iz njega slaže rečenicu. Ispod nje aplikacija prikazuje stvarne termine.
5. Kod obavijesti model traži `predloziPromjene`. Upis u SQLite slijedi tek nakon pregleda i gumba "Primijeni".

### Zašto ovako

- **Ključ je na poslužitelju:** sve što je ugrađeno u aplikaciju može se iz nje izvući, i kad je u `.env` datoteci.
- **Model ne dobiva cijelu bazu:** manje podataka izlazi s mobitela, troši se manje tokena, a odgovor se oslanja na točno pročitane podatke.
- **Uputa je na poslužitelju:** aplikacija je ne može promijeniti, pa se poslužitelj teže koristi za druge svrhe.
- **Stvarni termini ispod odgovora:** model može krivo sastaviti rečenicu, a kartice dolaze izravno iz rasporeda.
- **Neispravan poziv vraća se modelu kao pogreška:** tako može ispraviti parametar. Broj krugova ograničen je na pet.
- **Oznaka uređaja u SecureStoreu:** po njoj poslužitelj broji upite. Nije dokaz identiteta jer se može lažirati, pa se broji i po mrežnoj adresi.
- **Razgovor se ne sprema:** šalje se najviše zadnjih šest pitanja, a zatvaranjem zaslona sve nestaje.

### Što pomoćnik može pročitati

| Alat | Podaci |
|---|---|
| `dohvatiRaspored` | Nastava, ispiti, praznici i slobodno vrijeme |
| `dohvatiKolegije` | Profesori, broj izostanaka, vrijeme učenja, omiljeni |
| `dohvatiDolaske` | Broj prisutnosti i datumi izostanaka |
| `dohvatiMenzu` | Stanje na X-ici i zadnji računi (demo) |
| `dohvatiLokacije` | Adresa faksa, udaljenost i menze u blizini |
| `dohvatiPostavke` | Tema, podsjetnici, prijava i vrijeme preuzimanja |
| `dohvatiBiljesku` | Bilješka jednog kolegija |

- **Adresa faksa:** spremljene su samo koordinate. `reverseGeocodeAsync` ih pretvara u adresu preko servisa mobitela, pa je adresa približna. Bez interneta ili dopuštenja lokacije pomoćnik kaže da nije poznata.
- **Točna lokacija ne ide modelu:** udaljenost se računa na mobitelu i šalje se samo rezultat. Pomoćnik nikad sam ne traži dopuštenje za lokaciju.
- **Adresa za prijavu ne ide modelu:** zaslon računa obećava da ostaje na uređaju, pa pomoćnik samo uputi na taj zaslon.
- **Pozdrav na početku:** `imeIzAdrese` u `logika/racun.js` uzima prvi dio AAI adrese, pa `ana.anic@pmfst.hr` daje "Ana". Ime se čita na uređaju i ne šalje modelu. Bez prijave ili kad je prvi dio samo inicijal, pozdrav je bez imena.
- **Novi pristanak:** prijašnji je vrijedio za manje podataka. Zato se sprema pod novim imenom `pristanakPodaci` i aplikacija ponovno pita.

- **Uvijek na zadnjoj poruci:** popis se pomiče na kraj kad se promijeni visina sadržaja (nova poruka, čekanje, pogreška) ili prostor za popis (tipkovnica). Koristi se nativni `scrollToEnd` jer `FlatList` kraj računa iz procijenjenih visina, pa kod dugih odgovora stane prerano.
- **Opća pitanja do granice:** pomoćnik na njih odgovara u najviše dvije rečenice i vraća razgovor na aplikaciju. Nakon dva takva odgovora zaredom treće opće pitanje ne odgovara, nego predlaže pitanje o podacima studenta. Eseje, zadaće i kod ne piše. Granica je u uputi modelu na poslužitelju.

Poznata ograničenja: granicu za opća pitanja provodi model, pa nije potpuno pouzdana. Potrošnju čvrsto ograničavaju broj upita u minuti i najveća duljina odgovora na poslužitelju. Bez prijave korisnika zloupotreba se može ograničiti, ali ne i potpuno spriječiti. Pomoćnik ne čita fotografije i ne dodaje nove kolegije, termine ni ispite.

### Moguća pitanja

**Što je function calling?**
Modelu šaljemo popis alata i njihovih parametara. On ih ne izvršava, nego vraća koji mu treba i s čime. Aplikacija odlučuje, izvršava i vraća rezultat.

**Može li zalijepljena obavijest natjerati model da obriše raspored?**
Ne može. Alat za brisanje ne postoji, a jedini alat za promjene samo priprema prijedlog koji student mora potvrditi.

**Zašto ostale mogućnosti rade i kad poslužitelj ne radi?**
Raspored, pretrage i pohrana su na uređaju. Pomoćnik je zaseban zaslon i nijedna druga mogućnost ne ovisi o njemu.

### Vježba

U `logika/alati.js` promijeni `KRAJ_DANA` s `1200` na `1320` i pitaj "Kad sam slobodan u petak?". Slobodno vrijeme sada traje do 22:00. Zatim pokreni `npm test` i pronađi test koji to primjećuje.

## Faza 9: podsjetnici i završna provjera

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `logika/podsjetnici.js` | Računa koji podsjetnici trebaju postojati, kada i s kojim tekstom |
| `components/obavijesti.js` | Jedino mjesto koje koristi `expo-notifications` |
| `components/Podsjetnici.js` | Ponovno usklađuje obavijesti kad se promijene raspored, postavka ili dan |
| `components/PostavkaPodsjetnika.js` | Izbor vremena i upozorenje kad su obavijesti isključene |
| `hooks/useDopusteneObavijesti.js` | Provjerava dozvolu i nakon povratka iz postavki uređaja |

### Put podatka od dodira do pohrane i zaslona

1. Odabir "30 min prije" traži dozvolu. Ako nije dana, postavka ostaje kakva je bila.
2. Vrijeme se sprema u AsyncStorage i mijenja stanje u `PostavkeContext`.
3. `Podsjetnici` nema vlastiti prikaz. Njegov `useEffect` poziva `slozPodsjetnike` za sljedećih 7 dana.
4. `uskladiObavijesti` briše stare podsjetnike aplikacije i zakazuje nove.
5. Isti se postupak ponavlja kad se termin promijeni, otkaže ili obriše.

### Zašto ovako

- **Svi se podsjetnici slažu ispočetka:** ne treba pamtiti koja obavijest pripada kojem terminu, pa nijedna stara ne može ostati.
- **Sedam dana i najviše 60 podsjetnika:** iOS čuva ograničen broj zakazanih obavijesti.
- **Usklađivanja idu jedno za drugim:** bez reda bi dvije brze promjene istodobno brisale i zakazivale, pa bi nastali dvostruki podsjetnici.
- **Samo lokalne obavijesti:** zakazuje ih sam uređaj, bez poslužitelja. Rade i u Expo Gou.
- **Pogreška se samo bilježi:** ako obavijesti ne rade, raspored i dalje radi.

Za nastavu na praznik podsjetnik se ne zakazuje jer se ona računa kao otkazana. Ako praznici još nisu učitani, podsjetnici se slože ponovno čim stignu.

### Moguća pitanja

**Zašto podsjetnici ne stižu ako dugo ne otvorim aplikaciju?**
Zakazani su samo za sljedećih 7 dana. Novi se računaju kad se aplikacija otvori.

**Što ako korisnik odbije dozvolu, pa se predomisli?**
Uključi je u postavkama uređaja. Pri povratku `useSada` osvježava vrijeme, dozvola se ponovno provjerava i podsjetnici se zakazuju.

**Koja je razlika između lokalne i udaljene obavijesti?**
Lokalnu zakazuje aplikacija na uređaju. Udaljenu šalje poslužitelj preko Appleova ili Googleova servisa.

### Vježba

U `logika/podsjetnici.js` dodaj u `VREMENA_PODSJETNIKA` opciju `{ vrijednost: 5, naziv: '5 min prije' }`. Pojavit će se u Postavkama bez druge izmjene, jer isti popis služi i za provjeru spremljene vrijednosti.

## Faza 10: demo AAI@EduHr prijava i raspored po stupcima

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `screens/RacunZaslon.js` | Upis adrese, potvrda zamjene, ponovno preuzimanje i odjava |
| `logika/racun.js` | Provjera adrese i spremljenog računa |
| `api/racun.js` | Dohvaća demo raspored i stanje menze s poslužitelja |
| `posluzitelj/src/demoRaspored.js` | Šest izmišljenih kolegija za semestar u kojem je današnji datum |
| `screens/TjedanZaslon.js` | Odabir tjedna i slaganje cijelog prikaza |
| `components/PotezTjedna.js` | Potez prstom po mreži: ulijevo za sljedeći, udesno za prethodni tjedan |
| `components/MrezaTjedna.js`, `components/BlokPojave.js` | Stupci, sati i događaji na koje se može dodirnuti |
| `logika/tjedan.js` | Kratice, dani, raspon sati i položaj događaja koji se preklapaju |

### Put podatka od dodira do pohrane i zaslona

1. "Prijavi se" poziva `provjeriAdresu`. Neispravna adresa prikazuje pogrešku ispod polja.
2. Ako kolegiji već postoje, prozor nabraja što se briše i traži potvrdu.
3. `preuzmiRaspored` dohvaća i provjerava raspored, a `baza.zamijeniRaspored` u jednoj transakciji briše stari i upisuje novi.
4. Tek nakon uspješne transakcije brišu se bilješke i fotografije starih kolegija, a adresa se sprema u postavke.
5. Context ponovno čita bazu i otvara se Tjedan.
6. Strelica, potez prstom ili birač mijenja `odabrani`. Iz njega se računa ponedjeljak, a `slozRaspored` slaže taj tjedan.
7. Dodir na događaj otvara `/dogadaj?id=5&datum=2026-10-05`, a na kolokvij `/ispiti/3`.

### Zašto ovako

- **Prijava je simulacija:** pravi AAI@EduHr i raspored fakulteta traže dopuštenje ustanove. Aplikacija ne traži lozinku i nikome ne šalje adresu.
- **Izvor podataka je odvojen:** kad bi pristup postojao, mijenjao bi se `api/racun.js`. Zaslon i baza ostali bi isti ako nova funkcija vraća isti oblik podataka.
- **Jedna transakcija:** ako upis ne uspije, baza se vraća na stari raspored.
- **Datoteke se brišu zadnje:** transakcija ne može vratiti obrisanu fotografiju.
- **Sprema se odabrani datum, a ne lista događaja:** događaji se uvijek računaju, pa prošli i budući tjedni rade na isti način.
- **Vikend se pojavljuje samo kad ima događaj:** inače bi pet stupaca bilo nepotrebno uže, a premještena subotnja nastava ne smije nestati.
- **Prikaz je od 8 do 20 sati:** širi se samo ako neki događaj počinje ranije ili završava kasnije, da ne ostane skriven.
- **Potez se prihvaća tek nakon 20 točaka vodoravno:** okomiti pokret od 15 točaka ranije ga prekida, pa listanje i dalje radi. Tjedan se mijenja nakon 60 točaka ili kraćeg brzog poteza (`smjerPoteza`).
- **Potez od lijevog ruba otvara izbornik:** zato prethodni tjedan traži potez koji počinje malo dalje od ruba. Strelice ostaju za čitač zaslona.
- **Visina odgovara trajanju:** jedan sat je 60 točaka. Najkraći događaj visok je 45 da se može dodirnuti.

Demo semestri su produljeni, od 1. listopada do kraja veljače i od 1. ožujka do 30. rujna, da raspored nikad ne bude prazan. Nastava na praznik prikazuje se kao otkazana, ali se ne briše.

### Moguća pitanja

**Je li ovo prava AAI@EduHr prijava?**
Nije. Prava bi otvorila stranicu za prijavu ustanove, a aplikacija bi dobila potvrdu identiteta bez uvida u lozinku. Ovdje se provjerava samo oblik adrese.

**Kako se crtaju dva događaja u isto vrijeme?**
`rasporediDan` svakom događaju daje prvi slobodni podstupac. Svi u istoj skupini preklapanja dobiju jednaku širinu, na primjer 50 %.

**Zašto `stickyHeaderIndices={[1]}`?**
Drugo dijete `ScrollView`a je red s danima. Ostaje pri vrhu dok se sati pomiču.

### Vježba

U `components/MrezaTjedna.js` promijeni `VISINA_SATA` sa 60 na 80. Svi se događaji i crte pomaknu zajedno jer položaj računa ista funkcija `visina`.

## Faza 11: Menza i demo API

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `posluzitelj/src/demoMenza.js` | Izmišljeni računi i stanje; za isti datum uvijek vraća isto |
| `posluzitelj/src/index.js` | `GET /demo/raspored` i `GET /demo/menza`, uz postojeće ograničenje broja upita |
| `api/racun.js` | Dohvat s poslužitelja i povratak na zadnju kopiju bez interneta |
| `logika/preuzeto.js` | Provjera svega što dođe s poslužitelja i ispis iznosa |
| `hooks/useMenza.js` | Učitavanje, osvježavanje i pogreška |
| `screens/MenzaZaslon.js` | Raspoloživo stanje i zadnji računi |

### Put podatka od dodira do pohrane i zaslona

1. Otvaranje taba Menza poziva `useMenza` s adresom prijavljenog računa. Bez prijave se nudi gumb za prijavu.
2. `preuzmiMenzu` šalje `GET /demo/menza?danas=2026-10-05`. Adresa studenta se ne šalje.
3. `jeMenza` provjerava odgovor, a ispravan odgovor sprema se u AsyncStorage kao kopija.
4. Ako mreže nema, prikazuje se kopija s datumom i upozorenjem.
5. Povlačenje prema dolje ili "Osvježi" povećava `pokusaj`, pa se učinak ponovno pokreće.

### Može li prijava biti prava

- AAI@EduHr podržava OpenID Connect, i to za mobilne aplikacije kao javne klijente (tijek autorizacijskog koda s PKCE-om). Student bi se prijavio na stranici AAI@EduHr-a u pregledniku, a aplikacija nikad ne bi vidjela lozinku.
- Aplikaciju u Registar resursa može prijaviti samo ovlašteni predstavnik matične ustanove ili partnera. Testno okruženje AAI@EduHr Lab također traži odobrenje i radi samo s testnim računima.
- Prijava daje podatke o osobi, kao što su ime i ustanova. Raspored i stanje X-ice nisu među njima, pa za njih treba zaseban pristup.
- Stanje X-ice vodi ISSP. Njegov dokumentirani API namijenjen je blagajnama restorana, a pristup podacima odobrava ministarstvo.

Kad bi pristup postojao, Worker bi s pristupnim tokenom dohvaćao prave podatke i pretvarao ih u isti oblik. U aplikaciji bi se promijenili prijava i `api/racun.js`, a zasloni bi ostali isti.

### Zašto ovako

- **Demo podaci dolaze preko HTTP-a:** prikaz, čekanje, pogreške i provjera odgovora rade kao s pravim servisom.
- **Iznosi su cijeli centi:** `0.1 + 0.2` u JavaScriptu nije točno `0.3`. Euri nastaju tek pri ispisu.
- **Provjera prije brisanja:** neispravan odgovor odbija se prije nego što se dira postojeći raspored.
- **Kopija pamti adresu:** drugi račun ne može vidjeti stanje prethodnog. Odjava briše kopiju.
- **Fokus je u izborniku:** koristi se rjeđe od Menze, a kod mu je ostao isti.

### Moguća pitanja

**Zašto se aplikacija ne prijavi u ISSP umjesto studenta i ne pročita stranicu?**
Morala bi rukovati lozinkom studenta, bez dopuštenja ustanove. Uz to bi prestala raditi čim se stranica promijeni.

**Što je PKCE?**
Aplikacija prije prijave stvori tajni niz i pošalje samo njegov sažetak. Pri preuzimanju tokena šalje izvorni niz, pa ukradeni kod drugome ne vrijedi ništa.

**Što vidi student bez interneta?**
Zadnje preuzeto stanje i datum preuzimanja. Ako kopije nema, vidi poruku i gumb "Pokušaj ponovno".

### Vježba

U `posluzitelj/src/demoMenza.js` promijeni `IZNOS_RAZDOBLJA` sa 6000 na 8000. Pokreni `npm test`, a zatim u mapi `posluzitelj` `npx wrangler deploy`. Iznos u aplikaciji promijeni se nakon osvježavanja, bez izmjene aplikacije.

## Faza 12: izgled aplikacije

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `styles/teme.js` | Sve boje. `markeri` su podloge blokova, a `kolegiji` jače inačice istih boja |
| `styles/stilovi.js` | Veličine teksta i zajednički razmaci |
| `styles/navigacija.js` | Izgled neprozirnih zaglavlja |
| `app/(glavno)/(tabs)/_layout.js` | Nativna traka tabova |
| `components/StogTaba.js` | Veliki naslov i stakleno zaglavlje na iOS-u, obično na Androidu |
| `components/PadajuciIzbor.js` | Padajući izbornik za kolegij, vrstu, dan, ponavljanje i boju u obrascima; popis lebdi iznad ostalih polja (`position: 'absolute'` i `zIndex`), a pri dnu obrasca otvara se prema gore |
| `components/IzborOpcija.js` | Do tri opcije crta kao segmente, a više njih kao oblačiće |
| `logika/sada.js` | Što traje, što je iduće i koliko se čeka |
| `components/SadaIliIduce.js` | Istaknuti blok na zaslonu Danas |
| `components/Radnje.js` | Grupirani popis redova i radnji |
| `components/Plocica.js` | Obojena pločica s kraticom kolegija ili ikonom |
| `components/Oznaka.js` | Status u kapsuli, npr. "Otkazano" |
| `components/Odjeljak.js` | Naslov odjeljka s mogućom radnjom, npr. "Dodaj" |
| `components/Iksica.js` | Stanje u obliku kartice |

### Put podatka do zaslona

1. `useSada` daje današnji datum i trenutačnu minutu, a `useRaspored` termine, iznimke i ispite.
2. `nadiSadaIliIduce` vraća ono što traje, a ako ne traje ništa, prvo iduće. Otkazano preskače.
3. `SadaIliIduce` iz početka i kraja računa preostalo vrijeme i širinu trake.
4. Boja pločice je `colors.kolegiji[kolegij.boja]`. U bazi piše samo `zelena`, a nijansu bira tema.
5. Dodir na blok otvara detalje događaja.

### Zašto ovako

- **Uzor je GitHub Mobile:** površine su neutralne, a boja se pojavljuje samo na pločicama, statusima i u mreži tjedna. Nijanse su iz GitHubove javne palete Primer ili su joj prilagođene. Prije su cijele kartice bile obojene, pa se nije vidjelo što je važno.
- **Isti red svugdje:** pločica, sitan opis, podebljan naziv i podatak desno. Oko uvijek zna gdje tražiti.
- **Boja znači kolegij:** isti kolegij ima istu boju na zaslonima Danas i Tjedan, u popisu i na detaljima. Naziv ili kratica uvijek su napisani, pa se raspored može čitati i bez razlikovanja boja.
- **Plava je za radnje, zelena za ono što traje, crvena za otkazivanje, brisanje i upozorenja:** po boji se vidi što se može dodirnuti, a što je opasno.
- **Jedan istaknuti element:** na zaslonu Danas to je blok koji odgovara na pitanje "što imam sada". Ostalo je mirnije.
- **Nativni tabovi (`expo-router/native-tabs`):** traku crta sam sustav. Na iOS-u 26 i novijem to je Liquid Glass koji pluta, a na Androidu Material traka. Ručno crtana traka samo bi imitirala staklo i ne bi pratila postavke pristupačnosti. Dio su Expo Routera, pa nema nove biblioteke.
- **Traka se ne skuplja (`minimizeBehavior="never"`):** svi tabovi ostaju dostupni jednim dodirom i dok se skrola.
- **Staklo samo na navigaciji:** sadržaj ima pune podloge, pa je tekst čitljiv bez obzira na to što je ispod njega.
- **Obrasci kao listovi:** `presentation: 'modal'` pokazuje da je unos zaseban zadatak. Povlačenje je isključeno da se unos slučajno ne izgubi.
- **Slike za ikone na Androidu:** SF Symbols postoje samo na iOS-u, a Material ikone tražile bi paket `expo-symbols`.
- **Tema vrijedi i za sustav:** `Appearance.setColorScheme` prenosi odabir iz Postavki na traku, tipkovnicu i dijaloge.
- **Font uređaja:** izgleda prirodno na iOS-u i Androidu, prati veličinu teksta iz postavki i ne traži novu biblioteku.
- **Kontrast se testira:** `sada.test.js` računa omjer za tekst i podloge obje teme i traži najmanje 4,5 : 1.

### Moguća pitanja

**Zašto `useMenza` provjerava `useIsFocused`?**
Nativni tabovi crtaju sva četiri zaslona odmah. Bez provjere bi se stanje dohvaćalo pri svakom pokretanju, i kad student ne otvori Menzu.

**Zašto Tjedan nema veliki naslov?**
Dani u tjednu lijepe se za vrh `ScrollView`-a. Ispod prozirnog zaglavlja bi se sakrili, pa Tjedan ima neprozirno.

**Zašto se u bazu sprema naziv boje, a ne `#C6EFBE`?**
Svijetla i tamna tema trebaju različite nijanse. Uz naziv se izgled mijenja u jednoj datoteci, bez izmjene baze.

**Kako blok zna da je vrijeme prošlo?**
`useSada` osvježava minutu. Promjena stanja ponovno iscrtava zaslon, a preostalo vrijeme računa se iznova i nigdje se ne sprema.

**Što dobivaš komponentom `Radnje` umjesto više gumba?**
Sve radnje imaju isti izgled, visinu za dodir i oznaku za čitač zaslona. Glavni gumb ostaje samo za najvažniju radnju.

### Vježba

U `styles/teme.js` promijeni `zelena` unutar `markeri` svijetle teme u `#EAF7C4`. Zeleni blokovi promijene se u mreži tjedna. Zatim stavi `#2A3EB1`, pokreni `npm test` i objasni zašto test kontrasta pada.

## Gdje je koje gradivo

| Vježba | Gradivo | Gdje se vidi |
|---|---|---|
| P01 | Rad bez interneta, različiti zasloni, dozvole, povratak iz pozadine | `storage/baza.js`, `screens/TjedanZaslon.js`, `components/dozvola.js`, `hooks/useSada.js` |
| P02 | Komponente, props, stanje, `map`, callback roditelju, nepromjenjivo ažuriranje | `components/IzborOpcija.js`, `screens/KolegijiZaslon.js`, `context/RasporedContext.js` |
| P03 | Stilovi, Flexbox, širina zaslona, tipkovnica, sigurna područja, pristupačnost | `styles/stilovi.js`, `screens/TjedanZaslon.js`, `components/Obrazac.js`, `components/Gumb.js` |
| P04 | Expo Router, `Link`, `push`, `back`, `replace`, dinamičke rute, nepostojeći ID | `components/KarticaKolegija.js`, `screens/ObrazacKolegijaZaslon.js`, `screens/DetaljiKolegijaZaslon.js`, `logika/id.js` |
| P05 | Drawer, Stack i Tabs, ikone, `headerLeft`, `headerRight`, `setOptions` | `app/_layout.js`, `app/(glavno)/_layout.js`, `app/(glavno)/(tabs)/_layout.js`, `components/StogTaba.js`, `screens/ObrazacKolegijaZaslon.js` |
| P06 | `fetch`, `response.ok`, JSON, čišćenje učinka, `try/catch/finally`, `FlatList`, stanja prikaza | `api/mreza.js`, `hooks/usePraznici.js`, `screens/PrazniciZaslon.js` |
| P07 | Context, AsyncStorage, `useRef` kao zaštita upisa, SQLite, SecureStore, preuzimanje datoteke | `context/PostavkeContext.js`, `storage/postavke.js`, `hooks/useZapis.js`, `storage/baza.js`, `storage/uredaj.js`, `storage/prilozi.js` |
| P08 | Dozvole, galerija, kamera, datoteke, lokacija, akcelerometar | `components/dozvola.js`, `components/Fotografije.js`, `storage/prilozi.js`, `components/lokacija.js`, `hooks/useFokus.js` |
