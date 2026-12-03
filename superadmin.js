/* SUPER ADMIN: the internal team's console. Same four menu items as today (Accounts, Admins, Organisations, Organisation Groups)
   plus Platform Home. Made-up organisations and staff. Source: audit/08-superadmin-audit.md (live walk-through + avni-webapp code, 3 Dec 2026). */
MENUS.superadmin = [['home', 'Platform Home'], ['account', 'Accounts'], ['accountOrgAdmin', 'Admins'], ['organisation', 'Organisations'], ['organisationGroup', 'Organisation Groups']];
PAGES.superadmin = { __after: {} };

const TODAY = new Date('2026-12-03');
const SA_ORGS = [
  { id: 1201, name: 'Navjeevan Health Trust', cat: 'Production', status: 'Live', group: '', sfx: 'navjeevan', u7: 412, uAll: 455, sync: 0, old: 6, rf: 31, up: 0, etl: 2, an: true, change: ['2 Dec', 'Pooja K.', 'ANC form'], start: '12 Jan 2024', end: '', owner: 'Pooja K.', admins: 3 },
  { id: 1188, name: 'Prerna Learning Foundation', cat: 'Production', status: 'Live', group: 'Prerna network', sfx: 'prerna', u7: 96, uAll: 140, sync: 0, old: 41, rf: 0, up: 2, etl: 1, an: true, change: ['1 Dec', 'Ravi M.', 'bundle upload'], start: '3 Mar 2025', end: '', owner: 'Ravi M.', admins: 2 },
  { id: 1174, name: 'Jal Sangam', cat: 'Production', status: 'Live', group: '', sfx: 'jalsangam', u7: 58, uAll: 61, sync: 0, old: 0, rf: 0, up: 0, etl: 39, an: true, change: ['28 Nov', 'Asha R.', 'locations'], start: '9 Aug 2024', end: '', owner: 'Asha R.', admins: 1 },
  { id: 1166, name: 'Sakhi Livelihoods', cat: 'Production', status: 'Live', group: 'Prerna network', sfx: 'sakhi', u7: 0, uAll: 22, sync: 19, old: 0, rf: 0, up: 0, etl: 1, an: false, change: ['4 Oct', 'Ravi M.', 'users'], start: '1 Apr 2025', end: '', owner: 'Ravi M.', admins: 1 },
  { id: 1159, name: 'Udaan Education', cat: 'Production', status: 'Offboarding', group: '', sfx: 'udaan', u7: 0, uAll: 37, sync: 14, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['20 Nov', 'Vikram S.', 'status'], start: '15 Jun 2023', end: '20 Nov 2026', owner: 'Vikram S.', admins: 1 },
  { id: 1171, name: 'AROEHAN UAT', cat: 'UAT', status: 'Live', group: '', sfx: 'aroehanuat', u7: 9, uAll: 14, sync: 0, old: 0, rf: 12, up: 1, etl: 1, an: true, change: ['3 Dec', 'Siddharth', 'Due visit cards'], start: '2 Sep 2026', end: '', owner: 'Siddharth', admins: 2 },
  { id: 1192, name: 'Baal Vikas Kendra', cat: 'Production', status: 'Live', group: '', sfx: 'bvk', u7: 230, uAll: 248, sync: 0, old: 3, rf: 2, up: 0, etl: 1, an: true, change: ['30 Nov', 'Asha R.', 'Growth chart'], start: '5 Feb 2025', end: '31 Dec 2026', owner: 'Asha R.', admins: 2 },
  { id: 1203, name: 'Krishi Mitra', cat: 'Prototype', status: 'Live', group: '', sfx: 'krishimitra_proto', u7: 2, uAll: 4, sync: 1, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['26 Nov', 'Vikram S.', 'forms'], start: '20 Nov 2026', end: '', owner: 'Vikram S.', admins: 1 },
  { id: 1099, name: 'Sneha Collective (old pilot)', cat: 'Prototype', status: 'Live', group: '', sfx: 'sneha_pilot', u7: 0, uAll: 3, sync: 400, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['11 Sep 2025', 'Pooja K.', 'forms'], start: '1 Jul 2025', end: '', owner: 'Pooja K.', admins: 1 },
  { id: 1237, name: 'Training sandbox', cat: 'Internal test', status: 'Live', group: '', sfx: 'sandbox', u7: 11, uAll: 30, sync: 0, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['3 Dec', 'Asha R.', 'users'], start: '1 Jan 2024', end: '', owner: 'Asha R.', admins: 4 },
  { id: 1210, name: 'Template: Mother and child health', cat: 'Template', status: 'Live', group: '', sfx: 'tpl_mch', u7: 0, uAll: 1, sync: 0, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['18 Nov', 'Pooja K.', 'forms'], start: '1 Jan 2025', end: '', owner: 'Pooja K.', admins: 1 },
  { id: 1211, name: 'Template: Education', cat: 'Template', status: 'Live', group: '', sfx: 'tpl_edu', u7: 0, uAll: 1, sync: 0, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['18 Nov', 'Ravi M.', 'forms'], start: '1 Jan 2025', end: '', owner: 'Ravi M.', admins: 1 },
  { id: 1215, name: 'Pragati Water Users', cat: 'Production', status: 'Live', group: 'Water network', sfx: 'pragati', u7: 74, uAll: 80, sync: 0, old: 12, rf: 0, up: 0, etl: 3, an: true, change: ['2 Dec', 'Vikram S.', 'Search filters'], start: '7 Jul 2025', end: '', owner: 'Vikram S.', admins: 1 },
  { id: 1216, name: 'Pragati Water Users UAT', cat: 'UAT', status: 'Live', group: 'Water network', sfx: 'pragati_uat', u7: 3, uAll: 6, sync: 0, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['2 Dec', 'Vikram S.', 'Search filters'], start: '7 Jul 2025', end: '', owner: 'Vikram S.', admins: 1 },
];
const SA_GROUPS = [['Prerna network', 'prerna_net', true, ''], ['Water network', 'water_net', true, 'water_net'], ['District pilots', '', true, '']];
const SA_STAFF = [
  ['asha', 'Asha R.', 'Super admin', '3 Dec 2026', 'Active', 1], ['ravi', 'Ravi M.', 'Super admin', '2 Dec 2026', 'Active', 1], ['pooja', 'Pooja K.', 'Super admin', '3 Dec 2026', 'Active', 1],
  ['vikram', 'Vikram S.', 'Super admin', '1 Dec 2026', 'Active', 1], ['siddharth', 'Siddharth', 'Super admin', 'Today', 'Active', 1], ['intern2025', 'Summer intern', 'Super admin', '14 Aug 2025', 'Active', 1],
  ['meena', 'Meena T.', 'Account admin', '19 Nov 2026', 'Active', 0], ['trial_admin', 'Trial admin', 'Super admin', '2 Feb 2026', 'Active', 1], ['nikhil', 'Nikhil P.', 'Super admin', '5 Jun 2026', 'Disabled', 1],
];
const DAYS = (d) => Math.round((new Date(d) - TODAY) / 864e5);

