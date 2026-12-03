/* Core: the same app bar and the same apps and menus as the Avni Web Console today, with shared, improved components:
   searchable/sortable/paged lists, edit pages with inline checks and a save bar, confirmations with undo, toasts. */

/* ---------- the 10 apps on Home, same names and order as today ---------- */
const APPS = [
  { id: 'admin', name: 'Admin', ic: 'users', d: 'Locations, users, user groups, uploads and organisation settings.' },
  { id: 'appdesigner', name: 'Create App', ic: 'tool', d: 'Subject types, programs, forms, concepts and dashboards.' },
  { id: 'documentation', name: 'Documentation', ic: 'doc', d: 'Write and share help pages for your app.' },
  { id: 'assignment', name: 'Assignment', ic: 'check', d: 'Assign subjects and tasks to users.' },
  { id: 'broadcast', name: 'Broadcast', ic: 'cast', d: 'News for users and WhatsApp messages.' },
  { id: 'translations', name: 'Translations', ic: 'lang', d: 'Upload and download translations for each language.' },
  { id: 'export', name: 'Reports', ic: 'chart', d: 'Longitudinal export and self-service reports.' },
  { id: 'app', name: 'Data Entry App', ic: 'keyboard', d: 'Search, register and fill forms on the web.' },
  { id: 'media', name: 'Media Viewer', ic: 'image', d: 'View and download photos and files.' },
  { id: 'help', name: 'Support And Training', ic: 'help', d: 'Help, training videos and support.' },
];
/* left menus, same labels and order as the current source (OrgManager.jsx, OrgManagerAppDesigner.jsx, reports, assignment, news) */
const MENUS = {
  admin: [['addressLevelType', 'Location Types'], ['locations', 'Locations'], ['catchment', 'Catchments'], ['user', 'Users'], ['userGroups', 'User Groups'], ['task', 'Tasks'], ['upload', 'Upload'], ['identifierSource', 'Identifier Source'], ['identifierUserAssignment', 'Identifier User Assignment'], ['language', 'Languages'], ['organisationDetails', 'Organisation Details'], ['phoneNumberVerification', 'Phone Verification']],
  appdesigner: [['templates', 'Templates'], ['subjectType', 'Subject Types'], ['program', 'Programs'], ['encounterType', 'Encounter Types'], ['forms', 'Forms'], ['concepts', 'Concepts'], ['myDashboardFilters', 'My Dashboard Filters'], ['searchFilters', 'Search Filters'], ['searchResultFields', 'Search Result Fields'], ['bundle', 'Bundle'], ['checklist', 'Checklist'], ['worklistUpdationRule', 'Worklist Updation Rule'], ['relationship', 'Relationships'], ['relationshiptype', 'Relationship Types'], ['video', 'Video Playlist'], ['reportingViews', 'Reporting Views'], ['reportCard', 'Card'], ['dashboard', 'Offline Dashboard'], ['userMessagingConfig', 'User Messaging Config'], ['applicationMenu', 'Application Menu'], ['extensions', 'Extensions'], ['appStorageConfig', 'App Storage Config'], ['ruleFailures', 'Rule Failures']],
  export: [['export', 'Longitudinal Export'], ['newExport', 'New Longitudinal Export'], ['selfservicereports', 'Self-service Reports']],
  assignment: [['subjectAssignment', 'Subject Assignment'], ['taskAssignment', 'Task Assignment']],
  broadcast: [['news', 'News'], ['whatsapp', 'WhatsApp']],
};
const GROUPS = { appdesigner: { templates: 'Start', subjectType: 'Modelling', concepts: 'Questions', myDashboardFilters: 'Search & dashboards', bundle: 'Setup', relationship: 'Relationships', video: 'Content', reportingViews: 'Reports', userMessagingConfig: 'App behaviour', ruleFailures: 'Troubleshooting' } };

const ORG = { name: 'AROEHAN UAT', user: 'siddharth@aroehanuat' };
const ROUTES = {}, AFTER = {};
const route = (n, fn, after) => { ROUTES[n] = fn; if (after) AFTER[n] = after; };

