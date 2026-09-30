// Monetization layer: Google AdMob via @capacitor-community/admob.
// On the web (npm run dev) it falls back to a simulated ad so the game flow
// can be tested in a browser.
import { Capacitor } from '@capacitor/core';

// ─── REPLACE THESE WITH YOUR REAL AD UNIT IDS BEFORE PUBLISHING ────────────
// While USE_TEST_ADS is true, Google's official test units are used.
// Never click your own live ads: it can get your AdMob account banned.
export const USE_TEST_ADS = true;

const PROD = {
  android: {
    banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/BBBBBBBBBB',
    interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/IIIIIIIIII',
    rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/RRRRRRRRRR',
  },
  ios: {
    banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/BBBBBBBBBB',
    interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/IIIIIIIIII',
    rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/RRRRRRRRRR',
  },
};
// ────────────────────────────────────────────────────────────────────────────

const TEST = {
  android: {
    banner: 'ca-app-pub-3940256099942544/9214589741',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2435281174',
    interstitial: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
  },
};

// Interstitial pacing: players hate ads that come too often, and retention is
// what actually earns money. These defaults are a good starting point.
const INTERSTITIAL_EVERY_N_WINS = 3;
const INTERSTITIAL_MIN_GAP_MS = 120_000;
const INTERSTITIAL_FROM_LEVEL = 6;

const platform = Capacitor.getPlatform();
const native = platform === 'android' || platform === 'ios';
const ids = native ? (USE_TEST_ADS ? TEST : PROD)[platform] : null;

let AdMob = null;
let mod = null;
let ready = false;
let adsRemoved = false;
let interstitialLoaded = false;
let rewardedLoaded = false;
let winsSinceAd = 0;
let lastInterstitial = Date.now();
let onBannerHeight = () => {};

export function setBannerHeightListener(fn) { onBannerHeight = fn; }
export function setAdsRemoved(v) { adsRemoved = v; if (v) hideBanner(); }

export async function initAds() {
  if (!native) return;
  try {
    mod = await import('@capacitor-community/admob');
    AdMob = mod.AdMob;
    await AdMob.initialize({ initializeForTesting: USE_TEST_ADS });

    // GDPR / UMP consent (required in EU/UK) — configure the message in the AdMob console.
    let consent = await AdMob.requestConsentInfo();
    if (!consent.canRequestAds && consent.isConsentFormAvailable) {
      consent = await AdMob.showConsentForm();
    }
    // iOS App Tracking Transparency prompt.
    if (platform === 'ios') {
      const t = await AdMob.trackingAuthorizationStatus();
      if (t.status === 'notDetermined') await AdMob.requestTrackingAuthorization();
    }
    ready = consent.canRequestAds !== false;

    AdMob.addListener(mod.BannerAdPluginEvents.SizeChanged, (s) => onBannerHeight(s.height || 0));
    AdMob.addListener(mod.InterstitialAdPluginEvents.Dismissed, () => { interstitialLoaded = false; preloadInterstitial(); });
    AdMob.addListener(mod.InterstitialAdPluginEvents.FailedToLoad, () => { interstitialLoaded = false; });
    AdMob.addListener(mod.RewardAdPluginEvents.FailedToLoad, () => { rewardedLoaded = false; });

    if (ready) {
      preloadInterstitial();
      preloadRewarded();
    }
  } catch (e) {
    console.warn('AdMob init failed', e);
  }
}

export function canShowPrivacyOptions() { return native && !!AdMob; }
export async function showPrivacyOptions() {
  try { await AdMob?.showPrivacyOptionsForm(); } catch (e) { console.warn(e); }
}

export async function showBanner() {
  if (!ready || adsRemoved) return;
  try {
    await AdMob.showBanner({
      adId: ids.banner,
      adSize: mod.BannerAdSize.ADAPTIVE_BANNER,
      position: mod.BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: USE_TEST_ADS,
    });
  } catch (e) { console.warn('banner', e); }
}

export async function hideBanner() {
  if (!ready) return;
  try { await AdMob.removeBanner(); onBannerHeight(0); } catch { /* not shown */ }
}

async function preloadInterstitial() {
  if (!ready || interstitialLoaded) return;
  try { await AdMob.prepareInterstitial({ adId: ids.interstitial, isTesting: USE_TEST_ADS }); interstitialLoaded = true; }
  catch (e) { interstitialLoaded = false; }
}

async function preloadRewarded() {
  if (!ready || rewardedLoaded) return;
  try { await AdMob.prepareRewardVideoAd({ adId: ids.rewarded, isTesting: USE_TEST_ADS }); rewardedLoaded = true; }
  catch (e) { rewardedLoaded = false; }
}

// Call after each completed level. Shows an interstitial only when pacing allows.
export async function maybeInterstitial(level) {
  winsSinceAd++;
  if (adsRemoved || level < INTERSTITIAL_FROM_LEVEL) return;
  if (winsSinceAd < INTERSTITIAL_EVERY_N_WINS) return;
  if (Date.now() - lastInterstitial < INTERSTITIAL_MIN_GAP_MS) return;
  if (!native) return; // no simulated interstitials on web
  if (!interstitialLoaded) { preloadInterstitial(); return; }
  try {
    await AdMob.showInterstitial();
    winsSinceAd = 0;
    lastInterstitial = Date.now();
  } catch (e) { console.warn('interstitial', e); }
  interstitialLoaded = false;
  preloadInterstitial();
}

export function rewardedAvailable() { return !native || (ready && rewardedLoaded); }

// Resolves true if the user earned the reward.
export async function showRewarded() {
  if (!native) return simulateRewarded();
  if (!ready) return false;
  if (!rewardedLoaded) { await preloadRewarded(); if (!rewardedLoaded) return false; }
  try {
    const reward = await AdMob.showRewardVideoAd();
    rewardedLoaded = false;
    preloadRewarded();
    lastInterstitial = Date.now(); // don't stack an interstitial right after
    return !!reward;
  } catch (e) {
    rewardedLoaded = false;
    preloadRewarded();
    return false;
  }
}

function simulateRewarded() {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'fake-ad';
    el.innerHTML = '<div><b>AD</b><p>Simulated rewarded ad (web preview)</p><span>3</span></div>';
    document.body.appendChild(el);
    let t = 3;
    const iv = setInterval(() => {
      t--; el.querySelector('span').textContent = t;
      if (t <= 0) { clearInterval(iv); el.remove(); resolve(true); }
    }, 700);
  });
}
