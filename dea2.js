/* DATA ENTRY APP, part 2: the jobs web data-entry staff do all day.
   Due work (the phone's dashboard on the web) · Quick entry from paper registers · Entries per form (Kobo-style table)
   · Possible duplicates · person page with Next up and a history timeline · search with recent people and keyboard.
   Made-up people in the demo's villages. Sources: audit/07 (live walk-through), audit/10 (Kobo and SurveyCTO docs). */
const DTODAY = new Date('2026-12-03');
const dISO = (d) => d.toISOString().slice(0, 10);
const dAdd = (n) => { const d = new Date(DTODAY); d.setDate(d.getDate() + n); return dISO(d); };
const dNice = (s) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const dDiff = (s) => Math.round((new Date(s) - DTODAY) / 864e5);

/* more people, so every list has real volume; three are near-copies of existing people (for the duplicates page) */
PEOPLE.push(
  ['Sapna Budhar', 'Female', 24, 'Bhovadi', 'Pregnancy', '', '1120', '9876543210', { 'Registration › Husband name': 'Hari' }, '2026-11-30'],
  ['Laxmi Gavit', 'Female', 23, 'Khodala', '—', '', '1121', '', { 'Registration › Father name': 'Ravi Gavit' }, '2026-12-02'],
  ['Sunanda Pardi', 'Female', 19, 'Bhovadi', '—', '', '1122', '9822001104', { 'Registration › Husband name': 'Ganesh Pardhi' }, '2026-12-02'],
  ['Kamala Valvi', 'Female', 26, 'Kurlod', 'Pregnancy', 'ANC 2 overdue', '1060', '9822001106', {}, '2026-09-02'],
  ['Rupali Bhoir', 'Female', 21, 'Khodala', 'Pregnancy', 'ANC 1 due', '1095', '9822001107', {}, '2026-11-18'],
  ['Geeta Thakare', 'Female', 28, 'Bhovadi', 'Pregnancy', 'ANC 4 due', '1018', '9822001108', {}, '2026-05-11'],
  ['Om Wagh', 'Male', 2, 'Kurlod', 'Child', 'Growth overdue', '1066', '', {}, '2025-02-01'],
  ['Pooja Dhodi', 'Female', 25, 'Khodala', 'Pregnancy', 'PNC due', '1009', '9822001109', {}, '2026-02-20'],
);
const PP = (n) => PEOPLE.find((p) => p[0] === n);
const pLink = (n) => `<a href="#/app/subject/${encodeURIComponent(n)}">${esc(n)}</a>`;
const ASHA = { Bhovadi: 'Sunita Bhoir', Kurlod: 'Kavita Dhodi', Khodala: 'Rekha Gavit' };

/* ---------- tabs: same Search, Register, Approvals, Attendance as today, plus the new pages ---------- */
function deaNav(cur) {
  const nDue = DUE.filter((d) => !d.done && dDiff(d.due) < 0).length, nDup = DUPS.filter((d) => !d.res).length, nAp = APPROVALS.filter((x) => x.level < 3 && !x.rej).length;
  const t = [['search', 'Search'], ['due', `Due work <span class="cnt bad">${nDue}</span>`], ['entries', 'Entries'], ['duplicates', `Duplicates${nDup ? ` <span class="cnt">${nDup}</span>` : ''}`], ['approvals', `Approvals <span class="cnt">${nAp}</span>`], ['attendance', 'Attendance']];
  return `<nav class="dea-nav" aria-label="Data Entry App">${t.map(([id, l]) => `<a href="#/app/${id}" class="${id === cur ? 'on' : ''}" ${id === cur ? 'aria-current="page"' : ''}>${l}</a>`).join('')}<span class="sp"></span>
    <a class="btn" href="#/app/quick">${icon('keyboard')}Quick entry</a><a class="btn primary" href="#/app/register">${icon('plus')}Register</a></nav>`;
}
const deaHead = (title, sub, cur, actions = '') => deaCrumb(title) + `<div class="page-h"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>` + deaNav(cur);