/* what needs the team, worked out from the health numbers */
function saIssues(o) {
  const i = [];
  if (o.status === 'Offboarding') i.push(['bad', `Delete in ${30 + DAYS(o.end)} days`]);
  if (o.rf >= 10) i.push(['warn', `${o.rf} rule failures`]);
  if (o.up) i.push(['warn', `${o.up} failed upload${o.up > 1 ? 's' : ''}`]);
  if (o.etl > 24) i.push(['bad', `Reports ${o.etl} h behind`]);
  if (o.old >= 30) i.push(['warn', `${o.old}% on old app`]);
  if (o.cat === 'Production' && o.status === 'Live' && o.u7 === 0) i.push(['warn', `No one active for ${o.sync} days`]);
  if (o.cat === 'Prototype' && o.sync > 90) i.push(['info', 'Stale prototype: review']);
  if (o.end && o.status === 'Live' && DAYS(o.end) <= 30) i.push(['info', `Hosting ends in ${DAYS(o.end)} days`]);
  return i;
}
const syncTxt = (d) => d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d > 365 ? 'Over a year' : `${d} days ago`;
const catTag = (c) => `<span class="tag sa-cat sa-${c.split(' ')[0].toLowerCase()}">${c}</span>`;
const copyBtn = (v) => `<button class="sa-copy" title="Copy" onclick="event.stopPropagation();navigator.clipboard&&navigator.clipboard.writeText('${v}');toast('Copied ${v}')">${icon('copy')}</button>`;
const saOrg = (id) => SA_ORGS.find((o) => String(o.id) === String(id));
function saHead(title, sub, actions = '') {
  return `<div class="crumbs"><a href="#/superadmin/home">Super admin</a> <span>›</span> <span>${title}</span></div><div class="page-h"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>`;
}

/* ---------- staff inside an organisation: read-only by default, reason asked, every entry logged ---------- */
const SA_HOME_ORG = ORG.name, SA_HOME_USER = ORG.user;
function saInside() { try { return JSON.parse(localStorage.getItem('avni-sa-inside')); } catch (e) { return null; } }
function saLog() { try { return JSON.parse(localStorage.getItem('avni-sa-log')) || []; } catch (e) { return []; } }
const SA_LOG_SEED = [['3 Dec, 09:40', 'Asha R.', 'Training sandbox', 'Edit', 'Set up 6 trainee users'], ['3 Dec, 09:12', 'Pooja K.', 'Navjeevan Health Trust', 'Read-only', 'FD#8831 visit not showing'], ['2 Dec, 17:05', 'Ravi M.', 'Prerna Learning Foundation', 'Edit', 'FD#8827 bundle re-upload']];
if (saInside()) { ORG.name = saInside().org; ORG.user = 'siddharth · Samanvay staff'; }

function goToOrg(id) {
  const o = saOrg(id);
  dialog(`<div class="dh"><h3>Go to ${esc(o.name)}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div>
    <div class="db"><p class="small muted" style="margin-top:0">${catTag(o.cat)} · ${o.uAll} users · org id ${o.id}</p>
    ${field({ k: 'why', l: 'Ticket or reason', req: true, ph: 'e.g. FD#8831 visit not showing', hint: 'Kept in the entry log with your name and the time.' })}
    <fieldset class="sa-mode"><legend>Open as</legend>
      <label><input type="radio" name="mode" value="Read-only" checked><span><b>Read-only</b><span class="small muted">Look at forms, users and data. Save, upload and delete are off.</span></span></label>
      <label><input type="radio" name="mode" value="Edit"><span><b>Edit</b><span class="small muted">${o.cat === 'Production' ? `Production: changes reach ${o.uAll} phones at their next sync.` : 'Changes apply at once.'}</span></span></label>
    </fieldset></div>
    <div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="gto">Go to organisation</button></div>`, (d) => {
    setTimeout(() => $('#f-why', d).focus(), 30);
    $('#gto', d).onclick = () => {
      const why = $('#f-why', d).value.trim();
      if (!why) { $('#e-why', d).hidden = false; $('#e-why', d).innerHTML = `${icon('alert')}Add a ticket number or a reason`; $('#f-why', d).classList.add('bad'); return; }
      const mode = $('input[name=mode]:checked', d).value;
      localStorage.setItem('avni-sa-inside', JSON.stringify({ id: o.id, org: o.name, cat: o.cat, users: o.uAll, mode, why }));
      localStorage.setItem('avni-sa-log', JSON.stringify([['Just now', 'Siddharth', o.name, mode, why], ...saLog()]));
      ORG.name = o.name; ORG.user = 'siddharth · Samanvay staff'; closeDialog(); go('#/home');
    };
  });
}
function exitOrg() { localStorage.removeItem('avni-sa-inside'); ORG.name = SA_HOME_ORG; ORG.user = SA_HOME_USER; go('#/superadmin/organisation'); }
function editMode() {
  const s = saInside();
  dialog(`<div class="dh"><h3>Switch to edit?</h3></div><div class="db"><p>${s.cat === 'Production' ? `This is a production organisation. What you change reaches ${s.users} phones at their next sync.` : 'What you change applies at once.'} The switch is added to the entry log against “${esc(s.why)}”.</p></div>
    <div class="df"><button class="btn" onclick="closeDialog()">Stay read-only</button><button class="btn primary" id="em">Switch to edit</button></div>`, (d) => {
    $('#em', d).onclick = () => { s.mode = 'Edit'; localStorage.setItem('avni-sa-inside', JSON.stringify(s)); localStorage.setItem('avni-sa-log', JSON.stringify([['Just now', 'Siddharth', s.org, 'Switched to edit', s.why], ...saLog()])); closeDialog(); render(); };
  });
}
function saBar() {
  const s = saInside(); if (!s || location.hash.startsWith('#/superadmin')) return '';
  return `<div class="sa-inside ${s.mode === 'Edit' ? 'edit' : ''}" role="status">${icon(s.mode === 'Edit' ? 'alert' : 'eye')}<span>You are inside <b>${esc(s.org)}</b> · ${s.cat} · as Samanvay staff · <b>${s.mode}</b> · ${esc(s.why)}</span><span class="sp"></span>${s.mode === 'Edit' ? '' : '<button class="btn sm" onclick="editMode()">Switch to edit</button>'}<button class="btn sm" onclick="exitOrg()">Exit to super admin</button></div>`;
}
/* the bar sits under the app bar on every client page */
const _appbar = appbar;
appbar = function (appId) {
  if (appId === 'superadmin') return `<header class="appbar"><a class="ttl" href="#/superadmin/home">Avni Web Console <small>Dev</small></a><span class="app">Super admin</span><span class="sp"></span><span class="who"><b>Samanvay staff</b> (siddharth)</span><a class="ib" href="#/home" title="Back to the organisation view">${icon('home')}</a></header>`;
  return _appbar(appId) + saBar();
};
/* read-only: block anything that writes, say why */
const SA_WRITE = /^(save|create|upload|delete|void|approve|reject|publish|apply|import|restore|merge|rename|send|cancel visit|exit|enrol)/i;
['click', 'submit'].forEach((ev) => document.addEventListener(ev, (e) => {
  const s = saInside(); if (!s || s.mode !== 'Read-only' || location.hash.startsWith('#/superadmin')) return;
  const b = ev === 'submit' ? e.target : e.target.closest('button, input[type=submit]');
  if (!b || b.closest('.sa-inside, #dialog .df .btn:not(.primary):not(.danger), .side, .tabsbar')) return;
  const label = (ev === 'submit' ? 'save' : (b.textContent || b.value || '').trim());
  if (ev === 'submit' || ((b.classList.contains('primary') || b.classList.contains('danger')) && SA_WRITE.test(label))) {
    e.preventDefault(); e.stopImmediatePropagation(); toast('Read-only: nothing was changed. Use “Switch to edit” in the bar above.');
  }
}, true));

