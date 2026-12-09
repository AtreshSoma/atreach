/**
 * A split-flap display, the kind a departures board is made of.
 *
 * `flapLine(length)` is one line of character cells. Setting its text turns
 * each cell that differs through a letter or two and onto the new one, top
 * half falling, bottom half following, the way the real thing clatters over.
 * The cells are decoration: whoever builds a line gives assistive technology
 * the same words as ordinary text beside it.
 *
 * Each turn is two short Web Animations on transforms, so the browser can run
 * them off the main thread; a board changing a few hundred cells at once
 * costs no layout. A reader who prefers reduced motion, a tab in the
 * background, or a browser without the API simply gets the new text.
 */
import { h, prefersReducedMotion } from './dom.js';

/** What a cell passes through on its way to a new character. */
const DRUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
/** One half-turn, in milliseconds. A full change of character is two of these. */
const HALF = 62;

const FALL = [{ transform: 'perspective(5em) rotateX(0deg)' }, { transform: 'perspective(5em) rotateX(-90deg)' }];
const LAND = [{ transform: 'perspective(5em) rotateX(90deg)' }, { transform: 'perspective(5em) rotateX(0deg)' }];

const still = () => prefersReducedMotion() || document.hidden || typeof Element.prototype.animate !== 'function';

function cell() {
  const top = h('span', { class: 'ex-flap-t' });
  const bottom = h('span', { class: 'ex-flap-b' });
  const fall = h('span', { class: 'ex-flap-f' });
  const land = h('span', { class: 'ex-flap-l' });
  const el = h('span', { class: 'ex-flap' }, top, bottom, fall, land);
  return { el, top, bottom, fall, land, shown: ' ', job: 0 };
}

/** Put a character on a cell at once, with no turn. */
function place(c, ch) {
  c.job += 1;
  c.shown = ch;
  c.top.textContent = ch;
  c.bottom.textContent = ch;
  c.el.classList.toggle('is-blank', ch === ' ');
}

/** Turn one cell from what it shows to `ch`: the old top falls away, the new bottom lands. */
async function turn(c, ch, job) {
  c.fall.textContent = c.shown;
  c.land.textContent = ch;
  c.top.textContent = ch;
  c.el.classList.toggle('is-blank', false);
  const falling = c.fall.animate(FALL, { duration: HALF, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
  const landing = c.land.animate(LAND, { duration: HALF, delay: HALF, easing: 'cubic-bezier(0,.55,.45,1)', fill: 'both' });
  try { await landing.finished; } catch { /* cancelled by a newer change */ }
  falling.cancel();
  landing.cancel();
  if (c.job !== job) return false;
  c.shown = ch;
  c.bottom.textContent = ch;
  c.el.classList.toggle('is-blank', ch === ' ');
  return true;
}

async function run(c, ch, wait, spins) {
  c.job += 1;
  const job = c.job;
  if (wait) await new Promise((done) => { setTimeout(done, wait); });
  for (let i = 0; i < spins && c.job === job; i += 1) {
    if (!(await turn(c, DRUM[Math.floor(Math.random() * DRUM.length)], job))) return;
  }
  if (c.job === job) await turn(c, ch, job);
}

/**
 * One line of `length` cells.
 *
 * @returns {{ el: HTMLElement, text: () => string, set: (text: string, options?: { instant?: boolean, delay?: number, stagger?: number }) => void }}
 */
export function flapLine(length, { className = '' } = {}) {
  const cells = Array.from({ length }, cell);
  const el = h('span', { class: `ex-flapline ${className}`.trim(), 'aria-hidden': 'true' }, cells.map((c) => c.el));
  let current = '';
  function set(text, { instant = false, delay = 0, stagger = 14 } = {}) {
    current = String(text ?? '');
    const chars = current.toUpperCase().padEnd(length, ' ').slice(0, length);
    const now = instant || still();
    cells.forEach((c, i) => {
      const ch = chars[i];
      if (now) { place(c, ch); return; }
      if (c.shown === ch) { c.job += 1; return; }
      // A blank needs no drum roll; a letter passes through one or two others first.
      run(c, ch, delay + i * stagger, ch === ' ' ? 0 : 1 + (i % 2));
    });
  }
  set('', { instant: true });
  return { el, text: () => current, set };
}
