/**
 * Explore At Reach: boot and in-page navigation.
 *
 * Routes live in the hash so a link can point at one section:
 *   #/overview            the Product Overview
 *   #/overview/<stage>    one scene of the Overview (discover, score, ...)
 * Any other hash opens the Overview.
 */
import { renderOverview } from './overview.js';
import { ON_SITE, prefersReducedMotion } from './dom.js';
import { glideTo, pauseMotion, recastFlash, sceneLanding, startMotion, stopMotion } from './motion.js';
import { startPointer } from './pointer.js';
import { startPolish } from './polish.js';

const VIEWS = ['overview'];
const $ = (id) => document.getElementById(id);

const views = { overview: $('viewOverview') };
const switches = [...document.querySelectorAll('[data-view]')];
let currentView = null;

/* ───────────────────────── theme ───────────────────────── */

function currentTheme() {
  return document.documentElement.dataset.theme
    || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

function syncThemeControl() {
  const label = `Switch to ${currentTheme() === 'light' ? 'dark' : 'light'} theme`;
  for (const button of document.querySelectorAll('.theme-toggle')) {
    button.setAttribute('aria-label', label);
    button.title = label;
    button.dataset.showing = currentTheme();
  }
}

function toggleTheme() {
  const next = currentTheme() === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('jobagent-theme', next); } catch { /* the choice lasts for this visit only */ }
  syncThemeControl();
}

/* ───────────────────────── routing ───────────────────────── */

function parseHash() {
  const [, view = 'overview', part = null] = location.hash.match(/^#\/([a-z]+)(?:\/([a-z-]+))?$/) ?? [];
  return { view: VIEWS.includes(view) ? view : 'overview', part };
}

/**
 * Sections draw themselves in when they are first scrolled to. They are fully
 * visible without this (the default styles are the finished state), so a
 * browser with no IntersectionObserver, or a reader who prefers reduced
 * motion, simply sees the page.
 */
function watchReveals(root) {
  const targets = [...root.querySelectorAll('[data-reveal]')];
  if (typeof IntersectionObserver !== 'function') return;
  document.documentElement.dataset.reveals = 'on';
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.reveal = 'in';
      // Components with a move of their own (the score's count, the resume's
      // reorder) start it from this event, so it happens where it can be seen.
      entry.target.dispatchEvent(new CustomEvent('ex:reveal'));
      seen.unobserve(entry.target);
      // Once played, a reveal is retired, so hiding and showing a view (switching
      // pages) does not replay the animations keyed on it.
      setTimeout(() => { entry.target.dataset.reveal = 'done'; }, 3200);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  for (const el of targets) seen.observe(el);
}

/**
 * The header and the chapter rail take the ground of whatever is under them,
 * so each reads as part of the sheet it lies on and never as a slab of its
 * own colour (explore.css, scenes.css). For each, a one-pixel line across its
 * middle is watched: the section crossing that line gives it its ground.
 * Sections overlap while one sheet slides over another, so the one in front
 * (the later one) wins. A section with no ground of its own is on the page's
 * paper, and so is the footer. The header also learns whether that section is
 * a held chapter sheet, where its veil is not needed.
 */
let groundWatches = [];
function followGround(el, line, root, onFront = () => {}) {
  // On the website its own sections stand round the chapters (the hero before them; download,
  // FAQ and the note after), so all of them are put in page order: the later one is in front.
  const parts = [...root.querySelectorAll(':scope > .ex-chapter'), ...document.querySelectorAll('[data-site-section]'), document.querySelector('.ex-foot')]
    .filter(Boolean)
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  // A chapter sheet carries its ground on the sheet, not on the runway round it.
  const groundOf = (part) => part.dataset.ground ?? part.querySelector(':scope > .ex-plate')?.dataset.ground ?? '';
  const under = new Set();
  const watch = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) under.add(entry.target);
      else under.delete(entry.target);
    }
    const front = parts.findLast((part) => under.has(part));
    const ground = front ? groundOf(front) : '';
    if (ground) el.dataset.ground = ground;
    else delete el.dataset.ground;
    onFront(front);
  }, { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px` });
  for (const part of parts) watch.observe(part);
  return watch;
}
function watchGround(root) {
  if (typeof IntersectionObserver !== 'function') return;
  for (const watch of groundWatches) watch.disconnect();
  const header = document.querySelector('.ex-top');
  const box = header.getBoundingClientRect();
  groundWatches = [followGround(header, Math.round(box.top + box.height / 2), root, (front) => {
    header.toggleAttribute('data-sheet', Boolean(front?.classList.contains('ex-sheet-chapter')));
  })];
  const rail = root.querySelector('.ex-rail');
  if (rail?.offsetHeight) {
    const bottom = parseFloat(getComputedStyle(rail).bottom) || 20;
    groundWatches.push(followGround(rail, Math.round(window.innerHeight - bottom - rail.offsetHeight / 2), root));
  }
}

/** Show the view a link asked for (the Overview is the only one now). */
function navigate(state, options) {
  const order = (v) => VIEWS.indexOf(v);
  if (!currentView || state.view === currentView || typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    show(state, options);
    return;
  }
  const root = document.documentElement;
  root.dataset.vt = order(state.view) > order(currentView) ? 'forward' : 'back';
  const t = document.startViewTransition(() => show(state, options));
  t.finished.finally(() => { delete root.dataset.vt; });
}

function show({ view, part }, { fromLink = false } = {}) {
  currentView = view;
  for (const [name, el] of Object.entries(views)) el.hidden = name !== view;
  for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  // Named `page`, not `view`: `[data-view]` is how the two nav buttons are found.
  document.documentElement.dataset.page = view;
  // The Overview opens on ink, so the header starts there; watchGround keeps it on whatever
  // ground is under it from then on. On the website the page opens on its own hero, and
  // the header's markup already carries that sheet's ground.
  const top = document.querySelector('.ex-top');
  if (view !== 'overview') delete top.dataset.ground;
  else if (!ON_SITE) top.dataset.ground = 'ink';
  if (!ON_SITE) document.title = 'Explore At Reach';
  // The Overview's choreography measures the laid-out page, so it runs only
  // while the Overview is on screen, and starts before any jump to a section.
  if (view === 'overview') startMotion(views.overview);
  else stopMotion();
  // Measured once the layout the motion mode chose is in place (the rail exists only in a held layout).
  if (view === 'overview') watchGround(views.overview);
  else for (const watch of groundWatches.splice(0)) watch.disconnect();

  const prefix = 'station';
  const target = part ? $(`${prefix}-${part}`) : null;
  if (target) {
    // A link followed inside the page glides there; opening the page on a section lands on it at once.
    scrollToTop(target, { instant: !fromLink });
    // Move focus with the jump, so the next Tab continues from the section.
    if (fromLink) $(`${prefix}-${part}-name`)?.focus({ preventScroll: true });
  } else if (fromLink) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

/**
 * Bring a section's top to the top of the window, below the header, honouring
 * the CSS scroll-padding and scroll-behavior (so it glides unless the reader
 * prefers reduced motion).
 */
function scrollToTop(el, { instant = false } = {}) {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  // A scene that holds while it plays is entered a little way in, with its first moment under way.
  const top = Math.max(0, sceneLanding(el) ?? el.getBoundingClientRect().top + window.scrollY - pad);
  // Where the wheel is being eased, the jump is eased the same way; otherwise the browser does it.
  if (!glideTo(top, { instant })) window.scrollTo({ top, behavior: instant ? 'instant' : 'auto' });
}

function go(view) {
  const now = parseHash();
  if (now.view === view && !now.part) return;
  location.hash = `#/${view}`;
}

