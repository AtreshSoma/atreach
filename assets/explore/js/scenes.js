/**
 * The chapters of the Product Overview that are pictures: the departures
 * board under the headline, the problem's desk, the five chapter sheets the
 * example posting passes through, the two signals only a person can clear,
 * what At Reach never does, and the privacy promise.
 *
 * Everything here builds the FINISHED picture: the list already sorted, the
 * score already counted, the form already filled. That is what a reader with
 * reduced motion, a phone, or no script animation sees. The choreography that
 * plays each picture from its "before" to this state lives in motion.js and
 * only ever animates toward what is built here.
 *
 * The pictures are built from the illustrative data in content-overview.js,
 * and every score on the page is an example score (example-scores.js).
 */
import { h, icon, marked, ON_SITE, prefersReducedMotion, svg } from './dom.js';
import { flapLine } from './flap.js';
import { statusBadge } from './ui.js';
import { LINE_OF } from './journey.js';
import {
  JOURNEY, GATES, PROBLEM, HOOD, HERO, HERO_BOARD, BOARD_OUTCOMES, BOUNDARIES, CAST, PERSONAS, TITLE_VERDICTS,
  TRACK_DEMO, TRACK_STAGES, FEEDERS,
} from './content-overview.js';
import { BOARD_SCORES, PRESETS, PRESET_SCORES, TIERS } from './example-scores.js';
import { currentPersona, onPersona, personaScore, setPersona } from './persona.js';

/** The ground each chapter sheet is played on (tokens.css, Grounds). */
export const GROUND_OF = Object.freeze({ discover: 'night', score: 'ivory', tailor: 'forest', fill: 'mist', track: 'plum' });

const slug = (text) => String(text).toLowerCase().replace(/\s+/g, '-');
const two = (n) => String(n).padStart(2, '0');
const article = (word) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/** Each word in its own span, so a statement can be lit word by word. Spaces stay real text. */
function words(text) {
  return String(text).split(' ').flatMap((word, index) => [index ? ' ' : null, h('span', { class: 'ex-w', text: word })]);
}

/** An illustrative picture with its caption. */
function figure(className, children, caption = 'Illustrative example') {
  return h('figure', { class: `ex-demo ${className}` }, children, h('figcaption', { class: 'ex-demo-cap', text: caption }));
}

/* ───────────────────────── hero: the departures board ───────────────────────── */

/** How many cells each column of the board has. */
export const BOARD_COLS = Object.freeze({ via: 10, role: 25, employer: 16, fit: 2, status: 13 });
/** Cells in a line of the headline: its longest line, "All the work." */
const TITLE_CELLS = 13;
const BOARD_ROWS = 7;
/** How long each change of the board is left to be read, in milliseconds. */
const BEAT_MS = 2100;

/** What one row of the board prints: the posting, its fit, and what became of it. */
function boardEntry(row) {
  const p = row.persona ? PERSONAS.find((x) => x.id === row.persona) : null;
  const base = { via: row.via ?? p.job.source, role: row.role ?? p.job.title, employer: row.employer ?? p.job.company, persona: row.persona ?? null, title: p?.job.title ?? row.role };
  if (row.outcome) return { ...base, fit: '', status: BOARD_OUTCOMES[row.outcome], tone: 'aside' };
  const result = p ? personaScore(p) : BOARD_SCORES[row.role];
  return { ...base, fit: String(result.total), status: result.tier, tone: slug(result.tier) };
}

const oursEntry = (persona) => boardEntry(HERO_BOARD.find((row) => row.persona === persona.id));

function boardSummary(persona) {
  const result = personaScore(persona);
  return `A departures board of example job postings. At the top is the one this page follows: ${persona.job.title} at ${persona.job.company}, fit ${result.total} out of 100, ${result.tier}. Under it, other postings arrive and are scored, merged with their copies, or set aside with a reason.`;
}

/**
 * The hero's two displays: the headline, set in flaps, and the board of
 * postings under it. Built showing the finished picture (the headline, and a
 * full board with the followed posting at the top). `intro` clatters it all
 * in from blank; after that the board changes a row at a time and the
 * headline turns through the three places its rule applies, until the reader
 * pauses it, scrolls away or leaves the tab.
 */
