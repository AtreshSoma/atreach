/**
 * At Reach insights: sign in with a one-time email link (Supabase Auth; a
 * code works too when the project's email carries one), then read public.insights, which refuses anyone who is not a listed admin. The
 * session lives in sessionStorage, so closing the tab signs out. Installer
 * download totals come from GitHub's public release list.
 *
 * Every value from the server is written as text (textContent), never as HTML.
 */
const cfg = globalThis.AT_REACH?.analytics ?? null;
const repo = globalThis.AT_REACH?.repo ?? null;
const SESSION_KEY = 'ar-insights-session';
const $ = (sel) => document.querySelector(sel);
const fmt = new Intl.NumberFormat();

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'text') node.textContent = String(v);
    else if (k === 'class') node.className = v;
    else node.setAttribute(k, String(v));
  }
  for (const c of children.flat()) if (c !== null && c !== undefined) node.append(c instanceof Node ? c : String(c));
  return node;
}

function show(view) {
  for (const section of document.querySelectorAll('[data-view]')) section.hidden = section.dataset.view !== view;
  $('[data-signout]').hidden = view !== 'data';
}

/* ───────── auth ───────── */

// A legacy anon key is a JWT and goes in Authorization too; a publishable key goes in apikey alone.
const headers = (token) => {
  const bearer = token ?? (/^eyJ/.test(cfg.key) ? cfg.key : null);
  return { 'content-type': 'application/json', apikey: cfg.key, ...(bearer ? { authorization: `Bearer ${bearer}` } : {}) };
};

function readSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
    return s && s.access_token && s.expires_at * 1000 > Date.now() + 30_000 ? s : null;
  } catch { return null; }
}
function saveSession(body) {
  const session = { access_token: body.access_token, expires_at: Math.floor(Date.now() / 1000) + Number(body.expires_in || 3600) };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

/** A magic link lands here with the token in the address's fragment; take it and clear the address. */
function sessionFromLink() {
  const params = new URLSearchParams(location.hash.slice(1));
  if (!params.get('access_token')) return null;
  history.replaceState(null, '', location.pathname);
  return saveSession({ access_token: params.get('access_token'), expires_in: params.get('expires_in') });
}

/** A used or expired link lands here with an error instead of a token. */
function linkFailed() {
  const failed = new URLSearchParams(location.hash.slice(1)).has('error');
  if (failed) history.replaceState(null, '', location.pathname);
  return failed;
}

/** Show the sign-in form. Its handlers are attached once, by wireSignIn. */
function signIn() {
  show('signin');
}

function wireSignIn() {
  const status = $('[data-status]');
  const emailForm = $('form[data-step="email"]');
  const codeForm = $('form[data-step="code"]');
  let email = '';
  emailForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    email = String(new FormData(emailForm).get('email') ?? '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = 'Enter your email address.'; return; }
    status.textContent = 'Sending…';
    // create_user false: an email is sent only to an existing account; nobody can sign up here.
    const back = encodeURIComponent(location.origin + location.pathname);
    const res = await fetch(`${cfg.url}/auth/v1/otp?redirect_to=${back}`, { method: 'POST', headers: headers(), body: JSON.stringify({ email, create_user: false }) }).catch(() => null);
    // The same answer either way, so this form does not reveal which addresses have accounts.
    // The exception is the mail limit, which is the same for every address.
    status.textContent = !res ? 'Could not reach the sign-in service.'
      : res.status === 429 ? 'Too many sign-in emails were asked for. Use the latest one, or try again in an hour.'
        : 'If that address can sign in, an email is on its way. Open its link in this browser.';
    if (res) codeForm.hidden = false;
  });
  codeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const token = String(new FormData(codeForm).get('code') ?? '').replace(/\s/g, '');
    status.textContent = 'Checking…';
    const res = await fetch(`${cfg.url}/auth/v1/verify`, { method: 'POST', headers: headers(), body: JSON.stringify({ type: 'email', email, token }) }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    if (!res?.ok || !body.access_token) { status.textContent = 'That code did not work. Check it, or send a new one.'; return; }
    status.textContent = '';
    load(saveSession(body));
  });
}

/* ───────── data ───────── */

function tile(label, value, note) {
  return el('div', { class: 'ar-tile' }, el('span', { class: 'ar-tile-label', text: label }), el('span', { class: 'ar-tile-value', text: fmt.format(value ?? 0) }), note ? el('span', { class: 'ar-tile-note', text: note }) : null);
}

