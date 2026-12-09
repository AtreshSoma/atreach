/**
 * Reusable pieces of the Explore page.
 */
import { h } from './dom.js';
import { STATUS } from './content-overview.js';

/** A status badge. The word carries the meaning; the colour only reinforces it. */
export function statusBadge(status) {
  const meta = STATUS[status];
  if (!meta) return null;
  return h('span', { class: `ex-status ex-status-${status}`, title: meta.note, text: meta.label });
}
