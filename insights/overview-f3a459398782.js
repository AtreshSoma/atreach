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
  for (const section of document.querySelectorAll('[data-view]')) if (section instanceof HTMLElement) section.hidden = section.dataset.view !== view;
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

/** Compare like units. Anonymous browsers and opt-in contacts have different denominators. */
function funnel(stages) {
  const visitors = Number(stages[0]?.value) || 0;
  const signups = Number(stages[2]?.value) || 0;
  return el('div', { class: 'ar-funnel' }, stages.map((s, i) => {
    const v = Number(s.value) || 0;
    const top = i < 2 ? visitors : signups;
    const pct = top ? Math.round((v / top) * 1000) / 10 : 0;
    return el('div', { class: 'ar-funnel-step' },
      el('div', { class: 'ar-funnel-head' }, el('span', { class: 'ar-funnel-label', text: s.label }), el('strong', { text: fmt.format(v) })),
      el('div', { class: 'ar-funnel-track' }, el('div', { class: 'ar-funnel-bar', style: `--w:${Math.min(100, pct)}%`, 'aria-hidden': 'true' })),
      el('span', { class: 'ar-funnel-note', text: s.sub ?? (top ? `${pct}% of ${i === 1 ? 'visitors' : 'opt-ins'}` : 'No data') }));
  }));
}

/** The lowercased, de-duplicated emails in a list of records. */
const emailsOf = (list) => new Set((list ?? []).map((x) => String(x?.email ?? '').trim().toLowerCase()).filter(Boolean));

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
          if (plain || i < columns.length - 1) return el('td', { 'data-label': c.label }, value ?? '');
          const n = Number(value) || 0;
          return el('td', { class: 'ar-num' }, el('span', { class: 'ar-bar', style: `--w:${(n / max) * 100}%`, 'aria-hidden': 'true' }), fmt.format(n));
        })))))
      : el('p', { class: 'ar-small', text: 'Nothing yet.' }));
}

