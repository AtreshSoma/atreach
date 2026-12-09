/** The privacy page's switch: turn visit counting off (or back on) in this browser. */
import { isOptedOut, setOptOut } from './analytics.js';

const box = document.querySelector('[data-optout]');
const button = document.querySelector('[data-optout-button]');
const status = document.querySelector('[data-optout-status]');
const state = document.querySelector('[data-analytics-state]');
const nav = navigator;

if (!globalThis.AT_REACH?.analytics) {
  if (state) state.insertAdjacentText('afterbegin', 'Counting is not switched on for this site at the moment. ');
} else if (box && button) {
  const signal = nav.globalPrivacyControl === true || nav.doNotTrack === '1';
  const render = () => {
    const off = isOptedOut();
    button.textContent = off ? 'Turn counting back on in this browser' : 'Turn off counting in this browser';
    status.textContent = signal ? 'Your browser asks sites not to track it, so nothing is recorded either way.' : (off ? 'Counting is off in this browser.' : 'Counting is on in this browser.');
  };
  button.addEventListener('click', () => { setOptOut(!isOptedOut()); render(); });
  box.hidden = false;
  render();
}