export function heroBoard(persona = currentPersona()) {
  const titleLines = [flapLine(TITLE_CELLS, { className: 'ex-hero-flap' }), flapLine(TITLE_CELLS, { className: 'ex-hero-flap ex-hero-call' })];
  // On the website the page's own hero holds the one h1, and the story opens on the second screen.
  const title = h(ON_SITE ? 'h2' : 'h1', { id: 'heroTitle', class: 'ex-hero-title' },
    h('span', { class: 'sr-only', text: HERO.lines[0].join(' ') }), titleLines.map((line) => line.el));
  let pair = 0;
  const showPair = (index, options) => { pair = index % HERO.lines.length; titleLines.forEach((line, k) => line.set(HERO.lines[pair][k], { stagger: 38, ...options })); };

  const rows = Array.from({ length: BOARD_ROWS }, (_, i) => {
    const lines = Object.fromEntries(Object.entries(BOARD_COLS).map(([key, n]) => [key, flapLine(n, { className: `ex-dep-col ex-dep-${key}` })]));
    return { lines, entry: null, timer: 0, el: h('li', { class: `ex-dep-row${i ? '' : ' is-ours'}` }, Object.values(lines).map((line) => line.el)) };
  });
  /** A row that follows one of the people can be picked: it becomes the posting the page follows. */
  const pickable = (row) => Boolean(row.entry?.persona) && row.entry.persona !== followed.id;
  function show(row, entry, { instant = false, delay = 0 } = {}) {
    row.entry = entry;
    row.el.dataset.title = entry.title;
    row.el.toggleAttribute('data-pick', pickable(row));
    for (const key of ['via', 'role', 'employer']) row.lines[key].set(entry[key], { instant, delay });
    // The verdict lands once the posting has been read.
    const verdict = () => { row.el.dataset.tone = entry.tone; row.lines.fit.set(entry.fit, { instant }); row.lines.status.set(entry.status, { instant, delay: instant ? 0 : 120 }); };
    clearTimeout(row.timer);
    if (instant) verdict(); else { row.lines.fit.set('', {}); row.lines.status.set('', {}); row.timer = setTimeout(verdict, delay + 700); }
  }

  let followed = persona;
  let cursor = 0;
  let slot = 0;
  const pool = () => HERO_BOARD.filter((row) => row.persona !== followed.id);
  /** The next posting in the pool that is not already on the board. */
  function nextEntry() {
    const list = pool();
    for (let tries = 0; tries < list.length; tries += 1) {
      const entry = boardEntry(list[cursor % list.length]);
      cursor += 1;
      if (!rows.some((row) => row.entry && row.entry.role === entry.role && row.entry.employer === entry.employer)) return entry;
    }
    return boardEntry(list[cursor % list.length]);
  }
  function fill(options) {
    cursor = 0;
    for (const row of rows) row.entry = null;
    show(rows[0], oursEntry(followed), options);
    rows.slice(1).forEach((row, i) => show(row, nextEntry(), { ...options, delay: (options?.delay ?? 0) + (i + 1) * 140 }));
  }

  const summary = h('p', { class: 'sr-only', text: boardSummary(persona) });
  const more = h('p', { class: 'sr-only', text: `${HERO.lines.slice(1).map((line) => line.join(' ')).join(' ')}` });
  const pause = h('button', { type: 'button', class: 'ex-dep-pause', onClick: () => { paused = !paused; pause.textContent = paused ? 'Resume the board' : 'Pause the board'; sync(); } }, 'Pause the board');
  /*
   * Under a pointer the board holds still, so the row being read is not turned
   * over mid-sentence, and a posting that follows one of the people can be
   * clicked to follow it down the page. The board is a picture (the summary
   * above says what it shows) and the same choice is a labelled control in the
   * next section, so this is an extra for the hand that is already there.
   */
  const list = h('ol', { class: 'ex-dep-rows' }, rows.map((row) => row.el));
  list.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') { hovering = true; sync(); } });
  list.addEventListener('pointerleave', () => { hovering = false; sync(); });
  list.addEventListener('click', (event) => {
    const row = rows.find((r) => r.el.contains(event.target));
    if (row && pickable(row)) setPersona(row.entry.persona);
  });
  const el = h('div', { class: 'ex-dep' },
    summary,
    h('div', { class: 'ex-dep-board', 'aria-hidden': 'true' },
      h('div', { class: 'ex-dep-head' }, Object.entries(HERO.columns).map(([key, text]) => h('span', { class: `ex-dep-col ex-dep-${key}`, style: `--n:${BOARD_COLS[key]}`, text }))),
      list),
    h('p', { class: 'ex-dep-foot' }, h('span', { class: 'ex-dep-note' }, HERO.note, ' ', h('span', { class: 'ex-dep-pick', text: HERO.pick })), pause));

  let paused = false;
  let hovering = false;
  let visible = true;
  let timer = 0;
  let beat = 0;
  function step() {
    beat += 1;
    // Every third beat the headline turns to its next pair; between, one row of the board changes.
    if (beat % 3 === 0) { showPair(pair + 1); return; }
    slot = (slot % (BOARD_ROWS - 1)) + 1;
    show(rows[slot], nextEntry());
  }
  function sync() {
    clearInterval(timer);
    timer = 0;
    if (!paused && !hovering && visible && !document.hidden && !prefersReducedMotion()) timer = setInterval(step, BEAT_MS);
  }
  document.addEventListener('visibilitychange', sync);

  showPair(0, { instant: true });
  fill({ instant: true });

  return {
    title,
    more,
    el,
    /** Clatter the headline and the board in from blank. */
    intro() {
      titleLines.forEach((line) => line.set('', { instant: true }));
      for (const row of rows) for (const line of Object.values(row.lines)) line.set('', { instant: true });
      showPair(0, { delay: 240 });
      fill({ delay: 900 });
      sync();
    },
    /** The board runs only while it can be seen. */
    setVisible(on) { visible = on; sync(); },
    /** Follow someone else: their posting turns over onto the top row. */
    recast(next) {
      followed = next;
      summary.textContent = boardSummary(next);
      show(rows[0], oursEntry(next));
      for (const row of rows) row.el.toggleAttribute('data-pick', pickable(row));
      // If their posting was further down the board, that row moves on.
      rows.slice(1).filter((row) => row.entry?.persona === next.id).forEach((row) => show(row, nextEntry(), { delay: 300 }));
    },
  };
}

