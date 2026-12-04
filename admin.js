/* ADMIN: same 12 menu items and the same fields as today (OrgManager.jsx, user.jsx).
   Additions are cited inline with why(): GitHub issues, Freshdesk tickets (FD#), Notion pages, audit personas. */
PAGES.admin = { __after: {} };
/* org settings read by the Data Entry App (attendance back-dating, absence reason); in memory only */
var ORGSET = window.ORGSET || { backdate: { Teacher: 7, ASHA: 7, Supervisor: 30, Admin: 9999 }, reasonRequired: true, approvalForms: { 'ANC Visit': true, 'Pregnancy Enrolment': true, 'Individual Registration': false, Delivery: false }, env: localStorage.getItem('avni-env') || 'UAT' };
document.body.classList.toggle('env-prod', ORGSET.env === 'Production');

/* login, name, catchment, email, phone, group, status, last sync (days), app version */
const USERS = [
  ['sunita@aroehanuat', 'Sunita Bhoir', 'Mokhada Block', 'sunita@example.org', '9876500011', 'ASHA', 'Active', 0, '18.3.0'],
  ['kavita@aroehanuat', 'Kavita Dhodi', 'Jawhar Block', '', '9876500012', 'ASHA', 'Active', 3, '18.3.0'],
  ['meena@aroehanuat', 'Meena Wagh', 'Mokhada Block', '', '9876500013', 'Supervisor', 'Active', 1, '18.3.0'],
  ['rekha@aroehanuat', 'Rekha Gavit', 'Jawhar Block', '', '9876500014', 'ASHA', 'Disabled', 41, '17.2.1'],
  ['pooja@aroehanuat', 'Pooja Kadu', 'Mokhada Block', 'pooja@example.org', '9876500015', 'Programme Manager', 'Active', 2, '18.3.0'],
  ['anita@aroehanuat', 'Anita Bhusara', 'Jawhar Block', '', '9876500016', 'ASHA', 'Active', 11, '17.2.1'],
  ['savita@aroehanuat', 'Savita Pardhi', 'Mokhada Block', '', '9876500017', 'ASHA', 'Active', 0, '18.3.0'],
  ['lata@aroehanuat', 'Lata Valvi', 'Jawhar Block', '', '9876500018', 'ASHA', 'Active', 8, '18.2.0'],
  ['admin@aroehanuat', 'Siddharth', 'All', 'admin@example.org', '9876500019', 'Administrators', 'Active', 0, '18.3.0'],
];
const CURRENT_VERSION = '18.3.0';
const statusTag = (s) => `<span class="tag ${s === 'Active' || s === 'Completed' ? 'ok' : s === 'Disabled' || s === 'Failed' ? 'bad' : 'warn'}">${s}</span>`;
const ago = (d) => d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`;

PAGES.admin.addressLevelType = () => improved(['Levels shown as a ladder, so the parent of each type is obvious.', 'Search, sort and paging on every list.']) +
  listPage('admin', 'alt', 'Location Types', 'From the largest area to the smallest. Each type sits inside the one above it.', ['Name', 'Level', 'Parent'], [['District', '4', '—'], ['Block', '3', 'District'], ['Village', '2', 'Block'], ['Hamlet', '1', 'Village']]);

/* ---------- Locations: tree, rename, merge (keeps people and visits) ---------- */
const TREE = { Palghar: { Mokhada: { Khodala: ['Bhovadi', 'Kurlod'], Morhanda: ['Dhondmaryachimet'] }, Jawhar: { Kasatwadi: ['Kelghar'], Nyahale: [] } } };
const LOCDATA = { Bhovadi: [12, 40], Kurlod: [9, 31], Dhondmaryachimet: [4, 11], Kelghar: [7, 22], Khodala: [3, 8], Morhanda: [0, 0], Kasatwadi: [5, 14], Nyahale: [0, 0] };
const NOUSER = { Mokhada: 1, Jawhar: 2 };
const treeHtml = (o, depth = 0) => `<ul class="${depth ? '' : 'tree'}">${Object.entries(Array.isArray(o) ? Object.fromEntries(o.map((x) => [x, null])) : o).map(([k, v]) => `<li><div data-loc="${k}">${v ? '▾' : '•'} <b>${k}</b><span class="ty">${['District', 'Block', 'Village', 'Hamlet'][depth]}</span>${depth === 1 && NOUSER[k] ? `<span class="nouser">${NOUSER[k]} village${NOUSER[k] > 1 ? 's' : ''} with no user</span>` : ''}</div>${v ? treeHtml(v, depth + 1) : ''}</li>`).join('')}</ul>`;
PAGES.admin.locations = () => improved(['Tree view next to the list: see where a village sits without opening it.', 'Create shows only for users who can create locations, instead of a button that does nothing [avni-webapp#1859]', 'Rename a place, or merge it into another, keeping every person and visit [FD#8801]', 'Each block says how many villages have no user, so gaps in coverage show [Client audit]', 'Voiding asks first and can be undone.']) +
  head('admin', 'Locations', 'All places in your organisation.', `<button class="btn" onclick="go('#/admin/upload')">${icon('upload')}Upload locations</button><button class="btn primary" onclick="createDialog('Locations')">${icon('plus')}Create</button>`) +
  `<div class="fd"><div class="card"><label class="ask" style="margin:0 0 12px;box-shadow:none">${icon('search')}<input id="locq" placeholder="Search a place"></label><div id="loctree">${treeHtml(TREE)}</div><p class="small muted" style="margin:10px 0 0">Villages with no user ${why('Client audit')}</p></div><div class="card" id="locinfo"><p class="muted">Pick a place on the left to see and edit it.</p></div></div>`;
PAGES.admin.__after.locations = () => {
  const villages = Object.keys(LOCDATA);
  const show = (n, ty) => {
    const [ppl, vis] = LOCDATA[n] || [0, 0];
    $('#locinfo').innerHTML = `<h3>${n}</h3><p class="muted small" style="margin-top:-6px">${ty} · ${ppl} people · ${vis} visits</p>
      <div class="field"><label>Name</label><div class="row"><input class="input" id="lrn" value="${n}" style="flex:1"><button class="btn" id="lrnb">Rename</button></div><span class="hint">Renaming keeps every person and visit. ${why('FD#8801')}</span></div>
      <div class="field"><label>Merge into ${why('FD#8801')}</label><div class="row"><select class="input" id="lmg" style="flex:1"><option value="">Pick a ${ty.toLowerCase()}</option>${villages.filter((v) => v !== n).map((v) => `<option>${v}</option>`).join('')}</select><button class="btn" id="lmgb">Merge</button></div><span class="hint">Use when the same place was entered twice or under a wrong name.</span></div>
      <hr class="soft"><div class="row"><button class="btn danger" onclick="confirmVoid('${n}')">Void</button></div>`;
    $('#lrnb').onclick = () => { const v = $('#lrn').value.trim(); if (!v || v === n) { toast('Type the new name first'); return; } toast(`Renamed to “${esc(v)}”. ${ppl} people and ${vis} visits kept.`, () => toast(`Name is “${n}” again`)); };
    $('#lmgb').onclick = () => { const to = $('#lmg').value; if (!to) { toast('Pick where to merge'); return; }
      dialog(`<div class="dh"><h3>Merge ${n} into ${to}?</h3></div><div class="db"><p><b>${ppl} people and ${vis} visits</b> move to ${to}, with their enrolments and answers. ${n} is then voided. Users whose catchment had ${n} get ${to} on their next sync.</p></div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="mgok">Merge</button></div>`, (d) => {
        $('#mgok', d).onclick = () => { closeDialog(); const before = [LOCDATA[n], LOCDATA[to]]; LOCDATA[to] = [LOCDATA[to][0] + ppl, LOCDATA[to][1] + vis]; LOCDATA[n] = [0, 0];
          toast(`Merged: ${ppl} people and ${vis} visits now in ${to}`, () => { LOCDATA[n] = before[0]; LOCDATA[to] = before[1]; show(n, ty); }); show(n, ty); };
      }); };
  };
  $$('[data-loc]').forEach((d) => d.onclick = () => { $$('[data-loc]').forEach((x) => x.classList.remove('on')); d.classList.add('on'); show(d.dataset.loc, d.querySelector('.ty').textContent); });
  $('#locq').oninput = (e) => { const q = e.target.value.toLowerCase(); $$('#loctree li').forEach((li) => { li.style.display = !q || li.textContent.toLowerCase().includes(q) ? '' : 'none'; }); };
};
PAGES.admin.catchment = () => improved(['Shows how many places and users each catchment has, so empty ones stand out.']) +
  listPage('admin', 'cat', 'Catchments', 'A catchment is the set of places a user syncs to their phone.', ['Name', 'Places', 'Users'], [['Mokhada Block', '42', '5'], ['Jawhar Block', '37', '4'], ['All', '79', '1'], ['Test catchment', '0', '<span class="tag warn">0, not used</span>']]);

/* ---------- Users: last sync, app version, filters ---------- */
const userRow = (u) => [u[0], u[1], u[2], u[4], `<span class="chip">${u[5]}</span>`, `<span class="${u[7] >= 7 ? 'late' : ''}">${ago(u[7])}</span>`, `<span class="${u[8] !== CURRENT_VERSION ? 'late' : ''}">${u[8]}</span>`, statusTag(u[6])];
const USER_FILTERS = { All: () => true, 'Not synced 7+ days': (u) => u[7] >= 7 && u[6] === 'Active', 'Old app version': (u) => u[8] !== CURRENT_VERSION, Disabled: (u) => u[6] === 'Disabled' };
PAGES.admin.user = (a) => a[0] ? userEdit(a[0]) : improved(['Last sync and app version per user, with filters for users not synced in 7 days or on an old app, the first thing support asks [FD#8814, FD#8458]', 'Status and user group as chips; disabled users are easy to spot.', 'Search across login, name and phone; sort any column; choose rows per page.', 'Click a row to open the user (no small “Edit” link to hunt for).', 'Upload new users only, from a CSV, without touching existing ones [avni-webapp#1752]']) +
  listPage('admin', 'users', 'Users', '', ['Login ID', 'Name of the Person', 'Catchment', 'Phone Number', 'User Groups', 'Last sync', 'App version', 'Status'], USERS.map(userRow), {
    open: (id) => go(`#/admin/user/${encodeURIComponent(id)}`), createFn: "go('#/admin/user/new')",
    filters: Object.keys(USER_FILTERS).map((f, i) => `<button class="chip ${i ? '' : 'on'}" data-uf="${f}">${f} <span class="small muted">${USERS.filter(USER_FILTERS[f]).length}</span></button>`).join('') + why('FD#8814, FD#8458') });
