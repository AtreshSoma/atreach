/**
 * At Reach website analytics: first-party, cookie-less, and OFF unless the
 * site was built with an endpoint (assets/config.js, from SUPABASE_URL).
 *
 * What one event holds: its kind (pageview, download, engaged, contact), a
 * random visitor ID kept in this browser's localStorage (so a return visit
 * can be told from a first one), a visit ID, the page path, the referring
 * site's host name (never its full address), utm_ campaign tags, the
 * operating system and device class, the browser language, the time zone,
 * and the release on offer. No cookies, no IP address in our records, no
 * fingerprinting, no third-party scripts.
 *
 * Nothing is sent when the browser sends Do Not Track or Global Privacy
 * Control, when the visitor turned analytics off on the privacy page, or for
 * an obvious bot. Sending never delays a download: it is fire-and-forget.
 */
import { detectPlatform } from './platform.js';

const VISITOR_KEY = 'ar-visitor';
const OPT_OUT_KEY = 'ar-analytics-off';
const VISIT_GAP_MS = 30 * 60 * 1000;
const EVENTS = new Set(['pageview', 'download', 'engaged', 'contact']);

const config = () => globalThis.AT_REACH?.analytics ?? null;
const clip = (value, n) => (value === null || value === undefined ? null : String(value).slice(0, n) || null);

function storage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

/** May this browser be counted? */
export function analyticsAllowed({ nav = globalThis.navigator, store = storage(), cfg = config() } = {}) {
  if (!cfg || !nav) return false;
  if (nav.globalPrivacyControl === true || nav.doNotTrack === '1' || globalThis.doNotTrack === '1') return false;
  if (nav.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(nav.userAgent ?? '')) return false;
  try { if (store?.getItem(OPT_OUT_KEY) === '1') return false; } catch { return false; }
  return true;
}

/** Turn analytics off (or on again) for this browser. Turning it off also forgets the visitor ID. */
export function setOptOut(off, store = storage()) {
  if (!store) return;
  if (off) { store.setItem(OPT_OUT_KEY, '1'); store.removeItem(VISITOR_KEY); } else store.removeItem(OPT_OUT_KEY);
}
export const isOptedOut = (store = storage()) => store?.getItem(OPT_OUT_KEY) === '1';

const uuid = () => (globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
  const r = Math.floor(Math.random() * 16);
  return (c === 'x' ? r : ((r % 4) + 8)).toString(16);
}));

/**
 * This browser's visitor record, updated for "now". A new visit starts after
 * 30 quiet minutes; `returning` is true from the second visit on.
 */
export function touchVisitor(store = storage(), now = Date.now()) {
  let v;
  try { v = JSON.parse(store?.getItem(VISITOR_KEY) ?? 'null'); } catch { v = null; }
  if (!v || typeof v.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(v.id)) v = { id: uuid(), visits: 0, last: 0, session: null };
  if (!v.session || now - Number(v.last) > VISIT_GAP_MS) { v.visits = Number(v.visits || 0) + 1; v.session = uuid(); }
  v.last = now;
  try { store?.setItem(VISITOR_KEY, JSON.stringify(v)); } catch { /* counted as a new visitor next time */ }
  return { visitor: v.id, session: v.session, returning: v.visits > 1 };
}

/** The context sent with every event: coarse, and nothing that identifies a person. */
export function eventContext({ loc = globalThis.location, doc = globalThis.document, nav = globalThis.navigator, win = globalThis } = {}) {
  let referrerHost = null;
  try {
    const ref = doc?.referrer ? new URL(doc.referrer) : null;
    if (ref && ref.hostname !== loc?.hostname) referrerHost = ref.hostname;
  } catch { /* no referrer */ }
  const params = new URLSearchParams(loc?.search ?? '');
  const width = Number(win?.screen?.width ?? win?.innerWidth ?? 0);
  const { os } = detectPlatform(nav?.userAgent, nav?.userAgentData, nav?.maxTouchPoints);
  let tz = null;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null; } catch { /* unknown */ }
  return {
    path: clip(loc?.pathname ?? '/', 200),
    referrer_host: clip(referrerHost, 120),
    utm_source: clip(params.get('utm_source'), 64),
    utm_medium: clip(params.get('utm_medium'), 64),
    utm_campaign: clip(params.get('utm_campaign'), 64),
    os,
    device: width && width < 640 ? 'phone' : width && width < 1024 ? 'tablet' : 'desktop',
    lang: clip(String(nav?.language ?? '').split('-')[0].toLowerCase(), 12),
    tz: clip(tz, 64),
    version: clip(globalThis.AT_REACH?.version, 32),
  };
}

/**
 * Call one of the analytics functions. Resolves to whether the request went
 * through or, with `answer`, to whether the function itself said yes (it
 * answers false with HTTP 200 when it refuses a note: a rate limit, an empty
 * message).
 */
function post(fn, body, cfg = config(), { answer = false } = {}) {
  if (!cfg) return Promise.resolve(false);
  const headers = { 'content-type': 'application/json', apikey: cfg.key };
  // A legacy anon key is a JWT and goes in Authorization too; a publishable key goes in apikey alone.
  if (/^eyJ/.test(cfg.key)) headers.authorization = `Bearer ${cfg.key}`;
  return fetch(`${cfg.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify({ p: body }), keepalive: true, credentials: 'omit' })
    .then(async (res) => (answer ? res.ok && (await res.json()) === true : res.ok))
    .catch(() => false);
}

/**
 * Record one event. Never throws and never waits for the network.
 * @param {'pageview'|'download'|'engaged'|'contact'} event
 * @param {{arch?: string, detail?: string, os?: string, version?: string}} [extra]
 */
export function track(event, extra = {}) {
  if (!EVENTS.has(event) || !analyticsAllowed()) return;
  const who = touchVisitor();
  const ctx = eventContext();
  post('track', {
    event, ...who, ...ctx,
    ...(extra.os ? { os: extra.os } : {}),
    arch: clip(extra.arch, 8),
    detail: clip(extra.detail, 64),
    ...(extra.version ? { version: clip(extra.version, 32) } : {}),
  });
}

/**
 * Leave a name and email for setup help and new versions. Both are required,
 * and given by the visitor. No visitor ID is sent with them, so they cannot be
 * matched to visits.
 * @returns {Promise<boolean>} whether it was accepted
 */
export function requestUpdates({ name, email, installer = '' }) {
  if (!config()) return Promise.resolve(false);
  return post('request_updates', {
    name: clip(name.trim(), 100), email: clip(email.trim(), 200), installer: clip(installer, 40),
  }, config(), { answer: true });
}

/**
 * The same through "Continue with Google": only Google's signed credential is
 * sent, and the database asks Google whose it is.
 * @returns {Promise<boolean>} whether it was accepted
 */
export function requestUpdatesWithGoogle({ credential, installer = '' }) {
  if (!config()) return Promise.resolve(false);
  return post('request_updates_google', { credential: String(credential ?? '').slice(0, 4096), installer: clip(installer, 40) }, config(), { answer: true });
}

/**
 * Send a feedback note. Name and email are optional and given by the visitor.
 * @returns {Promise<boolean>} whether it was accepted
 */
export function submitFeedback({ message, name = '', email = '' }) {
  if (!config()) return Promise.resolve(false);
  const who = analyticsAllowed() ? touchVisitor() : { visitor: null };
  return post('submit_feedback', {
    visitor: who.visitor, message: clip(message, 2000), name: clip(name.trim(), 100), email: clip(email.trim(), 200),
  }, config(), { answer: true });
}
