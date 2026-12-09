/**
 * The Product Overview, told in the order a first-time reader needs it:
 *
 *   1. the claim, on a departures board with a morning of postings under it,
 *      and the line the page then follows: Discover, Match, Tailor, Apply, Track
 *   2. the problem: the desk every job hunt ends up with, then cleared
 *   3. every profession: the reader picks whose search to follow
 *   4. five chapter sheets that person's posting passes through, with the
 *      two signals only a person can clear between them
 *   5. what At Reach never does
 *   6. the whole line, run by the reader's own hand
 *   7. what it is made of, and where its postings come from
 *   8. the register of what is built, and the next step
 *
 * A chapter rail (pinned layout only) shows where the reader is on the line.
 * Picking another person rebuilds the chapters in place (`recast`): the page
 * keeps its length and the reader keeps their place.
 */
import { h, icon, ON_SITE, prefersReducedMotion } from './dom.js';
import { buildRoute, LINE_OF } from './journey.js';
import { buildScenes, cast, heroBoard, hood, never, problem } from './scenes.js';
import { GATES, HERO, JOURNEY } from './content-overview.js';
import { onPersona } from './persona.js';

/**
 * The line under the board: the five stages in order, with the two signals
 * where they fall. It is the page's contents and the product's promise in one
 * row, and each stage is the way in to its chapter. The chapter rail that
 * rides along later is this same line, drawn small.
 */
function heroLine() {
  const items = [];
  for (const stage of JOURNEY) {
    items.push(h('li', { class: 'ex-hl-stop', dataset: { line: LINE_OF[stage.id] } },
      h('a', { href: `#/overview/${stage.id}` }, h('span', { class: 'ex-hl-dot', 'aria-hidden': 'true' }), h('span', { class: 'ex-hl-name', text: stage.name }))));
    const gate = GATES.find((g) => g.after === stage.id);
    if (gate) items.push(h('li', { class: 'ex-hl-signal' }, h('span', { class: 'ex-hl-lamp', 'aria-hidden': 'true' }), h('span', { class: 'ex-hl-name', text: gate.label })));
  }
  return h('nav', { class: 'ex-hero-line', 'aria-label': HERO.line }, h('ol', {}, items));
}

/**
 * The opening: the headline on a departures board, with a morning of
 * postings turning over under it. The board runs only while it is on screen.
 */
function hero(board) {
  const section = h('section', { class: 'ex-chapter ex-hero ex-band', 'aria-labelledby': 'heroTitle', dataset: { ground: 'ink' } },
    h('div', { class: 'ex-hero-top' },
      board.title,
      board.more,
      h('div', { class: 'ex-hero-foot' },
        h('p', { class: 'ex-lede', text: HERO.lede }),
        // On the website the downloads are on the screen above, so the one call here is to follow a posting.
        h('div', { class: 'ex-actions' },
          h('a', { class: 'ex-btn ex-btn-solid', href: '#/overview/cast' }, HERO.primary, icon('arrow', { size: 16 }))))),
    board.el,
    heroLine());
  section.addEventListener('ex:intro', () => board.intro());
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver((entries) => board.setVisible(entries.some((e) => e.isIntersecting)), { rootMargin: '0px 0px -20% 0px' }).observe(board.el);
  }
  return section;
}

/**
 * The chapter rail: the line itself, as a small pill at the foot of the
 * window while the chapters play. Each station is a link to its chapter; the
 * two signals sit between them. motion.js moves the fill and marks the
 * chapter in view.
 */
function rail() {
  const items = [];
  for (const stage of JOURNEY) {
    items.push(h('li', { class: 'ex-rail-stop', dataset: { stop: stage.id, line: LINE_OF[stage.id] } },
      h('a', { href: `#/overview/${stage.id}`, 'aria-label': stage.name }, h('span', { class: 'ex-rail-dot', 'aria-hidden': 'true' }))));
    if (GATES.some((g) => g.after === stage.id)) items.push(h('li', { class: 'ex-rail-signal', 'aria-hidden': 'true' }));
  }
  // Its ground is set by main.js to that of the sheet it lies on.
  return h('nav', { class: 'ex-rail', 'aria-label': 'Chapters' },
    h('span', { class: 'ex-rail-now', 'aria-hidden': 'true' }),
    h('div', { class: 'ex-rail-line' }, h('span', { class: 'ex-rail-fill', 'aria-hidden': 'true' }), h('ol', {}, items)));
}