/* ---------- Due work ---------- */
const DUE = [
  ['Sapna Hari Budhar', 'ANC 2', -5, '30 Oct'], ['Kamala Valvi', 'ANC 2', -12, '21 Sep'], ['Om Wagh', 'Growth monitoring', -9, '4 Nov'],
  ['Arjun Budhar', 'Growth monitoring', -2, '20 Nov'], ['Pooja Dhodi', 'PNC 2', -1, '26 Nov'], ['Sunanda Pardhi', 'ANC 1', 1, '—'],
  ['Meena Ravi Wagh', 'ANC 3', 3, '2 Nov'], ['Rupali Bhoir', 'ANC 1', 2, '—'], ['Geeta Thakare', 'ANC 4', 5, '12 Nov'], ['Lakshmi Gavit', 'Pregnancy enrolment', 0, '—'],
  ['Arjun Budhar', 'Vaccination: Penta 2', 9, '20 Nov'], ['Kamala Valvi', 'ANC 3', 20, '21 Sep'], ['Geeta Thakare', 'Delivery plan', 12, '12 Nov'],
].map(([n, v, d, last], i) => ({ i, n, v, due: dAdd(d), last, done: false }));
const DUEF = { q: '', when: 'now', vil: '', sel: new Set() };
const dueKind = (d) => dDiff(d.due) < 0 ? 'overdue' : dDiff(d.due) <= 7 ? 'week' : 'later';
function duePage() {
  const open = DUE.filter((d) => !d.done), c = (k) => open.filter((d) => dueKind(d) === k).length;
  return deaHead('Due work', 'Visits due for people in your catchment, most overdue first. The same list the phone shows on its dashboard.', 'due', `<button class="btn" id="dprint" disabled>${icon('doc')}Print day sheet</button>`) +
    improved(['The phone’s due and overdue list, on the web: data-entry staff and supervisors see the same work [Live audit 3 Dec]', 'Grouped by village with the ASHA for each, so a supervisor can plan the week', 'Each row opens that person’s form; cancelling needs a reason', 'Tick rows to print a day sheet for a field visit']) +
    `<div class="due-sum">${[['now', 'Overdue', c('overdue'), 'bad'], ['week', 'Due in 7 days', c('week'), 'warn'], ['later', 'Later', c('later'), ''], ['all', 'All open', open.length, '']].map(([k, l, n, cl]) => `<button class="due-k ${DUEF.when === k ? 'on' : ''}" data-when="${k}" aria-pressed="${DUEF.when === k}"><b class="${cl}">${n}</b><span>${l}</span></button>`).join('')}
      <div class="due-k static"><b>${DUE.filter((d) => d.done).length + 9}</b><span>done this week</span></div></div>
    <div class="table-wrap"><div class="listbar"><label class="ask">${icon('search')}<input id="dq" placeholder="Find a person or visit" value="${esc(DUEF.q)}"></label>
      <div class="seg" role="group" aria-label="Village">${['', ...ME.villages].map((v) => `<button type="button" class="${DUEF.vil === v ? 'on' : ''}" data-dv="${v}">${v || 'All villages'}</button>`).join('')}</div><span class="sp"></span><span class="small muted" id="dsel"></span></div><div id="dlist"></div></div>`;
}
function drawDue() {
  const q = DUEF.q.toLowerCase();
  const rows = DUE.filter((d) => !d.done && (DUEF.when === 'all' || (DUEF.when === 'now' ? dueKind(d) === 'overdue' : DUEF.when === 'week' ? dueKind(d) === 'week' : dueKind(d) === 'later')))
    .filter((d) => (!DUEF.vil || PP(d.n)[3] === DUEF.vil) && (!q || (d.n + ' ' + d.v).toLowerCase().includes(q))).sort((a, b) => a.due.localeCompare(b.due));
  const byV = ME.villages.map((v) => [v, rows.filter((d) => PP(d.n)[3] === v)]).filter(([, r]) => r.length);
  $('#dlist').innerHTML = byV.length ? byV.map(([v, r]) => `<div class="due-g"><h3>${v} <span class="muted small">${r.length} visit${r.length > 1 ? 's' : ''} · ASHA ${ASHA[v]}</span></h3>
    <table class="tbl"><thead><tr><th class="ck"><input type="checkbox" data-dall="${v}" aria-label="Select all in ${v}"></th><th>Person</th><th>Visit</th><th>Due</th><th>Last visit</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
    ${r.map((d) => { const n = dDiff(d.due), p = PP(d.n); return `<tr><td class="ck"><input type="checkbox" data-ds="${d.i}" ${DUEF.sel.has(d.i) ? 'checked' : ''} aria-label="Select ${esc(d.n)}"></td><td>${pLink(d.n)}<div class="small muted">ID ${p[6]} · ${p[2]} y</div></td><td>${d.v}</td>
      <td class="${n < 0 ? 'bad' : n <= 2 ? 'warnc' : ''}">${n < 0 ? `${-n} day${n < -1 ? 's' : ''} overdue` : n === 0 ? 'Today' : `In ${n} day${n > 1 ? 's' : ''}`}<div class="small muted">${dNice(d.due)}</div></td><td class="small">${d.last}</td>
      <td class="act"><button class="btn sm primary" data-do="${d.i}">Do visit</button><button class="btn sm danger" data-dc="${d.i}">Cancel</button></td></tr>`; }).join('')}</tbody></table></div>`).join('')
    : `<div class="empty-s">${icon('check')}<h3>${DUEF.when === 'now' ? 'Nothing overdue' : 'No visits here'}${DUEF.vil ? ` in ${DUEF.vil}` : ''}</h3><p class="muted">${DUEF.when === 'now' ? 'Every due visit has been done. ' : ''}Try another village or “All open”.</p></div>`;
  const sel = () => { $('#dsel').textContent = DUEF.sel.size ? `${DUEF.sel.size} selected` : ''; $('#dprint').disabled = !DUEF.sel.size; };
  $$('[data-ds]').forEach((c) => c.onchange = () => { c.checked ? DUEF.sel.add(+c.dataset.ds) : DUEF.sel.delete(+c.dataset.ds); sel(); });
  $$('[data-dall]').forEach((c) => c.onchange = () => { $$(`.due-g`).forEach((g) => { if (g.querySelector(`[data-dall="${c.dataset.dall}"]`)) $$('[data-ds]', g).forEach((x) => { x.checked = c.checked; c.checked ? DUEF.sel.add(+x.dataset.ds) : DUEF.sel.delete(+x.dataset.ds); }); }); sel(); });
  $$('[data-do]').forEach((b) => b.onclick = () => go(`#/app/visit/${encodeURIComponent(DUE[+b.dataset.do].n)}`));
  $$('[data-dc]').forEach((b) => b.onclick = () => cancelDue(DUE[+b.dataset.dc]));
  sel();
}
function cancelDue(d) {
  dialog(`<div class="dh"><h3>Cancel ${esc(d.v)} for ${esc(d.n)}?</h3><button class="btn ghost sm" onclick="closeDialog()" aria-label="Close">${icon('x')}</button></div><div class="db">${field({ k: 'cr', l: 'Reason', type: 'select', opts: ['', 'Not at home', 'Migrated', 'Refused', 'Visit not needed', 'Other'], req: true })}<p class="small muted">The visit moves to the person’s cancelled visits with this reason. You can undo it.</p></div>
    <div class="df"><button class="btn" onclick="closeDialog()">Keep visit</button><button class="btn danger" id="cdo">Cancel visit</button></div>`, (dl) => {
    $('#cdo', dl).onclick = () => { const v = $('#f-cr', dl).value; if (!v) { const e = $('#e-cr', dl); e.hidden = false; e.innerHTML = `${icon('alert')}Pick a reason`; $('#f-cr', dl).classList.add('bad'); return; }
      d.done = true; d.cancel = v; closeDialog(); render(); toast(`${d.v} for ${d.n} cancelled: ${v}`, () => { d.done = false; delete d.cancel; render(); }); };
  });
}
function wireDue() {
  $$('[data-when]').forEach((b) => b.onclick = () => { DUEF.when = b.dataset.when; render(); });
  $$('[data-dv]').forEach((b) => b.onclick = () => { DUEF.vil = b.dataset.dv; $$('[data-dv]').forEach((x) => x.classList.toggle('on', x === b)); drawDue(); });
  $('#dq').oninput = (e) => { DUEF.q = e.target.value; drawDue(); };
  $('#dprint').onclick = () => toast(`Day sheet for ${DUEF.sel.size} visits sent to the printer`);
  drawDue();
}

