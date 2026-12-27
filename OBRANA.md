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

U `app/(glavno)/(tabs)/_layout.js` promijeni ikonu taba Menza iz `restaurant` u `fast-food`. Ikona se mijenja i kad je tab odabran i kad nije, jer se naziv s nastavkom `-outline` slaže iz iste vrijednosti.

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

Dodaj boju "Žuta": u `styles/teme.js` dodaj `{ vrijednost: 'zuta', naziv: 'Žuta' }` u `BOJE_KOLEGIJA` i ključ `zuta` u `kolegiji` obje teme. Obrazac se mijenja sam jer opcije crta s `map`.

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

U `screens/DogadajZaslon.js` prikaži trajanje: ispod vremena dodaj `<Text>` s tekstom `Trajanje: {pojava.kraj - pojava.pocetak} min` i istim stilom.

## Faza 4: ispiti, izostanci i sljedeća obveza

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `screens/ObrazacIspitaZaslon.js` | Unos i uređivanje kolokvija ili ispita |
| `screens/DetaljiIspitaZaslon.js` | Detalji, uređivanje i brisanje ispita |
| `components/PopisIzostanaka.js` | Broj izostanaka, upozorenje i uklanjanje |
| `hooks/useRasporedRazdoblja.js` | Raspored za zadane datume, zajednički za Danas i Tjedan |
| `logika/raspored.js` | `nadiSljedecu` pronalazi sljedeće predavanje ili ispit |
| `logika/izostanci.js` | Tekst i upozorenje o broju izostanaka |

### Put podatka od dodira do pohrane i zaslona

1. Na današnjem ili prošlom terminu dodir na "Zabilježi izostanak" poziva `dodajIzostanak` iz Contexta.
2. `storage/baza.js` upisuje ID termina i izvorni datum u tablicu `izostanci`.
3. Nakon uspješnog zapisa mijenja se stanje, a kartica prikazuje "Izostanak zabilježen".
4. Detalji kolegija broje izostanke svih termina tog kolegija i uspoređuju ih s dopuštenim brojem.

"Sljedeće predavanje" i "Idući kolokvij" ne koriste mrežu. `nadiSljedecu` računa iz podataka koji su pri pokretanju učitani iz SQLitea i mijenjaju se tek nakon uspješnog zapisa.

### Zašto ovako

- **Ispit u rasporedu ima isti oblik kao termin:** zato ista funkcija provjerava preklapanje predavanja, vježbi i ispita. Alternativa su zasebne provjere za svaku kombinaciju.
- **Broj izostanaka se ne sprema, nego broji:** spremljeni broj mogao bi se razići s popisom datuma.
- **Otkazivanje termina i brisanje izostanka su jedna transakcija:** ako jedan korak ne uspije, poništava se i drugi. Tako ne može ostati izostanak s predavanja koje nije održano.
- **`UNIQUE (termin_id, datum)`:** baza odbija dvostruki izostanak čak i ako bi se u aplikaciji potkrala pogreška.

### Moguća pitanja

**Što je transakcija i gdje je koristiš?**
Skupina promjena koja uspije u cijelosti ili se u cijelosti poništi. Koristi se u `otkaziPojavu` i pri stvaranju tablica.

**Zašto se izostanak veže uz termin i datum, a ne samo uz kolegij?**
Tako se zna na kojem je satu student izostao i ne može se isti sat zabilježiti dvaput. Kolegij se dobiva preko termina.

**Kako aplikacija zna da je predavanje već počelo?**
`useSada` svakih 30 sekundi daje novo vrijeme. `nadiSljedecu` uzima prvi termin čiji je početak kasniji od trenutačne minute.

### Vježba

U `screens/DanasZaslon.js` u polje `PRETRAGE` dodaj `{ vrsta: 'vjezbe', naziv: 'Sljedeće vježbe', prazno: 'Nema sljedećih vježbi.' }`. Novi gumb radi bez druge izmjene.

## Faza 5: praznici, lokalna kopija, Postavke i tema

### Najvažnije datoteke

| Datoteka | Čemu služi |
|---|---|
| `api/mreza.js` | Zajednički `fetch`: istek vremena, provjera statusa i razumljive pogreške |
| `api/praznici.js` | Dohvat praznika i odluka kada se koristi spremljena kopija |
| `logika/praznici.js` | Provjera i sređivanje odgovora servisa |
| `hooks/usePraznici.js` | Stanja zaslona: učitavanje, pogreška, podaci |
| `hooks/useNeradniDani.js` | Praznici za oznake u Danas i Tjedan |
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
- **Praznik samo označava dan:** termini ostaju u bazi i na zaslonu jer fakultet može odlučiti drugačije.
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
| `components/LokacijaFaksa.js`, `components/UdaljenostFaksa.js` | Spremanje faksa u Postavkama i gumb "Koliko sam daleko?" na Danas |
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
- **Lokacija se čita jednom, na dodir:** praćenje u pozadini trošilo bi bateriju i tražilo širu dozvolu.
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