/* ───────────────────────── every profession ───────────────────────── */

/** A chip for each person, pressed for the one being followed. Shared by the cast board. */
function personaChips(onPick) {
  const buttons = PERSONAS.map((p) => h('button', {
    type: 'button', class: 'ex-chip ex-person', 'aria-pressed': String(p.id === currentPersona().id), dataset: { persona: p.id },
    onClick: () => onPick(p.id),
  }, p.label));
  const sync = (persona) => { for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.persona === persona.id)); };
  return { buttons, sync };
}

/**
 * The picker on a chapter's corner: a plain select, so it works with every
 * keyboard and screen reader, and so changing the person never moves the
 * reader from the chapter they are reading.
 */
function followPicker(sceneId) {
  const id = `follow-${sceneId}`;
  const select = h('select', { id, class: 'ex-follow-select', onChange: (event) => setPersona(event.target.value) },
    PERSONAS.map((p) => h('option', { value: p.id, selected: p.id === currentPersona().id }, p.who)));
  return h('span', { class: 'ex-follow' },
    h('label', { for: id, class: 'ex-follow-label', text: 'Following' }),
    h('span', { class: 'ex-follow-box' }, select));
}

/**
 * "Whatever you do for a living": a reel of professions the taxonomy knows,
 * three facts from the code, and the board where picking a person shows,
 * row by row, what the first gate of discovery does with ten titles for them.
 * The pick is the person every chapter below then follows.
 */
