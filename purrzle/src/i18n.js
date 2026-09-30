const STR = {
  it: {
    play: 'Gioca', level: 'Livello', levels: 'Livelli', daily: 'Sfida del giorno', shop: 'Negozio', settings: 'Impostazioni',
    howto: 'Come si gioca', rule1: 'Metti <b>un gatto</b> in ogni <b>riga</b> e in ogni <b>colonna</b>.',
    rule2: 'Ogni <b>zona colorata</b> deve avere <b>un solo gatto</b>.', rule3: 'I gatti <b>non si toccano</b>, nemmeno in diagonale.',
    rule4: 'Tocca una casella: 1 volta = ✕, 2 volte = 🐱. Trascina per segnare più ✕.', gotit: 'Ho capito!',
    solved: 'Risolto!', next: 'Avanti', home: 'Menu', coins: 'monete', double: 'Raddoppia', watchAd: 'Guarda video',
    hint: 'Aiuto', undo: 'Annulla', clear: 'Pulisci', noHints: 'Aiuti finiti', getHint: 'Guarda un video per +1 aiuto, oppure compra 3 aiuti per 60 monete.',
    buy: 'Compra', close: 'Chiudi', equip: 'Usa', equipped: 'In uso', owned: 'Tuo', notEnough: 'Monete insufficienti',
    sound: 'Suoni', haptics: 'Vibrazione', autoX: 'Segna ✕ automatiche', privacy: 'Privacy e annunci', reset: 'Azzera progressi', resetQ: 'Cancellare tutti i progressi?',
    streak: 'Serie', days: 'giorni', dailyDone: 'Completata! Torna domani 🐾', time: 'Tempo', freeCoins: 'Monete gratis', adUnavailable: 'Video non disponibile, riprova tra poco.',
    world: ['Giardino', 'Salotto', 'Cucina', 'Tetti', 'Parco', 'Porto', 'Montagna', 'Luna', 'Stelle', 'Galassia'],
    wrongCat: 'Questo gatto non va qui!', wrongX: 'Qui ci va un gatto!', hintPlaced: 'Ecco un gatto 🐾', language: 'Lingua',
    tut1: 'Tocca due volte una casella per mettere un gatto. Parti dalle zone più piccole!',
    newRecord: 'Nuovo record!', locked: 'Bloccato', perfect: 'Perfetto!', great: 'Ottimo!', good: 'Bene!',
  },
  en: {
    play: 'Play', level: 'Level', levels: 'Levels', daily: 'Daily challenge', shop: 'Shop', settings: 'Settings',
    howto: 'How to play', rule1: 'Place <b>one cat</b> in every <b>row</b> and every <b>column</b>.',
    rule2: 'Each <b>colored zone</b> gets <b>exactly one cat</b>.', rule3: 'Cats <b>can\'t touch</b>, not even diagonally.',
    rule4: 'Tap a cell: once = ✕, twice = 🐱. Drag to mark many ✕.', gotit: 'Got it!',
    solved: 'Solved!', next: 'Next', home: 'Menu', coins: 'coins', double: 'Double it', watchAd: 'Watch video',
    hint: 'Hint', undo: 'Undo', clear: 'Clear', noHints: 'Out of hints', getHint: 'Watch a video for +1 hint, or buy 3 hints for 60 coins.',
    buy: 'Buy', close: 'Close', equip: 'Use', equipped: 'Equipped', owned: 'Owned', notEnough: 'Not enough coins',
    sound: 'Sound', haptics: 'Vibration', autoX: 'Auto-mark ✕', privacy: 'Privacy & ads', reset: 'Reset progress', resetQ: 'Erase all progress?',
    streak: 'Streak', days: 'days', dailyDone: 'Done! Come back tomorrow 🐾', time: 'Time', freeCoins: 'Free coins', adUnavailable: 'Video not available, try again soon.',
    world: ['Garden', 'Living room', 'Kitchen', 'Rooftops', 'Park', 'Harbor', 'Mountain', 'Moon', 'Stars', 'Galaxy'],
    wrongCat: 'This cat doesn\'t belong here!', wrongX: 'A cat goes here!', hintPlaced: 'Here\'s a cat 🐾', language: 'Language',
    tut1: 'Tap a cell twice to place a cat. Start with the smallest zones!',
    newRecord: 'New record!', locked: 'Locked', perfect: 'Perfect!', great: 'Great!', good: 'Nice!',
  },
};

let lang = 'en';
export function detectLang() { return (navigator.language || 'en').toLowerCase().startsWith('it') ? 'it' : 'en'; }
export function setLang(l) { lang = STR[l] ? l : 'en'; document.documentElement.lang = lang; }
export function getLang() { return lang; }
export const t = (k) => STR[lang][k] ?? STR.en[k] ?? k;