/** The whole line, once more, run by the reader: the posting waits at each signal for their click. */
function runIt(route) {
  const section = h('section', { class: 'ex-chapter ex-run ex-band', id: 'run', 'aria-labelledby': 'runTitle', dataset: { ground: 'night' } },
    h('div', { class: 'ex-run-head' },
      h('h2', { id: 'runTitle', class: 'ex-big', tabindex: '-1', text: 'Now you drive.' }),
      h('p', { class: 'ex-lede', text: 'The posting you followed runs the whole line again. It moves on its own until it reaches a signal. Then it waits for you, exactly as it does in the dashboard.' })),
    h('div', { class: 'ex-platform' }, route.root));
  // It sets off when it is first seen, not while the reader is still at the top.
  if (typeof IntersectionObserver === 'function') {
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      setTimeout(() => route.start(), prefersReducedMotion() ? 0 : 450);
    }, { rootMargin: '0px 0px -25% 0px' });
    seen.observe(route.root);
  } else {
    route.start();
  }
  return section;
}

/** The last chapter. In the app it points at the dashboard; on the website, at the download. */
const CLOSING = ON_SITE
  ? {
    sub: ' It runs on your own computer.',
    lede: 'Whatever your work is, the search can do its own retyping now. Your jobs, your resume and your history stay on your machine.',
    next: ['Download At Reach for macOS or Windows.', 'Press Find jobs.', 'Approve the packets you like.'],
    action: { href: '#download', text: 'Download At Reach' },
  }
  : {
    sub: ' It is already running on this computer.',
    lede: 'Whatever your work is, the search can do its own retyping now. Nothing on this page was fetched from the internet.',
    next: ['Open the dashboard.', 'Press Find jobs.', 'Approve the packets you like.'],
    action: { href: '/', text: 'Open dashboard' },
  };

function closing() {
  return h('section', { class: 'ex-chapter ex-close ex-band', 'aria-labelledby': 'closeTitle', dataset: { reveal: '', ground: 'signal' } },
    h('h2', { id: 'closeTitle', class: 'ex-close-title' }, 'Take back your evenings.', h('span', { class: 'ex-close-sub', text: CLOSING.sub })),
    h('div', { class: 'ex-close-side' },
      h('p', { class: 'ex-lede', text: CLOSING.lede }),
      h('ol', { class: 'ex-next' }, CLOSING.next.map((text) => h('li', { text }))),
      h('div', { class: 'ex-actions' },
        h('a', { class: 'ex-btn ex-btn-solid', href: CLOSING.action.href, ...(ON_SITE ? { dataset: { download: 'closing' } } : {}) }, CLOSING.action.text, icon('arrow', { size: 16 })))));
}
/**
 * Build the whole Overview into `root`.
 *
 * `onRecast(persona, sections)` is called after the chapters have been
 * rebuilt for another person, so the caller can restart what watches them.
 * It is given the new chapter sections.
 */
export function renderOverview(root, { onRecast = () => {}, beforeRecast = () => {} } = {}) {
  const route = buildRoute();
  const board = heroBoard();
  root.replaceChildren(
    hero(board),
    problem(),
    cast(),
    ...buildScenes(),
    never(),
    runIt(route),
    hood(),
    closing(),
    rail());

  onPersona((persona) => {
    // Whatever has focus inside a chapter (the picker that was just used) is
    // found again by id in the rebuilt one.
    const focused = document.activeElement?.closest?.('.ex-sheet-chapter') ? document.activeElement.id : null;
    beforeRecast();
    const old = [...root.querySelectorAll('.ex-sheet-chapter')];
    const fresh = buildScenes(persona);
    old.forEach((section, i) => section.replaceWith(fresh[i]));
    board.recast(persona);
    route.recast(persona);
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
    onRecast(persona, fresh);
  });
  return route;
}