/* ---------- Platform Home: daily sync, usage and churn for live production organisations ----------
   Built nightly from sync_telemetry (user, sync start/end, status, app version, device, source) and form data on the read replica.
   The numbers are kept as a daily snapshot per organisation, so the 12-week trend survives users being disabled. */
SA_ORGS.push(
  { id: 1220, name: 'Gramin Arogya Sangh', cat: 'Production', status: 'Live', group: '', sfx: 'gas', u7: 61, uAll: 150, sync: 0, old: 22, rf: 4, up: 0, etl: 2, an: true, change: ['12 Oct', 'Pooja K.', 'forms'], start: '4 Jan 2024', end: '', owner: 'Pooja K.', admins: 2 },
  { id: 1221, name: 'Shiksha Setu', cat: 'Production', status: 'Live', group: '', sfx: 'shikshasetu', u7: 34, uAll: 38, sync: 0, old: 0, rf: 0, up: 0, etl: 1, an: true, change: ['1 Dec', 'Ravi M.', 'attendance'], start: '20 Sep 2026', end: '', owner: 'Ravi M.', admins: 1 },
  { id: 1222, name: 'Vanbandhu Collective', cat: 'Production', status: 'Live', group: '', sfx: 'vanbandhu', u7: 47, uAll: 70, sync: 0, old: 9, rf: 0, up: 1, etl: 1, an: true, change: ['22 Nov', 'Asha R.', 'search filters'], start: '2 May 2025', end: '', owner: 'Asha R.', admins: 1 },
  { id: 1223, name: 'Nirmal Gram', cat: 'Production', status: 'Live', group: '', sfx: 'nirmalgram', u7: 0, uAll: 26, sync: 45, old: 0, rf: 0, up: 0, etl: 0, an: false, change: ['3 Aug', 'Vikram S.', 'users'], start: '10 Oct 2024', end: '', owner: 'Vikram S.', admins: 1 },
);
/* trend shape per org: how weekly active users moved over 12 weeks (ends at this week's active users) */
const SA_SHAPE = { 1201: 'flat', 1188: 'down', 1174: 'flat', 1166: 'dead', 1192: 'up', 1215: 'flat', 1220: 'fall', 1221: 'new', 1222: 'dip', 1223: 'gone' };
const SA_FAIL = { 1188: 14, 1220: 6, 1222: 11 };
function rng(seed) { let s = seed % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function saUsage(o) {
  const r = rng(o.id), sh = SA_SHAPE[o.id] || 'flat', end = o.u7, n = o.uAll;
  const curve = { flat: (t) => 1 + (r() - .5) * .08, up: (t) => .62 + .38 * t, down: (t) => 1.5 - .5 * t, fall: (t) => (t < .6 ? 2.3 : 2.3 - 3.3 * (t - .6)), new: (t) => (t < .3 ? .1 : .4 + .6 * t), dip: (t) => 1.3 - .3 * t + (r() - .5) * .1, dead: (t) => (t < .5 ? .8 : 0), gone: (t) => (t < .4 ? .9 : 0) }[sh];
  const base = end || Math.round(n * .7);
  const weeks = Array.from({ length: 12 }, (_, i) => i === 11 ? end : Math.max(0, Math.min(n, Math.round(base * curve(i / 11)))));
  const last4 = weeks.slice(8).reduce((a, b) => a + b, 0), prev4 = weeks.slice(4, 8).reduce((a, b) => a + b, 0);
  const s7 = end, s1 = Math.round(end * (.45 + r() * .2)), s30 = o.sync >= 30 ? 0 : Math.min(n, Math.max(s7, Math.round(s7 + (n - s7) * .5)));
  const never = Math.round((n - s30) * (sh === 'new' ? .5 : .15));
  const change = prev4 ? Math.round((last4 - prev4) / prev4 * 100) : null;
  const perWeek = s7 ? ({ flat: 9, up: 11, down: 4, fall: 2.5, new: 6, dip: 5, dead: 0, gone: 0 }[sh] + Math.round(r() * 3)) : 0;
  const freq = !perWeek ? 'Stopped' : perWeek >= 10 ? 'More than once a day' : perWeek >= 6 ? 'About daily' : perWeek >= 3 ? 'Every 2–3 days' : 'About weekly';
  const lastAny = s7 ? (sh === 'fall' ? 'Yesterday' : 'Today') : `${o.sync} days ago`;
  const perDay = s7 ? +(1.2 + r() * 1.6).toFixed(1) : 0, records = s7 * Math.round(9 + r() * 14), latest = 100 - o.old, failed = SA_FAIL[o.id] || (s7 ? Math.round(r() * 4) : 0);
  const pct = n ? Math.round(s7 / n * 100) : 0, why = [];
  let risk = 'Healthy';
  if (!s30) { risk = 'Churned'; why.push(`No one has synced for ${o.sync} days`); }
  else {
    if (change !== null && change <= -30) why.push(`Active users down ${-change}% in 4 weeks`);
    if (pct < 50) why.push(`Only ${pct}% of users synced this week`);
    if (why.length) risk = 'At risk';
    const w = [];
    if (change !== null && change > -30 && change <= -15) w.push(`Active users down ${-change}% in 4 weeks`);
    if (pct >= 50 && pct < 70) w.push(`${pct}% of users synced this week`);
    if (o.old >= 30) w.push(`${o.old}% on an old app version`);
    if (failed >= 10) w.push(`${failed}% of syncs failed`);
    if (perWeek && perWeek < 4) w.push(`Users sync only ${freq.toLowerCase()}`);
    if (w.length && risk === 'Healthy') risk = 'Watch';
    why.push(...w);
    if (sh === 'new') why.push('Onboarding: started 20 Sep 2026');
  }
  return { weeks: weeks.map((v) => Math.round(v / n * 100)), perWeek, freq, lastAny, s1, s7, s30, never, notSynced: n - s7, change, perDay, records, latest, failed, pct, risk, why };
}
const SA_RISK = ['Churned', 'At risk', 'Watch', 'Healthy'], RISK_TAG = { Churned: 'bad', 'At risk': 'bad', Watch: 'warn', Healthy: 'ok' };
function spark(w, bad) {
  const max = Math.max(...w, 1), pts = w.map((v, i) => `${(i * 88 / 11 + 2).toFixed(1)},${(22 - v / max * 18).toFixed(1)}`).join(' ');
  return `<svg class="spark ${bad ? 'down' : ''}" viewBox="0 0 92 24" width="92" height="24" role="img" aria-label="Percent of users syncing each week, last 12 weeks: ${w.join(', ')}"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${pts.split(' ').pop().split(',')[0]}" cy="${pts.split(' ').pop().split(',')[1]}" r="2.2" fill="currentColor"/></svg>`;
}
const SA_FIRST = ['Sunita', 'Kavita', 'Rekha', 'Savita', 'Anita', 'Lata', 'Meena', 'Pooja', 'Jyoti', 'Asha', 'Usha', 'Geeta', 'Nirmala', 'Sarita', 'Rani', 'Kamala', 'Shobha', 'Manisha', 'Vandana', 'Lalita'];
const SA_LAST = ['Bhoir', 'Dhodi', 'Gavit', 'Pardhi', 'Bhusara', 'Valvi', 'Wagh', 'Kadu', 'Patil', 'Jadhav', 'Thakare', 'Pawar', 'Vasave', 'Kokani', 'Raut'];
const SA_AREA = ['Mokhada', 'Jawhar', 'Talasari', 'Vikramgad', 'Dahanu', 'Wada'];
function saSilent(o, u) {
  const r = rng(o.id * 7), out = [];
  for (let i = 0; i < u.notSynced; i++) {
    const never = i < u.never, d = never ? null : (u.s30 ? 8 + Math.floor(r() * 21) : o.sync + Math.floor(r() * 20));
    out.push([`${SA_FIRST[Math.floor(r() * SA_FIRST.length)]} ${SA_LAST[Math.floor(r() * SA_LAST.length)]}`, SA_AREA[Math.floor(r() * SA_AREA.length)], never ? 'Never' : `${d} days ago`, never ? '—' : (r() < o.old / 100 + .1 ? '17.2.1' : '18.3.0'), never ? 'Not installed' : (r() < .2 ? 'Failed: no network' : 'Completed'), d ?? 999]);
  }
  return out.sort((a, b) => b[5] - a[5]);
}
const SA_U = { q: '', risk: '', sort: 'risk', dir: 1, open: null, all: false };
PAGES.superadmin.home = () => {
  const rows = SA_ORGS.filter((o) => o.cat === 'Production' && o.status === 'Live').map((o) => [o, saUsage(o)]);
  const tot = rows.reduce((a, [o, u]) => ({ n: a.n + o.uAll, s7: a.s7 + u.s7, ns: a.ns + u.notSynced }), { n: 0, s7: 0, ns: 0 });
  const cnt = (k) => rows.filter(([, u]) => u.risk === k).length;
  return saHead('Platform Home', 'Which live production organisations are still syncing, how often, and which are drifting away, so we can step in before they leave.', `<button class="btn" onclick="toast('Downloaded org-usage-2026-12-03.csv')">${icon('download')}Download CSV</button><button class="btn primary" onclick="go('#/superadmin/organisation/new')">${icon('plus')}New organisation</button>`) +
    `<p class="sa-fresh">${icon('clock')}<span>Updated daily at 06:00 IST · data up to <b>2 Dec 2026, 23:59</b> · next update in 6 h</span><span class="sa-src">From phone syncs (sync_telemetry) and form data on the reporting replica</span></p>
    <div class="abk sa-kpi"><div><b>${rows.length}</b><span>live production organisations</span></div><div><b>${Math.round(tot.s7 / tot.n * 100)}%</b><span>of field users synced in the last 7 days</span></div><div><b>${tot.ns.toLocaleString('en-IN')}</b><span>not synced for 7+ days, of ${tot.n.toLocaleString('en-IN')} field users</span></div><div class="${cnt('At risk') + cnt('Churned') ? 'bad' : ''}"><b>${cnt('At risk') + cnt('Churned')}</b><span>at risk or churned (${cnt('Watch')} to watch)</span></div></div>
    <div class="table-wrap"><div class="listbar"><label class="ask">${icon('search')}<input id="suq" placeholder="Search organisations" value="${esc(SA_U.q)}"></label>
      <div class="seg" role="group" aria-label="Status">${['', ...SA_RISK].map((k) => `<button type="button" class="${SA_U.risk === k ? 'on' : ''}" data-risk="${k}">${k || 'All'}${k ? ` <span class="small">${cnt(k)}</span>` : ''}</button>`).join('')}</div><span class="sp"></span><span class="small muted" id="suc"></span></div>
      <div class="sa-uwrap"><table class="tbl sa-usage"><thead><tr>${[['risk', 'Status'], ['name', 'Organisation'], ['s7', 'Users synced, last 7 days'], ['ns', 'Not synced 7+ days', 'num'], ['pw', 'How often users sync'], ['tr', 'Users syncing each week, last 12 weeks'], ['last', 'Last sync by anyone']].map(([k, l, c]) => `<th class="${c || ''}"><button data-us="${k}">${l}${SA_U.sort === k ? (SA_U.dir > 0 ? ' ↓' : ' ↑') : ''}</button></th>`).join('')}</tr></thead><tbody id="sub"></tbody></table></div></div>
    <p class="small muted sa-def"><b>Status:</b> Churned = no one synced in 30 days. At risk = active users down 30% or more over 4 weeks, or under half the users synced this week. Watch = down 15–30%, 50–70% synced, 30%+ on an old app, or 10%+ failed syncs. How often = syncs a week per user who synced. Click a row for the people who are not syncing.</p>`;
};
function saDrawUsage() {
  const rows = SA_ORGS.filter((o) => o.cat === 'Production' && o.status === 'Live').map((o) => [o, saUsage(o)])
    .filter(([o, u]) => (!SA_U.q || o.name.toLowerCase().includes(SA_U.q.toLowerCase())) && (!SA_U.risk || u.risk === SA_U.risk));
  const key = { name: ([o]) => o.name, s7: ([, u]) => u.pct, ns: ([, u]) => -u.notSynced, pw: ([, u]) => u.perWeek, tr: ([, u]) => u.change ?? -999, last: ([o]) => -o.sync, risk: ([, u]) => SA_RISK.indexOf(u.risk) * 1000 + u.pct }[SA_U.sort];
  rows.sort((a, b) => { const x = key(a), y = key(b); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * SA_U.dir; });
  $('#suc').textContent = `${rows.length} organisation${rows.length === 1 ? '' : 's'}`;
  $('#sub').innerHTML = rows.length ? rows.map(([o, u]) => `<tr class="sa-ur ${SA_U.open === o.id ? 'open' : ''}" data-u="${o.id}" tabindex="0" aria-expanded="${SA_U.open === o.id}">
      <td><span class="tag ${RISK_TAG[u.risk]}">${u.risk}</span></td>
      <td><b>${o.name}</b><div class="small muted">${o.uAll} field users</div></td>
      <td><div class="sa-bar"><span style="width:${u.pct}%" class="${u.pct < 50 ? 'low' : u.pct < 70 ? 'mid' : ''}"></span></div><span class="small">${u.pct}% · ${u.s7} of ${o.uAll}</span></td>
      <td class="num ${u.notSynced / o.uAll >= .3 ? 'bad' : ''}">${u.notSynced}${u.never ? `<div class="small muted">${u.never} never synced</div>` : ''}</td>
      <td>${u.freq}${u.perWeek ? `<div class="small muted">${u.perWeek} syncs a week per user</div>` : ''}</td>
      <td class="sa-tr">${spark(u.weeks, u.change !== null && u.change <= -15)}<span class="small ${u.change !== null && u.change <= -15 ? 'bad' : u.change > 0 ? 'okc' : 'muted'}">${u.change === null ? 'new' : (u.change > 0 ? '+' : '') + u.change + '% in 4 weeks'}</span></td>
      <td class="${o.sync >= 7 ? 'bad' : ''}">${u.lastAny}</td></tr>
      ${SA_U.open === o.id ? saUsageDetail(o, u) : ''}`).join('') : `<tr><td colspan="7" class="sa-none">No organisation matches. <button class="btn sm" onclick="SA_U.q='';SA_U.risk='';render()">Clear filters</button></td></tr>`;
  $$('#sub tr.sa-ur').forEach((tr) => { const t = () => { SA_U.open = SA_U.open === +tr.dataset.u ? null : +tr.dataset.u; saDrawUsage(); }; tr.onclick = t; tr.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } }; });
  $$('#sub [data-stop]').forEach((el) => el.onclick = (e) => e.stopPropagation());
}
function saUsageDetail(o, u) {
  const silent = saSilent(o, u), show = SA_U.all ? silent : silent.slice(0, 8);
  return `<tr class="sa-det" data-stop="1"><td colspan="7"><div class="sa-detg">
    <section><h4>Not synced for 7+ days <span class="muted">(${silent.length} of ${o.uAll})</span></h4>${silent.length ? `<table class="tbl mini"><thead><tr><th>Name</th><th>Area</th><th>Last sync</th><th>App</th><th>Last sync result</th></tr></thead><tbody>${show.map(([n, a, ls, v, res]) => `<tr><td>${n}</td><td>${a}</td><td class="${ls === 'Never' || parseInt(ls) >= 30 ? 'bad' : 'warnc'}">${ls}</td><td class="${v === '17.2.1' ? 'warnc' : ''}">${v}</td><td class="small">${res}</td></tr>`).join('')}</tbody></table>${silent.length > 8 ? `<button class="btn sm ghost" onclick="SA_U.all=!SA_U.all;saDrawUsage()">${SA_U.all ? 'Show fewer' : `Show all ${silent.length}`}</button>` : ''}` : '<p class="muted">Everyone synced this week.</p>'}</section>
    <section><h4>Why “${u.risk}”</h4><ul class="sa-why">${u.why.map((w) => `<li>${w}</li>`).join('') || '<li>Steady use, most users syncing every day.</li>'}</ul>
      <div class="kv sa-kv"><dt>Synced in 30 days</dt><dd>${u.s30} of ${o.uAll}</dd><dt>Last config change</dt><dd>${o.change[0]} · ${o.change[2]}</dd><dt>Owner at Samanvay</dt><dd>${o.owner}</dd></div>
      <div class="row" style="margin-top:12px"><button class="btn" onclick="toast('Downloaded ${o.sfx}-not-syncing.csv')">${icon('download')}Download list</button><a class="btn" href="#/superadmin/organisation/${o.id}">Open organisation</a><button class="btn primary" onclick="goToOrg(${o.id})">Go to organisation</button></div></section>
  </div></td></tr>`;
}
PAGES.superadmin.__after.home = () => {
  $('#suq').oninput = (e) => { SA_U.q = e.target.value; saDrawUsage(); };
  $$('[data-risk]').forEach((b) => b.onclick = () => { SA_U.risk = b.dataset.risk; $$('[data-risk]').forEach((x) => x.classList.toggle('on', x === b)); saDrawUsage(); });
  $$('[data-us]').forEach((b) => b.onclick = () => { const k = b.dataset.us; SA_U.dir = SA_U.sort === k ? -SA_U.dir : 1; SA_U.sort = k; render(); });
  saDrawUsage();
};