/** Daily visitors as single-series bars, each with a tooltip; the table beside it carries the same numbers. */
function chart(daily, metric) {
  const series = { visitors: 'Visitors', pageviews: 'Page views', downloads: 'Download clicks' };
  const box = $('[data-chart]');
  box.replaceChildren();
  const max = Math.max(1, ...daily.map((d) => d[metric]));
  const NS = 'http://www.w3.org/2000/svg';
  const w = Math.max(300, box.clientWidth); const h = w > 420 ? 306 : 224; const pad = { l: 44, b: 30, t: 12 };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${series[metric]} by day over ${daily.length} days (UTC)`);
  const plotW = w - pad.l; const plotH = h - pad.b - pad.t;
  const step = plotW / Math.max(1, daily.length);
  const barW = Math.min(34, step * 0.78);
  for (const t of new Set([0, Math.ceil(max / 2), max])) {
    const y = pad.t + plotH - (t / max) * plotH;
    const line = document.createElementNS(NS, 'line');
    Object.entries({ x1: pad.l, x2: w, y1: y, y2: y, class: 'ar-grid' }).forEach(([k, v]) => line.setAttribute(k, String(v)));
    const label = document.createElementNS(NS, 'text');
    Object.entries({ x: pad.l - 6, y: y + 4, 'text-anchor': 'end', class: 'ar-axis' }).forEach(([k, v]) => label.setAttribute(k, String(v)));
    label.textContent = String(t);
    svg.append(line, label);
  }
  daily.forEach((d, i) => {
    const bh = (d[metric] / max) * plotH;
    const x = pad.l + i * step + (step - barW) / 2;
    const hit = document.createElementNS(NS, 'g');
    hit.setAttribute('class', 'ar-bar-g');
    const title = document.createElementNS(NS, 'title');
    title.textContent = `${d.day}: ${d.visitors} visitors, ${d.pageviews} page views, ${d.downloads} download clicks`;
    const target = document.createElementNS(NS, 'rect');
    Object.entries({ x: pad.l + i * step, y: pad.t, width: step, height: plotH, class: 'ar-hit' }).forEach(([k, v]) => target.setAttribute(k, String(v)));
    const bar = document.createElementNS(NS, 'rect');
    Object.entries({ x, y: pad.t + plotH - bh, width: barW, height: Math.max(0, bh), rx: Math.min(4, barW / 2), class: 'ar-bar-mark' }).forEach(([k, v]) => bar.setAttribute(k, String(v)));
    hit.append(title, target, bar);
    svg.append(hit);
  });
  const first = document.createElementNS(NS, 'text');
  Object.entries({ x: pad.l, y: h - 4, class: 'ar-axis' }).forEach(([k, v]) => first.setAttribute(k, String(v)));
  first.textContent = shortDate(daily[0]?.day);
  const last = document.createElementNS(NS, 'text');
  Object.entries({ x: w, y: h - 4, 'text-anchor': 'end', class: 'ar-axis' }).forEach(([k, v]) => last.setAttribute(k, String(v)));
  last.textContent = shortDate(daily.at(-1)?.day);
  svg.append(first, last);
  box.append(svg);
  $('[data-daily-table]').replaceChildren(table('', daily, [{ key: 'day', label: 'Day' }, { key: 'pageviews', label: 'Page views' }, { key: 'downloads', label: 'Download clicks' }, { key: 'visitors', label: 'Visitors' }]));
}

async function github() {
  const boxes = [...document.querySelectorAll('[data-view]:not([hidden]) [data-github]')];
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

const shortDate = (day, year = false) => day ? new Date(day).toLocaleDateString('en-US', { year: year ? 'numeric' : undefined, month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';
const when = (t) => new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const report = $('[data-report]');
const status = $('[data-data-status]');
const note = (text) => el('p', { class: 'ar-small', text });
const heading = (text) => el('h2', { text });
const block = (...nodes) => el('section', { class: 'ar-in-block' }, ...nodes);
const choice = (label, options) => el('select', { 'aria-label': label },
  Object.entries(options).map(([value, text]) => el('option', { value, text })));
const interests = { beta: 'Beta invitation', setup: 'Setup help', updates: 'Release news' };
let section = 'overview';
let data = null;
let request = 0;
let expiry;
let observer;

function overview(r) {
  const t = r.totals ?? {};
  const daily = r.daily ?? [];
  const metric = choice('Daily metric', { visitors: 'Visitors', pageviews: 'Page views', downloads: 'Download clicks' });
  const box = el('div', { class: 'ar-chart', 'data-chart': '' });
  const follow = el('button', { type: 'button', class: 'ar-link', text: 'View people →' });
  follow.addEventListener('click', () => {
    const button = $('[data-section="people"]');
    button.click();
    if (button.offsetWidth) button.focus();
    else $('[data-mobile-report]').focus();
  });
  report.append(
    el('div', { class: 'ar-tiles' },
      tile('Visitors', t.visitors, 'Distinct browsers'),
      tile('Visits', t.visits, 'Sessions'),
      tile('Page views', t.pageviews, 'Including repeat views'),
      tile('Download clicks', t.downloads, `${fmt.format(t.downloaders ?? 0)} unique ${t.downloaders === 1 ? 'visitor' : 'visitors'}`)),
    el('div', { class: 'ar-in-summary' },
      block(el('div', { class: 'ar-in-head' }, heading('Daily activity'), metric),
        box, el('details', {}, el('summary', { text: 'Daily totals (UTC)' }), el('div', { 'data-daily-table': '' }))),
      el('section', { class: 'ar-focus' }, heading('Visitor activity & opt-ins'),
        funnel([
          { label: 'Visitors', value: t.visitors, sub: 'distinct browsers' },
          { label: 'Clicked an installer', value: t.downloaders },
          { label: r.signups_period == null && r.signups?.length === 200 ? 'Latest opt-ins' : 'Opt-ins',
            value: r.signups_period ?? r.signups?.length, sub: 'Counted separately from visits' },
          ...(r.beta_period == null ? [] : [{ label: 'Asked for the beta', value: r.beta_period }]),
        ]),
        note(`${fmt.format(t.contacts ?? 0)} contact-link ${t.contacts === 1 ? 'click' : 'clicks'} in this period.`),
        follow)),
    el('div', { class: 'ar-in-grid' },
      table('Top referrers', (r.referrers ?? []).slice(0, 5), named('visitors')),
      platformTable(r)));
  const draw = () => { if (box.isConnected) chart(daily, metric.value); };
  metric.addEventListener('change', draw);
  draw();
  observer = new ResizeObserver(draw);
  observer.observe(box);
}

const named = (key, label = 'Visitors') => [{ key: 'name', label: 'Source' }, { key, label }];
const platformTable = (r) => table('Installer clicks', r.downloads ?? [], [
  { key: 'name', label: 'Platform' }, { key: 'version', label: 'Version' }, { key: 'clicks', label: 'Clicks' }]);

function traffic(r) {
  const t = r.totals ?? {};
  report.append(note(`${fmt.format(t.new_visitors ?? 0)} new and ${fmt.format(t.returning_visitors ?? 0)} returning visitors. A browser can appear in both groups during the period.`),
    el('div', { class: 'ar-in-grid' },
      ...[['Referrers', 'referrers'], ['Campaigns', 'campaigns'], ['Operating systems', 'systems'],
        ['Devices', 'devices'], ['Time zones', 'regions'], ['Languages', 'languages']].map(([title, key]) =>
        table(title, r[key] ?? [], [{ key: 'name', label: title }, { key: 'visitors', label: 'Visitors' }])),
      table('Reading depth', r.engagement ?? [], [{ key: 'name', label: 'Section' }, { key: 'visits', label: 'Visits' }])),
    block(heading('Latest visits'), note('Up to 50 visits in your local time. These records are separate from signups.'),
      el('div', { class: 'ar-in-scroll', tabindex: 0, role: 'region', 'aria-label': 'Latest visits' }, table('', (r.recent ?? []).map((v) => ({
        when: when(v.last_seen), kind: v.returning ? 'Returning' : 'New', from: v.campaign ? `${v.referrer} (${v.campaign})` : v.referrer,
        system: [v.os, v.device].filter(Boolean).join(', '), region: v.region, download: v.download ?? '—', pageviews: v.pageviews,
      })), [{ key: 'when', label: 'Last seen' }, { key: 'kind', label: 'Visitor' }, { key: 'from', label: 'Came from' },
        { key: 'system', label: 'System' }, { key: 'region', label: 'Time zone' }, { key: 'download', label: 'Installer click' }, { key: 'pageviews', label: 'Pages' }]))));
}

function contact(email) {
  if (!email) return '—';
  const button = el('button', { type: 'button', class: 'ar-link', 'aria-expanded': 'false', text: 'Show email' });
  const value = el('span', { hidden: true });
  button.addEventListener('click', () => {
    if (!readSession()) { endSession(); return; }
    value.hidden = !value.hidden;
    value.textContent = value.hidden ? '' : email;
    button.textContent = value.hidden ? 'Show email' : 'Hide email';
    button.setAttribute('aria-expanded', String(!value.hidden));
  });
  return el('div', { class: 'ar-contact' }, value, button);
}

function people(r) {
  const rows = r.signups ?? [];
  // The other consented signal: who among these people also left feedback.
  const gaveFeedback = emailsOf((r.feedback ?? []).filter((f) => f.link_signup === true));
  const search = el('input', { type: 'search', placeholder: 'Search name or email', 'aria-label': 'Search name or email', autocomplete: 'off' });
  const filter = choice('Requested contact', { all: 'All requests', ...interests, legacy: 'Earlier signups' });
  const summary = el('p', { class: 'ar-small', role: 'status' });
  const list = el('div', { class: 'ar-people' });
  const hasTopics = r.beta_period != null || rows.some((p) => p.interest);
  report.append(block(heading('People & beta'),
    note('Only people who asked to hear from you appear here. Visitor counts use browser IDs and cannot tell you who signed up.'),
    note(hasTopics ? 'Confirm typed addresses before inviting anyone.' : 'These signups are for setup help and release news. Beta preferences are unavailable in this report.'),
    el('div', { class: 'ar-tools' }, search, hasTopics ? filter : null), summary, list));
  function update() {
    const term = search.value.trim().toLowerCase();
    const matches = rows.filter((p) => (filter.value === 'all' || (p.interest ?? 'legacy') === filter.value)
      && `${p.name} ${p.email}`.toLowerCase().includes(term));
    const period = r.signups_period ?? (rows.length === 200 ? '200+' : rows.length);
    summary.textContent = `${matches.length} shown · ${period} this period · ${r.signups_total ?? rows.length} on file`
      + (rows.length >= 200 ? '. Search covers the latest 200 requests.' : '');
    list.replaceChildren(matches.length ? table('', matches.map((p) => ({
      name: p.email && gaveFeedback.has(String(p.email).toLowerCase())
        ? el('span', { class: 'ar-has-note' }, p.name, el('span', { class: 'ar-badge', text: 'linked note' }))
        : p.name,
      contact: contact(p.email), interest: interests[p.interest] ?? 'Setup & news',
      source: p.source === 'google' ? 'Google verified email' : 'Typed · unverified',
      installer: p.installer || '—', when: when(p.created_at),
    })), [{ key: 'name', label: 'Name' }, { key: 'interest', label: 'Requested' }, { key: 'installer', label: 'Installer' },
      { key: 'source', label: 'Email status' }, { key: 'contact', label: 'Contact' }, { key: 'when', label: 'Requested on' }], { plain: true })
      : note(rows.length ? 'No matches. Try a different name or request.' : 'No requests in this period.'));
  }
  search.addEventListener('input', update);
  filter.addEventListener('change', update);
  update();
}

function render() {
  observer?.disconnect();
  report.replaceChildren();
  for (const button of document.querySelectorAll('[data-section]')) button.setAttribute('aria-pressed', String(button.getAttribute('data-section') === section));
  $('[data-mobile-report]').value = section;
  if (!data) return;
  if (section === 'overview') overview(data);
  if (section === 'people') people(data);
  if (section === 'traffic') traffic(data);
  if (section === 'downloads') {
    report.append(platformTable(data), block(heading('GitHub downloads'), note('Lifetime downloads for the latest 20 releases. The selected period applies only to site clicks. Neither count confirms installation.'),
      el('div', { 'data-github': '' }, note('Loading…'))));
    github();
  }
  if (section === 'feedback') {
    const notes = data.feedback ?? [];
    // An email match is only a clue. A typed address does not prove identity.
    const signup = new Map((data.signups ?? []).map((s) => [String(s?.email ?? '').trim().toLowerCase(), s]));
    report.append(block(heading('Feedback'), note(notes.some((f) => f.link_signup === true)
      ? 'Latest 50 notes. Badges indicate a matching signup email when the writer requested a link. They do not confirm who wrote the note. Contact details are for replies only.'
      : 'Latest 50 notes. Contact details are optional and are for replies only.'),
      notes.length ? el('ul', { class: 'ar-in-notes' }, notes.map((f) => {
        const s = f.link_signup === true && f.email ? signup.get(String(f.email).toLowerCase()) : null;
        return el('li', {},
          el('p', { class: 'ar-small ar-note-head' }, [f.name || 'Anonymous', when(f.created_at)].join(' · '),
            s ? el('span', { class: 'ar-badge', text: s.interest ? `signed up · ${interests[s.interest] ?? 'updates'}` : 'signed up' }) : null),
          el('p', { text: f.message }), f.email ? contact(f.email) : null);
      }))
        : note('No notes in this period.')));
  }
}

function clearReport() {
  request += 1;
  data = null;
  render();
  status.textContent = '';
  $('[data-stamp]').textContent = '';
}

function endSession(message = 'Your session ended. Sign in again.') {
  clearTimeout(expiry);
  section = 'overview';
  clearReport();
  sessionStorage.removeItem(SESSION_KEY);
  for (const form of document.querySelectorAll('form[data-step]')) if (form instanceof HTMLFormElement) form.reset();
  $('[data-step="code"]').hidden = true;
  signIn();
  $('[data-status]').textContent = message;
}

async function load(session) {
  clearReport();
  const id = request;
  clearTimeout(expiry);
  expiry = setTimeout(() => endSession(), Math.max(0, session.expires_at * 1000 - Date.now() - 30000));
  show('data');
  const days = Number($('[data-days]').value);
  status.textContent = 'Loading…';
  const res = await fetch(`${cfg.url}/rest/v1/rpc/insights`, { method: 'POST', cache: 'no-store', headers: headers(session.access_token), body: JSON.stringify({ p_days: days }) }).catch(() => null);
  const r = res?.ok ? await res.json().catch(() => null) : null;
  if (id !== request) return;
  if (res?.status === 403) { endSession('This account is not an admin of this site.'); return; }
  if (res?.status === 401 || !readSession()) { endSession(); return; }
  if (!r?.totals || !Array.isArray(r.daily)) { status.textContent = 'Could not load the report. Select Refresh to try again.'; return; }
  data = r;
  status.textContent = '';
  $('[data-stamp]').textContent = `${shortDate(r.daily[0]?.day, true)} – ${shortDate(r.daily.at(-1)?.day, true)} UTC · Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  render();
}

if (!cfg) {
  show('off');
  github();
} else {
  wireSignIn();
  const refresh = () => { const s = readSession(); if (s) load(s); else endSession(); };
  $('[data-signout]').addEventListener('click', () => endSession('Signed out.'));
  $('[data-days]').addEventListener('change', refresh);
  $('[data-refresh]').addEventListener('click', refresh);
  for (const button of document.querySelectorAll('[data-section]')) button.addEventListener('click', () => {
    if (!readSession()) { endSession(); return; }
    section = button.getAttribute('data-section');
    render();
  });
  window.addEventListener('pagehide', clearReport);
  window.addEventListener('pageshow', (event) => { if (event.persisted) refresh(); });
  $('[data-mobile-report]').addEventListener('change', () => {
    if (!readSession()) { endSession(); return; }
    section = $('[data-mobile-report]').value;
    render();
  });
  const failed = linkFailed();
  const session = sessionFromLink() ?? readSession();
  if (session) load(session);
  else { signIn(); if (failed) $('[data-status]').textContent = 'That link has expired or was already used. Ask for a new one.'; }
}
