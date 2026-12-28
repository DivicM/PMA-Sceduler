# Moj raspored

Mobilna aplikacija za studentski raspored, izrađena za kolegij Programiranje mobilnih aplikacija.

## Mogućnosti

- kolegiji, tjedni i dvotjedni termini, otkazivanje i premještanje jednog termina, upozorenje na preklapanja
- kolokviji i ispiti, evidencija izostanaka
- današnji pregled s pauzama i tjedni raspored u stupcima, s prošlim i budućim tjednima
- hrvatski praznici
- demo prijava AAI@EduHr adresom koja preuzima izmišljeni raspored i izostanke
- bilješka i fotografije uz svaki kolegij
- Menza: demo stanje X-ice i zadnji računi
- Fokus (u izborniku): mjerenje učenja dok mobitel leži na stolu
- zračna udaljenost od faksa, odabir faksa na karti i karta s menzama (Split; lokacije © suradnici OpenStreetMapa)
- podsjetnici prije nastave i ispita
- pomoćnik koji odgovara na pitanja o podacima iz aplikacije (raspored, dolasci, X-ica, faks, menze, postavke), kratko i na opća pitanja, te priprema promjene iz obavijesti
- svijetla i tamna tema

Podaci se spremaju na uređaju. Internet je potreban samo za nove praznike, preuzimanje slika, pomoćnika i demo podatke računa i menze.

## Tehnologije

Expo SDK 58, React Native 0.88, React 19, JavaScript, Expo Router, SQLite, AsyncStorage, SecureStore i FileSystem. Pomoćnik koristi Google Gemini preko vlastitog poslužitelja na Cloudflare Workersu.

## Pokretanje

Potrebni su Node.js 24 LTS i aplikacija Expo Go za SDK 58.

```
npm install
npx expo start
```

Zatim skeniraj QR kod Kamerom na iPhoneu ili aplikacijom Expo Go na Androidu. Mobitel i računalo moraju biti na istoj mreži. Ako mreža blokira vezu, pokreni `npx expo start --tunnel`.

Dok nema nijednog kolegija, gumb "Učitaj ogledne podatke" upisuje kratki primjer. Izbornik "AAI@EduHr račun" preuzima cijeli demo raspored i pritom briše postojeći.

## Testovi

```
npm test
npx expo install --check
```

## Poslužitelj za pomoćnika i demo podatke

Bez poslužitelja ne rade pomoćnik ni preuzimanje demo podataka, a ostatak radi. Za vlastiti poslužitelj potrebni su Cloudflare račun i Gemini ključ:

```
cd posluzitelj
npx wrangler login
npx wrangler deploy
npx wrangler secret put GEMINI_KEY
```

Adresu koju ispiše `deploy` upiši u `app.json` pod `extra.posluzitelj`. Ključ se čuva samo na Cloudflareu i ne smije biti u repozitoriju.

## Struktura

| Mapa | Sadržaj |
|---|---|
| `app/` | rute i navigacija |
| `screens/`, `components/`, `styles/` | sučelje |
| `context/`, `hooks/` | zajedničko stanje i ponašanje |
| `logika/` | čiste funkcije: raspored, preklapanja, provjere |
| `storage/`, `api/` | pohrana na uređaju i mreža |
| `posluzitelj/` | Cloudflare Worker za pomoćnika i demo podatke |
| `__tests__/` | testovi |

## Poznata ograničenja

- Podsjetnici se zakazuju za sljedećih 7 dana, a obnavljaju se kad se aplikacija otvori.
- Na Androidu sustav može isporučiti podsjetnik s kašnjenjem.
- Pomoćnik ovisi o besplatnoj kvoti koju dijele svi korisnici.
- AAI@EduHr prijava je simulacija: ne traži lozinku i ne šalje adresu. Raspored i stanje menze izmišljeni su i dolaze s `/demo/raspored` i `/demo/menza`.
- Nema sinkronizacije između uređaja.