/* ---------- Organisations ---------- */
const SA_F = { q: '', cat: '', att: false, per: 25 };
PAGES.superadmin.organisation = (a) => a[0] === 'new' ? saNewOrg() : a[0] ? saOrgDetail(saOrg(a[0])) :
  saHead('Organisations', 'Sorted by what needs a look. Search by name, username suffix, org id, or paste any user’s login ID.', `<button class="btn" onclick="toast('Exported organisations.csv')">${icon('download')}Export</button><button class="btn primary" onclick="go('#/superadmin/organisation/new')">${icon('plus')}New organisation</button>`) +
  `<div class="table-wrap"><div class="listbar"><label class="ask sa-q">${icon('search')}<input id="saq" placeholder="Name, suffix, org id, or login e.g. sunita@navjeevan" value="${esc(SA_F.q)}"></label>
    <select class="input" id="sacat" aria-label="Category"><option value="">All categories</option>${['Production', 'UAT', 'Prototype', 'Internal test', 'Template'].map((c) => `<option ${SA_F.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
    <label class="row small"><input type="checkbox" id="saatt" ${SA_F.att ? 'checked' : ''}> Needs a look only</label><span class="small muted" id="sac"></span></div><div id="sat"></div></div>`;
function saDrawOrgs() {
  let q = SA_F.q.trim().toLowerCase(); const login = q.includes('@');
  if (login) q = q.split('@')[1];
  const r = SA_ORGS.filter((o) => (!q || (login ? o.sfx === q : [o.name, o.sfx, String(o.id)].some((x) => x.toLowerCase().includes(q)))) && (!SA_F.cat || o.cat === SA_F.cat) && (!SA_F.att || saIssues(o).some(([k]) => k !== 'info')))
    .sort((x, y) => saIssues(y).filter(([k]) => k !== 'info').length - saIssues(x).filter(([k]) => k !== 'info').length || y.u7 - x.u7);
  $('#sac').textContent = `${r.length} of ${SA_ORGS.length}${login && r.length ? ` · ${SA_F.q.trim()} belongs to ${r[0].name}` : ''}`;
  $('#sat').innerHTML = r.length ? `<table class="tbl sa-orgs"><thead><tr><th>Organisation</th><th>Org id</th><th>Username suffix</th><th class="num">Active users (7 d)</th><th>Last sync</th><th>Needs a look</th><th>Reports</th><th></th></tr></thead><tbody>${r.map((o) => `<tr data-o="${o.id}">
    <td><b>${o.name}</b><div>${catTag(o.cat)}${o.status !== 'Live' ? ` <span class="tag bad">${o.status}</span>` : ''}</div></td><td class="mono">${o.id}${copyBtn(o.id)}</td><td class="mono">@${o.sfx}</td>
    <td class="num">${o.u7} <span class="muted small">/ ${o.uAll}</span></td><td class="${o.sync > 7 ? 'warnc' : ''}">${syncTxt(o.sync)}</td>
    <td>${saIssues(o).map(([k, t]) => `<span class="tag ${k}">${t}</span>`).join('<br>') || '<span class="muted small">—</span>'}</td><td class="small">${o.an ? 'Sync on' : '<span class="muted">Off</span>'}</td>
    <td><button class="btn sm" data-go="${o.id}">Go to</button></td></tr>`).join('')}</tbody></table>`
    : `<div class="sa-none">No organisation matches “${esc(SA_F.q)}”. ${login ? 'No organisation uses that username suffix.' : 'Try the username suffix or the org id.'}</div>`;
  $$('#sat tr[data-o]').forEach((tr) => tr.onclick = () => go(`#/superadmin/organisation/${tr.dataset.o}`));
  $$('#sat [data-go]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); goToOrg(b.dataset.go); });
}
PAGES.superadmin.__after.organisation = (a) => {
  if (a[0] === 'new') return saWizDraw();
  if (a[0]) return saWireDetail(saOrg(a[0]));
  $('#saq').oninput = (e) => { SA_F.q = e.target.value; saDrawOrgs(); };
  $('#sacat').onchange = (e) => { SA_F.cat = e.target.value; saDrawOrgs(); };
  $('#saatt').onchange = (e) => { SA_F.att = e.target.checked; saDrawOrgs(); };
  saDrawOrgs();
};

function saOrgDetail(o) {
  if (!o) return saHead('Organisation not found', 'No organisation has that id.') + '<a href="#/superadmin/organisation">Back to organisations</a>';
  const iss = saIssues(o), log = [...saLog(), ...SA_LOG_SEED].filter((l) => l[2] === o.name);
  const tile = (n, l, bad) => `<div class="${bad ? 'bad' : ''}"><b>${n}</b><span>${l}</span></div>`;
  return `<div class="crumbs"><a href="#/superadmin/home">Super admin</a> <span>›</span> <a href="#/superadmin/organisation">Organisations</a> <span>›</span> <span>${o.name}</span></div>
    <div class="page-h"><div><h1>${o.name}</h1><p>${catTag(o.cat)} · ${o.status} · owner at Samanvay: ${o.owner}</p></div><div class="actions"><button class="btn" onclick="toast('Edit opens the same fields as today, with name and suffix locked')">Edit</button><button class="btn primary" onclick="goToOrg(${o.id})">Go to organisation</button></div></div>
    ${iss.length ? `<div class="callout sa-iss">${iss.map(([k, t]) => `<span class="tag ${k}">${t}</span>`).join('')}</div>` : ''}
    <div class="abk sa-health">${tile(`${o.u7}/${o.uAll}`, 'users active in 7 days', o.cat === 'Production' && !o.u7)}${tile(syncTxt(o.sync), 'last sync', o.sync > 7)}${tile(o.old + '%', 'users on an old app version', o.old >= 30)}${tile(o.rf, 'rule failures this week', o.rf >= 10)}${tile(o.up, 'failed upload jobs', o.up > 0)}${tile(o.an ? o.etl + ' h' : 'Off', 'reports behind by', o.etl > 24)}</div>
    <div class="sa-grid">
      <section class="card"><h3>Identity</h3><dl class="kv"><dt>Org id</dt><dd class="mono">${o.id}${copyBtn(o.id)}</dd><dt>Username suffix</dt><dd class="mono">@${o.sfx}${copyBtn(o.sfx)}</dd><dt>DB user, schema, media folder</dt><dd class="mono">${o.sfx} <span class="small muted">(same as suffix)</span></dd><dt>Account</dt><dd>default · IN</dd><dt>Group</dt><dd>${o.group || '—'}</dd></dl></section>
      <section class="card"><h3>Hosting</h3><dl class="kv"><dt>Started</dt><dd>${o.start}</dd><dt>Ends</dt><dd>${o.end || '<span class="muted">No end date</span>'}</dd>${o.end ? `<dt>Data deleted</dt><dd class="${DAYS(o.end) < 0 ? 'bad' : ''}">${DAYS(o.end) < 0 ? `in ${30 + DAYS(o.end)} days (30 days after end, DPDP)` : '30 days after the end date'}</dd>` : ''}<dt>Last config change</dt><dd>${o.change[0]} · ${o.change[1]} · ${o.change[2]}</dd></dl></section>
      <section class="card"><h3>Reports</h3><p class="sa-an">Analytics data sync is <b>${o.an ? 'on' : 'off'}</b>.${o.an ? ` Last run ${o.etl} h ago; next run in 1 h.${o.etl > 24 ? ' <span class="bad">Last error: schema lock timeout.</span>' : ''}` : ''}</p><button class="btn" id="saan">${o.an ? 'Turn off analytics sync' : 'Turn on analytics sync'}</button></section>
      <section class="card"><h3>Links</h3><ul class="sa-links"><li><a>Freshdesk tickets for this organisation</a></li><li><a>Metabase collection</a></li><li><a>UAT sheet</a></li><li><a>Scoping documents</a></li><li><span class="muted">${o.admins} org admin${o.admins > 1 ? 's' : ''} ·</span> <a href="#/superadmin/accountOrgAdmin">see admins</a></li></ul></section>
    </div>
    <section class="card" style="margin-top:16px"><h3>Staff entries</h3>${log.length ? `<table class="tbl mini"><thead><tr><th>When</th><th>Who</th><th>Opened as</th><th>Ticket or reason</th></tr></thead><tbody>${log.map(([w, who, , m, why]) => `<tr><td class="small">${w}</td><td>${who}</td><td class="${/Edit/.test(m) ? 'sa-edit' : ''}">${m}</td><td>${esc(why)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted" style="margin:0">No staff have entered this organisation in the last 30 days.</p>'}</section>`;
}
function saWireDetail(o) {
  const b = $('#saan'); if (!b) return;
  b.onclick = () => o.an ? dialog(`<div class="dh"><h3>Turn off analytics sync for ${esc(o.name)}?</h3></div><div class="db"><p>Reports and Metabase dashboards for this organisation stop updating. Data already in reports stays.</p></div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn danger" id="aoff">Turn off</button></div>`, (d) => { $('#aoff', d).onclick = () => { o.an = false; closeDialog(); render(); toast('Analytics sync turned off', () => { o.an = true; render(); }); }; })
    : (o.an = true, o.etl = 0, render(), toast('Analytics sync turned on. First run within the hour.'));
};

/* ---------- New organisation, step by step ---------- */
const SA_NEW = { step: 0, name: '', cat: 'Production', sfx: '', admin: '', phone: '', from: 'empty', tpl: '', an: true };
const SA_STEPS = ['Name', 'Login suffix', 'First admin', 'Start from', 'Reports', 'Review'];
function saNewOrg() { return `<div class="crumbs"><a href="#/superadmin/home">Super admin</a> <span>›</span> <a href="#/superadmin/organisation">Organisations</a> <span>›</span> <span>New organisation</span></div><div class="page-h"><div><h1>New organisation</h1><p>Six short steps. Nothing is created until the last one.</p></div></div><div id="sawiz"></div>`; }
function saWizDraw() {
  const n = SA_NEW, s = n.step, w = $('#sawiz'); if (!w) return;
  const taken = SA_ORGS.some((o) => o.sfx === n.sfx), bad = n.sfx && !/^[a-z0-9_]+$/.test(n.sfx);
  const body = [
    () => `${field({ k: 'name', l: 'Organisation name', req: true, v: n.name, ph: 'e.g. Asha Kiran Trust' })}<div class="field"><label>Category</label><div class="seg">${['Production', 'UAT', 'Prototype', 'Internal test', 'Template'].map((c) => `<button type="button" class="${n.cat === c ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div><span class="hint">Internal test and Template are left out of usage counts.</span></div>`,
    () => `${field({ k: 'sfx', l: 'Username suffix', req: true, v: n.sfx, hint: 'Lower-case letters, numbers and _. Cannot be changed later.' })}<p class="sa-prev">Users will log in as <b class="mono">sunita@${esc(n.sfx || '…')}</b></p>${taken ? `<p class="err">${icon('alert')}@${esc(n.sfx)} is already used by ${SA_ORGS.find((o) => o.sfx === n.sfx).name}.</p>` : bad ? `<p class="err">${icon('alert')}Use only lower-case letters, numbers and _.</p>` : n.sfx ? `<p class="okc">${icon('ok')}@${esc(n.sfx)} is free. DB user, schema and media folder will be <span class="mono">${esc(n.sfx)}</span>.</p>` : ''}`,
    () => `${field({ k: 'admin', l: 'First organisation admin (name)', req: true, v: n.admin, ph: 'The client’s programme or MIS lead' })}<p class="sa-prev">Login ID: <b class="mono">admin@${esc(n.sfx)}</b> · a temporary password goes to their phone.</p>${field({ k: 'phone', l: 'Phone number', v: n.phone, ph: '+91' })}`,
    () => `<fieldset class="sa-mode"><legend>Start from</legend><label><input type="radio" name="from" value="empty" ${n.from === 'empty' ? 'checked' : ''}><span><b>Empty</b><span class="small muted">Set up location types, forms and groups from scratch, or with the scoping questionnaire.</span></span></label>
      <label><input type="radio" name="from" value="tpl" ${n.from === 'tpl' ? 'checked' : ''}><span><b>Copy a template organisation</b><span class="small muted">Copies location types, subject types, programs, forms, concepts and user groups. No users or data.</span></span></label></fieldset>
      ${n.from === 'tpl' ? `<div class="field"><label for="tpl">Template</label><select class="input" id="tpl">${SA_ORGS.filter((o) => o.cat === 'Template').map((o) => `<option ${n.tpl === o.name ? 'selected' : ''}>${o.name}</option>`).join('')}</select></div>` : ''}`,
    () => `<label class="row priv"><input type="checkbox" id="an" ${n.an ? 'checked' : ''}><span><b>Turn on analytics data sync</b><span class="small muted" style="display:block">Needed for Metabase reports. Suggested for Production; off for prototypes and tests.</span></span></label>`,
    () => `<dl class="kv"><dt>Name</dt><dd>${esc(n.name)} ${catTag(n.cat)}</dd><dt>Login suffix</dt><dd class="mono">@${esc(n.sfx)}</dd><dt>First admin</dt><dd>${esc(n.admin)} · <span class="mono">admin@${esc(n.sfx)}</span></dd><dt>Start from</dt><dd>${n.from === 'tpl' ? esc(n.tpl || 'Template: Mother and child health') : 'Empty'}</dd><dt>Analytics sync</dt><dd>${n.an ? 'On' : 'Off'}</dd></dl>`,
  ][s]();
  const ok = [n.name.trim(), n.sfx && !taken && !bad, n.admin.trim(), true, true, true][s];
  w.innerHTML = `<div class="sa-wiz"><ol class="sa-steps">${SA_STEPS.map((t, i) => `<li class="${i === s ? 'on' : i < s ? 'done' : ''}">${i < s ? icon('ok') : `<span>${i + 1}</span>`}${t}</li>`).join('')}</ol>
    <div class="card"><h3>${SA_STEPS[s]}</h3>${body}<div class="df sa-nav">${s ? '<button class="btn" id="wb">Back</button>' : ''}<span class="sp"></span>${!ok && s < 3 ? `<span class="small muted">${['Add a name', 'Choose a free suffix', 'Add the admin’s name'][s]} to continue</span>` : ''}<button class="btn primary" id="wn" ${ok ? '' : 'disabled'}>${s === 5 ? 'Create organisation' : 'Next'}</button></div></div></div>`;
  const keep = (k, sel) => { const el = $(sel, w); if (el) el.oninput = () => { n[k] = k === 'sfx' ? el.value.trim().toLowerCase() : el.value; const pos = el.selectionStart; saWizDraw(); const e2 = $(sel); if (e2) { e2.focus(); e2.setSelectionRange(pos, pos); } }; };
  keep('name', '#f-name'); keep('sfx', '#f-sfx'); keep('admin', '#f-admin'); keep('phone', '#f-phone');
  $$('[data-cat]', w).forEach((b) => b.onclick = () => { n.cat = b.dataset.cat; n.an = n.cat === 'Production'; saWizDraw(); });
  $$('input[name=from]', w).forEach((r) => r.onchange = () => { n.from = r.value; saWizDraw(); });
  const t = $('#tpl', w); if (t) t.onchange = () => { n.tpl = t.value; };
  const an = $('#an', w); if (an) an.onchange = () => { n.an = an.checked; };
  const back = $('#wb', w); if (back) back.onclick = () => { n.step--; saWizDraw(); };
  $('#wn', w).onclick = () => {
    if (s === 0 && !n.sfx) n.sfx = n.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20);
    if (s < 5) { n.step++; return saWizDraw(); }
    w.innerHTML = `<div class="card sa-done"><h3>${icon('ok')} ${esc(n.name)} is created</h3><p class="muted">Org id 1240 · @${esc(n.sfx)} · ${n.from === 'tpl' ? 'copied from ' + esc(n.tpl || 'Template: Mother and child health') : 'empty'}. Still to do:</p>
      <ul class="sa-todo"><li>Add the hosting end date in Hosting</li><li>Locations and catchments${n.from === 'tpl' ? ' (location types were copied)' : ''}</li><li>Upload field users</li><li>Languages and translations</li>${n.from === 'empty' ? '<li>Forms: start with the scoping questionnaire</li>' : ''}</ul>
      <div class="row"><button class="btn primary" onclick="toast('Demo: the new organisation is not added to the list')">Go to the new organisation</button><a class="btn" href="#/superadmin/organisation">Back to organisations</a></div></div>`;
    Object.assign(SA_NEW, { step: 0, name: '', sfx: '', admin: '', phone: '', from: 'empty', tpl: '' });
  };
}

/* ---------- Admins (Samanvay staff): role, last login, access review ---------- */
let SA_DIS = false, SA_REVIEW = false;
PAGES.superadmin.accountOrgAdmin = () => saHead('Admins', 'Samanvay staff who can enter every client organisation. Review the list every quarter.', `<button class="btn" id="rv">${SA_REVIEW ? 'Finish review' : 'Start access review'}</button><button class="btn primary" onclick="createDialog('Admins')">${icon('plus')}Create</button>`) +
  `<div class="callout"><b>Last access review:</b> never. ${SA_STAFF.filter((u) => u[4] === 'Active' && u[2] === 'Super admin').length} active super admins. Two need a look: no login for 90+ days, and a shared login.</div>
  <div class="table-wrap"><div class="listbar"><label class="row small"><input type="checkbox" id="sadis" ${SA_DIS ? 'checked' : ''}> Show disabled</label></div><table class="tbl"><thead><tr>${SA_REVIEW ? '<th>Keep?</th>' : ''}<th>Login ID</th><th>Name</th><th>Role</th><th>Last login</th><th>Address</th><th>Status</th></tr></thead><tbody>
  ${SA_STAFF.filter((u) => SA_DIS || u[4] === 'Active').map(([l, n, r, last, st, work]) => { const old = last !== 'Today' && DAYS(last) < -90, shared = /trial|intern/.test(l); return `<tr>${SA_REVIEW ? `<td><input type="checkbox" ${old || shared ? '' : 'checked'} aria-label="Keep ${l}"></td>` : ''}<td class="mono">${l}</td><td>${n}${shared ? ' <span class="tag warn">Shared or temporary login</span>' : ''}</td><td>${r}</td><td class="${old ? 'warnc' : ''}">${last}${old ? ' · 90+ days' : ''}</td><td class="small">${work ? 'Work' : '<span class="tag warn">Not a work address</span>'}</td><td>${st === 'Active' ? '<span class="tag ok">Active</span>' : '<span class="tag">Disabled</span>'}</td></tr>`; }).join('')}
  </tbody></table>${SA_REVIEW ? '<div class="df"><span class="sp"></span><button class="btn danger" onclick="SA_REVIEW=false;render();toast(\'Unticked admins disabled. Review dated 3 Dec 2026.\')">Disable unticked admins</button></div>' : ''}</div>`;
PAGES.superadmin.__after.accountOrgAdmin = () => { $('#sadis').onchange = (e) => { SA_DIS = e.target.checked; render(); }; $('#rv').onclick = () => { SA_REVIEW = !SA_REVIEW; render(); }; };

/* ---------- Accounts and Organisation Groups ---------- */
PAGES.superadmin.account = () => saHead('Accounts', 'An account holds organisations and their admins.') + `<div class="callout">There is one account. When there is only one, this page could sit inside Admins instead of being its own menu item.</div><div class="table-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Region</th><th class="num">Organisations</th><th class="num">Admins</th></tr></thead><tbody><tr><td><b>default</b></td><td>IN</td><td class="num">766</td><td class="num">${SA_STAFF.length}</td></tr></tbody></table></div>`;
PAGES.superadmin.organisationGroup = () => saHead('Organisation Groups', 'Groups share one reporting schema across member organisations.') + `<div class="table-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Schema</th><th>Analytics sync</th><th>Members</th></tr></thead><tbody>${SA_GROUPS.map(([g, db, an, schema]) => { const m = SA_ORGS.filter((o) => o.group === g); return `<tr><td><b>${g}</b></td><td class="mono">${schema || '<span class="tag bad">No schema</span>'}</td><td>${an ? 'On' : 'Off'}${an && !schema ? '<div class="small bad">Sync is on but there is no schema, so reports will not build.</div>' : ''}</td><td>${m.length ? m.map((o) => `<a href="#/superadmin/organisation/${o.id}">${o.name}</a>${saIssues(o).some(([k]) => k !== 'info') ? ' <span class="tag warn">needs a look</span>' : ''}`).join('<br>') : '<span class="muted">No members yet</span>'}</td></tr>`; }).join('')}</tbody></table></div>`;

appRoute('superadmin', 'home');
