/**
 * At Reach website: what the static page cannot do by itself.
 *
 *  - Guess this computer's platform and offer its installer first, in the hero
 *    and on the board (both list every system either way, and work without
 *    this script).
 *  - Count a visit, a download and a contact click (analytics.js; off unless
 *    configured, and never in the way of a download).
 *  - Send a feedback note, when the site has somewhere to send it.
 */
import { analyticsAllowed, requestUpdates, requestUpdatesWithGoogle, submitFeedback, track } from './analytics.js';
import { detectPlatform, installerFor, refineArch } from './platform.js';


/* ───────── the download for this computer ───────── */

const ELSEWHERE = {
  ios: 'At Reach is a desktop app. Open this page on your Mac or PC to download it.',
  android: 'At Reach is a desktop app. Open this page on your Mac or PC to download it.',
  linux: 'There is no Linux version yet.',
};

/**
 * The hero's two buttons: this computer's system first and solid. An Intel Mac
 * gets the Intel build when the release has one (its row on the board has the
 * link); when it has none yet, the Mac button says so instead of offering an
 * Apple silicon build that will not open there.
 */
function heroDownloads(platform) {
  const actions = document.querySelector('.ar-hero-actions');
  if (!actions) return;
  let mac = actions.querySelector('[data-os="mac"]');
  const win = actions.querySelector('[data-os="windows"]');
  const hint = document.querySelector('[data-hero-hint]');
  if (platform.os === 'mac' && platform.arch === 'x64' && mac instanceof HTMLAnchorElement && mac.dataset.arch !== 'x64') {
    const intel = document.querySelector('.ar-dl-row[data-platform="mac-x64"] a.ar-dl-btn');
    if (intel instanceof HTMLAnchorElement) {
      mac.href = intel.href;
      Object.assign(mac.dataset, { platform: 'mac-x64', arch: 'x64' });
      const said = mac.querySelector('.ar-sr');
      if (said) said.textContent = `, version ${intel.dataset.version}, Intel`;
    } else {
      const soon = document.createElement('span');
      soon.className = 'ar-hero-dl is-soon';
      soon.dataset.os = 'mac';
      soon.innerHTML = '<span>Intel Mac</span><span class="ar-hero-soon">Coming soon</span>';
      mac.replaceWith(soon);
      mac = soon;
      if (hint) {
        hint.textContent = 'This Mac has an Intel chip. The Intel version is coming soon; the Mac download on this page is for Apple silicon only.';
        hint.hidden = false;
      }
    }
  }
  // The browser said which chip this Mac has, so the button is already the right one.
  const chip = document.querySelector('[data-hero-chip]');
  if (chip && platform.os === 'mac' && platform.arch !== 'unknown') chip.hidden = true;
  const mine = platform.os === 'mac' ? mac : platform.os === 'windows' ? win : null;
  if (mine && mine === win && mac) actions.prepend(win);
  // The solid button is this computer's installer, or none: never another system's
  // (a phone, or a release without this system's installer yet).
  const solid = mine instanceof HTMLAnchorElement ? mine : null;
  if (solid || mine || platform.os === 'ios' || platform.os === 'android') {
    for (const button of [mac, win]) button?.classList.toggle('ex-btn-solid', button === solid);
  }
  if (hint && ELSEWHERE[platform.os]) {
    hint.textContent = ELSEWHERE[platform.os];
    hint.hidden = false;
  }
}

async function offerDownload() {
  const nav = navigator;
  const platform = await refineArch(detectPlatform(nav.userAgent, nav.userAgentData, nav.maxTouchPoints), nav.userAgentData);
  heroDownloads(platform);
  const id = installerFor(platform);
  // The board marks this computer's row; the hero above already holds the big button.
  const row = id ? document.querySelector(`.ar-dl-row[data-platform="${id}"]`) : null;
  if (row) row.dataset.recommended = '';
}

/* ───────── counting, if switched on ───────── */

function countClicks() {
  document.addEventListener('click', (event) => {
    const a = event.target instanceof Element ? event.target.closest('a') : null;
    if (!a) return;
    // A real installer link carries its platform; the page's own "Download" calls point at the board.
    if (a.dataset.os && a.dataset.version && /^https:/.test(a.href)) {
      track('download', { os: a.dataset.os, arch: a.dataset.arch, version: a.dataset.version, detail: a.dataset.download ?? 'board' });
    } else if (a.dataset.download) {
      track('engaged', { detail: `cta:${a.dataset.download}` });
    } else if (a.dataset.contact) {
      track('contact', { detail: a.dataset.contact });
    }
  }, { capture: true });
}

/** How far down people read: each section counted once, when it first comes into view. */
function countReach() {
  if (typeof IntersectionObserver !== 'function') return;
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      track('engaged', { detail: `reached:${entry.target.id || 'footer'}` });
      seen.unobserve(entry.target);
    }
  }, { threshold: 0.25 });
  for (const el of document.querySelectorAll('#download, #faq, #note, .ar-foot')) seen.observe(el);
}

/* ───────── feedback ───────── */