function appbar(appId) {
  const a = APPS.find((x) => x.id === appId);
  return `<header class="appbar"><a class="ttl" href="#/home">Avni Web Console <small>Dev</small></a>${a ? `<span class="app">${a.name}</span>` : ''}<span class="sp"></span>
    <span class="who"><b>${ORG.name}</b> (${ORG.user})</span><a class="ib" href="#/home" title="Home">${icon('home')}</a><button class="ib" title="Account" onclick="account()">${icon('users')}</button></header>`;
}
function layout(appId, cur, body) {
  const m = MENUS[appId];
  if (!m) return `${appbar(appId)}<main class="content" id="main">${body}</main>`;
  const groups = GROUPS[appId] || {};
  const side = `<nav class="side"><label class="find">${icon('search')}<input id="menufind" placeholder="Find in menu" aria-label="Find in menu"></label>${m.map(([id, label]) => `${groups[id] ? `<h6>${groups[id]}</h6>` : ''}<a href="#/${appId}/${id}" data-label="${label.toLowerCase()}" class="${id === cur ? 'on' : ''}">${label}${BADGES[`${appId}/${id}`] ? `<span class="n">${BADGES[`${appId}/${id}`]}</span>` : ''}</a>`).join('')}</nav>`;
  return `${appbar(appId)}<div class="layout">${side}<main class="content" id="main">${body}</main></div>`;
}
const BADGES = { 'appdesigner/ruleFailures': 12, 'admin/upload': 1 };

/* ---------- page header with breadcrumb ---------- */
function head(appId, title, sub, actions = '') {
  const a = APPS.find((x) => x.id === appId);
  return `<div class="crumbs"><a href="#/home">Home</a> <span>›</span> <a href="#/${appId}">${a ? a.name : ''}</a> <span>›</span> <span>${title}</span></div>
    <div class="page-h"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>`;
}

