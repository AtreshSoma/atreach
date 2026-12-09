/**
 * Whose search the Overview follows.
 *
 * The chapters show one illustrative person's posting going through the line.
 * The reader can pick another person (the cast board, or the picker on any
 * chapter), and every picture follows. The choice is remembered for the next
 * visit in this browser only; a browser that refuses storage simply starts
 * with the default each time.
 */
import { DEFAULT_PERSONA, PERSONAS } from './content-overview.js';
import { PERSONA_SCORES } from './example-scores.js';

const KEY = 'jobagent-explore-persona';
const listeners = new Set();

/** The persona with this id, or the default one. */
export function personaOf(id) {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS.find((p) => p.id === DEFAULT_PERSONA);
}

function load() {
  try { return personaOf(localStorage.getItem(KEY)).id; } catch { return DEFAULT_PERSONA; }
}

let current = load();

/** The person being followed now. */
export function currentPersona() {
  return personaOf(current);
}

/** Their posting's example score and tier. */
export function personaScore(persona = currentPersona()) {
  return PERSONA_SCORES[persona.id];
}

/** Follow someone else. Listeners are told once, after the change. */
export function setPersona(id) {
  const next = personaOf(id).id;
  if (next === current) return;
  current = next;
  try { localStorage.setItem(KEY, next); } catch { /* remembered for this visit only */ }
  for (const fn of listeners) fn(personaOf(next));
}

/** Be told when the person changes. Returns the function that stops it. */
export function onPersona(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