function table(caption, rows, columns, { plain = false } = {}) {
  const max = Math.max(1, ...rows.map((r) => Number(r[columns[columns.length - 1].key]) || 0));
  return el(caption ? 'section' : 'div', { class: 'ar-in-block' },
    caption ? el('h2', { text: caption }) : null,
    rows.length
      ? el('table', {},
        el('thead', {}, el('tr', {}, columns.map((c, i) => el('th', { scope: 'col', class: !plain && i === columns.length - 1 ? 'ar-num' : '', text: c.label })))),
        el('tbody', {}, rows.map((r) => el('tr', {}, columns.map((c, i) => {
          const value = r[c.key];
          if (plain || i < columns.length - 1) return el('td', { text: value ?? '' });
          const n = Number(value) || 0;
          return el('td', { class: 'ar-num' }, el('span', { class: 'ar-bar', style: `--w:${(n / max) * 100}%`, 'aria-hidden': 'true' }), fmt.format(n));
        })))))
      : el('p', { class: 'ar-small', text: 'Nothing yet.' }));
}

/** Daily visitors as single-series bars, each with a tooltip; the table beside it carries the same numbers. */
function chart(daily) {
  const box = $('[data-chart]');
  box.replaceChildren();
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const NS = 'http://www.w3.org/2000/svg';
  const w = 720; const h = 200; const pad = { l: 34, b: 22, t: 8 };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Visitors a day over ${daily.length} days, at most ${max} in one day.`);
  const plotW = w - pad.l; const plotH = h - pad.b - pad.t;
  const step = plotW / Math.max(1, daily.length);
  const barW = Math.max(2, Math.min(18, step - 2));
  for (const t of [0, Math.ceil(max / 2), max]) {
    const y = pad.t + plotH - (t / max) * plotH;
    const line = document.createElementNS(NS, 'line');
    Object.entries({ x1: pad.l, x2: w, y1: y, y2: y, class: 'ar-grid' }).forEach(([k, v]) => line.setAttribute(k, v));
    const label = document.createElementNS(NS, 'text');
    Object.entries({ x: pad.l - 6, y: y + 4, 'text-anchor': 'end', class: 'ar-axis' }).forEach(([k, v]) => label.setAttribute(k, v));
    label.textContent = String(t);
    svg.append(line, label);
  }
  daily.forEach((d, i) => {
    const bh = (d.visitors / max) * plotH;
    const x = pad.l + i * step + (step - barW) / 2;
    const hit = document.createElementNS(NS, 'g');
    hit.setAttribute('class', 'ar-bar-g');
    const title = document.createElementNS(NS, 'title');
    title.textContent = `${d.day}: ${d.visitors} visitors, ${d.pageviews} page views, ${d.downloads} download clicks`;
    const target = document.createElementNS(NS, 'rect');
    Object.entries({ x: pad.l + i * step, y: pad.t, width: step, height: plotH, class: 'ar-hit' }).forEach(([k, v]) => target.setAttribute(k, v));
    const bar = document.createElementNS(NS, 'rect');
    Object.entries({ x, y: pad.t + plotH - bh, width: barW, height: Math.max(0, bh), rx: Math.min(4, barW / 2), class: 'ar-bar-mark' }).forEach(([k, v]) => bar.setAttribute(k, v));
    hit.append(title, target, bar);
    svg.append(hit);
  });
  const first = document.createElementNS(NS, 'text');
  Object.entries({ x: pad.l, y: h - 4, class: 'ar-axis' }).forEach(([k, v]) => first.setAttribute(k, v));
  first.textContent = daily[0]?.day ?? '';
  const last = document.createElementNS(NS, 'text');
  Object.entries({ x: w, y: h - 4, 'text-anchor': 'end', class: 'ar-axis' }).forEach(([k, v]) => last.setAttribute(k, v));
  last.textContent = daily.at(-1)?.day ?? '';
  svg.append(first, last);
  box.append(svg);
  $('[data-daily-table]').replaceChildren(table('', daily, [{ key: 'day', label: 'Day' }, { key: 'pageviews', label: 'Page views' }, { key: 'downloads', label: 'Download clicks' }, { key: 'visitors', label: 'Visitors' }]));
}

async function github() {
  const boxes = [...document.querySelectorAll('[data-github]')];
  const fill = (...nodes) => { for (const box of boxes) box.replaceChildren(...nodes.map((n) => n.cloneNode(true))); };
  if (!repo) { fill(el('p', { class: 'ar-small', text: 'No repository configured.' })); return; }
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=20`, { headers: { accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(String(res.status));
    const rows = [];
    for (const r of await res.json()) {
      if (r.draft) continue;
      for (const a of r.assets ?? []) if (/\.(dmg|exe)$/i.test(a.name)) rows.push({ release: r.tag_name, file: a.name, downloads: a.download_count });
    }
    fill(rows.length
      ? table('', rows, [{ key: 'release', label: 'Release' }, { key: 'file', label: 'Installer' }, { key: 'downloads', label: 'Downloads' }])
      : el('p', { class: 'ar-small', text: 'No installer has been published yet.' }));
  } catch {
    fill(el('p', { class: 'ar-small', text: 'GitHub could not be reached just now.' }));
  }
}

async function load(session) {
  show('data');
  const status = $('[data-data-status]');
  const days = Number($('[data-days]').value);
  status.textContent = 'Loading…';
  const res = await fetch(`${cfg.url}/rest/v1/rpc/insights`, { method: 'POST', headers: headers(session.access_token), body: JSON.stringify({ p_days: days }) }).catch(() => null);
  if (res?.status === 401 || res?.status === 403) {
    sessionStorage.removeItem(SESSION_KEY);
    status.textContent = '';
    signIn();
    $('[data-status]').textContent = res.status === 403 ? 'This account is not an admin of this site.' : 'Your session ended. Sign in again.';
    return;
  }
  if (!res?.ok) { status.textContent = 'The insights could not be loaded. Try again in a moment.'; return; }
  const r = await res.json();
  status.textContent = '';
  const t = r.totals ?? {};
  $('[data-tiles]').replaceChildren(
    tile('Visitors', t.visitors, `${fmt.format(t.new_visitors ?? 0)} new · ${fmt.format(t.returning_visitors ?? 0)} returning`),
    tile('Visits', t.visits),
    tile('Page views', t.pageviews),
    tile('Download clicks', t.downloads, `by ${fmt.format(t.downloaders ?? 0)} visitor${t.downloaders === 1 ? '' : 's'}`),
    tile('Contact clicks', t.contacts),
    tile('Asked for updates', (r.signups ?? []).length, `${fmt.format(r.signups_total ?? 0)} in all`),
  );
  chart(r.daily ?? []);
  const named = (key, label = 'Visitors') => [{ key: 'name', label: 'Name' }, { key, label }];
  $('[data-tables]').replaceChildren(
    table('Referrers', r.referrers ?? [], named('visitors')),
    table('Campaigns (utm)', r.campaigns ?? [], named('visitors')),
    table('Download clicks by platform', r.downloads ?? [], [{ key: 'name', label: 'Platform' }, { key: 'version', label: 'Version' }, { key: 'clicks', label: 'Clicks' }]),
    table('Operating systems', r.systems ?? [], named('visitors')),
    table('Devices', r.devices ?? [], named('visitors')),
    table('Time zones', r.regions ?? [], named('visitors')),
    table('Languages', r.languages ?? [], named('visitors')),
    table('How far people read', r.engagement ?? [], named('visits', 'Visits')),
  );
  const when = (t) => new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  $('[data-recent]').replaceChildren(table('', (r.recent ?? []).map((v) => ({
    when: when(v.last_seen), kind: v.returning ? 'Returning' : 'New', from: v.campaign ? `${v.referrer} (${v.campaign})` : v.referrer,
    system: [v.os, v.device].filter(Boolean).join(', '), region: v.region, download: v.download ?? 'No', pageviews: v.pageviews,
  })), [{ key: 'when', label: 'Last seen' }, { key: 'kind', label: 'Visitor' }, { key: 'from', label: 'Came from' }, { key: 'system', label: 'System' },
    { key: 'region', label: 'Time zone' }, { key: 'download', label: 'Download click' }, { key: 'pageviews', label: 'Pages' }]));
  const people = r.signups ?? [];
  $('[data-signups]').replaceChildren(people.length
    ? table('', people.map((p) => ({ when: when(p.created_at), name: p.name, email: p.email, how: p.source === 'google' ? 'Google, confirmed' : 'Typed', installer: p.installer ?? '' })),
      [{ key: 'when', label: 'When' }, { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'how', label: 'How' }, { key: 'installer', label: 'Downloading' }], { plain: true })
    : el('p', { class: 'ar-small', text: 'Nobody in this period yet.' }));
  const notes = r.feedback ?? [];
  $('[data-feedback]').replaceChildren(notes.length
    ? el('ul', { class: 'ar-in-notes' }, notes.map((f) => el('li', {},
      el('p', { text: f.message }),
      el('p', { class: 'ar-small', text: [new Date(f.created_at).toLocaleString(), f.name, f.email].filter(Boolean).join(' · ') }))))
    : el('p', { class: 'ar-small', text: 'No notes in this period.' }));
  github();
}

if (!cfg) {
  show('off');
  github();
} else {
  wireSignIn();
  $('[data-signout]').addEventListener('click', () => { sessionStorage.removeItem(SESSION_KEY); location.reload(); });
  $('[data-days]').addEventListener('change', () => { const s = readSession(); if (s) load(s); else signIn(); });
  const failed = linkFailed();
  const session = sessionFromLink() ?? readSession();
  if (session) load(session);
  else { signIn(); if (failed) $('[data-status]').textContent = 'That link has expired or was already used. Ask for a new one.'; }
}