Poznata ograničenja: pitanje izvan teme ipak troši malo tokena jer ga model mora pročitati. Bez prijave korisnika zloupotreba se može ograničiti, ali ne i potpuno spriječiti. Pomoćnik ne čita fotografije i ne dodaje nove kolegije, termine ni ispite.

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

Podsjetnik stiže i za nastavu na praznik jer termin ostaje u rasporedu dok ga student ne otkaže.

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
| `components/MrezaTjedna.js`, `components/BlokPojave.js` | Stupci, sati i događaji na koje se može dodirnuti |
| `logika/tjedan.js` | Kratice, dani, raspon sati i položaj događaja koji se preklapaju |

### Put podatka od dodira do pohrane i zaslona

1. "Prijavi se" poziva `provjeriAdresu`. Neispravna adresa prikazuje pogrešku ispod polja.
2. Ako kolegiji već postoje, prozor nabraja što se briše i traži potvrdu.
3. `preuzmiRaspored` dohvaća i provjerava raspored, a `baza.zamijeniRaspored` u jednoj transakciji briše stari i upisuje novi.
4. Tek nakon uspješne transakcije brišu se bilješke i fotografije starih kolegija, a adresa se sprema u postavke.
5. Context ponovno čita bazu i otvara se Tjedan.
6. Strelica ili birač mijenja `odabrani`. Iz njega se računa ponedjeljak, a `slozRaspored` slaže taj tjedan.
7. Dodir na događaj otvara `/dogadaj?id=5&datum=2026-10-05`, a na kolokvij `/ispiti/3`.

### Zašto ovako

- **Prijava je simulacija:** pravi AAI@EduHr i raspored fakulteta traže dopuštenje ustanove. Aplikacija ne traži lozinku i nikome ne šalje adresu.
- **Izvor podataka je odvojen:** kad bi pristup postojao, mijenjao bi se `api/racun.js`. Zaslon i baza ostali bi isti ako nova funkcija vraća isti oblik podataka.
- **Jedna transakcija:** ako upis ne uspije, baza se vraća na stari raspored.
- **Datoteke se brišu zadnje:** transakcija ne može vratiti obrisanu fotografiju.
- **Sprema se odabrani datum, a ne lista događaja:** događaji se uvijek računaju, pa prošli i budući tjedni rade na isti način.
- **Vikend se pojavljuje samo kad ima događaj:** inače bi pet stupaca bilo nepotrebno uže, a premještena subotnja nastava ne smije nestati.
- **Prikaz je od 8 do 20 sati:** širi se samo ako neki događaj počinje ranije ili završava kasnije, da ne ostane skriven.
- **Visina odgovara trajanju:** jedan sat je 60 točaka. Najkraći događaj visok je 45 da se može dodirnuti.

Demo semestri su produljeni, od 1. listopada do kraja veljače i od 1. ožujka do 30. rujna, da raspored nikad ne bude prazan. Praznik se označi, ali se nastava ne briše.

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

## Gdje je koje gradivo

| Vježba | Gradivo | Gdje se vidi |
|---|---|---|
| P01 | Rad bez interneta, različiti zasloni, dozvole, povratak iz pozadine | `storage/baza.js`, `screens/TjedanZaslon.js`, `components/dozvola.js`, `hooks/useSada.js` |
| P02 | Komponente, props, stanje, `map`, callback roditelju, nepromjenjivo ažuriranje | `components/IzborOpcija.js`, `screens/KolegijiZaslon.js`, `context/RasporedContext.js` |
| P03 | Stilovi, Flexbox, širina zaslona, tipkovnica, sigurna područja, pristupačnost | `styles/stilovi.js`, `screens/TjedanZaslon.js`, `components/Obrazac.js`, `components/Gumb.js` |
| P04 | Expo Router, `Link`, `push`, `back`, `replace`, dinamičke rute, nepostojeći ID | `components/KarticaKolegija.js`, `screens/ObrazacKolegijaZaslon.js`, `screens/DetaljiKolegijaZaslon.js`, `logika/id.js` |
| P05 | Drawer, Stack i Tabs, ikone, `headerLeft`, `headerRight`, `setOptions` | `app/_layout.js`, `app/(glavno)/_layout.js`, `app/(glavno)/(tabs)/_layout.js`, `screens/DetaljiKolegijaZaslon.js` |
| P06 | `fetch`, `response.ok`, JSON, čišćenje učinka, `try/catch/finally`, `FlatList`, stanja prikaza | `api/mreza.js`, `hooks/usePraznici.js`, `screens/PrazniciZaslon.js` |
| P07 | Context, AsyncStorage, `useRef` kao zaštita upisa, SQLite, SecureStore, preuzimanje datoteke | `context/PostavkeContext.js`, `storage/postavke.js`, `hooks/useZapis.js`, `storage/baza.js`, `storage/uredaj.js`, `storage/prilozi.js` |
| P08 | Dozvole, galerija, kamera, datoteke, lokacija, akcelerometar | `components/dozvola.js`, `components/Fotografije.js`, `storage/prilozi.js`, `components/lokacija.js`, `hooks/useFokus.js` |