export function cast() {
  const rows = CAST.board.map((title, i) => {
    const badge = h('span', { class: 'ex-verdict' });
    const el = h('li', { class: 'ex-cast-row', dataset: { i: String(i) } }, h('span', { class: 'ex-cast-title', text: title }), badge);
    return { el, badge, i };
  });
  const list = h('ol', { class: 'ex-cast-board' }, rows.map((r) => r.el));
  const summary = h('p', { class: 'ex-cast-summary', role: 'status' });
  const order = { accept: 0, defer: 1, reject: 2 };

  function paint(persona, { animate = false } = {}) {
    const verdicts = TITLE_VERDICTS[persona.id];
    // FLIP: where each row is now, then where it lands, then a move between the two.
    const before = new Map(rows.map((r) => [r.el, r.el.getBoundingClientRect().top]));
    const sorted = [...rows].sort((a, b) => order[verdicts[a.i]] - order[verdicts[b.i]] || a.i - b.i);
    for (const r of rows) {
      const v = verdicts[r.i];
      r.el.dataset.verdict = v;
      r.badge.textContent = CAST.verdicts[v].label;
    }
    list.append(...sorted.map((r) => r.el));
    const count = (v) => verdicts.filter((x) => x === v).length;
    summary.textContent = `For ${article(persona.who)} ${persona.who.toLowerCase()}: ${count('accept')} in your field, ${count('defer')} to judge on the description, ${count('reject')} clearly another field.`;
    if (!animate || prefersReducedMotion()) return;
    sorted.forEach((r, k) => {
      const dy = before.get(r.el) - r.el.getBoundingClientRect().top;
      if (!dy || typeof r.el.animate !== 'function') return;
      r.el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration: 560, delay: k * 18, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
  }

  const chips = personaChips((id) => setPersona(id));
  const hook = h('p', { class: 'ex-cast-hook' });
  const paintHook = (persona) => {
    hook.replaceChildren(h('span', { class: 'ex-cast-hook-who', text: persona.who }), ' ', h('span', { text: persona.hook }));
  };
  paint(currentPersona());
  paintHook(currentPersona());
  onPersona((persona) => { chips.sync(persona); paint(persona, { animate: true }); paintHook(persona); });

  const reel = h('div', { class: 'ex-reel', 'aria-hidden': 'true' }, CAST.reel.map((line, k) => h('p', { class: 'ex-reel-line', dataset: { dir: k % 2 ? 'right' : 'left' } },
    // Twice over, so the line can drift without running out.
    [...line, ...line].map((role) => h('span', { class: 'ex-reel-role', text: role })))));

  return h('section', { class: 'ex-chapter ex-cast', id: 'station-cast', 'aria-labelledby': 'station-cast-name' },
    h('div', { class: 'ex-cast-head' },
      h('h2', { class: 'ex-big ex-cast-title-big', id: 'station-cast-name', tabindex: '-1', text: CAST.title }),
      h('p', { class: 'ex-lede', text: CAST.lede })),
    reel,
    h('div', { class: 'ex-cast-stage' },
      h('div', { class: 'ex-cast-pick' },
        h('h3', { class: 'ex-cast-pick-title', id: 'castPick', text: CAST.pick }),
        h('div', { class: 'ex-chips ex-people', role: 'group', 'aria-labelledby': 'castPick' }, chips.buttons),
        hook,
        h('a', { class: 'ex-btn ex-btn-solid', href: '#/overview/discover' }, 'Follow this search', icon('arrow', { size: 16 })),
        h('ul', { class: 'ex-cast-facts' }, CAST.facts.map((fact) => h('li', {},
          h('span', { class: 'ex-cast-figure', text: fact.figure }), h('span', { class: 'ex-cast-fact', text: fact.text }))))),
      h('figure', { class: 'ex-demo ex-cast-fig' },
        h('div', { class: 'ex-cast-board-head' },
          h('p', { class: 'ex-cast-board-title', text: CAST.boardTitle }),
          h('p', { class: 'ex-cast-board-lede', text: CAST.boardLede })),
        list,
        summary,
        h('ul', { class: 'ex-cast-legend' }, Object.entries(CAST.verdicts).map(([v, meta]) => h('li', { dataset: { verdict: v } },
          h('span', { class: 'ex-verdict', text: meta.label }), h('span', { text: meta.note })))),
        h('figcaption', { class: 'ex-demo-cap', text: CAST.note }))));
}

/* ───────────────────────── the problem ───────────────────────── */

/**
 * The desk: one piece of evidence for each confession. Too many tabs, the
 * form that asks for the resume and then asks for it again, the resume's
 * midnight file names, and the tracker nobody kept up. Decoration: the lines
 * beside it say the same thing in words.
 */
function pile() {
  const { tabs, form, files, tracker } = PROBLEM.pile;
  const item = (i, name, children) => h('div', { class: `ex-pile-item ex-pile-${name}`, dataset: { pile: String(i) } }, children);
  // The evidence is paper and screens: light things on the dark desk, whatever the theme.
  return h('div', { class: 'ex-pile', 'aria-hidden': 'true', dataset: { ground: 'mist' } },
    item(0, 'tabs', [
      h('div', { class: 'ex-tabstrip' }, tabs.map((text, i) => h('span', { class: `ex-tab${i === 1 ? ' is-on' : ''}`, text }))),
      h('div', { class: 'ex-tabpage' }, h('span'), h('span'), h('span'))]),
    item(1, 'form', [
      h('p', { class: 'ex-pile-cap', text: form.title }),
      h('p', { class: 'ex-pile-done' }, icon('check', { size: 14 }), form.done),
      h('p', { class: 'ex-pile-ask', text: form.ask }),
      h('div', { class: 'ex-pile-fields' }, form.fields.map((label) => h('span', { class: 'ex-pile-field' }, h('span', { text: label }), h('span', { class: 'ex-pile-input' }))))]),
    item(2, 'files', files.map(([name, when]) => h('p', { class: 'ex-pile-file' },
      h('span', { class: 'ex-pile-doc' }), h('span', { class: 'ex-pile-name', text: name }), h('span', { class: 'ex-pile-when', text: when })))),
    item(3, 'tracker', [
      h('p', { class: 'ex-pile-cap', text: tracker.name }),
      h('div', { class: 'ex-pile-grid' }, [tracker.head, ...tracker.rows].flatMap((row, r) => row.map((text) => h('span', { class: `ex-pile-cell${r ? '' : ' is-head'}`, text }))))]));
}

export function problem() {
  return h('section', { class: 'ex-chapter ex-problem ex-band', id: 'why', 'aria-labelledby': 'whyTitle', dataset: { ground: 'ink' } },
    h('div', { class: 'ex-problem-run' }, h('div', { class: 'ex-problem-stage' },
      h('div', { class: 'ex-problem-words' },
        h('h2', { class: 'ex-say', id: 'whyTitle', tabindex: '-1', text: PROBLEM.title }),
        h('ol', { class: 'ex-confess' }, PROBLEM.lines.map((text, i) => h('li', { class: 'ex-confess-line', dataset: { pile: String(i) }, text })))),
      pile(),
      h('p', { class: 'ex-turn' }, PROBLEM.turn.map((line, i) => h('span', { class: `ex-turn-line${i ? ' ex-turn-call' : ''}` }, words(line)))))),
    h('div', { class: 'ex-problem-after' },
      h('ol', { class: 'ex-contrast', 'aria-label': 'Three ways to look for work' }, PROBLEM.contrast.map((row) => h('li', { class: row.ours ? 'is-ours' : null },
        h('span', { class: 'ex-contrast-who', text: row.who }), ' ',
        h('span', { class: 'ex-contrast-what', text: row.what })))),
      h('p', { class: 'ex-problem-who', text: PROBLEM.who })));
}

/* ───────────────────────── the chapter sheet ───────────────────────── */

/**
 * One chapter: a sheet that holds while its picture plays, then is covered by
 * the next. The stage carries the ground; the section is only its runway.
 * `layout` names the composition: split has the words on the left, split-flip
 * on the right.
 */
function scene(stage, index, layout, picture) {
  const beats = h('ol', { class: 'ex-beats' }, stage.beats.map((beat, i) => h('li', { class: 'ex-beat', dataset: { beat: String(i) } },
    h('span', { class: 'ex-beat-name' }, h('span', { class: 'ex-beat-n', 'aria-hidden': 'true', text: two(i + 1) }), beat.name, beat.status ? [' ', statusBadge(beat.status)] : null),
    h('span', { class: 'ex-beat-text', text: beat.text }))));
  return h('section', {
    class: `ex-chapter ex-scene ex-sheet-chapter ex-scene-${stage.id}`, id: `station-${stage.id}`, 'aria-labelledby': `station-${stage.id}-name`,
    dataset: { line: LINE_OF[stage.id], layout, scene: stage.id },
  }, h('div', { class: 'ex-scene-stage ex-plate', dataset: { ground: GROUND_OF[stage.id] } },
    // The sheet's corner: the chapter's name, where it falls, and the one fact it proves.
    h('div', { class: 'ex-chrome' },
      h('h2', { class: 'ex-scene-name', id: `station-${stage.id}-name`, tabindex: '-1' }, h('span', { class: 'ex-scene-dot', 'aria-hidden': 'true' }), stage.name),
      h('span', { class: 'ex-chrome-at' }, h('span', { class: 'ex-chrome-n', text: two(index + 1) }), h('span', { class: 'ex-chrome-of', text: ` of ${two(JOURNEY.length)}` })),
      h('span', { class: 'ex-chrome-fact', text: stage.fact }),
      followPicker(stage.id)),
    h('div', { class: 'ex-scene-inner' },
      h('header', { class: 'ex-scene-head' },
        h('p', { class: 'ex-scene-claim', text: stage.title }),
        h('p', { class: 'ex-scene-body', text: stage.body })),
      h('div', { class: 'ex-scene-notes' },
        beats,
        h('p', { class: 'ex-yours' }, h('span', { class: 'ex-yours-label', text: 'Stays yours' }), stage.yours),
        // What else belongs to this stage.
        h('p', { class: 'ex-also' }, h('span', { class: 'ex-also-label', text: 'Also here' }), stage.also.join(', '))),
      h('div', { class: 'ex-scene-pic' }, picture)),
    // How far this chapter has played, drawn as the line it runs on.
    h('span', { class: 'ex-scene-rail', 'aria-hidden': 'true' }),
    // The shade that falls on a sheet as the next one covers it.
    h('span', { class: 'ex-shade', 'aria-hidden': 'true' })));
}

/**
 * A gate between two chapters: a red sheet with a black signal head, set at
 * danger. The posting runs up the line and waits short of it. Nothing on the
 * line moves past this point until a person lets it.
 */
function gate(g, index, persona) {
  const after = JOURNEY.find((s) => s.id === g.after);
  const id = `signal-${g.after}`;
  return h('section', {
    class: 'ex-chapter ex-gate ex-sheet-chapter', id, 'aria-labelledby': `${id}-title`,
    dataset: { line: LINE_OF[after.id], gate: g.after },
  }, h('div', { class: 'ex-gate-stage ex-plate', dataset: { ground: 'signal' } },
    h('div', { class: 'ex-chrome' },
      h('span', { class: 'ex-chrome-at' }, h('span', { class: 'ex-chrome-n', text: `Signal ${index + 1}` }), h('span', { class: 'ex-chrome-of', text: ` of ${GATES.length}` })),
      h('span', { class: 'ex-chrome-fact', text: g.fact })),
    h('div', { class: 'ex-gate-inner' },
      h('h2', { class: 'ex-gate-title', id: `${id}-title` }, words(`${g.label}.`)),
      h('div', { class: 'ex-gate-head', 'aria-hidden': 'true' },
        h('span', { class: 'ex-gate-lamp is-stop' }), h('span', { class: 'ex-gate-lamp is-clear' })),
      h('div', { class: 'ex-gate-track', 'aria-hidden': 'true' },
        h('span', { class: 'ex-gate-rail' }),
        h('span', { class: 'ex-gate-ahead' }),
        h('span', { class: 'ex-gate-stopline' }),
        h('span', { class: 'ex-gate-token' }, h('span', { class: 'ex-gate-tag', text: persona.job.title }))),
      h('p', { class: 'ex-gate-text', text: g.detail })),
    h('span', { class: 'ex-shade', 'aria-hidden': 'true' })));
}

/* ───────────────────────── 1. Discover ───────────────────────── */

function discoverScene(stage, index, persona) {
  const face = (row) => {
    const [source, ...rest] = row.meta.split(', ');
    return [
      h('span', { class: 'ex-board-src', text: source }),
      h('span', { class: 'ex-board-main' },
        h('span', { class: 'ex-board-title', text: row.title }),
        h('span', { class: 'ex-board-meta', text: `${row.company}, ${rest.join(', ')}` })),
    ];
  };
  const rows = persona.discover.map((row) => h('li', { class: `ex-board-row ex-board-${row.outcome}` },
    // The merged role first arrives as three separate postings. The two extra
    // copies are part of the animation only: the finished list has one row.
    row.outcome === 'merged' ? [1, 2].map(() => h('span', { class: 'ex-board-copy', 'aria-hidden': 'true' }, face(row))) : null,
    face(row),
    h('span', { class: 'ex-board-out', text: row.label })));
  const board = figure('ex-board', [
    h('p', { class: 'ex-feeders' }, h('span', { class: 'ex-feeders-label', text: 'Asked in one run' }),
      FEEDERS.map((name) => h('span', { class: 'ex-feeder', text: name })),
      h('span', { class: 'ex-feeder ex-feeder-more', text: 'and more' })),
    h('div', { class: 'ex-plane-wrap' }, h('ul', { class: 'ex-board-rows ex-plane' }, rows)),
  ]);
  return scene(stage, index, 'split', board);
}

/* ───────────────────────── 2. Score ───────────────────────── */

/** Posting text where {braces} mark a profile skill found in it. */
function hits(text) {
  return String(text).split(/(\{[^}]+\})/g).filter(Boolean).map((part) => (
    part.startsWith('{') ? h('strong', { class: 'ex-hit', text: part.slice(1, -1) }) : part));
}

/** The five tiers and where each begins, in the order they sit on the dial's rim. */
const TIER_BANDS = (() => {
  const t = TIERS;
  return [['Discard', 0, t.nearMiss], ['Near miss', t.nearMiss, t.queue], ['Queue', t.queue, t.apply], ['Apply', t.apply, t.priority], ['Priority', t.priority, 100]];
})();

/**
 * The score as an instrument: a three-quarter dial. The five tiers are bands
 * on its rim, the arc inside fills to the score, and the number is read in
 * the middle. `--at` is the score; motion.js plays `--reveal` from 0 to 1.
 */
function scoreDial(number, tier) {
  // Three quarters of a circle about (100, 100), from lower left over the top to lower right.
  const rim = 'M34.9 165.1A92 92 0 1 1 165.1 165.1';
  const arc = 'M43.4 156.6A80 80 0 1 1 156.6 156.6';
  const art = svg('svg', { class: 'ex-dial-svg', viewBox: '0 0 200 200', 'aria-hidden': 'true', focusable: 'false' },
    TIER_BANDS.map(([name, from, to]) => svg('path', {
      d: rim, pathLength: 100, class: `ex-dial-band ex-dial-${slug(name)}`, style: `stroke-dasharray:${to - from - 0.9}px 200px;stroke-dashoffset:${-from - 0.45}px`,
    })),
    svg('path', { d: arc, pathLength: 100, class: 'ex-dial-track' }),
    svg('path', { d: arc, pathLength: 100, class: 'ex-dial-fill' }),
    svg('g', { class: 'ex-dial-hand' }, svg('circle', { cx: 43.4, cy: 156.6, r: 6.5 })));
  const key = h('ol', { class: 'ex-dial-key', 'aria-label': 'The five tiers, lowest first' }, TIER_BANDS.map(([name, from]) => h('li', { class: `ex-dial-${slug(name)}`, dataset: { from: String(from) } },
    h('span', { class: 'ex-dial-chip', 'aria-hidden': 'true' }), name, h('span', { class: 'ex-dial-from', text: from ? `${from}+` : '' }))));
  const el = h('div', { class: 'ex-dial' }, art, h('div', { class: 'ex-dial-read' }, number, h('span', { class: 'ex-score-of', text: 'out of 100' }), tier));
  const set = (total) => {
    el.style.setProperty('--at', String(total));
    for (const [i, li] of [...key.children].entries()) li.classList.toggle('is-current', total >= TIER_BANDS[i][1] && (total < TIER_BANDS[i][2] || TIER_BANDS[i][2] === 100));
  };
  return { el, key, set };
}

function scoreScene(stage, index, persona) {
  const number = h('span', { class: 'ex-score-num' });
  const tier = h('span', { class: 'ex-tier' });
  const note = h('p', { class: 'ex-score-note', role: 'status' });
  const other = h('p', { class: 'ex-posting-other' });
  const dial = scoreDial(number, tier);
  const buttons = PRESETS.map((preset) => h('button', {
    type: 'button', class: 'ex-chip', 'aria-pressed': 'false', dataset: { preset: preset.id },
    onClick: () => show(preset),
  }, preset.name));

  const card = figure('ex-scorecard', [
    h('div', { class: 'ex-posting' },
      h('p', { class: 'ex-posting-title', text: persona.job.title }),
      h('p', { class: 'ex-posting-co', text: `${persona.job.company}, ${persona.job.location}` }),
      h('div', { class: 'ex-posting-text' },
        h('p', {}, h('span', { class: 'ex-posting-label', text: 'Requirements' }), hits(persona.score.requires)),
        h('p', {}, h('span', { class: 'ex-posting-label', text: 'Nice to have' }), hits(persona.score.prefers))),
      other),
    h('div', { class: 'ex-score-main' }, dial.el, dial.key, note),
    h('div', { class: 'ex-score-presets' },
      h('span', { class: 'ex-score-presets-label', id: 'scorePresets', text: 'Try a different posting' }),
      h('div', { class: 'ex-chips', role: 'group', 'aria-labelledby': 'scorePresets' }, buttons)),
  ], 'Illustrative example');

  function show(preset) {
    // The first preset is the followed person's own posting; the others are
    // the same general cases for everyone, each showing one rule at work.
    const result = preset.id === PRESETS[0].id ? personaScore(persona) : PRESET_SCORES[preset.id];
    // motion.js counts to `data-total` while the scene plays; a choice made
    // here is shown at once, and takes the picture out of the scrub's hands.
    number.dataset.total = String(result.total);
    number.textContent = String(result.total);
    delete card.dataset.scrub;
    card.dataset.preset = preset.id;
    tier.textContent = result.tier;
    tier.className = `ex-tier ex-tier-${slug(result.tier)}`;
    note.textContent = result.held
      ? `Scored as ${result.rawTier}, held in Queue. ${result.heldReason}`
      : 'Every point has a reason you can read on the job.';
    note.classList.toggle('is-held', Boolean(result.held));
    other.textContent = preset.id === PRESETS[0].id ? '' : `Another ${persona.who.toLowerCase()} posting: ${preset.name.toLowerCase()}.`;
    dial.set(result.total);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.preset === preset.id));
  }
  show(PRESETS[0]);

  return scene(stage, index, 'split-flip', card);
}

