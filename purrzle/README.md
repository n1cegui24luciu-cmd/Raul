# 🐱 Purrzle — puzzle logico con i gatti

Gioco per **iOS e Android** ispirato a Meowdoku / Queens: metti un gatto in ogni
riga, colonna e zona colorata, senza che due gatti si tocchino (neanche in diagonale).
Guadagna con **Google AdMob** (banner, interstitial, video con ricompensa).

## Cosa c'è dentro

| | |
|---|---|
| 🧩 **300 livelli** in 10 mondi (da 4×4 a 10×10) | tutti verificati: soluzione unica, risolvibili solo con la logica (`npm test`) |
| 📅 **Sfida del giorno** | puzzle 8×8 diverso ogni giorno, con serie 🔥 e bonus crescente: fa tornare i giocatori |
| ⭐ Stelle e monete | 3 stelle senza aiuti; le monete servono per aiuti e gatti |
| 🛍️ **Negozio** | 14 gatti da collezionare (tigrato, siamese, ninja, re…), disegnati in SVG |
| 💡 Aiuti intelligenti | corregge il gatto sbagliato o rivela quello giusto |
| ✨ Effetti di gioco | miagolii sintetizzati, vibrazione, coriandoli, gatti che ballano, monete che volano |
| 🌍 Italiano / English | lingua automatica, modificabile nelle impostazioni |

### Come guadagna (AdMob)

| Formato | Dove | Regola |
|---|---|---|
| Banner adattivo | in basso, sempre | — |
| Interstitial | tra un livello e l'altro | dal livello 6, ogni 3 vittorie, massimo 1 ogni 2 minuti |
| Video con ricompensa | "Raddoppia monete", "+1 aiuto", "Monete gratis" (ogni 4 h), "+25 monete" nel negozio | solo se il giocatore lo sceglie |

Le regole si cambiano in cima a `src/ads.js`. Sono pensate per non far scappare i
giocatori: più restano, più guadagni. Il consenso GDPR (Google UMP) e il popup
di tracciamento di iOS (ATT) sono già integrati.

## Provarlo subito nel browser

```bash
cd purrzle
npm install
npm run dev        # apri l'indirizzo mostrato, anche dal telefono sulla stessa rete Wi-Fi
```
Nel browser le pubblicità sono simulate (schermata nera "AD" di 3 secondi).

## Pubblicare: passo per passo

### 1. Account necessari
- **Google Play Console**: 25 $ una tantum → https://play.google.com/console
- **Apple Developer Program**: 99 $/anno → https://developer.apple.com/programs/
- **AdMob**: gratis → https://admob.google.com
- Un Mac con **Xcode** (solo per iOS) e **Android Studio** (per Android)

### 2. Configurare AdMob (è qui che arrivano i soldi)
1. In AdMob crea **2 app**: *Purrzle (Android)* e *Purrzle (iOS)*.
2. Per ciascuna crea 3 unità pubblicitarie: **Banner**, **Interstitial**, **Con premio**.
3. Inserisci gli ID:
   - `src/ads.js` → blocco `PROD` (i 6 ID delle unità) e imposta `USE_TEST_ADS = false`
   - `android/app/src/main/res/values/strings.xml` → `admob_app_id` (ID **app** Android, quello con `~`)
   - `ios/App/App/Info.plist` → `GADApplicationIdentifier` (ID **app** iOS, quello con `~`)
4. In AdMob → *Privacy e messaggi* crea il **messaggio GDPR** e il **messaggio IDFA** (iOS).
5. Metti online un file **app-ads.txt** sul tuo sito (AdMob ti dà il contenuto) e indica il sito nelle schede degli store.

> ⚠️ Finché sviluppi lascia `USE_TEST_ADS = true`. Non cliccare mai le tue pubblicità reali: AdMob sospende l'account.

### 3. Cambiare l'identificativo dell'app (consigliato)
`com.purrzle.game` è un segnaposto. Per usare il tuo (es. `com.tuonome.purrzle`) cambialo in
`capacitor.config.json`, in `android/app/build.gradle` (`applicationId` e `namespace`) e in Xcode (Bundle Identifier).
Controlla anche che il nome "Purrzle" sia libero sugli store prima di pubblicare.

### 4. Android → Google Play
```bash
npm run android            # compila, sincronizza e apre Android Studio
```
In Android Studio: **Build → Generate Signed App Bundle → Android App Bundle**, crea una
nuova keystore (**conservala e non perderla mai**: senza non potrai più aggiornare l'app)
→ ottieni `app-release.aab`. Caricalo in Play Console → *Test interno* → poi *Produzione*.

In Play Console ricordati di: dichiarare **"Contiene annunci: Sì"**, compilare la
*Sicurezza dei dati* (AdMob raccoglie ID pubblicità e dati di diagnostica), il
questionario di classificazione dei contenuti e il link alla privacy policy.

> I nuovi account personali Google Play devono fare un **test chiuso con almeno 12 tester per 14 giorni** prima di poter pubblicare in produzione.

### 5. iOS → App Store
```bash
npm run ios                # compila, sincronizza e apre Xcode (serve un Mac)
```
In Xcode: seleziona il tuo *Team* in **Signing & Capabilities**, scegli *Any iOS Device*,
poi **Product → Archive → Distribute App → App Store Connect**. In App Store Connect
compila la scheda, la *Privacy dell'app* (Identificatori: ID dispositivo, usato per
pubblicità di terze parti e tracciamento) e invia in revisione.

### 6. Icone e splash
Già generate a partire da `resources/`. Se cambi `resources/icon.png` (1024×1024) o `resources/splash.png`, rigenerale con:
```bash
npm run assets
```

### 7. Privacy policy
Obbligatoria per entrambi gli store se ci sono pubblicità. Il modello è in
`public/privacy.html`: **inserisci il tuo nome e la tua email**, pubblicalo online
(es. GitHub Pages, gratis) e metti il link nelle schede degli store.
I testi pronti per le schede (IT/EN) sono in `STORE_LISTING.md`.

## Aggiornare il gioco
Dopo ogni modifica al codice: `npm run cap:sync`, poi ricompila da Android Studio / Xcode
e aumenta la versione (`versionCode`/`versionName` in `android/app/build.gradle`, *Version/Build* in Xcode).

## Struttura

```
src/engine.js        generatore e risolutore dei puzzle
src/levels.json      i 300 livelli pre-generati (node scripts/gen-levels.mjs)
src/progression.js   dimensione griglia per livello, numero di mondi
src/main.js          schermate e logica di gioco
src/ads.js           AdMob: ID, frequenza e regole delle pubblicità
src/cats.js          i gatti del negozio (SVG) e i prezzi
src/i18n.js          testi italiano / inglese
android/  ios/       progetti nativi Capacitor
```

## Idee per guadagnare di più dopo il lancio
- Acquisto in-app **"Rimuovi pubblicità"** (es. 2,99 €): il codice è già predisposto (`save.noAds`, `ads.setAdsRemoved`), manca il plugin di acquisto (es. RevenueCat).
- Più mondi: aumenta `WORLDS` in `src/progression.js` e rilancia `node scripts/gen-levels.mjs`.
- Notifiche locali per la sfida del giorno (aumentano molto la retention).
