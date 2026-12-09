/**
 * Explore At Reach: what answers the pointer.
 *
 * Two small things, both for a mouse or trackpad only, and neither for a
 * reader who asked for reduced motion:
 *
 *   magnets  a main action leans a few pixels toward the pointer that is over
 *            it, and its arrow a little further, then settles back.
 *   lean     the picture on a held chapter sheet tips a degree or two toward
 *            the pointer, so the sheet reads as an object with depth.
 *
 * Nothing here carries meaning and nothing depends on it: a touch screen and
 * a keyboard get the same page without it. Both follow the pointer through a
 * short ease (a fraction of the remaining distance each frame), so the move
 * has weight and can change direction mid-way without a jump. Both listen on
 * the Overview's root, so they keep working when the chapters are rebuilt for
 * another person.
 *
 * Positions are written straight to the element (`translate`, `transform`),
 * never through an inherited custom property, so a frame restyles one element.
 * `translate` is its own property: it adds to the press scale a button already
 * has instead of replacing it.
 */
const FINE = '(hover: hover) and (pointer: fine)';
const STILL = '(prefers-reduced-motion: reduce)';

/** How far a main action follows the pointer: a share of the offset from its centre, capped in pixels. */
const PULL = 0.24;
const PULL_MAX = 7;
/** The most a picture tips, in degrees. */
const LEAN_MAX = 1.7;

const clamp = (n, max) => Math.max(-max, Math.min(max, n));

/** One frame loop for everything that is still moving; it stops itself when all of it has settled. */
const moving = new Set();
let frame = 0;
function tick() {
  frame = 0;
  for (const item of moving) {
    if (item.step()) moving.delete(item);
  }
  if (moving.size) frame = requestAnimationFrame(tick);
}
function run(item) {
  moving.add(item);
  if (!frame) frame = requestAnimationFrame(tick);
}

/* ───────────────────────── magnets ───────────────────────── */

function magnets(root) {
  const items = new WeakMap();
  const itemFor = (el) => {
    let item = items.get(el);
    if (item) return item;
    const arrow = el.querySelector('.ex-ic-arrow');
    item = {
      x: 0, y: 0, tx: 0, ty: 0,
      step() {
        this.x += (this.tx - this.x) * 0.2;
        this.y += (this.ty - this.y) * 0.2;
        const rest = !this.tx && !this.ty && Math.abs(this.x) < 0.05 && Math.abs(this.y) < 0.05;
        if (rest || !el.isConnected) {
          this.x = 0; this.y = 0;
          el.style.removeProperty('translate');
          arrow?.style.removeProperty('translate');
          return true;
        }
        el.style.translate = `${this.x.toFixed(2)}px ${this.y.toFixed(2)}px`;
        // The arrow runs a little ahead of its button, the way a pointer on a compass does.
        if (arrow) arrow.style.translate = `${(this.x * 0.45).toFixed(2)}px 0`;
        return false;
      },
    };
    items.set(el, item);
    return item;
  };
  let over = null;
  const release = () => {
    if (!over) return;
    const item = itemFor(over);
    item.tx = 0; item.ty = 0;
    run(item);
    over = null;
  };
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const el = event.target.closest?.('.ex-btn-solid');
    if (el !== over) release();
    if (!el) return;
    over = el;
    const box = el.getBoundingClientRect();
    const item = itemFor(el);
    // Measured from where the button rests, not from where it has been pulled to.
    item.tx = clamp((event.clientX - (box.left - item.x + box.width / 2)) * PULL, PULL_MAX);
    item.ty = clamp((event.clientY - (box.top - item.y + box.height / 2)) * PULL, PULL_MAX);
    run(item);
  }, { passive: true });
  root.addEventListener('pointerleave', release);
  // A press is a decision: the button stands still under it.
  root.addEventListener('pointerdown', release, { passive: true });
}

/* ───────────────────────── lean ───────────────────────── */

function lean(root) {
  const html = document.documentElement;
  const items = new WeakMap();
  const itemFor = (pic) => {
    let item = items.get(pic);
    if (item) return item;
    item = {
      rx: 0, ry: 0, tx: 0, ty: 0,
      step() {
        this.rx += (this.tx - this.rx) * 0.08;
        this.ry += (this.ty - this.ry) * 0.08;
        const rest = !this.tx && !this.ty && Math.abs(this.rx) < 0.01 && Math.abs(this.ry) < 0.01;
        if (rest || !pic.isConnected || html.dataset.motion !== 'pinned') {
          this.rx = 0; this.ry = 0;
          pic.style.removeProperty('transform');
          return true;
        }
        pic.style.transform = `perspective(1800px) rotateX(${this.rx.toFixed(3)}deg) rotateY(${this.ry.toFixed(3)}deg)`;
        return false;
      },
    };
    items.set(pic, item);
    return item;
  };
  let over = null;
  const release = () => {
    if (!over) return;
    const item = itemFor(over);
    item.tx = 0; item.ty = 0;
    run(item);
    over = null;
  };
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || html.dataset.motion !== 'pinned') { release(); return; }
    const pic = event.target.closest?.('.ex-scene-stage')?.querySelector('.ex-scene-pic') ?? null;
    if (pic !== over) release();
    if (!pic) return;
    over = pic;
    const item = itemFor(pic);
    // A held sheet fills the window, so the window's own middle is the picture's level.
    item.ty = clamp(((event.clientX / innerWidth) - 0.5) * 2 * LEAN_MAX, LEAN_MAX);
    item.tx = clamp((0.5 - (event.clientY / innerHeight)) * 2 * LEAN_MAX * 0.7, LEAN_MAX);
    run(item);
  }, { passive: true });
  root.addEventListener('pointerleave', release);
}

/**
 * Start both, once, for the Overview. Does nothing on a touch screen or for a
 * reader who prefers reduced motion.
 */
export function startPointer(root) {
  if (typeof matchMedia !== 'function' || !matchMedia(FINE).matches || matchMedia(STILL).matches) return;
  magnets(root);
  lean(root);
}