/* ───────────────────────── 3. Tailor ───────────────────────── */

function tailorScene(stage, index, persona) {
  const ordinal = ['1st', '2nd', '3rd', '4th'];
  const demo = persona.tailor;
  const master = demo.bullets;
  const tailored = [...master].sort((a, b) => a.rank - b.rank);
  const sheet = (title, list, { strong }) => h('div', { class: `ex-sheet${strong ? ' ex-sheet-tailored' : ' ex-sheet-master'}` },
    h('p', { class: 'ex-sheet-tab' }, title, strong ? null : h('span', { class: 'ex-sheet-lock' }, icon('lock', { size: 13 }), 'Read-only')),
    h('p', { class: 'ex-sheet-role', text: demo.role }),
    h('ul', { class: 'ex-sheet-bullets' }, list.map((b) => {
      const was = master.indexOf(b);
      const now = list.indexOf(b);
      return h('li', { class: 'ex-sheet-bullet', dataset: { bullet: b.id, was: String(was) } },
        h('span', { class: 'ex-sheet-text' }, marked(b.text, { strong })),
        strong && was !== now ? h('span', { class: 'ex-sheet-moved', text: `was ${ordinal[was]}` }) : null);
    })),
    h('p', { class: 'ex-sheet-skills' }, h('span', { class: 'ex-sheet-label', text: 'Skills' }),
      (strong ? demo.skills.tailored : demo.skills.master).join(', ')));

  const spread = figure('ex-spread', [
    h('p', { class: 'ex-wanted' }, h('span', { class: 'ex-wanted-label', text: 'The posting asks for' }),
      demo.wanted.map((term) => h('span', { class: `ex-want${term === demo.gap ? ' is-gap' : ''}`, text: term }))),
    h('div', { class: 'ex-sheets' },
      sheet('Master resume', master, { strong: false }),
      sheet('Tailored for this job', tailored, { strong: true })),
    h('p', { class: 'ex-gap' }, icon('note', { size: 16 }),
      h('span', {}, h('strong', { text: demo.gap }), ' is in the posting and not in this resume. It is reported as a gap and never added.')),
  ], 'Illustrative example. The same four bullets on both sheets, in a different order.');

  // Pointing at a bullet shows where the same sentence sits on the other sheet.
  spread.addEventListener('pointerover', (event) => {
    const id = event.target.closest?.('[data-bullet]')?.dataset.bullet;
    for (const el of spread.querySelectorAll('[data-bullet]')) el.classList.toggle('is-linked', Boolean(id) && el.dataset.bullet === id);
  });
  spread.addEventListener('pointerleave', () => { for (const el of spread.querySelectorAll('.is-linked')) el.classList.remove('is-linked'); });

  return scene(stage, index, 'split', spread);
}