function userEdit(id) {
  const u = USERS.find((x) => x[0] === decodeURIComponent(id)) || ['', '', 'Mokhada Block', '', '', 'ASHA', 'Active', null, ''];
  const isNew = !u[0];
  return improved(['A read-only panel shows what this user can see and do, so “why can’t she see this village?” is answered without a phone [FD#8060, FD#8259]', 'After saving, the page says when the change reaches the phone, using the last sync [FD#8814]', 'Catchment villages as a wide, searchable checklist instead of a narrow dropdown [FD#8110]', 'Checks as you type: a login ID with a space gets a plain message, not a server error [avni-webapp#1765]; 10-digit phone; email.', 'Save bar stays visible and says when you have unsaved changes.']) +
    head('admin', isNew ? 'New user' : u[1], isNew ? 'They can log in on the phone once saved.' : `${u[0]} · last sync ${ago(u[7])} · app ${u[8]}`, isNew ? '' : `<button class="btn" onclick="toast('Password reset sent')">${icon('lock')}Reset password</button><button class="btn danger" onclick="confirmVoid('${u[1]}')">Disable</button>`) +
    `<div class="useredit"><div>${editForm([
      ['Login', [{ k: 'username', l: 'Login ID (username)', req: true, v: u[0].split('@')[0], hint: 'Will be ' + (u[0].split('@')[0] || 'name') + '@aroehanuat' }, { k: 'name', l: 'Name of the Person', req: true, v: u[1] }]],
      ['Contact', [{ k: 'email', l: 'Email Address', v: u[3], type: 'email' }, { k: 'phone', l: 'Phone Number', req: true, v: u[4], hint: '10 digits, no +91' }]],
      ['Access', [{ k: 'catchment', l: 'Catchment', type: 'select', opts: ['Mokhada Block', 'Jawhar Block', 'All'], v: u[2] }, { k: 'groups', l: 'User Groups', type: 'select', opts: ['ASHA', 'Supervisor', 'Programme Manager', 'Administrators'], v: u[5] }, { k: 'scope', l: 'Operating Scope', type: 'select', opts: ['By Catchment', 'None'], v: 'By Catchment' }]],
      ['Phone settings', [{ k: 'lang', l: 'Preferred Language', type: 'select', opts: ['Marathi', 'English', 'Hindi'], v: 'Marathi' }, { k: 'dp', l: 'Date Picker Mode', type: 'select', opts: ['Calendar', 'Spinner'], v: 'Calendar' }, { k: 'tp', l: 'Time Picker Mode', type: 'select', opts: ['Clock', 'Spinner'], v: 'Clock' }, { k: 'loc', l: 'Track Location', type: 'toggle', v: false }]],
    ], isNew ? 'Create user' : 'Save')}</div><aside class="card cansee" id="cansee"></aside></div>`;
}
const CATCH = { 'Mokhada Block': ['Bhovadi', 'Kurlod', 'Khodala', 'Dhondmaryachimet', 'Morhanda'], 'Jawhar Block': ['Kelghar', 'Kasatwadi', 'Nyahale'], All: ['Bhovadi', 'Kurlod', 'Khodala', 'Dhondmaryachimet', 'Morhanda', 'Kelghar', 'Kasatwadi', 'Nyahale'] };
const GROUP_CAN = { ASHA: ['Register and edit people', 'Fill ANC, Delivery, PNC and Growth Monitoring', 'No approval'], Supervisor: ['View and edit people', 'Fill all visit forms', 'Approve Level 1'], 'Programme Manager': ['View only', 'Reports and exports', 'Approve Level 2'], Administrators: ['Everything', 'Create App and Admin', 'Approve all levels'] };
PAGES.admin.__after.user = (a) => {
  if (!a[0]) {
    $$('[data-uf]').forEach((c) => c.onclick = () => { $$('[data-uf]').forEach((x) => x.classList.toggle('on', x === c)); LISTS.users.rows = USERS.filter(USER_FILTERS[c.dataset.uf]).map(userRow); LISTS.users.page = 0; drawList('users'); });
    return;
  }
  const u = USERS.find((x) => x[0] === decodeURIComponent(a[0]));
  /* catchment: wide searchable checklist replaces the narrow dropdown (FD#8110) */
  const sel = $('#f-catchment'), box = document.createElement('div'); box.className = 'vpick';
  const picked = new Set(CATCH[sel.value] || []);
  const drawPick = (q = '') => { box.innerHTML = `<div class="row" style="margin-bottom:6px"><label class="ask" style="flex:1">${icon('search')}<input id="vq" placeholder="Search villages" value="${esc(q)}"></label><span class="small muted">${picked.size} picked ${why('FD#8110')}</span></div><div class="vlist">${CATCH.All.filter((v) => v.toLowerCase().includes(q.toLowerCase())).map((v) => `<label><input type="checkbox" data-v="${v}" ${picked.has(v) ? 'checked' : ''}> ${v}</label>`).join('')}</div>`;
    $('#vq', box).oninput = (e) => { const p = e.target.selectionStart; drawPick(e.target.value); const i = $('#vq', box); i.focus(); i.setSelectionRange(p, p); };
    $$('[data-v]', box).forEach((c) => c.onchange = () => { c.checked ? picked.add(c.dataset.v) : picked.delete(c.dataset.v); $('#dirty').innerHTML = `${icon('clock')}Unsaved changes`; drawPick($('#vq', box).value); cansee(); }); };
  sel.closest('.field').style.gridColumn = '1/-1'; sel.after(box); sel.onchange = () => { picked.clear(); (CATCH[sel.value] || []).forEach((v) => picked.add(v)); drawPick(); cansee(); };
  drawPick();
  const cansee = () => { const g = $('#f-groups').value; $('#cansee').innerHTML = `<h3>What this user can see ${why('FD#8060, FD#8259')}</h3><p class="small muted" style="margin-top:-6px">Read only. Changes on the left update this.</p>
    <h4 class="sec">Villages (${picked.size})</h4><p class="small">${[...picked].join(', ') || '<span class="late">None: this user will see no one</span>'}</p>
    <h4 class="sec">Can do (${esc(g)})</h4><ul class="uselist">${(GROUP_CAN[g] || []).map((x) => `<li>${x}</li>`).join('')}</ul>${typeof EVERYONE_ALL !== 'undefined' && EVERYONE_ALL && g !== 'Administrators' ? `<p class="small ev-note">${icon('alert')}<span>Also <b>everything</b>, because the Everyone group has every permission. <a href="#/admin/userGroups">Fix in User Groups</a></span></p>` : ''}
    <h4 class="sec">Phone</h4><p class="small">${u ? `Last sync ${ago(u[7])} · app ${u[8]}${u[8] !== CURRENT_VERSION ? ' <span class="late">(old)</span>' : ''}` : 'Not logged in yet'}</p>`; };
  $('#f-groups').addEventListener('change', cansee); cansee();
  wireForm({
    username: (v) => !v.trim() ? 'Login ID is required' : /\s/.test(v) ? 'Login ID cannot have spaces. Try ' + v.trim().toLowerCase().replace(/\s+/g, '.') : /^[a-z0-9._-]+$/.test(v) ? '' : 'Use small letters, numbers, dot or dash only',
    name: req('Name of the Person'),
    phone: (v) => /^\d{10}$/.test(v.replace(/\s/g, '')) ? '' : 'Enter a 10-digit mobile number',
    email: (v) => !v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'This does not look like an email address',
  });
  const f = $('#ef'), orig = f.onsubmit;
  f.onsubmit = (e) => { orig(e); if (!$('#dirty').textContent.includes('Saved')) return; const n = $('#f-name').value.trim() || 'This user';
    $('#dirty').innerHTML = `${icon('ok')}Saved. ${esc(n)}’s phone gets this at next sync${u ? `; last synced ${ago(u[7]).toLowerCase()}` : ''}. ${why('FD#8814')}`;
    toast(`Saved. ${n}’s phone gets this at next sync${u ? `, last synced ${ago(u[7]).toLowerCase()}` : ''}.`); };
};

