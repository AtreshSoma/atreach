/**
 * Explore At Reach: finish.
 *
 * A light layer of craft over the Overview's choreography (motion.js), kept
 * apart from it so the story's own motion is never changed by it:
 *
 *   headings   every statement rises word by word out of its own mask as it
 *              is scrolled to, once.
 *   hero       a low light follows the pointer across the board, and the
 *              headline and the board drift apart a few pixels with it.
 *
 * Each costs nothing while the page scrolls: the reveals are one-off
 * transforms and the light moves only with the pointer. (The progress
 * hairline is pure CSS, driven by the scroll itself: polish.css.) Nothing here carries meaning, every word stays ordinary
 * text, and a reader who prefers reduced motion gets none of it.
 */
import { prefersReducedMotion } from './dom.js';

const gsap = globalThis.gsap;
const ScrollTrigger = globalThis.ScrollTrigger;
const FINE = '(hover: hover) and (pointer: fine)';

const fine = () => typeof matchMedia === 'function' && matchMedia(FINE).matches;

/* ───────────────────────── headings ───────────────────────── */

/** The statements that rise out of their masks. The headline and the signals have motion of their own. */
const SPLIT = '.ex-big, .ex-say, .ex-never-word, .ex-close-title, .ex-scene-claim, .ex-cast-pick-title, .ex-foot-line, .ex-hood-title';

/**
 * Wrap each word of `el`'s text in a mask and a mover. The text stays in the
 * document as ordinary words with their spaces, so it reads, copies and is
 * found exactly as before.
 */
function split(el) {
  if (el.dataset.split) return [];
  el.dataset.split = '';
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const movers = [];
  for (const node of nodes) {
    const parts = node.textContent.split(/(\s+)/);
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (!part.trim()) { frag.append(part); continue; }
      const mask = document.createElement('span');
      mask.className = 'ex-sw';
      const inner = document.createElement('span');
      inner.className = 'ex-sw-in';
      inner.textContent = part;
      mask.append(inner);
      frag.append(mask);
      movers.push(inner);
    }
    node.replaceWith(frag);
  }
  return movers;
}

function headings(root) {
  for (const el of root.querySelectorAll(SPLIT)) {
    const words = split(el);
    if (!words.length) continue;
    gsap.set(words, { yPercent: 115, rotate: 3 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.05, ease: 'power4.out', stagger: 0.055, overwrite: true }),
    });
  }
}

/* ───────────────────────── hero ───────────────────────── */

function hero(root) {
  const section = root.querySelector('.ex-hero');
  if (!section || !fine()) return;
  const title = section.querySelector('.ex-hero-title');
  const board = section.querySelector('.ex-dep');
  const tx = gsap.quickTo(title, 'x', { duration: 1.1, ease: 'power3.out' });
  const ty = gsap.quickTo(title, 'y', { duration: 1.1, ease: 'power3.out' });
  const bx = gsap.quickTo(board, 'x', { duration: 1.4, ease: 'power3.out' });
  const by = gsap.quickTo(board, 'y', { duration: 1.4, ease: 'power3.out' });
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = section.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width;
    const py = (event.clientY - box.top) / box.height;
    section.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
    section.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);
    section.dataset.lit = '';
    // The headline and the board drift apart: the near thing moves with the hand, the far one against it.
    tx((px - 0.5) * 14); ty((py - 0.5) * 8);
    bx((0.5 - px) * 10); by((0.5 - py) * 6);
  }, { passive: true });
  section.addEventListener('pointerleave', () => { delete section.dataset.lit; tx(0); ty(0); bx(0); by(0); });
}

/**
 * Start the finish for the Overview, once. Call after the Overview is built
 * and its own choreography has started.
 */
let started = false;
export function startPolish(root) {
  if (started || !gsap || !ScrollTrigger || prefersReducedMotion()) return;
  started = true;
  gsap.registerPlugin(ScrollTrigger);
  headings(root);
  headings(document.querySelector('.ex-foot'));
  hero(root);
}