/* ───────────────────────── 4. Fill ───────────────────────── */

function fillScene(stage, index, persona) {
  const form = figure('ex-formfig', h('div', { class: 'ex-window' },
    h('p', { class: 'ex-window-bar' },
      h('span', { class: 'ex-window-url', text: `${persona.job.company} application, on ${persona.job.source}` }),
      h('span', { class: 'ex-window-note', text: 'In a browser window you can watch' })),
    h('div', { class: 'ex-form' },
      h('span', { class: 'ex-scanline', 'aria-hidden': 'true' }),
      persona.fill.map((field) => h('div', { class: `ex-field ex-field-${field.state}` },
        h('span', { class: 'ex-field-label', text: field.label }),
        // What the field was recognised as gives way to where its answer comes from.
        h('span', { class: 'ex-field-tag' },
          h('span', { class: 'ex-field-kind', 'aria-hidden': 'true', text: field.kind }),
          h('span', { class: 'ex-field-from', text: field.from })),
        h('span', { class: 'ex-field-box' }, field.state === 'ask'
          ? h('span', { class: 'ex-field-ask', text: 'Left for you' })
          : [h('span', { class: 'ex-field-value', text: field.value }), h('span', { class: 'ex-field-ok' }, icon('check', { size: 15, label: 'Checked after typing' }))]))),
      h('div', { class: 'ex-halt' },
        h('span', { class: 'ex-halt-text' }, h('span', { class: 'ex-band-lamp', 'aria-hidden': 'true' }), 'At Reach stops here'),
        h('span', { class: 'ex-halt-button', text: 'Submit application' }),
        h('span', { class: 'ex-halt-yours', text: 'Your click' })))));
  return scene(stage, index, 'split-flip', form);
}

