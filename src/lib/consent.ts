/*
 * Cookie consent for the site's optional analytics (Microsoft Clarity, loaded by Google Tag Manager).
 *
 * How it fits together:
 *  1. index.html sets Google consent mode to "denied" before GTM loads (or "granted" when this
 *     visitor accepted earlier, read from the cookie below). GTM only fires the Clarity tag once
 *     `analytics_storage` is granted.
 *  2. The banner (components/CookieBanner.tsx) asks the visitor and calls saveConsent().
 *  3. saveConsent() remembers the choice, sends a consent update to GTM and tells Clarity directly.
 *     Withdrawing also deletes Clarity's cookies.
 *
 * Raise CONSENT_VERSION when a new optional tool is added: everyone is asked again.
 */

export const CONSENT_VERSION = 1;
const COOKIE = 'vancel_consent';
const MAX_AGE_S = 60 * 60 * 24 * 365; // 12 months
/** Fired on window to reopen the banner (the footer's "Cookie settings" link). */
export const OPEN_COOKIE_SETTINGS = 'vancel:cookie-settings';

export type ConsentChoice = { v: number; analytics: boolean; ts: string };

type Gtag = (...args: unknown[]) => void;
type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };
type ConsentWindow = Window & { gtag?: Gtag; dataLayer?: unknown[]; clarity?: ClarityFn };

/** The visitor's saved choice, or null when they haven't chosen (or chose under an older version). */
export function readConsent(): ConsentChoice | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  if (!match) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as ConsentChoice;
    return parsed && parsed.v === CONSENT_VERSION && typeof parsed.analytics === 'boolean' ? parsed : null;
  } catch {
    return null;
  }
}

function gtag(...args: unknown[]) {
  const w = window as ConsentWindow;
  if (typeof w.gtag === 'function') {
    w.gtag(...args);
    return;
  }
  // index.html defines gtag(); this is only a fallback. GTM reads `arguments` objects, not arrays.
  w.dataLayer = w.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

/** Queue a command for Clarity, even before its script has loaded (its loader keeps this queue). */
function clarity(...args: unknown[]) {
  const w = window as ConsentWindow;
  w.clarity =
    w.clarity ||
    (function (...a: unknown[]) {
      // Clarity's loader replays this queue; it expects `arguments`-like entries.
      (w.clarity!.q = w.clarity!.q || []).push(a);
    } as ClarityFn);
  w.clarity(...args);
}

function deleteClarityCookies() {
  const host = window.location.hostname;
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];
  for (const name of ['_clck', '_clsk']) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`;
    }
  }
}

/** Tell GTM and Clarity what this visitor allows. */
export function applyConsent(analytics: boolean) {
  gtag('consent', 'update', { analytics_storage: analytics ? 'granted' : 'denied' });
  if (analytics && !document.querySelector('script[src*="clarity.ms/tag/"]')) {
    // GTM doesn't re-run a tag it held back on page load, so give it an event to start Clarity
    // right away (the Clarity tag listens for it: Custom Event trigger "vancel_consent_granted").
    // Skipped when Clarity is already on the page, so it never loads twice.
    const w = window as ConsentWindow;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: 'vancel_consent_granted' });
  }
  clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: analytics ? 'granted' : 'denied' });
  if (!analytics) {
    clarity('consent', false); // stops Clarity on this page and clears what it stored
    deleteClarityCookies();
  }
}

/** Remember the choice for 12 months and apply it now. */
export function saveConsent(analytics: boolean): ConsentChoice {
  const choice: ConsentChoice = { v: CONSENT_VERSION, analytics, ts: new Date().toISOString() };
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(choice))}; Max-Age=${MAX_AGE_S}; Path=/; SameSite=Lax${secure}`;
  applyConsent(analytics);
  return choice;
}

/** Reopen the banner so the visitor can change their choice. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
}