/* ---------- generic list: search, sort, paging, empty state, row click ---------- */
const LISTS = {};
function listPage(appId, key, title, sub, cols, rows, opts = {}) {
  LISTS[key] = { cols, rows, q: '', sort: null, dir: 1, page: 0, per: opts.per || 8, open: opts.open, create: opts.create };
  return head(appId, title, sub, (opts.extra || '') + (opts.create === false ? '' : `<button class="btn primary" onclick="${opts.createFn || `createDialog('${title}')`}">${icon('plus')}Create</button>`)) +
    `${opts.before || ''}<div class="table-wrap"><div class="listbar"><label class="ask">${icon('search')}<input data-ls="${key}" placeholder="Search ${title.toLowerCase()}"></label>${opts.filters || ''}<span class="small muted" id="lc-${key}"></span></div><div id="lt-${key}"></div><div class="pager" id="lp-${key}"></div></div>${opts.after || ''}`;
}
function drawList(key) {
  const L = LISTS[key]; if (!L || !$(`#lt-${key}`)) return;
  let r = L.rows.filter((row) => !L.q || row.join(' ').toLowerCase().includes(L.q.toLowerCase()));
  if (L.sort !== null) r = [...r].sort((a, b) => String(a[L.sort]).localeCompare(String(b[L.sort]), undefined, { numeric: true }) * L.dir);
  const pages = Math.max(1, Math.ceil(r.length / L.per)); L.page = Math.min(L.page, pages - 1);
  const show = r.slice(L.page * L.per, L.page * L.per + L.per);
  $(`#lt-${key}`).innerHTML = r.length ? `<table class="tbl"><thead><tr>${L.cols.map((c, i) => `<th><button data-sort="${i}">${c} ${L.sort === i ? (L.dir > 0 ? '↑' : '↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${show.map((row) => `<tr data-row="${esc(row[0])}">${row.map((c, i) => `<td>${i === 0 ? `<b>${c}</b>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : listEmpty(key, L);
  $(`#lc-${key}`).textContent = `${r.length} of ${L.rows.length}`;
  $(`#lp-${key}`).innerHTML = `<span>Rows per page</span><select class="input" style="width:auto;height:30px" data-per="${key}">${[8, 25, 50].map((n) => `<option ${n === L.per ? 'selected' : ''}>${n}</option>`).join('')}</select><span>${r.length ? L.page * L.per + 1 : 0}–${Math.min(r.length, (L.page + 1) * L.per)} of ${r.length}</span><button class="btn sm ghost" data-pg="-1" ${L.page ? '' : 'disabled'}>‹</button><button class="btn sm ghost" data-pg="1" ${L.page < pages - 1 ? '' : 'disabled'}>›</button>`;
  $$(`#lt-${key} [data-sort]`).forEach((b) => b.onclick = () => { const i = +b.dataset.sort; L.dir = L.sort === i ? -L.dir : 1; L.sort = i; drawList(key); });
  $$(`#lt-${key} [data-row]`).forEach((tr) => tr.onclick = () => L.open ? L.open(tr.dataset.row) : toast(`Opened ${tr.dataset.row}`));
  $$(`#lp-${key} [data-pg]`).forEach((b) => b.onclick = () => { L.page += +b.dataset.pg; drawList(key); });
  const per = $(`#lp-${key} [data-per]`); if (per) per.onchange = () => { L.per = +per.value; L.page = 0; drawList(key); };
}
function wireLists() { $$('[data-ls]').forEach((i) => { i.oninput = () => { LISTS[i.dataset.ls].q = i.value; LISTS[i.dataset.ls].page = 0; drawList(i.dataset.ls); }; drawList(i.dataset.ls); }); }

/* ---------- generic edit form: sections, inline checks, sticky save bar ---------- */
function field(f) {
  const id = `f-${f.k}`;
  let ctl;
  if (f.type === 'select') ctl = `<select class="input" id="${id}" data-k="${f.k}">${f.opts.map((o) => `<option ${o === f.v ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  else if (f.type === 'toggle') ctl = `<div class="row"><button type="button" class="toggle ${f.v ? 'on' : ''}" data-k="${f.k}" data-toggle="1" aria-pressed="${!!f.v}"></button><span class="small muted">${f.v ? 'On' : 'Off'}</span></div>`;
  else if (f.type === 'textarea') ctl = `<textarea class="input" id="${id}" data-k="${f.k}">${esc(f.v || '')}</textarea>`;
  else ctl = `<input class="input" id="${id}" data-k="${f.k}" type="${f.type || 'text'}" value="${esc(f.v || '')}" ${f.ph ? `placeholder="${f.ph}"` : ''}>`;
  return `<div class="field" ${f.wide ? 'style="grid-column:1/-1"' : ''}><label for="${id}">${f.l}${f.req ? ' <span style="color:var(--clay)">*</span>' : ''}</label>${ctl}${f.hint ? `<span class="hint">${f.hint}</span>` : ''}<div class="err" id="e-${f.k}" hidden></div></div>`;
}
function editForm(sections, saveLabel = 'Save') {
  return `<form class="card" id="ef" novalidate>${sections.map(([t, fields]) => `<div class="section"><h4>${t}</h4><div class="formgrid">${fields.map(field).join('')}</div></div>`).join('<hr class="soft">')}
    <div class="savebar"><span class="dirty" id="dirty">${icon('ok')}No unsaved changes</span><button type="button" class="btn" onclick="history.back()">Cancel</button><button class="btn primary">${icon('ok')}${saveLabel}</button></div></form>`;
}
function wireForm(rules = {}) {
  const f = $('#ef'); if (!f) return;
  const dirty = () => { $('#dirty').innerHTML = `${icon('clock')}Unsaved changes`; };
  $$('[data-k]', f).forEach((el) => { el.addEventListener('input', dirty); el.addEventListener('change', dirty); });
  $$('[data-toggle]', f).forEach((b) => b.onclick = () => { b.classList.toggle('on'); b.nextElementSibling.textContent = b.classList.contains('on') ? 'On' : 'Off'; dirty(); });
  const check = (el) => { const r = rules[el.dataset.k]; const msg = r ? r(el.value) : ''; const e = $(`#e-${el.dataset.k}`); if (e) { e.hidden = !msg; e.innerHTML = msg ? `${icon('alert')}${msg}` : ''; } el.classList.toggle('bad', !!msg); return !msg; };
  $$('input[data-k],select[data-k],textarea[data-k]', f).forEach((el) => el.addEventListener('blur', () => check(el)));
  f.onsubmit = (e) => { e.preventDefault(); const bad = $$('input[data-k],select[data-k],textarea[data-k]', f).filter((el) => !check(el)); if (bad.length) { bad[0].focus(); toast(`${bad.length} field${bad.length > 1 ? 's need' : ' needs'} a fix before saving`); return; } $('#dirty').innerHTML = `${icon('ok')}Saved just now`; toast('Saved'); };
}
const req = (label) => (v) => v.trim() ? '' : `${label} is required`;

/* ---------- toast, dialog, confirmation with undo ---------- */
let toastT;
function toast(msg, undo) {
  const t = $('#toast'); t.innerHTML = `${icon('ok')}<span>${msg}</span>${undo ? '<button id="undoBtn">Undo</button>' : ''}`;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3800);
  if (undo) $('#undoBtn').onclick = () => { undo(); t.classList.remove('show'); };
}
function dialog(html, onOpen) { $('#dialog').innerHTML = html; $('#scrim').classList.add('open'); onOpen && onOpen($('#dialog')); }
function closeDialog() { $('#scrim').classList.remove('open'); }
function createDialog(what) {
  dialog(`<div class="dh"><h3>Create: ${what.replace(/s$/, '')}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db">${field({ k: 'nm', l: 'Name', req: true, ph: 'Type a name' })}</div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="cd">Create</button></div>`, (d) => {
    $('#cd', d).onclick = () => { const v = $('#f-nm', d).value.trim(); if (!v) { $('#e-nm', d).hidden = false; $('#e-nm', d).innerHTML = `${icon('alert')}Name is required`; $('#f-nm', d).classList.add('bad'); return; } closeDialog(); toast(`“${esc(v)}” created`); };
    setTimeout(() => $('#f-nm', d).focus(), 30);
  });
}
function confirmVoid(what, then) {
  dialog(`<div class="dh"><h3>Void ${what}?</h3></div><div class="db"><p>It will be hidden from lists and phones on their next sync. Data is kept and can be restored.</p></div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn danger" id="cv">Void</button></div>`, (d) => { $('#cv', d).onclick = () => { closeDialog(); then && then(); toast(`${what} voided`, () => toast(`${what} restored`)); }; });
}
function account() { dialog(`<div class="dh"><h3>${ORG.user}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db"><div class="kv"><dt>Organisation</dt><dd>${ORG.name}</dd><dt>Environment</dt><dd>Dev</dd></div><p style="margin:12px 0 0"><a href="#/superadmin/home" onclick="closeDialog()">Super admin view, for Samanvay staff ›</a></p><hr class="soft"><div class="row"><button class="toggle ${localStorage.getItem('avni-notes') === 'off' ? '' : 'on'}" onclick="toggleNotes()"></button><span>Show “Improved on this page” notes</span></div><div class="row" style="margin-top:10px"><button class="toggle ${localStorage.getItem('avni-empty') === '1' ? 'on' : ''}" onclick="toggleEmpty()"></button><span>Show as a new organisation (no data), to see empty states</span></div></div><div class="df"><button class="btn" onclick="closeDialog();toast('Password change link sent')">Change password</button><button class="btn danger" onclick="closeDialog();toast('Logged out (demo)')">Log out</button></div>`); }

/* ---------- Avni Autopilot (exists today as the floating button) ---------- */
function autopilot() {
  const dr = $('#drawer');
  dr.innerHTML = `<div class="dh">${icon('spark')}<h3>Avni Autopilot</h3><button class="btn ghost sm" onclick="$('#drawer').classList.remove('open')">${icon('x')}</button></div><div class="db" id="chat"><div class="msg bot"><div>Hi! Ask how to do something in the console. I answer with the steps and a link to the right page.</div></div></div>
    <form class="ask" id="apf" style="margin:12px 16px;max-width:none"><input id="api" placeholder="e.g. How do I add a user?"><button class="btn primary sm">${icon('send')}</button></form>`;
  dr.classList.add('open');
  $('#apf').onsubmit = (e) => { e.preventDefault(); const q = $('#api').value.trim(); if (!q) return; $('#chat').insertAdjacentHTML('beforeend', `<div class="msg me"><div>${esc(q)}</div></div><div class="msg bot"><div>Admin › Users › Create. Fill Login ID, name, catchment and user groups, then Save. <a class="btn sm primary" style="margin-top:8px" href="#/admin/user" onclick="$('#drawer').classList.remove('open')">Open Users</a></div></div>`); $('#api').value = ''; };
}

/* ---------- router ---------- */
function go(h) { location.hash = h; }
function render() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'about').split('/');
  const fn = ROUTES[parts[0]] || ROUTES.home;
  $('#toast').classList.remove('show');
  $('#root').innerHTML = fn(parts.slice(1));
  window.scrollTo(0, 0);
  const mf = $('#menufind'); if (mf) mf.oninput = () => $$('.side a').forEach((a) => { a.style.display = a.dataset.label.includes(mf.value.toLowerCase()) ? '' : 'none'; });
  const imp = $('details.imp'), ph = $('.page-h'); if (imp && ph) ph.after(imp);
  wireLists();
  (AFTER[parts[0]] || (() => {}))(parts.slice(1));
}
function start() {
  $('#fab').onclick = autopilot;
  $('#scrim').addEventListener('click', (e) => { if (e.target.id === 'scrim') closeDialog(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDialog(); $('#drawer').classList.remove('open'); } });
  /* a visitor's first page in a session is the About page, even from a shared #/home link; deep links to other pages still open as given */
  if (!sessionStorage.getItem('avni-seen') && /^#?\/?(home)?$/.test(location.hash)) history.replaceState(null, '', '#/about');
  sessionStorage.setItem('avni-seen', '1');
  window.addEventListener('hashchange', render); render();
}

/* ---------- "What's improved here" note (toggle in the account menu; on by default for reviewers) ---------- */
/* source chips: GitHub issue (repo#n), Freshdesk ticket (FD#n), private product-ops card (ops#n), Notion page, or an audit persona */
/* closed GitHub issues and tickets fixed by a release, per the avni-upstream code and board on 3 Dec 2026: already in Avni */
const SHIPPED = new Set(["avni-product#1901", "avni-webapp#1397", "avni-webapp#1461", "avni-webapp#1752", "avni-webapp#1758", "avni-webapp#1766", "avni-webapp#1769", "avni-webapp#1779", "avni-webapp#1781", "avni-webapp#1782", "avni-webapp#1793", "avni-webapp#1797", "avni-webapp#1805", "avni-webapp#1807", "avni-webapp#1810", "avni-webapp#1821", "avni-webapp#1827", "avni-webapp#1830", "avni-webapp#1843", "avni-webapp#1848", "FD#8238", "FD#8040", "FD#7135", "FD#7308", "FD#7074", "FD#7358", "FD#7048", "FD#8687", "FD#6742", "FD#6294", "FD#7044", "FD#7621", "FD#7997", "FD#7842", "In-product"]);
function src(t) {
  t = t.trim();
  if (SHIPPED.has(t)) return src0(t).replace('class="src', 'class="src shipped').replace(/title="[^"]*"/, 'title="Already in Avni (closed or released)"').replace('>' + t + '<', '>✓ ' + (t === 'In-product' ? 'In Avni' : t) + '<');
  return src0(t);
}
function src0(t) {
  let m = t.match(/^(avni-webapp|avni-product)#(\d+)$/);
  if (m) return `<a class="src gh" href="https://github.com/avniproject/${m[1]}/issues/${m[2]}" target="_blank" rel="noopener" title="GitHub issue">${t}</a>`;
  m = t.match(/^FD#(\d+)$/);
  if (m) return `<a class="src fdesk" href="https://avni.freshdesk.com/a/tickets/${m[1]}" target="_blank" rel="noopener" title="Freshdesk support ticket">${t}</a>`;
  const kind = t.startsWith('Notion') ? 'notion' : t.startsWith('ops#') ? 'ops' : 'audit';
  return `<a class="src ${kind}" title="${{ notion: 'Notion client page', ops: 'Product-ops board card (private)', audit: 'From the 3 Dec audit' }[kind]}">${t}</a>`;
}
/* inline "why this is here" chips beside a feature; hidden with the Reviewer notes switch */
function why(list) { const t = String(list || '').split(/,\s*/).filter(Boolean); return !t.length || localStorage.getItem('avni-notes') === 'off' ? '' : `<span class="why">${t.map(src).join('')}</span>`; }
/* lines may end with [source] tags: GitHub issues, private ops board cards, or Notion client pages */
function improved(points) {
  if (localStorage.getItem('avni-notes') === 'off') return '';
  const fmt = (p) => p.replace(/\[([^\]]+)\]/g, (_, t) => t.split(/,\s*/).map(src).join(''));
  const n = points.reduce((k, p) => k + (p.match(/\[[^\]]+\]/g) || []).length, 0);
  const line = (p) => { const tags = (p.match(/\[([^\]]+)\]/g) || []).flatMap((m) => m.slice(1, -1).split(/,\s*/)); return tags.length && tags.every((t) => SHIPPED.has(t.trim())) ? `<li class="shipped-line"><b>Already in Avni</b> · ${fmt(p)}</li>` : `<li>${fmt(p)}</li>`; };
  return `<details class="callout imp" ${localStorage.getItem('avni-imp-open') === '1' ? 'open' : ''} ontoggle="localStorage.setItem('avni-imp-open', this.open ? '1' : '0')"><summary><b>On this page</b><span class="small muted">${points.length} change${points.length > 1 ? 's' : ''}${n ? ` · ${n} from client and board asks` : ''}</span></summary><ul>${points.map(line).join('')}</ul></details>`;
}
function toggleNotes() { localStorage.setItem('avni-notes', localStorage.getItem('avni-notes') === 'off' ? 'on' : 'off'); closeDialog(); render(); }