/* ───────────────────────── 5. Track ───────────────────────── */

function trackScene(stage, index, persona) {
  const { names, to } = TRACK_STAGES;
  const app = h('div', { class: 'ex-app' },
    h('span', { class: 'ex-app-title', text: persona.job.title }),
    h('span', { class: 'ex-app-co', text: persona.job.company }),
    h('span', { class: 'ex-app-chip', text: 'Follow-up due Thu' }));
  const board = h('ol', { class: 'ex-stages', 'aria-label': 'Outcome' }, names.map((text, i) => h('li', {
    class: `ex-stage${i === to ? ' is-current' : i < to ? ' is-past' : ''}`, 'aria-current': i === to ? 'step' : null,
  }, h('span', { class: 'ex-stage-name', text }), h('span', { class: 'ex-stage-slot' }, i === to ? app : null))));
  const history = h('ol', { class: 'ex-history' }, TRACK_DEMO.map((event) => h('li', { class: 'ex-event', dataset: { beat: String(event.beat) } },
    h('span', { class: 'ex-event-when', text: event.when }),
    h('span', { class: 'ex-event-what' }, event.beat === 1 ? [icon('mail', { size: 15 }), ' '] : null, event.what),
    h('span', { class: `ex-event-who${event.who === 'You' ? ' is-you' : ''}`, text: event.who }))));
  // The opening's board again, one line of it: this application's status, turning over when you confirm.
  const status = flapLine(Math.max(...names.map((n) => n.length)), { className: 'ex-track-flap' });
  status.set(names[to], { instant: true });
  const sign = h('p', { class: 'ex-track-sign' }, h('span', { class: 'ex-track-sign-label', text: 'Status' }), h('span', { class: 'sr-only', text: names[to] }), status.el);
  sign.exFlap = { line: status, from: names[to - 1], to: names[to] };
  return scene(stage, index, 'split', figure('ex-trackfig', [sign, board, history]));
}