function feedbackForm() {
  const form = document.querySelector('.ar-feedback');
  if (!form || form.dataset.feedbackEnabled !== 'true' || !globalThis.AT_REACH?.analytics) return;
  form.hidden = false;
  const status = form.querySelector('.ar-feedback-status');
  const button = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const message = String(data.get('message') ?? '').trim();
    if (String(data.get('website') ?? '')) { status.textContent = 'Thank you. Your note was sent.'; form.reset(); return; }
    if (!message) { status.textContent = 'Write a message first.'; form.querySelector('textarea').focus(); return; }
    const email = String(data.get('email') ?? '').trim();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = 'That email address does not look complete.'; form.querySelector('input[type="email"]').focus(); return; }
    button.disabled = true;
    status.textContent = 'Sending…';
    const ok = await submitFeedback({ message, name: String(data.get('name') ?? ''), email });
    button.disabled = false;
    if (ok) { form.reset(); status.textContent = 'Thank you. Your note was sent.'; }
    else status.textContent = 'It could not be sent just now. Please use the email link above instead.';
  });
}

/* ───────── after a download: an offer of updates ───────── */

const UPDATES_KEY = 'ar-updates';

/**
 * When a download starts, offer setup help and news of new versions for a
 * name and an email. It never stands in the way of the download, appears at
 * most once per browser (until answered or closed), and only when the site
 * has somewhere to keep the answer.
 */
function updatesOffer() {
  const card = document.querySelector('[data-updates]');
  if (!card || !globalThis.AT_REACH?.analytics) return;
  let seen = null;
  try { seen = localStorage.getItem(UPDATES_KEY); } catch { /* storage refused */ }
  if (seen) return;
  const form = card.querySelector('form');
  const status = card.querySelector('.ar-updates-status');
  const button = form.querySelector('button[type="submit"]');
  let installer = '';
  let opener = null;
  const remember = (value) => { try { localStorage.setItem(UPDATES_KEY, value); } catch { /* fine */ } };
  const thank = (name) => {
    remember('sent');
    form.hidden = true;
    card.querySelector('[data-google]').hidden = true;
    card.querySelector('h2').textContent = name ? `Thank you, ${name.split(/\s+/)[0]}.` : 'Thank you.';
    card.querySelector('p').textContent = 'You will hear from me when there is something worth knowing. Enjoy At Reach.';
    setTimeout(() => { card.hidden = true; }, 6000);
  };
  const google = googleButton(card, () => installer, thank, status);
  const close = (answer) => {
    if (answer) remember(answer);
    card.hidden = true;
    if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true });
  };
  document.addEventListener('click', (event) => {
    const a = event.target instanceof Element ? event.target.closest('a') : null;
    if (!a?.dataset.os || !a.dataset.version || !/^https:/.test(a.href) || !card.hidden) return;
    try { if (localStorage.getItem(UPDATES_KEY)) return; } catch { /* show it */ }
    installer = [a.dataset.os, a.dataset.arch, a.dataset.version].filter(Boolean).join(' ');
    opener = a;
    status.textContent = '';
    card.hidden = false;
    google();
    // To the card, not a field: on a phone a focused field would pop the keyboard up.
    setTimeout(() => card.focus({ preventScroll: true }), 50);
  });
  card.querySelector('[data-updates-close]').addEventListener('click', () => close('closed'));
  card.addEventListener('keydown', (event) => { if (event.key === 'Escape') close('closed'); });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    if (String(data.get('website') ?? '')) { close('sent'); return; }
    if (!name) { status.textContent = 'Add your name.'; form.querySelector('input[name="name"]').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = 'Add your email address.'; form.querySelector('input[name="email"]').focus(); return; }
    button.disabled = true;
    status.textContent = 'Sending…';
    const ok = await requestUpdates({ name, email, installer });
    button.disabled = false;
    if (!ok) { status.textContent = 'That did not go through. Try again in a moment.'; return; }
    thank(name);
  });
}

/**
 * "Continue with Google" on the updates card, when the site has a Google client
 * ID. Google's script is loaded only when the card first opens, and never for
 * a browser that asked not to be counted (Do Not Track, Global Privacy Control,
 * or counting turned off). If it does not load or draw its button within a few
 * seconds (blocked, or third-party sign-in turned off), the button stays hidden
 * and the typed fields are all there is. Only Google's signed credential is
 * sent; the database asks Google whose it is.
 * @returns {() => void} call when the card opens
 */
function googleButton(card, installer, thank, status) {
  const clientId = globalThis.AT_REACH?.analytics?.google;
  const box = card.querySelector('[data-google]');
  if (!clientId || !box || !analyticsAllowed()) return () => {};
  let started = false;
  const firstName = (credential) => {
    try { return JSON.parse(atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).given_name ?? ''; } catch { return ''; }
  };
  return () => {
    if (started) return;
    started = true;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    const giveUp = setTimeout(() => { box.hidden = true; }, 5000);
    script.onerror = () => { clearTimeout(giveUp); box.hidden = true; };
    script.onload = () => {
      const id = globalThis.google?.accounts?.id;
      if (!id) return;
      id.initialize({
        client_id: clientId,
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_button: true,
        callback: async ({ credential }) => {
          status.textContent = 'Sending…';
          const ok = await requestUpdatesWithGoogle({ credential, installer: installer() });
          if (ok) { status.textContent = ''; thank(firstName(credential)); }
          else status.textContent = 'Google sign-in did not go through. Type your name and email instead.';
        },
      });
      const target = box.querySelector('[data-google-button]');
      id.renderButton(target, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: Math.min(320, target.clientWidth || 300) });
      // Shown once Google has drawn its button.
      const drawn = () => { if (target.childElementCount) { clearTimeout(giveUp); box.hidden = false; return true; } return false; };
      if (!drawn()) new MutationObserver((_, o) => { if (drawn()) o.disconnect(); }).observe(target, { childList: true, subtree: true });
    };
    document.head.append(script);
  };
}

offerDownload();
updatesOffer();
countClicks();
countReach();
feedbackForm();
track('pageview');