/* ───────────────────────── boot ───────────────────────── */

// Picking another person to follow rebuilds the chapters in place. The
// choreography is paused around the swap (the page keeps its layout, so the
// reader keeps their place) and started again on the new pictures.
const announce = document.createElement('p');
announce.className = 'sr-only';
announce.setAttribute('role', 'status');
document.body.append(announce);
renderOverview(views.overview, {
  beforeRecast: () => { if (currentView === 'overview') pauseMotion(); },
  onRecast: (persona, sections) => {
    if (currentView === 'overview') {
      startMotion(views.overview);
      watchGround(views.overview);
      recastFlash(sections);
    }
    announce.textContent = `Now following ${/^[aeiou]/i.test(persona.who) ? 'an' : 'a'} ${persona.who.toLowerCase()}: ${persona.job.title} at ${persona.job.company}.`;
  },
});
watchReveals(views.overview);
startPointer(views.overview);

// The watched line is measured from the window, so it is set again when the window changes size.
let groundTimer = 0;
window.addEventListener('resize', () => { clearTimeout(groundTimer); groundTimer = setTimeout(() => { if (currentView === 'overview') watchGround(views.overview); }, 200); });

for (const button of switches) button.addEventListener('click', () => go(button.dataset.view));
for (const button of document.querySelectorAll('.theme-toggle')) button.addEventListener('click', toggleTheme);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncThemeControl);
// Only the page's own routes (#/...). A plain anchor (#download on the website) is left to the browser.
window.addEventListener('hashchange', () => { if (!location.hash || location.hash.startsWith('#/')) navigate(parseHash(), { fromLink: true }); });

// The header floats (explore.css). Its veil is down at the top of the page and
// up once the page has moved; a marker at the top of the document says which,
// with no scroll listener.
if (typeof IntersectionObserver === 'function') {
  const marker = document.createElement('span');
  marker.className = 'ex-top-sentinel';
  marker.setAttribute('aria-hidden', 'true');
  document.body.prepend(marker);
  new IntersectionObserver(([entry]) => document.documentElement.toggleAttribute('data-scrolled', !entry.isIntersecting)).observe(marker);
}

syncThemeControl();
show(parseHash());
startPolish(views.overview);
// A link straight to one section is measured before the typeface has loaded,
// and the text reflows when it arrives. Align it again then, unless the
// reader has already scrolled somewhere of their own.
// On the website a plain anchor (#download) is landed the same way: the browser's
// own jump happens before the story is built, and the eased scroll would undo it.
{
  const { part } = parseHash();
  const anchor = ON_SITE && /^#[a-z][\w-]*$/i.test(location.hash) ? location.hash.slice(1) : null;
  const find = () => (part ? $(`station-${part}`) : anchor ? document.getElementById(anchor) : null);
  if (anchor && find()) scrollToTop(find(), { instant: true });
  const landed = window.scrollY;
  if (part || anchor) {
    document.fonts?.ready.then(() => {
      const target = find();
      if (target && Math.abs(window.scrollY - landed) < 2) scrollToTop(target, { instant: true });
    });
  }
}
document.documentElement.dataset.ready = 'true';
// The headline and the board clatter in on load (motion.js); the route near
// the end of the page sets off when it is first scrolled to (overview.js).
const still = prefersReducedMotion();
// The entrance is played once, so it is switched off once it has run.
setTimeout(() => { document.documentElement.dataset.intro = 'done'; }, still ? 0 : 2400);