const BUILDERS = { discover: discoverScene, score: scoreScene, tailor: tailorScene, fill: fillScene, track: trackScene };

/**
 * The five chapters in order, with a signal after Tailor and after Fill, all
 * following one person. Built again, whole, when the reader picks another.
 */
export function buildScenes(persona = currentPersona()) {
  const sections = [];
  JOURNEY.forEach((stage, index) => {
    sections.push(BUILDERS[stage.id](stage, index, persona));
    const g = GATES.find((x) => x.after === stage.id);
    if (g) sections.push(gate(g, GATES.indexOf(g), persona));
  });
  return sections;
}

/* ───────────────────────── never ───────────────────────── */

/** What At Reach will not do, set as large as the claims it answers. */
export function never() {
  return h('section', { class: 'ex-chapter ex-never', id: 'boundaries', 'aria-labelledby': 'neverTitle', dataset: { ground: 'ink' } },
    h('div', { class: 'ex-never-inner' },
      h('div', { class: 'ex-never-side' },
        h('h2', { id: 'neverTitle', class: 'ex-never-word', tabindex: '-1', text: 'Never.' }),
        h('p', { class: 'ex-never-lede', text: 'What At Reach will not do. These are rules, not settings you could switch off by accident.' })),
      h('ul', { class: 'ex-never-list' }, BOUNDARIES.never.map((text) => {
        const [first, ...rest] = text.split('. ');
        return h('li', {}, h('span', { class: 'ex-never-rule', text: rest.length ? `${first}.` : first }),
          rest.length ? h('span', { class: 'ex-never-more', text: rest.join('. ') }) : null);
      })),
      h('div', { class: 'ex-does' },
        h('h3', { class: 'ex-h3', text: 'What it does on its own' }),
        h('ul', { class: 'ex-does-list' }, BOUNDARIES.does.map((text) => h('li', {}, icon('check', { size: 16 }), h('span', { text })))))));
}

/* ───────────────────────── your machine ───────────────────────── */

/** The privacy promise, said once. */
export function hood() {
  return h('section', { class: 'ex-chapter ex-hood ex-band', id: 'hood', 'aria-labelledby': 'hoodTitle', dataset: { ground: 'blueprint' } },
    h('div', { class: 'ex-hood-head' },
      h('h2', { class: 'ex-big ex-hood-title', id: 'hoodTitle', tabindex: '-1', text: HOOD.title }),
      h('div', { class: 'ex-hood-side' }, h('p', { class: 'ex-lede', text: HOOD.body }))));
}
