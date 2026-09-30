// Persistent save. Uses Capacitor Preferences on device (survives WebView
// storage eviction on iOS) and localStorage in the browser.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const KEY = 'purrzle.save.v1';
const native = Capacitor.isNativePlatform();

export const defaults = () => ({
  level: 1, // highest unlocked level
  stars: {}, // level -> 1..3
  coins: 100,
  hints: 3,
  skin: 'tabby',
  owned: ['tabby'],
  sound: true,
  haptics: true,
  autoX: false,
  lang: null,
  tutorialSeen: false,
  wins: 0,
  daily: { last: '', streak: 0, best: 0 },
  lastFreeCoins: 0,
  noAds: false,
});

export let save = defaults();

export async function load() {
  try {
    const raw = native ? (await Preferences.get({ key: KEY })).value : localStorage.getItem(KEY);
    if (raw) save = { ...defaults(), ...JSON.parse(raw) };
  } catch (e) { console.warn('load failed', e); }
  return save;
}

let timer = null;
export function persist() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const raw = JSON.stringify(save);
    try {
      if (native) await Preferences.set({ key: KEY, value: raw });
      else localStorage.setItem(KEY, raw);
    } catch (e) { console.warn('save failed', e); }
  }, 150);
}

export function reset() { save = defaults(); persist(); }