/* ---------- User Groups: presets, approval columns, no self-approval, change log ---------- */
const GROUPS_ = [['Everyone', 9, 'All'], ['ASHA', 6, 'Register, visits'], ['Supervisor', 1, 'Register, visits, approve'], ['Programme Manager', 1, 'View all'], ['Administrators', 1, 'All']];
PAGES.admin.userGroups = (a) => a[0] ? groupDetail(decodeURIComponent(a[0])) : improved(['User count and a one-line summary of what each group can do.']) +
  listPage('admin', 'ug', 'User Groups', '', ['Name', 'Users', 'Can do'], GROUPS_.map((g) => [g[0], g[1], g[2]]), { open: (id) => go(`#/admin/userGroups/${encodeURIComponent(id)}`) });
const PERMS = ['View', 'Register', 'Edit', 'Void', 'Approve', 'Edit after approval'];
const PRESETS = { 'View only': [0], 'Data entry': [0, 1, 2], 'Supervisor (approve)': [0, 1, 2, 4], Admin: [0, 1, 2, 3, 4, 5] };
const PRESET_OF = { ASHA: 'Data entry', Supervisor: 'Supervisor (approve)', 'Programme Manager': 'View only', Administrators: 'Admin', Everyone: 'View only' };
const PERMLOG = [['24 Jul 2026', 'Kavita Dhodi', 'removed “PCV Vaccination” from ASHA'], ['24 Jul 2026', 'Kavita Dhodi', 'removed “Scd disability” from ASHA'], ['2 Oct 2025', 'Siddharth', 'gave Approve to Project Leads (was on Administrators)'], ['14 Sep 2025', 'Pooja Kadu', 'made Programme Manager view only']];
function groupDetail(g) {
  const rows = ['Individual', 'Household', '↳ Pregnancy', '↳ Child', '↳ PNC'], on = PRESETS[PRESET_OF[g]] || [0];
  const approvalOn = Object.entries(ORGSET.approvalForms).filter(([, v]) => v).map(([k]) => k);
  return improved(['Presets set the whole grid in one click, including a view-only group that cannot edit [FD#7463]', 'Approve and Edit after approval are columns, with a plain line on what Approve does and which forms need approval [FD#7066, FD#8446]', 'No one can approve their own entry: a fixed rule, shown here [Notion: Restrictions in the Approval Flow]', 'A log of permission changes below the grid answers “why did these forms disappear?” [FD#8259]', 'Permissions as one grid: rows are subject types and programs, columns are actions; “All” per row.', 'Tabs kept: Permissions, Users, Dashboards.', 'Home page: “See Home insights” decides who sees the three work panels on Home [Ask 3 Dec 2026]']) +
    head('admin', g, 'User Group Details') + `<div class="tabsbar"><button class="on">Permissions</button><button onclick="toast('Users tab: same list as today')">Users</button><button onclick="toast('Dashboards tab: same as today')">Dashboards</button></div>
    <div class="card"><div class="row presets"><span class="small muted">Start from</span>${Object.keys(PRESETS).map((p) => `<button class="chip ${p === PRESET_OF[g] ? 'on' : ''}" data-preset="${p}">${p}</button>`).join('')}${why('FD#7463')}</div>
    <table class="perm"><thead><tr><th>Subject type / program</th><th>All</th>${PERMS.map((p) => `<th>${p}</th>`).join('')}</tr></thead><tbody>
    ${rows.map((r, i) => `<tr><td>${r}</td><td><input type="checkbox" data-all="${i}" aria-label="All for ${r}"></td>${PERMS.map((p, j) => `<td><input type="checkbox" data-r="${i}" data-c="${j}" aria-label="${p} ${r}" ${on.includes(j) ? 'checked' : ''}></td>`).join('')}</tr>`).join('')}</tbody></table>
    <div class="approve-note"><p><b>Approve</b> lets this group accept or reject entries before they count in reports. Approval is on for: ${approvalOn.join(', ')} <a href="#/admin/organisationDetails">(change)</a>. ${why('FD#7066, FD#8446')}</p>
    <p class="locked">${icon('lock')} No one can approve their own entry, whatever the group. ${why('Notion: Restrictions in the Approval Flow')}</p></div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" onclick="toast('Permissions saved. Phones get them at next sync.')">Save permissions</button></div></div>
    <div class="card" style="margin-top:14px"><h3>Home page</h3><label class="row priv"><input type="checkbox" data-insights ${insightsFor(g) ? 'checked' : ''}><span><b>See Home insights</b><span class="small muted" style="display:block">Needs a look, Field sync and Recent changes under the app cards. Off: the cards only. Saved at once; applies the next time the user opens Home.${g === 'Everyone' ? ' <b>Everyone includes every user</b>, so this turns the panels on for all of them.' : ''}</span></span></label></div>
    <div class="card" style="margin-top:14px"><h3>Changes to this group ${why('FD#8259')}</h3><table class="tbl mini"><thead><tr><th>When</th><th>Who</th><th>What</th></tr></thead><tbody>${PERMLOG.map((l) => `<tr><td class="small">${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td></tr>`).join('')}</tbody></table></div>`;
}
PAGES.admin.__after.userGroups = (a) => {
  if (!a[0]) return;
  const ins = $('[data-insights]'); if (ins) ins.onchange = () => { const g = decodeURIComponent(a[0]); setInsights(g, ins.checked); toast(`Home insights ${ins.checked ? 'on' : 'off'} for ${g}.`, () => { setInsights(g, !ins.checked); ins.checked = !ins.checked; }); };
  $$('[data-all]').forEach((c) => c.onchange = () => $$(`[data-r="${c.dataset.all}"]`).forEach((x) => x.checked = c.checked));
  $$('[data-preset]').forEach((b) => b.onclick = () => { const on = PRESETS[b.dataset.preset]; $$('[data-preset]').forEach((x) => x.classList.toggle('on', x === b)); $$('[data-c]').forEach((x) => x.checked = on.includes(+x.dataset.c)); $$('[data-all]').forEach((x) => x.checked = false); toast(`Preset “${b.dataset.preset}” applied. Save to keep it.`); });
};

/* ---------- Upload: purpose and column guide per type, checks in words, read/created/skipped ---------- */
const UPLOAD_TYPES = {
  'Locations': ['Add villages and other places under the right parent.', [['Location Type', 'The type, as in Location Types', 'Village'], ['Name', 'Name of the place', 'Bhovadi'], ['Parent', 'The place it sits in', 'Khodala'], ['GPS coordinates', 'Leave empty if not known; else “lat,long”', '19.87,73.34']], 'FD#6653'],
  'Users & Catchments': ['Create users and give each a catchment in one file.', [['Location with full hierarchy', 'Where the user works, every level from top, separated by |. This is not the catchment.', 'Palghar|Mokhada|Khodala'], ['Catchment Name', 'The set of places the user syncs', 'Mokhada Block'], ['Username', 'Login ID, no spaces', 'sunita'], ['Mobile Number', '10 digits', '9876500011']], 'FD#7833'],
  'Users (new only)': ['Create only new users; existing users are not touched.', [['Username', 'Login ID, no spaces', 'lata'], ['Catchment Name', 'Existing catchment', 'Jawhar Block']], 'avni-webapp#1752'],
  'Identifier User Assignment': ['Give many users their ID ranges at once, instead of one by one on screen.', [['Username', 'Login ID', 'sunita'], ['Identifier Source', 'As in Identifier Source', 'AROEHAN IDs'], ['From', 'First ID', '1001'], ['To', 'Last ID', '1500']], 'FD#7841, avni-webapp#1860'],
  'Subject: Individual': ['Register people.', [['Id from previous system', 'Your own ID, to find duplicates', 'K-1043'], ['First Name', '', 'Sapna'], ['Date Of Birth', 'YYYY-MM-DD', '2002-03-12'], ['Address', 'Full hierarchy with |', 'Palghar|Mokhada|Khodala|Bhovadi']], 'FD#7367'],
  'Program Enrolment: Pregnancy': ['Enrol registered people in a program, with enrolment answers.', [['Subject Id', 'ID of the registered person', 'K-1043'], ['Enrolment Date', 'YYYY-MM-DD', '2026-10-02'], ['Danger signs', 'Several answers: separate with a comma inside quotes', '"Bleeding, Swelling"']], 'FD#7823'],
  'Program Encounter: ANC': ['Add visit details for all questions. Use this sample, not “Upload visit schedule”, when you need every question.', [['Subject Id', '', 'K-1043'], ['Visit Date', 'YYYY-MM-DD', '2026-11-30'], ['Weight', 'Number, 25–150', '48']], 'FD#7367'],
  'Program Enrolment: exited': ['Upload exits with exit date and reason.', [['Subject Id', '', 'K-1012'], ['Exit Date', 'YYYY-MM-DD', '2026-11-30']], 'avni-webapp#1769'],
  'Program Encounter: cancelled': ['Upload cancelled visits with the reason.', [['Subject Id', '', 'K-1043'], ['Cancel Date', 'YYYY-MM-DD', '2026-11-28'], ['Cancellation reason', 'One of the reasons in the form', 'Migrated']], 'avni-webapp#1758'],
  'Location Hierarchy': ['Create the place types and places together.', [['District', '', 'Palghar'], ['Block', '', 'Mokhada'], ['Village', '', 'Bhovadi']], 'FD#6653'],
};
const JOBS = [['users-mokhada.csv', 'Users & Catchments', '2 Dec, 16:10', 'Completed', 8, 8, 0], ['villages.csv', 'Locations', '1 Dec, 11:02', 'Failed', 42, 40, 2], ['nala-users-2026.csv', 'Users & Catchments', '27 Nov, 10:40', 'Completed', 31, 30, 1]];
const jobRow = (j) => `<tr><td><b>${j[0]}</b></td><td>${j[1]}</td><td class="small">${j[2]}</td><td>${statusTag(j[3])}</td><td class="num">${j[4]}</td><td class="num">${j[5]}</td><td class="num ${j[6] ? 'late' : ''}">${j[6]}</td><td>${j[6] ? `<a href="#" onclick="toast('${j[0].replace('.csv', '')}-problem-rows.csv downloaded: ${j[6]} rows with the reason in the last column');return false">Download problem rows</a>` : ''}</td></tr>`;
PAGES.admin.upload = () => improved(['Each type says what it is for and shows its columns with an example, so the right sample is picked [FD#7833, FD#7367, FD#6653, FD#7823]', 'The file is checked first: each bad row says what is wrong and how to fix it, e.g. add a missing answer from here [FD#7985]', 'Every job shows read, created and skipped, with a problem-rows file that always downloads [FD#7193, FD#7070]', 'Identifier ranges for many users at once [FD#7841, avni-webapp#1860]; exited and cancelled enrolments [avni-webapp#1769, avni-webapp#1758]', 'Jobs table has no blank rows [avni-webapp#1775]']) +
  head('admin', 'Upload', 'Add many records at once from a CSV file.') +
  `<div class="card"><div class="upgrid"><div><div class="field"><label>Type</label><select class="input" id="uptype">${Object.keys(UPLOAD_TYPES).map((t) => `<option>${t}</option>`).join('')}</select></div>
    <div class="field"><label>Mode</label><select class="input"><option>Create new</option><option>Create or update</option></select></div>
    <a href="#" class="small" onclick="toast('Sample CSV for '+$('#uptype').value+' downloaded');return false">${icon('download')} Download sample file</a></div>
    <div id="upguide"></div></div>
    <div class="drop" id="drop">${icon('upload')}<p><b>Choose a CSV file</b> or drop it here</p><p class="small muted">Demo: click to check a sample file with 2 problem rows</p></div><div id="upcheck"></div></div>
    <h3 style="margin:22px 0 10px">Upload jobs ${why('FD#7193, FD#7070')}</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>File</th><th>Type</th><th>Started</th><th>Status</th><th class="num">Read</th><th class="num">Created</th><th class="num">Skipped</th><th></th></tr></thead><tbody id="jobs">${JOBS.map(jobRow).join('')}</tbody></table></div>`;
PAGES.admin.__after.upload = () => {
  const guide = () => { const [what, cols, s] = UPLOAD_TYPES[$('#uptype').value]; $('#upguide').innerHTML = `<p class="uppurpose">${what} ${why(s)}</p><table class="tbl mini"><thead><tr><th>Column</th><th>What to put</th><th>Example</th></tr></thead><tbody>${cols.map((c) => `<tr><td><b>${c[0]}</b></td><td class="small">${c[1] || '—'}</td><td><code class="uuid">${c[2]}</code></td></tr>`).join('')}</tbody></table>`; };
  $('#uptype').onchange = guide; guide();
  $('#drop').onclick = () => {
    const yearOK = { v: false };
    const draw = () => {
      const rows = [['sunita', 'Palghar|Mokhada|Khodala', 'Mokhada Block', '2026-27', ''], ['priti', 'Palghar|Mokhada|Khodla', 'Mokhada Block', '2026-27', 'parent'], ['lata', 'Palghar|Jawhar|Kasatwadi', 'Jawhar Block', '2026-27', '']];
      const bad = rows.map((r) => r[4] === 'parent' ? `“Khodla” is not a place under Mokhada. Did you mean Khodala?` : !yearOK.v ? `'2026-27' is not an answer for Year.` : '');
      const nBad = bad.filter(Boolean).length;
      $('#upcheck').innerHTML = `<hr class="soft"><div class="callout ${nBad ? 'warn' : 'ok'}">${icon(nBad ? 'alert' : 'ok')}<div>${nBad ? `<b>${nBad} of 3 rows have a problem.</b> Fix them here or in the file. Nothing is saved until you press Upload.` : '<b>All 3 rows are ready.</b>'}</div></div>
        <table class="tbl"><thead><tr><th>Row</th><th>Username</th><th>Location</th><th>Year</th><th>Problem and fix</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${bad[i] ? 'badrow' : ''}"><td>${i + 2}</td><td>${r[0]}</td><td>${r[4] === 'parent' ? `<input class="input" id="fixp" value="${r[1]}">` : r[1]}</td><td>${r[3]}</td><td>${bad[i] ? `${bad[i]}${bad[i].startsWith("'2026") ? ` <button class="btn sm" id="addans">Add “2026-27” as an answer</button>${why('FD#7985')}` : ''}` : '<span class="tag ok">OK</span>'}</td></tr>`).join('')}</tbody></table>
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="startup">${icon('upload')}Upload</button></div>`;
      const add = $('#addans'); if (add) add.onclick = () => { const keep = $('#fixp') && $('#fixp').value; yearOK.v = true; draw(); if (keep) $('#fixp').value = keep; toast('“2026-27” added to the answers of Year', () => { yearOK.v = false; draw(); }); };
      $('#startup').onclick = () => {
        const parentOK = $('#fixp') && $('#fixp').value.includes('Khodala');
        if (!parentOK || !yearOK.v) { toast(`${(!parentOK) + (!yearOK.v)} row problem${(!parentOK) + (!yearOK.v) > 1 ? 's' : ''} left. Fix or upload anyway to skip them.`); return; }
        JOBS.unshift(['users-new.csv', $('#uptype').value, 'Just now', 'Completed', 3, 3, 0]); $('#jobs').innerHTML = JOBS.map(jobRow).join(''); $('#upcheck').innerHTML = ''; toast('Upload complete: 3 read, 3 created, 0 skipped');
      };
    };
    draw();
  };
};

PAGES.admin.identifierSource = () => improved(['Shows how many IDs are left per source, so you know before phones run out [FD#6935]', 'Assign ranges to many users at once from Upload [FD#7841, avni-webapp#1860]']) +
  listPage('admin', 'ids', 'Identifier Source', '', ['Name', 'Type', 'Batch size', 'Left'], [['AROEHAN IDs', 'User pool based', '100', '1,457'], ['Household IDs', 'Location based', '50', '<span class="tag warn">38, low</span>']], {
    before: `<div class="callout warn" style="margin-bottom:12px">${icon('alert')}<div>Household IDs: 38 left. Phones stop registering households when they run out. ${why('FD#6935')}</div></div><p class="small" style="margin:0 0 12px">Assign ranges to many users at once: <a href="#/admin/upload" onclick="setTimeout(()=>{const s=$('#uptype');if(s){s.value='Identifier User Assignment';s.onchange()}},50)">Upload › Identifier User Assignment</a> ${why('FD#7841, avni-webapp#1860')}</p>` });
PAGES.admin.language = () => improved(['Languages as chips you can add or remove; the default language is marked.']) + head('admin', 'Languages', 'Languages users can pick on the phone.') +
  `<div class="card"><div class="row" id="langs">${['English (default)', 'Marathi', 'Hindi'].map((l) => `<span class="chip">${l}</span>`).join('')}</div><hr class="soft"><div class="row"><select class="input" id="addl" style="width:220px"><option>Gujarati</option><option>Bengali</option><option>Odia</option></select><button class="btn" onclick="$('#langs').insertAdjacentHTML('beforeend','<span class=chip>'+$('#addl').value+'</span>');toast('Language added')">${icon('plus')}Add language</button></div></div>`;

/* ---------- Organisation Details: attendance, approvals, environment ---------- */
PAGES.admin.organisationDetails = () => improved(['Attendance rules live here, not on the entry screen: how far back each group may mark, and whether a reason for absence is required [FD#7175, FD#8661, avni-webapp#1794, Client audit]', 'Approval on or off per form, so an empty approval queue has a visible reason [FD#8446, ops#304]', 'Environment label: Production colours the top bar so nobody edits it by mistake [Client audit]', 'Organisation logo, shown in the app bar and on phones [avni-webapp#1853]']) + head('admin', 'Organisation Details') +
  `<div class="card" style="margin-bottom:12px;display:flex;gap:14px;align-items:center"><span style="width:56px;height:56px;border:1px dashed var(--line-2);border-radius:6px;display:grid;place-items:center;color:var(--muted)" id="logo">${icon('image')}</span><div style="flex:1"><b>Organisation logo</b> ${why('avni-webapp#1853')}<p class="small muted" style="margin:2px 0 0">PNG or SVG, square, at least 128 px. Shown in the app bar and on phones.</p></div><button class="btn" onclick="$('#logo').innerHTML='<b style=&quot;color:var(--forest)&quot;>AR</b>';toast('Logo uploaded')">${icon('upload')}Upload logo</button></div>
  <div class="orgsets">
   <div class="card"><h3>Attendance ${why('FD#7175, FD#8661, avni-webapp#1794')}</h3><p class="small muted" style="margin-top:-6px">How many days back each group may mark or change attendance.</p>
    <table class="tbl mini"><tbody>${Object.entries(ORGSET.backdate).map(([g, d]) => `<tr><td>${g}</td><td><select class="input" data-bd="${g}" style="width:140px">${[0, 1, 7, 30, 90, 9999].map((n) => `<option value="${n}" ${n === d ? 'selected' : ''}>${n === 9999 ? 'No limit' : n === 0 ? 'Today only' : `${n} day${n > 1 ? 's' : ''}`}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>
    <label class="row small" style="margin-top:10px"><input type="checkbox" id="rsreq" ${ORGSET.reasonRequired ? 'checked' : ''}> Reason for absence is required</label></div>
   <div class="card"><h3>Approvals ${why('FD#8446, ops#304')}</h3><p class="small muted" style="margin-top:-6px">Entries of these forms wait for approval before they count.</p>
    ${Object.entries(ORGSET.approvalForms).map(([f, v]) => `<label class="row small" style="margin:6px 0"><input type="checkbox" data-apf="${f}" ${v ? 'checked' : ''}> ${f}</label>`).join('')}</div>
   <div class="card"><h3>Environment ${why('Client audit')}</h3><p class="small muted" style="margin-top:-6px">Production colours the top bar red, so nobody edits it by mistake.</p>
    ${['UAT', 'Production'].map((e) => `<label class="row small" style="margin:6px 0"><input type="radio" name="env" value="${e}" ${ORGSET.env === e ? 'checked' : ''}> ${e}</label>`).join('')}</div>
  </div>` +
  editForm([['Organisation', [{ k: 'on', l: 'Name', v: 'AROEHAN UAT', req: true }, { k: 'db', l: 'DB user', v: 'aroehan_uat' }, { k: 'cat', l: 'Category', type: 'select', opts: ['UAT', 'Production', 'Trial'], v: 'UAT' }, { k: 'reg', l: 'Region', v: 'Maharashtra' }]],
    ['Sync and media', [{ k: 'ss', l: 'Sync from any location', type: 'toggle', v: false }, { k: 'mq', l: 'Media quality', type: 'select', opts: ['Standard', 'High'], v: 'Standard' }]]]);
PAGES.admin.__after.organisationDetails = () => {
  wireForm({ on: req('Name') });
  $$('[data-bd]').forEach((s) => s.onchange = () => { ORGSET.backdate[s.dataset.bd] = +s.value; toast(`${s.dataset.bd}: ${s.selectedOptions[0].text} back`); });
  $('#rsreq').onchange = (e) => { ORGSET.reasonRequired = e.target.checked; toast(`Reason for absence ${e.target.checked ? 'required' : 'optional'}`); };
  $$('[data-apf]').forEach((c) => c.onchange = () => { ORGSET.approvalForms[c.dataset.apf] = c.checked; toast(`Approval ${c.checked ? 'on' : 'off'} for ${c.dataset.apf}`); });
  $$('input[name="env"]').forEach((r) => r.onchange = () => { ORGSET.env = r.value; localStorage.setItem('avni-env', r.value); document.body.classList.toggle('env-prod', r.value === 'Production'); toast(`Marked as ${r.value}`); });
};
PAGES.admin.phoneNumberVerification = () => improved(['One switch with a plain explanation of what users will see.']) + head('admin', 'Phone Verification') +
  `<div class="card"><div class="row"><button class="toggle" data-toggle="1" aria-label="Verify phone numbers with an OTP" onclick="this.classList.toggle('on');toast(this.classList.contains('on')?'Phone verification on':'Phone verification off')"></button><div><b>Verify phone numbers with an OTP</b><p class="small muted" style="margin:2px 0 0">When on, the phone asks for a one-time code sent by SMS before a number is saved.</p></div></div></div>`;
appRoute('admin', 'user');