/* ---------- Entries per form: a column per question, filters, status, edit with a reason ---------- */
const EFORMS = {
  'ANC Visit': { cols: [['vd', 'Visit date'], ['wt', 'Weight (kg)', 'Weight'], ['sys', 'Systolic BP', 'Systolic BP'], ['dia', 'Diastolic BP', 'Diastolic BP'], ['hb', 'Hb (g/dL)'], ['ds', 'Danger signs'], ['ref', 'Referred to']] },
  'Pregnancy Enrolment': { cols: [['ed', 'Enrolment date'], ['lmp', 'LMP'], ['grav', 'Pregnancy number'], ['hus', 'Husband name']] },
};
const ENTRIES = {
  'ANC Visit': [
    ['Sapna Hari Budhar', '2026-12-01', 52, 118, 76, 10.2, 'None', '—', 'Sunita Bhoir', 'Waiting for approval'], ['Meena Ravi Wagh', '2026-11-30', 210, 124, 82, 11.1, 'None', '—', 'Kavita Dhodi', 'Waiting for approval'],
    ['Geeta Thakare', '2026-11-29', 61, 148, 96, 9.4, 'Headache', 'Mokhada PHC', 'Sunita Bhoir', 'Approved'], ['Kamala Valvi', '2026-11-27', 48, 112, 70, 7.6, 'None', 'Mokhada PHC', 'Kavita Dhodi', 'Sent back'],
    ['Rupali Bhoir', '2026-11-26', 45, 108, 72, 10.8, 'None', '—', 'Rekha Gavit', 'Approved'], ['Sunanda Pardhi', '2026-11-25', 43, 100, 64, 11.6, 'None', '—', 'Meena Wagh', 'Waiting for approval'],
    ['Pooja Dhodi', '2026-11-24', 55, 132, 88, 10.1, 'Swelling', 'Mokhada PHC', 'Rekha Gavit', 'Approved'], ['Sapna Hari Budhar', '2026-10-30', 50, 116, 74, 10.6, 'None', '—', 'Sunita Bhoir', 'Approved'],
    ['Geeta Thakare', '2026-10-28', 60, 136, 90, 9.9, 'None', '—', 'Sunita Bhoir', 'Approved'], ['Meena Ravi Wagh', '2026-11-02', 58, 120, 80, 11.4, 'None', '—', 'Kavita Dhodi', 'Approved'],
  ].map(([n, vd, wt, sys, dia, hb, ds, ref, by, st], i) => ({ i, n, by, st, v: { vd, wt, sys, dia, hb, ds, ref }, edits: [] })),
  'Pregnancy Enrolment': [
    ['Sapna Hari Budhar', '2026-10-02', '2026-08-01', 2, 'Hari Budhar', 'Sunita Bhoir', 'Approved'], ['Meena Ravi Wagh', '2026-09-14', '2026-07-20', 1, 'Ravi Wagh', 'Kavita Dhodi', 'Approved'],
    ['Rupali Bhoir', '2026-11-18', '2026-09-30', 1, 'Mahesh Bhoir', 'Rekha Gavit', 'Waiting for approval'], ['Kamala Valvi', '2026-09-02', '2026-07-01', 3, 'Suresh Valvi', 'Kavita Dhodi', 'Approved'],
  ].map(([n, ed, lmp, grav, hus, by, st], i) => ({ i, n, by, st, v: { ed, lmp, grav, hus }, edits: [] })),
};
const ENF = { form: 'ANC Visit', q: '', vil: '', st: '', range: '30', hide: new Set(), sel: new Set(), sort: 'vd', dir: -1 };
const outOf = (form, c, val) => form === 'ANC Visit' && c[2] ? limit(c[2], val) : form === 'ANC Visit' && c[0] === 'hb' && +val < 8 ? 'Below 8 g/dL: severe anaemia' : '';
const stTag = (s) => `<span class="tag ${s === 'Approved' ? 'ok' : s === 'Sent back' ? 'bad' : 'warn'}">${s}</span>`;
function entriesPage() {
  const F = EFORMS[ENF.form];
  return deaHead('Entries', 'Every entry of one form, a column per question. Filter, check values, fix with a reason.', 'entries', `<button class="btn" id="ecols" aria-haspopup="true">${icon('sliders')}Columns</button><button class="btn" onclick="toast('Downloaded ${ENF.form.toLowerCase().replace(/ /g, '-')}-entries.csv')">${icon('download')}Download CSV</button>`) +
    improved(['One table per form with a column per question, like KoboToolbox’s data table [Kobo / SurveyCTO comparison]', 'Values outside the limits set in the form designer are marked in red, so a typo like 210 kg stands out', 'Edit from the table with a reason; the change is kept in the entry’s history and goes for approval [Live audit 3 Dec]', 'Approve or send back several entries at once; no one can approve their own [Notion: Restrictions in the Approval Flow]']) +
    `<div class="table-wrap"><div class="listbar ent-bar"><select class="input" id="eform" aria-label="Form">${Object.keys(EFORMS).map((f) => `<option ${f === ENF.form ? 'selected' : ''}>${f}</option>`).join('')}</select>
      <label class="ask">${icon('search')}<input id="eq" placeholder="Find a person or value" value="${esc(ENF.q)}"></label>
      <select class="input" id="evil" aria-label="Village"><option value="">All villages</option>${ME.villages.map((v) => `<option ${ENF.vil === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <select class="input" id="est" aria-label="Status"><option value="">Any status</option>${['Waiting for approval', 'Approved', 'Sent back'].map((s) => `<option ${ENF.st === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <div class="seg" role="group" aria-label="Filled in">${[['7', '7 days'], ['30', '30 days'], ['all', 'All']].map(([k, l]) => `<button type="button" class="${ENF.range === k ? 'on' : ''}" data-er="${k}">${l}</button>`).join('')}</div></div>
      <div class="ent-bulk" id="ebulk" hidden><span id="ebn"></span><button class="btn sm" id="eap">${icon('check')}Approve</button><button class="btn sm" id="esb">Send back</button><button class="btn sm ghost" id="eclr">Clear</button></div>
      <div class="ent-scroll"><table class="tbl ent" id="etbl"></table></div></div><div class="popover" id="ecolp" hidden>${F.cols.map(([k, l]) => `<label class="row small"><input type="checkbox" data-ec="${k}" ${ENF.hide.has(k) ? '' : 'checked'}> ${l}</label>`).join('')}</div>`;
}
function drawEntries() {
  const F = EFORMS[ENF.form], cols = F.cols.filter(([k]) => !ENF.hide.has(k)), q = ENF.q.toLowerCase(), dk = F.cols[0][0];
  let r = ENTRIES[ENF.form].filter((e) => (!ENF.vil || PP(e.n)[3] === ENF.vil) && (!ENF.st || e.st === ENF.st) && (ENF.range === 'all' || dDiff(e.v[dk]) >= -ENF.range) && (!q || [e.n, e.by, ...Object.values(e.v)].join(' ').toLowerCase().includes(q)));
  const key = ENF.sort === 'n' ? (e) => e.n : ENF.sort === 'st' ? (e) => e.st : (e) => e.v[ENF.sort] ?? '';
  r.sort((a, b) => { const x = key(a), y = key(b); return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * ENF.dir; });
  const th = (k, l, num) => `<th class="${num ? 'num' : ''}"><button data-eso="${k}">${l}${ENF.sort === k ? (ENF.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  const flags = r.reduce((n, e) => n + cols.filter((c) => outOf(ENF.form, c, e.v[c[0]])).length, 0);
  $('#etbl').innerHTML = `<caption class="sr">${ENF.form} entries</caption><thead><tr><th class="ck sticky"><input type="checkbox" id="eall" aria-label="Select all"></th>${th('n', 'Person').replace('<th class="">', '<th class="sticky2">')}<th>Village</th>${cols.map(([k, l]) => th(k, l, typeof ENTRIES[ENF.form][0].v[k] === 'number')).join('')}<th>Filled by</th>${th('st', 'Status')}</tr></thead>
    <tbody>${r.length ? r.map((e) => `<tr data-e="${e.i}" tabindex="0"><td class="ck sticky"><input type="checkbox" data-es="${e.i}" ${ENF.sel.has(e.i) ? 'checked' : ''} aria-label="Select ${esc(e.n)}"></td><td class="sticky2"><b>${esc(e.n)}</b>${e.edits.length ? `<div class="small muted">edited ${e.edits.length}×</div>` : ''}</td><td>${PP(e.n)[3]}</td>
      ${cols.map((c) => { const val = e.v[c[0]], bad = outOf(ENF.form, c, val); return `<td class="${typeof val === 'number' ? 'num' : ''} ${bad ? 'oob' : ''}" ${bad ? `title="${esc(bad)}"` : ''}>${/^\d{4}-\d\d-\d\d$/.test(val) ? dNice(val) : esc(String(val))}${bad ? `<span class="sr"> (${esc(bad)})</span>` : ''}</td>`; }).join('')}
      <td class="small">${e.by}</td><td>${stTag(e.st)}</td></tr>`).join('') : `<tr><td colspan="${cols.length + 5}" class="sa-none">No entries match. <button class="btn sm" id="ereset">Clear filters</button></td></tr>`}</tbody>`;
  $('#eq').closest('.table-wrap').dataset.count = r.length;
  const bar = $('#ebulk'); bar.hidden = !ENF.sel.size; $('#ebn').textContent = `${ENF.sel.size} selected`;
  let note = $('#enote'); if (!note) { note = document.createElement('p'); note.id = 'enote'; note.className = 'small muted ent-note'; $('.ent-scroll').after(note); }
  note.innerHTML = `${r.length} of ${ENTRIES[ENF.form].length} entries${flags ? ` · <span class="bad">${flags} value${flags > 1 ? 's' : ''} flagged: outside the designer’s limits or clinically severe (hover for why)</span>` : ''} · click a row to see or fix it`;
  $$('[data-eso]').forEach((b) => b.onclick = () => { const k = b.dataset.eso; ENF.dir = ENF.sort === k ? -ENF.dir : 1; ENF.sort = k; drawEntries(); });
  $$('[data-es]').forEach((c) => { c.onclick = (ev) => ev.stopPropagation(); c.onchange = () => { c.checked ? ENF.sel.add(+c.dataset.es) : ENF.sel.delete(+c.dataset.es); drawEntries(); }; });
  $('#eall').checked = r.length && r.every((e) => ENF.sel.has(e.i)); $('#eall').onchange = (ev) => { r.forEach((e) => ev.target.checked ? ENF.sel.add(e.i) : ENF.sel.delete(e.i)); drawEntries(); };
  $$('#etbl tr[data-e]').forEach((tr) => { const o = () => openEntry(ENTRIES[ENF.form][+tr.dataset.e]); tr.onclick = o; tr.onkeydown = (ev) => { if (ev.key === 'Enter') o(); }; });
  const rs = $('#ereset'); if (rs) rs.onclick = () => { Object.assign(ENF, { q: '', vil: '', st: '', range: 'all' }); render(); };
}
function openEntry(e) {
  const F = EFORMS[ENF.form], dr = $('#drawer');
  dr.innerHTML = `<div class="dh"><h3>${esc(e.n)} · ${ENF.form}</h3><button class="btn ghost sm" onclick="$('#drawer').classList.remove('open')" aria-label="Close">${icon('x')}</button></div>
    <div class="db"><p class="small muted" style="margin-top:0">Filled by ${e.by} · ${stTag(e.st)} · <a href="#/app/subject/${encodeURIComponent(e.n)}">Open person</a></p>
    <form id="eedit" novalidate>${F.cols.map(([k, l, lim]) => { const v = e.v[k], bad = outOf(ENF.form, [k, l, lim], v); return `<div class="field"><label for="ee-${k}">${l}</label><input class="input ${bad ? 'bad' : ''}" id="ee-${k}" data-ek="${k}" value="${esc(String(v))}" ${/^\d{4}-/.test(v) ? 'type="date"' : typeof v === 'number' ? 'type="number" step="any"' : ''}>${bad ? `<div class="err">${icon('alert')}${bad}</div>` : ''}</div>`; }).join('')}
    <div class="field"><label for="ee-why">Reason for the change <span style="color:var(--clay)">*</span></label><select class="input" id="ee-why"><option value="">Pick a reason</option><option>Typing mistake</option><option>Checked with the paper form</option><option>Checked with the ASHA</option><option>Other</option></select><div class="err" id="ee-e" hidden></div></div>
    <div class="row"><span class="sp"></span><button type="submit" class="btn primary">Save change</button></div></form>
    <h4 class="small muted" style="margin:20px 0 8px">History</h4><ol class="hist">${[...e.edits].reverse().map((h) => `<li><b>${h.who}</b> changed ${h.what} · ${h.why}<span class="small muted">${h.when}</span></li>`).join('')}<li><b>${e.by}</b> filled this on the phone<span class="small muted">${dNice(e.v[F.cols[0][0]])}</span></li></ol></div>`;
  dr.classList.add('open');
  $('#eedit').onsubmit = (ev) => {
    ev.preventDefault();
    const ch = $$('[data-ek]', dr).filter((i) => String(e.v[i.dataset.ek]) !== i.value).map((i) => [i.dataset.ek, i.value]);
    const err = $('#ee-e'); if (!ch.length) { err.hidden = false; err.innerHTML = `${icon('alert')}Nothing changed yet`; return; }
    if (!$('#ee-why').value) { err.hidden = false; err.innerHTML = `${icon('alert')}Pick a reason, so approvers know why`; $('#ee-why').focus(); return; }
    const what = ch.map(([k, v]) => `${F.cols.find((c) => c[0] === k)[1]} ${e.v[k]} → ${v}`).join(', ');
    ch.forEach(([k, v]) => { e.v[k] = typeof e.v[k] === 'number' ? +v : v; });
    e.edits.push({ who: ME.name, what, why: $('#ee-why').value, when: 'Just now' }); e.st = 'Waiting for approval';
    dr.classList.remove('open'); drawEntries(); toast(`Saved: ${what}. Sent for approval.`);
  };
}
function wireEntries() {
  $('#eform').onchange = (e) => { ENF.form = e.target.value; ENF.sel.clear(); ENF.hide.clear(); ENF.sort = EFORMS[ENF.form].cols[0][0]; render(); };
  $('#eq').oninput = (e) => { ENF.q = e.target.value; drawEntries(); };
  $('#evil').onchange = (e) => { ENF.vil = e.target.value; drawEntries(); }; $('#est').onchange = (e) => { ENF.st = e.target.value; drawEntries(); };
  $$('[data-er]').forEach((b) => b.onclick = () => { ENF.range = b.dataset.er; $$('[data-er]').forEach((x) => x.classList.toggle('on', x === b)); drawEntries(); });
  const pop = $('#ecolp'); $('#ecols').onclick = (ev) => { ev.stopPropagation(); const r = ev.currentTarget.getBoundingClientRect(); pop.style.top = `${r.bottom + 6}px`; pop.style.left = `${r.right - 220}px`; pop.hidden = !pop.hidden; };
  $$('[data-ec]').forEach((c) => c.onchange = () => { c.checked ? ENF.hide.delete(c.dataset.ec) : ENF.hide.add(c.dataset.ec); drawEntries(); });
  const bulk = (st) => { const sel = ENTRIES[ENF.form].filter((e) => ENF.sel.has(e.i)), mine = sel.filter((e) => e.by === ME.name), ok = sel.filter((e) => e.by !== ME.name);
    ok.forEach((e) => { e.st = st; }); ENF.sel.clear(); drawEntries(); toast(`${ok.length} ${st === 'Approved' ? 'approved' : 'sent back'}${mine.length ? ` · ${mine.length} skipped: you filled ${mine.length > 1 ? 'them' : 'it'}, and no one can approve their own entry` : ''}`); };
  $('#eap').onclick = () => bulk('Approved'); $('#esb').onclick = () => bulk('Sent back'); $('#eclr').onclick = () => { ENF.sel.clear(); drawEntries(); };
  drawEntries();
}

/* ---------- Quick entry from paper registers: keyboard only, a row per paper line ---------- */
const QFORMS = {
  'ANC Visit': [['who', 'Person (ID or name)', 'person'], ['vd', 'Visit date', 'date', 'keep'], ['wt', 'Weight (kg)', 'num'], ['sys', 'Systolic', 'num'], ['dia', 'Diastolic', 'num'], ['hb', 'Hb', 'num'], ['ds', 'Danger signs', ['None', 'Bleeding', 'Headache', 'Swelling', 'Fever']], ['ref', 'Referred', ['No', 'Yes']]],
  'Individual Registration': [['fn', 'First name', 'text'], ['ln', 'Last name', 'text'], ['age', 'Age (years)', 'num'], ['g', 'Gender', ['Female', 'Male', 'Other']], ['rel', 'Father / husband', 'text'], ['ph', 'Phone', 'text']],
};
const QE = { form: 'ANC Visit', vil: 'Bhovadi', page: 'ANC register · page 4', target: 20, keep: { vd: dAdd(-1) }, rows: [], warn: null };
function quickPage() {
  return deaHead('Quick entry', 'For typing in paper registers. One row per line on the paper. Enter saves the row and starts the next.', '', `<a class="btn" href="#/app/due">Done</a>`) +
    improved(['Built for data-entry staff copying paper registers, the main reason NGOs use the web app [Notion: Goonj demand flows, Notion: Durga India DEA]', 'Keyboard only: Tab moves, Enter saves the row, Esc clears it; village and visit date carry over to the next row', 'Same checks as the phone and the form designer’s limits, shown on the row before it is saved [Live audit 3 Dec]', 'A second entry for the same person and date is caught before it becomes a duplicate']) +
    `<div class="card qe-set"><div class="field"><label for="qform">Form</label><select class="input" id="qform">${Object.keys(QFORMS).map((f) => `<option ${f === QE.form ? 'selected' : ''}>${f}</option>`).join('')}</select></div>
      <div class="field"><label for="qvil">Village</label><select class="input" id="qvil">${ME.villages.map((v) => `<option ${v === QE.vil ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="field"><label for="qpage">Register and page <span class="muted small">(kept with each entry)</span></label><input class="input" id="qpage" value="${esc(QE.page)}"></div>
      <div class="field"><label for="qt">Lines on this page</label><input class="input" id="qt" type="number" min="1" value="${QE.target}"></div></div>
    <div class="qe-prog"><div class="sa-bar"><span id="qbar"></span></div><span id="qcount" class="small"></span><span class="sp"></span><span class="small muted"><kbd>Tab</kbd> next box · <kbd>Enter</kbd> save row · <kbd>Esc</kbd> clear row</span></div>
    <div class="table-wrap qe"><table class="tbl qe-t"><thead><tr><th class="num">#</th>${QFORMS[QE.form].map(([, l, t]) => `<th>${l}</th>`).join('')}<th></th></tr></thead><tbody id="qbody"></tbody></table></div>
    <datalist id="qpeople">${PEOPLE.filter((p) => p[3] === QE.vil && p[4] !== '—').map((p) => `<option value="${p[6]} · ${esc(p[0])}">`).join('')}</datalist>`;
}
function qInput([k, l, t]) {
  const v = QE.keep[k] ?? '';
  if (Array.isArray(t)) return `<select class="input" data-q="${k}" aria-label="${l}">${t.map((o) => `<option>${o}</option>`).join('')}</select>`;
  return `<input class="input" data-q="${k}" aria-label="${l}" ${t === 'person' ? 'list="qpeople" placeholder="1043 or Sapna"' : ''} ${t === 'num' ? 'inputmode="decimal"' : ''} type="${t === 'date' ? 'date' : 'text'}" value="${esc(v)}">`;
}
function drawQuick(focus = true) {
  const cols = QFORMS[QE.form], n = QE.rows.length;
  $('#qbody').innerHTML = `<tr class="qe-new"><td class="num muted">${n + 1}</td>${cols.map((c) => `<td>${qInput(c)}</td>`).join('')}<td><button class="btn sm primary" id="qsave" title="Enter">Save row</button></td></tr>
    <tr class="qe-msg" ${QE.warn ? '' : 'hidden'}><td></td><td colspan="${cols.length + 1}" id="qmsg">${QE.warn || ''}</td></tr>
    ${[...QE.rows].reverse().map((r, i) => `<tr class="qe-done"><td class="num muted">${n - i}</td>${cols.map(([k]) => `<td>${k === 'who' ? esc(r.who) : k === 'vd' ? dNice(r.vals.vd) : (r.vals[k] === '' || r.vals[k] == null ? '<span class="muted">—</span>' : esc(String(r.vals[k])))}</td>`).join('')}<td class="small"><span class="tag ok">Saved</span>${i === 0 ? ` <button class="btn sm ghost" id="qundo">Undo</button>` : ''}</td></tr>`).join('')}`;
  $('#qbar').style.width = `${Math.min(100, n / QE.target * 100)}%`; $('#qcount').innerHTML = `<b>${n} of ${QE.target}</b> lines entered${n >= QE.target ? ' · page done' : ''}`;
  $$('#qbody .qe-new [data-q]').forEach((el) => el.onkeydown = (e) => { if (e.key === 'Enter' && !(el.list && e.isComposing)) { e.preventDefault(); saveQuick(); } if (e.key === 'Escape') { QE.warn = null; drawQuick(); } });
  $('#qsave').onclick = () => saveQuick(); const u = $('#qundo'); if (u) u.onclick = () => { const r = QE.rows.pop(); drawQuick(); toast(`Line ${QE.rows.length + 1} removed${r.who ? `: ${r.who}` : ''}`); };
  const sa = $('#qanyway'); if (sa) { sa.onclick = () => saveQuick(true); sa.focus(); }
  const qc = $('#qchange'); if (qc) qc.onclick = () => { const v = {}; $$('#qbody .qe-new [data-q]').forEach((el) => { v[el.dataset.q] = el.value; }); QE.warn = null; drawQuick(false); qRestore(v); $('#qbody .qe-new [data-q]').focus(); };
  if (focus) { const first = $$('#qbody .qe-new [data-q]').find((x) => !x.value || x.dataset.q === 'who'); (first || $('#qbody .qe-new [data-q]')).focus(); }
}
const qRestore = (vals) => $$('#qbody .qe-new [data-q]').forEach((el) => { if (vals[el.dataset.q] !== undefined) el.value = vals[el.dataset.q]; });
function saveQuick(force) {
  const vals = {}; $$('#qbody .qe-new [data-q]').forEach((el) => { vals[el.dataset.q] = el.value.trim(); });
  const errs = [], bad = (k, m) => errs.push([k, m]);
  let who = '';
  if (QE.form === 'ANC Visit') {
    const q = vals.who.toLowerCase(), id = q.split(' ')[0];
    const p = PEOPLE.find((x) => x[3] === QE.vil && (x[6] === id || x[0].toLowerCase() === q || `${x[6]} · ${x[0]}`.toLowerCase() === q)) || (q.length > 2 && PEOPLE.filter((x) => x[3] === QE.vil && x[0].toLowerCase().includes(q)).length === 1 ? PEOPLE.find((x) => x[3] === QE.vil && x[0].toLowerCase().includes(q)) : null);
    if (!vals.who) bad('who', 'Type the person’s ID or name');
    else if (!p) bad('who', `No one in ${QE.vil} matches “${esc(vals.who)}”. <a href="#/app/register">Register them first</a>`);
    else if (p[4] !== 'Pregnancy') bad('who', `${esc(p[0])} is not enrolled in Pregnancy`);
    else if (p[10]) bad('who', `${esc(p[0])} exited Pregnancy (${p[10].replace('Exited ', '')}). Check the paper form`);
    else who = p[0];
    if (!vals.vd) bad('vd', 'Visit date is required'); else if (vals.vd > dISO(DTODAY)) bad('vd', 'Visit date cannot be in the future');
    ['wt', 'sys', 'dia', 'hb'].forEach((k) => { if (vals[k] && isNaN(+vals[k])) bad(k, `${{ wt: 'Weight', sys: 'Systolic', dia: 'Diastolic', hb: 'Hb' }[k]} must be a number`); });
    if (!vals.wt) bad('wt', 'Weight is required'); else { const m = limit('Weight', vals.wt); if (m) bad('wt', m); }
    const ms = limit('Systolic BP', vals.sys); if (ms) bad('sys', ms); const md = limit('Diastolic BP', vals.dia); if (md) bad('dia', md);
    if (vals.sys && vals.dia && +vals.dia >= +vals.sys) bad('dia', 'Diastolic must be less than systolic');
    if (!errs.length && !force) {
      const dup = QE.rows.find((r) => r.who === who && r.vals.vd === vals.vd) || ENTRIES['ANC Visit'].find((e) => e.n === who && e.v.vd === vals.vd);
      if (dup) { QE.warn = `${icon('alert')}<span>An ANC visit for <b>${esc(who)}</b> on ${dNice(vals.vd)} is already entered${dup.by ? ` (by ${dup.by})` : ' on this page'}. Is this the same visit?</span> <button class="btn sm" id="qchange">No, change it</button> <button class="btn sm" id="qanyway">Save anyway</button>`; drawQuick(false); qRestore(vals); return; }
    }
  } else {
    if (!vals.fn) bad('fn', 'First name is required'); if (!vals.ln) bad('ln', 'Last name is required');
    if (!vals.age) bad('age', 'Age is required'); else if (isNaN(+vals.age) || +vals.age < 0 || +vals.age > 110) bad('age', 'Age must be between 0 and 110');
    if (vals.ph && !/^\d{10}$/.test(vals.ph)) bad('ph', 'Enter a 10-digit mobile number');
    who = `${vals.fn} ${vals.ln}`.trim();
    if (!errs.length && !force) { const sim = similarPeople(vals.fn, vals.ln, QE.vil); if (sim.length) { QE.warn = `${icon('alert')}<span>Possible duplicate: ${sim.map((p) => `<b>${pLink(p[0])}</b>, ${p[2]} y, ID ${p[6]}`).join('; ')} already in ${QE.vil}.</span> <button class="btn sm" id="qchange">Change it</button> <button class="btn sm" id="qanyway">Different person, save</button>`; drawQuick(false); qRestore(vals); return; } }
  }
  $$('#qbody .qe-new [data-q]').forEach((el) => { const e = errs.find(([k]) => k === el.dataset.q); el.classList.toggle('bad', !!e); el.setAttribute('aria-invalid', !!e); });
  if (errs.length) {
    QE.warn = `<ul class="qe-errs">${errs.map(([, m]) => `<li>${icon('alert')}${m}</li>`).join('')}</ul>`;
    const keepVals = vals; drawQuick(false); $$('#qbody .qe-new [data-q]').forEach((el) => { el.value = keepVals[el.dataset.q]; el.classList.toggle('bad', errs.some(([k]) => k === el.dataset.q)); });
    $(`#qbody .qe-new [data-q="${errs[0][0]}"]`).focus(); return;
  }
  QE.rows.push({ who, vals }); QE.warn = null;
  QFORMS[QE.form].forEach(([k, , , keep]) => { if (keep === 'keep') QE.keep[k] = vals[k]; });
  drawQuick();
}
function wireQuick() {
  $('#qform').onchange = (e) => { QE.form = e.target.value; QE.rows = []; QE.warn = null; QE.page = QE.form === 'ANC Visit' ? 'ANC register · page 4' : 'Household survey · page 1'; render(); };
  $('#qvil').onchange = (e) => { QE.vil = e.target.value; render(); };
  $('#qpage').oninput = (e) => { QE.page = e.target.value; };
  $('#qt').oninput = (e) => { QE.target = Math.max(1, +e.target.value || 1); drawQuick(false); };
  drawQuick();
}

/* ---------- Possible duplicates ---------- */
function soundsLike(a, b) { const k = (s) => s.toLowerCase().replace(/ksh/g, 'x').replace(/(.)\1/g, '$1').replace(/h/g, '').replace(/[aeiouy]/g, ''); return k(a) === k(b); }
function similarPeople(fn, ln, vil) {
  return PEOPLE.filter((p) => p[3] === vil && (soundsLike(p[0].split(' ')[0], fn) && soundsLike(p[0].split(' ').pop(), ln)));
}
const DUPS = [
  { a: 'Sapna Hari Budhar', b: 'Sapna Budhar', why: ['Same phone number', 'Same village', 'Same age', 'Husband name matches (Hari)'], score: 'High' },
  { a: 'Sunanda Pardhi', b: 'Sunanda Pardi', why: ['Names sound the same', 'Same phone number', 'Same village', 'Same age'], score: 'High' },
  { a: 'Lakshmi Gavit', b: 'Laxmi Gavit', why: ['Names sound the same', 'Same village', 'Father name matches (Ravi Gavit)', 'Ages 1 year apart'], score: 'Medium' },
];
let DUPSEL = 0;
function dupPage() {
  const open = DUPS.filter((d) => !d.res);
  return deaHead('Possible duplicates', 'People who may have been registered twice, found by name sound, phone, village, age and family names.', 'duplicates') +
    improved(['Two registrations of one person split her visits across two records; this list finds them [FD#7330]', 'Side by side, with the differences marked and the visits each record holds', 'Keeping one record moves the other’s visits to it and voids the copy; can be undone for 30 days. New: needs a merge API on the server', 'Registration warns before a duplicate is created, on the web and in Quick entry']) +
    (open.length ? `<div class="dup"><ul class="dup-list" role="listbox" aria-label="Possible duplicates">${DUPS.map((d, i) => d.res ? '' : `<li role="option" tabindex="0" aria-selected="${i === DUPSEL}" class="${i === DUPSEL ? 'on' : ''}" data-dup="${i}"><b>${d.a}</b><span>and ${d.b}</span><span class="tag ${d.score === 'High' ? 'bad' : 'warn'}">${d.score} match</span></li>`).join('')}</ul><div id="dupv"></div></div>`
      : `<div class="empty-s">${icon('check')}<h3>No possible duplicates</h3><p class="muted">New registrations are checked every night.</p></div>`) +
    (DUPS.some((d) => d.res) ? `<h3 class="dup-h">Resolved</h3><ul class="dup-done">${DUPS.filter((d) => d.res).map((d) => `<li>${d.a} and ${d.b}: ${d.res}</li>`).join('')}</ul>` : '');
}
function drawDup() {
  const d = DUPS[DUPSEL]; if (!d || d.res) return;
  const A = PP(d.a), B = PP(d.b), visits = (n) => ENTRIES['ANC Visit'].filter((e) => e.n === n).length + ENTRIES['Pregnancy Enrolment'].filter((e) => e.n === n).length;
  const rows = [['Name', A[0], B[0]], ['Gender', A[1], B[1]], ['Age', A[2], B[2]], ['Village', A[3], B[3]], ['ID', A[6], B[6]], ['Phone', maskPhone(A[7]), maskPhone(B[7])], ['Program', A[4], B[4]], ['Registered', dNice(A[9]), dNice(B[9])], ['Visits and forms', visits(A[0]), visits(B[0])]];
  $('#dupv').innerHTML = `<div class="card"><div class="row"><h3 style="margin:0;flex:1">Same person?</h3><span class="small muted">${d.why.join(' · ')}</span></div>
    <table class="tbl dup-t"><thead><tr><th></th><th>${pLink(A[0])}</th><th>${pLink(B[0])}</th></tr></thead><tbody>${rows.map(([l, x, y]) => `<tr class="${String(x) !== String(y) ? 'dif' : ''}"><th scope="row">${l}</th><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>
    <p class="small muted">Rows that differ are marked. Keeping one record moves the other’s visits to it.</p>
    <div class="row dup-act"><button class="btn" id="dnot">Not the same person</button><span class="sp"></span><button class="btn" data-keep="b">Keep ${esc(B[0])}</button><button class="btn primary" data-keep="a">Keep ${esc(A[0])}</button></div></div>`;
  $('#dnot').onclick = () => { d.res = 'marked as different people'; next(); toast(`Marked ${d.a} and ${d.b} as different people`, () => { delete d.res; render(); }); };
  $$('[data-keep]').forEach((b) => b.onclick = () => { const keep = b.dataset.keep === 'a' ? A : B, drop = keep === A ? B : A;
    dialog(`<div class="dh"><h3>Keep ${esc(keep[0])}?</h3></div><div class="db"><p>${visits(drop[0])} visit${visits(drop[0]) === 1 ? '' : 's'} and forms from <b>${esc(drop[0])}</b> (ID ${drop[6]}) move to <b>${esc(keep[0])}</b> (ID ${keep[6]}). ${esc(drop[0])} is voided. Phones get the change at their next sync. You can undo this for 30 days.</p></div>
      <div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="dkeep">Keep ${esc(keep[0])}</button></div>`, (dl) => { $('#dkeep', dl).onclick = () => { d.res = `kept ${keep[0]}, voided ${drop[0]}`; closeDialog(); next(); toast(`Kept ${keep[0]}; ${drop[0]} voided`, () => { delete d.res; render(); }); }; }); });
  const next = () => { const n = DUPS.findIndex((x) => !x.res); DUPSEL = n < 0 ? 0 : n; render(); };
}
function wireDup() {
  $$('[data-dup]').forEach((li) => { const s = () => { DUPSEL = +li.dataset.dup; $$('[data-dup]').forEach((x) => { x.classList.toggle('on', x === li); x.setAttribute('aria-selected', x === li); }); drawDup(); }; li.onclick = s; li.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const sib = e.key === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling; if (sib && sib.dataset.dup) { sib.focus(); sib.click(); } } }; });
  if (DUPS[DUPSEL] && DUPS[DUPSEL].res) DUPSEL = Math.max(0, DUPS.findIndex((x) => !x.res));
  drawDup();
}

/* ---------- Person page: Next up first, then the whole history as one timeline ---------- */
const TL = { f: 'all' };
function personPage(name) {
  const p = PP(name), exited = !!p[10], due = DUE.filter((d) => d.n === name && !d.done).sort((a, b) => a.due.localeCompare(b.due));
  const ents = ENTRIES['ANC Visit'].filter((e) => e.n === name);
  const ev = [
    ...ents.map((e) => ({ d: e.v.vd, k: 'visit', t: `ANC visit`, s: `Weight ${e.v.wt} kg · BP ${e.v.sys}/${e.v.dia} · Hb ${e.v.hb}${e.v.ds !== 'None' ? ` · <b class="bad">${e.v.ds}</b>` : ''}${e.v.ref !== '—' ? ` · referred to ${e.v.ref}` : ''}`, by: e.by, st: e.st, oob: limit('Weight', e.v.wt) })),
    ...ents.flatMap((e) => e.edits.map((h) => ({ d: dISO(DTODAY), k: 'change', t: 'Entry changed', s: `${h.what} · ${h.why}`, by: h.who }))),
    ...DUE.filter((d) => d.n === name && d.cancel).map((d) => ({ d: dISO(DTODAY), k: 'cancel', t: `${d.v} cancelled`, s: d.cancel, by: ME.name })),
    ...(p[4] !== '—' ? [{ d: p[9], k: 'enrol', t: `Enrolled in ${p[4]}`, s: 'Pregnancy Enrolment form', by: ASHA[p[3]] }] : []),
    { d: p[9], k: 'reg', t: 'Registered', s: `${p[3]} · ID ${p[6]}`, by: ASHA[p[3]] },
    ...(exited ? [{ d: '2026-11-30', k: 'exit', t: `Exited ${p[4]}`, s: 'Reason: Delivery · Mokhada PHC · live birth', by: 'Sunita Bhoir' }] : []),
  ].sort((a, b) => b.d.localeCompare(a.d) || (a.k === 'reg' ? 1 : -1));
  const ic = { visit: 'doc', change: 'undo', cancel: 'x', enrol: 'flag', reg: 'users', exit: 'flag' };
  const shown = ev.filter((e) => TL.f === 'all' || (TL.f === 'visits' ? ['visit', 'cancel'].includes(e.k) : ['change', 'enrol', 'reg', 'exit'].includes(e.k)));
  return deaCrumb('<a href="#/app/search">Find a person</a>', p[0]) +
    `<div class="card pp-h"><span class="pp-av" aria-hidden="true">${p[0].split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
      <div class="pp-id"><h1>${p[0]}</h1><p class="muted">${p[1]} · ${p[2]} years · ${p[3]}, Mokhada · ID ${p[6]} · ${maskPhone(p[7])}</p>
      <p>${p[4] !== '—' ? `<span class="tag ${exited ? '' : 'ok'}">${p[4]}${exited ? ': exited' : ''}</span>` : '<span class="tag">Not in a program</span>'} <span class="small muted">· ASHA ${ASHA[p[3]]} · last synced 1 Dec 19:02</span></p></div>
      <div class="actions"><button class="btn" onclick="toast('Opened in edit mode')">Edit profile</button>${p[4] === '—' ? `<button class="btn primary" onclick="go('#/app/visit/${encodeURIComponent(p[0])}')">Enrol in program</button>` : exited ? '' : `<button class="btn primary" onclick="go('#/app/visit/${encodeURIComponent(p[0])}')">${icon('plus')}New visit</button>`}</div></div>` +
    improved(['Next up first: what is due for this person, ready to start, without opening any panel [Live audit 3 Dec]', 'One timeline of everything: registration, enrolment, visits with their key values, cancellations, changes and approvals, newest first', 'Values outside the designer’s limits are marked in the timeline too', 'Profile, General and Programs tabs kept as today [In-product]']) +
    `<section class="pp-next ${due.length ? '' : 'none'}" aria-label="Next up"><h2>Next up</h2>${due.length ? `<ol>${due.map((d) => { const n = dDiff(d.due); return `<li><span class="pp-when ${n < 0 ? 'bad' : n <= 2 ? 'warnc' : ''}">${n < 0 ? `${-n} days overdue` : n === 0 ? 'Today' : `In ${n} days`}</span><b>${d.v}</b><span class="small muted">due ${dNice(d.due)}</span><span class="sp"></span><button class="btn sm primary" onclick="go('#/app/visit/${encodeURIComponent(p[0])}')">Do visit</button><button class="btn sm danger" onclick="cancelDue(DUE[${d.i}])">Cancel</button></li>`; }).join('')}</ol>` : `<p class="muted">${exited ? 'Exited the program. No visits due.' : 'Nothing due. The next visit appears here when it is scheduled.'}</p>`}</section>
    <div class="tabsbar">${['History', 'Profile', 'General', 'Programs'].map((t, i) => `<button data-pt="${t}" class="${i === 0 ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div data-pp="History"><div class="row tl-f">${[['all', 'Everything'], ['visits', 'Visits'], ['changes', 'Registration and changes']].map(([k, l]) => `<button class="chip ${TL.f === k ? 'on' : ''}" data-tl="${k}">${l}</button>`).join('')}<span class="sp"></span><span class="small muted">${shown.length} of ${ev.length}</span></div>
      <ol class="tl">${shown.map((e) => `<li class="tl-${e.k}"><span class="tl-ic">${icon(ic[e.k])}</span><div><div class="tl-top"><b>${e.t}</b>${e.st ? stTag(e.st) : ''}${e.oob ? `<span class="tag bad">${esc(e.oob)}</span>` : ''}<span class="sp"></span><span class="small muted">${dNice(e.d)}${e.by ? ` · ${e.by}` : ''}</span></div><p>${e.s}</p></div></li>`).join('') || '<li class="muted">Nothing here yet.</li>'}</ol></div>
    <div data-pp="Profile" hidden><div class="card"><dl class="kv"><dt>First name</dt><dd>${p[0].split(' ')[0]}</dd><dt>Last name</dt><dd>${p[0].split(' ').pop()}</dd><dt>Age</dt><dd>${p[2]} years</dd><dt>Gender</dt><dd>${p[1]}</dd><dt>Address</dt><dd>${p[3]}, Mokhada, Palghar</dd><dt>Phone</dt><dd>${maskPhone(p[7])}</dd><dt>Registered</dt><dd>${dNice(p[9])}</dd></dl></div></div>
    <div data-pp="General" hidden><div class="card"><p class="muted" style="margin:0">No visits outside a program. They would show here and in History.</p></div></div>
    <div data-pp="Programs" hidden><div class="card">${p[4] === '—' ? '<p class="muted" style="margin:0">Not enrolled in any program.</p>' : `<h3 style="margin:0 0 4px">${p[4]} ${exited ? '<span class="tag">Exited</span>' : '<span class="tag ok">Active</span>'}</h3><p class="small muted" style="margin:0 0 12px">Enrolled ${dNice(p[9])}</p><div class="row">${exited ? `<button class="btn sm" onclick="go('#/app/exit/${encodeURIComponent(p[0])}')">Edit exit</button>` : `<button class="btn sm" onclick="go('#/app/exit/${encodeURIComponent(p[0])}')">Exit program</button>`}<a class="btn sm" href="#/app/entries">See all entries</a></div>`}</div></div>`;
}
function wirePerson(name) {
  const r = JSON.parse(localStorage.getItem('avni-recent') || '[]').filter((x) => x !== name); localStorage.setItem('avni-recent', JSON.stringify([name, ...r].slice(0, 6)));
  $$('[data-pt]').forEach((b) => b.onclick = () => { $$('[data-pt]').forEach((x) => x.classList.toggle('on', x === b)); $$('[data-pp]').forEach((p) => p.hidden = p.dataset.pp !== b.dataset.pt); });
  $$('[data-tl]').forEach((b) => b.onclick = () => { TL.f = b.dataset.tl; render(); });
}

/* ---------- route: new pages first, everything else as before ---------- */
const _appRoute = ROUTES.app, _appAfter = AFTER.app;
ROUTES.app = (a) => {
  const v = a[0] || 'search';
  if (v === 'due') return layout('app', '', duePage());
  if (v === 'entries') return layout('app', '', entriesPage());
  if (v === 'quick') return layout('app', '', quickPage());
  if (v === 'duplicates') return layout('app', '', dupPage());
  if (v === 'subject') { const nm = decodeURIComponent(a[1] || PEOPLE[0][0]); if (PP(nm)) return layout('app', '', personPage(nm)); }
  return _appRoute(a);
};
AFTER.app = (a) => {
  const v = a[0] || 'search';
  if (v === 'due') return wireDue();
  if (v === 'entries') return wireEntries();
  if (v === 'quick') return wireQuick();
  if (v === 'duplicates') return wireDup();
  if (v === 'subject' && PP(decodeURIComponent(a[1] || PEOPLE[0][0]))) return wirePerson(decodeURIComponent(a[1] || PEOPLE[0][0]));
  _appAfter(a);
  if (v === 'search') wireSearchExtras();
  if (v === 'register') wireRegisterDup();
};
/* search: recently opened people, "/" to focus, Enter opens the first result */
function wireSearchExtras() {
  const sq = $('#sq'); if (!sq) return;
  sq.placeholder = 'Name, ID, phone or any answer. Press / to search, Enter to open the first result';
  const rec = JSON.parse(localStorage.getItem('avni-recent') || '[]').filter(PP);
  const box = document.createElement('div'); box.className = 'recent'; box.innerHTML = rec.length ? `<span class="small muted">Recently opened</span>${rec.map((n) => `<a class="rchip" href="#/app/subject/${encodeURIComponent(n)}">${esc(n)}<span class="small muted"> · ${PP(n)[3]}</span></a>`).join('')}` : '';
  sq.closest('label').after(box);
  const tog = () => { box.hidden = !!sq.value.trim() || !rec.length; }; sq.addEventListener('input', tog); tog();
  sq.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = $('#sres tr[data-p]'); if (f) go(`#/app/subject/${encodeURIComponent(f.dataset.p)}`); } });
  sq.focus();
}
document.addEventListener('click', (ev) => { const pop = $('#ecolp'); if (pop && !pop.hidden && !pop.contains(ev.target) && !ev.target.closest('#ecols')) pop.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $('#sq')) { e.preventDefault(); $('#sq').focus(); } });
/* registration: warn about a possible duplicate while typing the name */
function wireRegisterDup() {
  const body = $('#wbody'); if (!body) return;
  const chk = () => { const fn = $('#f-fn'), ln = $('#f-ln'); if (!fn || !ln) return; let w = $('#regdup');
    const sim = fn.value.trim().length > 1 && ln.value.trim().length > 1 ? PEOPLE.filter((p) => soundsLike(p[0].split(' ')[0], fn.value.trim()) && soundsLike(p[0].split(' ').pop(), ln.value.trim())) : [];
    if (!w) { w = document.createElement('div'); w.id = 'regdup'; w.setAttribute('role', 'status'); body.prepend(w); }
    w.innerHTML = sim.length ? `<div class="callout warn">${icon('alert')}<div><b>Already registered?</b> ${sim.map((p) => `${pLink(p[0])}, ${p[2]} y, ${p[3]}, ID ${p[6]}`).join('; ')}. Open the record instead of registering again.</div></div>` : ''; };
  body.addEventListener('input', chk);
}