/* ---------- one route per app: #/<app>/<menu item>/<record> ; unknown items fall back to the first menu item ---------- */
const PAGES = {};
function appRoute(appId, def) {
  route(appId, (a) => {
    const cur = a[0] && (PAGES[appId][a[0]] || (MENUS[appId] || []).some(([id]) => id === a[0])) ? a[0] : def;
    const label = ((MENUS[appId] || []).find(([id]) => id === cur) || [cur, cur])[1];
    const fn = PAGES[appId][cur];
    return layout(appId, cur, fn ? fn(a.slice(1), label) : genericList(appId, cur, label));
  }, (a) => { const cur = a[0] || def; const w = (PAGES[appId].__after || {})[cur]; w && w(a.slice(1)); });
}
/* every other menu item: the same list page today's console shows, with the shared list improvements */
const SAMPLE = {
  task: [['Call back: ANC missed', 'Call', 'Open', 'Meena Wagh'], ['Verify address', 'Open subject', 'Completed', 'Sunita Bhoir']],
  identifierUserAssignment: [['Sunita Bhoir', 'AROEHAN IDs', '1001', '1500', '1043'], ['Kavita Dhodi', 'AROEHAN IDs', '1501', '2000', '1502']],
};
function genericList(appId, id, label) {
  const rows = SAMPLE[id] || [[`${label} 1`, 'Active', 'Today'], [`${label} 2`, 'Active', '2 Dec 2026'], [`${label} 3`, 'Voided', '28 Nov 2026']];
  const cols = SAMPLE[id] ? (id === 'task' ? ['Name', 'Type', 'Status', 'Assigned to'] : ['User', 'Identifier source', 'From', 'To', 'Last used']) : ['Name', 'Status', 'Last modified'];
  return listPage(appId, id, label, '', cols, rows);
}
