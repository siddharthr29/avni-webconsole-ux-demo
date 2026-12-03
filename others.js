/* The other home cards, each with the same menu and screens as today. */

/* ---------- Reports (Longitudinal Export, New Longitudinal Export, Self-service Reports) ---------- */
PAGES.export = { __after: {} };
const EXPORTS = [['Pregnancy, ANC', '1 Oct – 3 Dec 2026', 'Mokhada', '3 Dec, 09:40', 'Completed', 'Excel'], ['Individual registrations', 'All time', 'All', '2 Dec, 17:02', 'Completed', 'CSV'], ['Child, Growth Monitoring', '1 Nov – 30 Nov 2026', 'Jawhar', '2 Dec, 16:55', 'Failed', 'CSV']];
/* only visits that belong to the chosen program can be picked */
const XPAIRS = { Pregnancy: ['ANC', 'Delivery'], PNC: ['PNC'], Child: ['Growth Monitoring'], 'None (registration only)': [] };
PAGES.export.export = () => head('export', 'Longitudinal Export', 'One row per person, with their visits side by side.') +
  improved(['Only visits that belong to the chosen program can be picked: Child cannot be exported with ANC [Client audit]', '“From” is required and must be before “To” [Client audit]', 'A plain line explains “Longitudinal” and “Encounter type” [Client audit]', 'Estimated rows before you ask; a large export is split into files instead of failing [FD#8021]', 'Excel or CSV [Client audit]']) +
  `<div class="card"><p class="small muted xp-explain">Longitudinal means one row per person, and every visit they had gets its own set of columns to the right. ${why('Client audit')}</p>
   <div class="formgrid">${field({ k: 'xs', l: 'Subject type', type: 'select', opts: ['Individual', 'Household'] })}${field({ k: 'xp', l: 'Program', type: 'select', opts: Object.keys(XPAIRS) })}
   <div class="field"><label for="f-xe">Encounter type (the visit form)</label><select class="input" id="f-xe"></select><span class="hint" id="xeh"></span></div>${field({ k: 'xl', l: 'Address', type: 'select', opts: ['All', 'Mokhada', 'Jawhar'] })}
   ${field({ k: 'xf', l: 'From', type: 'date', req: true, v: '2026-10-01' })}${field({ k: 'xt', l: 'To', type: 'date', v: '2026-12-03' })}</div>
   <div class="row xp-opts"><span class="small">File type</span><label class="row small"><input type="radio" name="xfmt" value="Excel" checked> Excel</label><label class="row small"><input type="radio" name="xfmt" value="CSV"> CSV</label>${why('Client audit')}<span class="sp-flex"></span><label class="row small"><input type="checkbox" id="xv"> Include voided (deleted) entries</label></div>
   <div class="xp-est" id="xest"></div><div class="err" id="xerr" hidden></div><div class="row" style="justify-content:flex-end"><button class="btn primary" id="xgo">${icon('download')}Request export</button></div></div>
   <h3 style="margin:22px 0 10px">Your exports</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>What</th><th>Dates</th><th>Address</th><th>Requested</th><th>Status</th><th></th></tr></thead><tbody id="xjobs">${EXPORTS.map(xrow).join('')}</tbody></table></div>`;
function xrow(r) { return `<tr><td><b>${esc(r[0])}</b><div class="small muted">${r[5] || 'Excel'}</div></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${r[3]}</td><td>${statusTag(r[4])}</td><td>${r[4] === 'Completed' ? `<button class="btn sm" onclick="toast('export.${(r[5] || 'Excel') === 'Excel' ? 'xlsx' : 'csv'} downloaded')">${icon('download')}Download</button>` : r[4] === 'Failed' ? `<span class="small muted">Too many rows for one file. </span><button class="btn sm ghost" onclick="toast('Requested again as 2 files')">Try again</button>` : '<span class="small muted">Preparing…</span>'}</td></tr>`; }
/* shortcut: row estimate is a demo formula (people × visits by date range); the real one needs a server count */
function xEstimate(p, e, f, t, addr) {
  const days = Math.max(1, (new Date(t) - new Date(f)) / 864e5), people = { Pregnancy: 1800, PNC: 900, Child: 2600, 'None (registration only)': 9400 }[p];
  return Math.round(people * (addr === 'All' ? 1 : 0.5) * (e === 'All visits' ? 2.4 : 1) * Math.min(1, days / 90 + 0.2) * 20);
}
PAGES.export.__after.export = () => {
  const fillE = () => { const opts = XPAIRS[$('#f-xp').value]; $('#f-xe').innerHTML = opts.length ? ['All visits', ...opts].map((o) => `<option>${o}</option>`).join('') : '<option>Not needed for registration only</option>'; $('#f-xe').disabled = !opts.length; $('#xeh').innerHTML = opts.length ? `Only visits in ${esc($('#f-xp').value)} are listed. ${why('Client audit')}` : 'Exports the registration form only.'; est(); };
  const est = () => {
    const f = $('#f-xf').value, t = $('#f-xt').value, e = $('#xerr');
    if (!f) { e.hidden = false; e.innerHTML = `${icon('alert')}Pick a “From” date`; $('#xest').innerHTML = ''; return false; }
    if (t && f > t) { e.hidden = false; e.innerHTML = `${icon('alert')}“From” must be before “To”`; $('#xest').innerHTML = ''; return false; }
    e.hidden = true;
    const n = xEstimate($('#f-xp').value, $('#f-xe').value, f, t || '2026-12-03', $('#f-xl').value), parts = Math.ceil(n / 50000);
    $('#xest').innerHTML = `About <b>${n.toLocaleString('en-IN')}</b> rows. ${parts > 1 ? `This is large; we'll split it into <b>${parts} files</b> so it doesn't fail.` : 'One file.'} ${why('FD#8021')}`;
    return parts;
  };
  $('#f-xp').onchange = fillE; ['xe', 'xl', 'xf', 'xt'].forEach((k) => $('#f-' + k).addEventListener('change', est)); $('#f-xf').addEventListener('input', est);
  fillE();
  $('#xgo').onclick = () => {
    const parts = est(); if (!parts) return;
    const fmt = $('input[name=xfmt]:checked').value, p = $('#f-xp').value, e = $('#f-xe').disabled ? 'registration' : $('#f-xe').value;
    $('#xjobs').insertAdjacentHTML('afterbegin', xrow([`${p}, ${e}${parts > 1 ? ` (${parts} files)` : ''}`, `${$('#f-xf').value} – ${$('#f-xt').value || 'today'}`, $('#f-xl').value, 'Just now', 'Preparing', fmt]));
    toast('Export requested. It appears below when ready.');
  };
};
PAGES.export.newExport = () => head('export', 'New Longitudinal Export') + improved(['Same new export builder, laid out as steps.']) + `<div class="card"><p class="muted">Pick subject type, programs and visits, then the fields for each. Same options as today, shown as steps.</p><div class="stepper"><span class="on"></span><span></span><span></span></div><button class="btn primary" onclick="go('#/export/export')">Start</button></div>`;
PAGES.export.selfservicereports = () => head('export', 'Self-service Reports', 'Build your own charts and tables in Metabase.') + improved(['Says how fresh the data is, so a number that differs from the app has an explanation [FD#7570, FD#6804]', 'Shows whether reporting is set up and what to do next, instead of a bare button.']) +
  `<div class="card"><div class="row" style="justify-content:space-between"><div><b>Metabase is set up for this organisation</b><p class="small" style="margin:2px 0 0">Data as of <b>06:00 today</b>. Entries saved after that show up after the next refresh. ${why('FD#7570, FD#6804')}</p><p class="small muted" style="margin:2px 0 0">Refreshes every day at 06:00 · 14 tables</p></div><span class="tag ok">Ready</span></div><hr class="soft"><div class="row"><button class="btn primary" onclick="toast('Opens Metabase in a new tab')">Explore your data</button><button class="btn" onclick="toast('Refresh started. About 10 minutes.')">${icon('sync')}Refresh now</button></div></div>`;
appRoute('export', 'export');

/* ---------- Assignment ---------- */
PAGES.assignment = { __after: {} };
const AUSERS = { 'Sunita Bhoir': 9, 'Kavita Dhodi': 4, 'Savita Pardhi': 6 }; /* open subjects outside this list */
const ASSIGN = PEOPLE.map((p, i) => ({ n: p[0], vil: p[3], prg: p[4], exited: !!p[10], who: i % 3 ? 'Sunita Bhoir' : '' }));
const workload = (u) => AUSERS[u] + ASSIGN.filter((r) => r.who === u && !r.exited).length;
PAGES.assignment.subjectAssignment = () => head('assignment', 'Subject Assignment', 'Choose who visits whom.') +
  improved(['Every filter filters: program, village, assigned to (including Unassigned) [Client audit, avni-webapp#1854]', 'Sort headers work and the list does not reload on every keystroke [avni-webapp#1854]', 'Select all skips people who have exited, and says so [Client audit]', 'Each user shows how many open subjects they already have before you assign [Client audit]', 'Wide tables scroll inside their box [avni-webapp#1782]']) +
  `<div class="table-wrap"><div class="listbar">${field({ k: 'as1', l: 'Subject type', type: 'select', opts: ['Individual'] })}${field({ k: 'as2', l: 'Program', type: 'select', opts: ['Any', 'Pregnancy', 'Child', 'Not enrolled'] })}${field({ k: 'as4', l: 'Village', type: 'select', opts: ['Any', ...new Set(ASSIGN.map((r) => r.vil))] })}${field({ k: 'as3', l: 'Assigned to', type: 'select', opts: ['Anyone', 'Unassigned', ...Object.keys(AUSERS)] })}<span class="small muted" id="acnt" style="margin-left:auto"></span></div>
   <div class="listbar as-bulk" id="bulk" hidden><b id="bn"></b><span>Set user to</span><select class="input" id="bu" style="width:230px"></select><span class="small muted" id="bwl"></span>${why('Client audit')}<button class="btn primary sm" id="bgo">Assign</button><button class="btn sm ghost" id="bun">Unassign</button></div>
   <div id="askip"></div><table class="tbl"><thead><tr><th><input type="checkbox" id="ball" aria-label="Select all"></th>${['Subject Name', 'Village', 'Program', 'Assigned to'].map((c, i) => `<th><button data-asort="${i}">${c}</button></th>`).join('')}</tr></thead><tbody id="atb"></tbody></table></div>`;
PAGES.assignment.__after.subjectAssignment = () => {
  let sort = 0, dir = 1; const sel = new Set(), key = ['n', 'vil', 'prg', 'who'];
  const rows = () => {
    const prg = $('#f-as2').value, vil = $('#f-as4').value, who = $('#f-as3').value;
    return ASSIGN.map((r, i) => ({ ...r, i })).filter((r) => (prg === 'Any' || (prg === 'Not enrolled' ? r.prg === '—' : r.prg === prg)) && (vil === 'Any' || r.vil === vil) && (who === 'Anyone' || (who === 'Unassigned' ? !r.who : r.who === who)))
      .sort((a, b) => String(a[key[sort]]).localeCompare(String(b[key[sort]])) * dir);
  };
  const userOpts = () => { $('#bu').innerHTML = Object.keys(AUSERS).map((u) => `<option value="${u}">${u} · ${workload(u)} open</option>`).join(''); };
  const upd = () => { $('#bulk').hidden = !sel.size; $('#bn').textContent = `${sel.size} selected`; $('#ball').checked = sel.size > 0 && rows().filter((r) => !r.exited).every((r) => sel.has(r.i)); };
  const draw = () => {
    const r = rows(); $('#acnt').textContent = `${r.length} of ${ASSIGN.length}`;
    $('#atb').innerHTML = r.map((x) => `<tr class="${x.exited ? 'as-exited' : ''}"><td><input type="checkbox" data-ai="${x.i}" ${sel.has(x.i) ? 'checked' : ''} ${x.exited ? 'disabled title="Exited from the program"' : ''} aria-label="Select ${esc(x.n)}"></td><td><b>${esc(x.n)}</b></td><td>${x.vil}</td><td>${x.prg}${x.exited ? ' <span class="tag">Exited</span>' : ''}</td><td>${x.who || '<span class="muted">Unassigned</span>'}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">No one matches these filters.</td></tr>`;
    $$('[data-asort]').forEach((b) => { const i = +b.dataset.asort; b.textContent = ['Subject Name', 'Village', 'Program', 'Assigned to'][i] + (i === sort ? (dir > 0 ? ' ↑' : ' ↓') : ''); });
    $$('[data-ai]').forEach((c) => c.onchange = () => { c.checked ? sel.add(+c.dataset.ai) : sel.delete(+c.dataset.ai); upd(); });
    upd();
  };
  ['as2', 'as3', 'as4'].forEach((k) => $('#f-' + k).onchange = () => { sel.clear(); $('#askip').innerHTML = ''; draw(); });
  $$('[data-asort]').forEach((b) => b.onclick = () => { const i = +b.dataset.asort; dir = sort === i ? -dir : 1; sort = i; draw(); });
  $('#ball').onchange = (e) => {
    const r = rows(), ex = r.filter((x) => x.exited);
    r.filter((x) => !x.exited).forEach((x) => e.target.checked ? sel.add(x.i) : sel.delete(x.i));
    $('#askip').innerHTML = e.target.checked && ex.length ? `<div class="callout as-note">${icon('alert')}<div>${ex.length} exited ${ex.length > 1 ? 'people were' : 'person was'} skipped: ${ex.map((x) => esc(x.n)).join(', ')}. ${why('Client audit')}</div></div>` : '';
    draw();
  };
  const act = (who) => {
    const ids = [...sel], old = ids.map((i) => ASSIGN[i].who);
    ids.forEach((i) => ASSIGN[i].who = who); sel.clear(); userOpts(); draw();
    toast(`${ids.length} ${who ? 'assigned to ' + who : 'unassigned'}`, () => { ids.forEach((i, j) => ASSIGN[i].who = old[j]); userOpts(); draw(); });
  };
  $('#bgo').onclick = () => act($('#bu').value); $('#bun').onclick = () => act('');
  userOpts(); draw();
};
PAGES.assignment.taskAssignment = () => listPage('assignment', 'ta', 'Task Assignment', '', ['Name', 'Task type', 'Task status', 'Assigned to', 'Scheduled'], [['Call back: ANC missed', 'Call', 'Open', 'Meena Wagh', '4 Dec'], ['Verify address', 'Open subject', 'Completed', 'Sunita Bhoir', '1 Dec']], { create: false });
appRoute('assignment', 'subjectAssignment');

/* ---------- Broadcast (News, WhatsApp) ---------- */
PAGES.broadcast = { __after: {} };
const NEWS = [['Training on 10 Dec at Mokhada PHC', 'Published 2 Dec', 'User group: ASHA'], ['New ANC form from today', 'Published 3 Dec', 'Everyone'], ['Holiday schedule', 'Draft', 'Catchment: Jawhar Block']];
const newsRow = ([t, s, a]) => `<div class="visit"><div style="flex:1"><b>${esc(t)}</b><div class="small muted">To: ${esc(a)}</div></div><span class="tag ${s === 'Draft' ? 'warn' : 'ok'}">${s}</span></div>`;
PAGES.broadcast.news = () => head('broadcast', 'News', 'Short updates that appear on users’ phones.', `<button class="btn primary" id="nn">${icon('plus')}New news</button>`) +
  improved(['Choose who gets it: everyone, one user group, or one catchment [Client audit]', 'Draft and published news apart, with who it went to.', 'Writing shows a phone preview as you type.']) +
  `<div class="fd"><div class="stack" id="nlist">${NEWS.map(newsRow).join('')}</div>
   <aside class="card"><h3>Write news</h3>${field({ k: 'nt', l: 'Title', req: true })}${field({ k: 'nb', l: 'Message', type: 'textarea' })}
   <div class="formgrid">${field({ k: 'na', l: 'Send to', type: 'select', opts: ['Everyone', 'User group', 'Catchment'] })}<div class="field"><label for="f-nw">Which</label><select class="input" id="f-nw" disabled><option>All users</option></select></div></div><p class="small muted" id="nreach" style="margin:-4px 0 10px"></p>
   <div class="nw-phone"><b id="pt">Title</b><p class="small" id="pb" style="margin:6px 0 0;white-space:pre-wrap">Message</p></div><div class="row" style="margin-top:12px"><button class="btn" id="nd">Save draft</button><button class="btn primary" id="np">Publish</button></div></aside></div>`;
PAGES.broadcast.__after.news = () => {
  const W = { 'User group': [['ASHA', 6], ['Supervisor', 1], ['Programme Manager', 1]], Catchment: [['Mokhada Block', 5], ['Jawhar Block', 4]] };
  const aud = () => { const a = $('#f-na').value, w = W[a]; $('#f-nw').disabled = !w; $('#f-nw').innerHTML = w ? w.map(([n, c]) => `<option value="${n}">${n} (${c} users)</option>`).join('') : '<option>All users</option>'; reach(); };
  const reach = () => { const a = $('#f-na').value, w = W[a]; const n = w ? w.find(([x]) => x === $('#f-nw').value)[1] : 9; $('#nreach').innerHTML = `Reaches ${n} users on their next sync. ${why('Client audit')}`; };
  const toWho = () => $('#f-na').value === 'Everyone' ? 'Everyone' : `${$('#f-na').value}: ${$('#f-nw').value}`;
  $('#f-na').onchange = aud; $('#f-nw').onchange = reach; aud();
  $('#f-nt').oninput = (e) => $('#pt').textContent = e.target.value || 'Title'; $('#f-nb').oninput = (e) => $('#pb').textContent = e.target.value || 'Message'; $('#nn').onclick = () => $('#f-nt').focus();
  const save = (status) => { const t = $('#f-nt').value.trim(); if (!t) { $('#e-nt').hidden = false; $('#e-nt').innerHTML = `${icon('alert')}Title is required`; return; } $('#e-nt').hidden = true; $('#nlist').insertAdjacentHTML('afterbegin', newsRow([t, status, toWho()])); toast(status === 'Draft' ? 'Saved as draft' : `Published to ${toWho()}. Users see it on next sync.`); };
  $('#np').onclick = () => save('Published just now'); $('#nd').onclick = () => save('Draft');
};
PAGES.broadcast.whatsapp = () => head('broadcast', 'WhatsApp') + improved(['Tabs kept (Groups, Subjects, Users); sending shows the message as WhatsApp will.']) + `<div class="tabsbar"><button class="on">Groups</button><button>Subjects</button><button>Users</button></div>` +
  `<div class="fd"><div class="table-wrap"><table class="tbl"><thead><tr><th>Group</th><th>Members</th><th>Last message</th></tr></thead><tbody><tr><td><b>Pregnant women, Mokhada</b></td><td>38</td><td>2 Dec</td></tr><tr><td><b>ASHAs</b></td><td>8</td><td>30 Nov</td></tr></tbody></table></div><aside class="card"><h3>Message preview</h3><div class="wa"><div class="msg bot"><div>Namaste! Your ANC check-up is due this week at the sub-centre.</div></div></div><button class="btn primary" style="margin-top:12px" onclick="toast('Sent to 38 members')">${icon('send')}Send to group</button></aside></div>`;
appRoute('broadcast', 'news');

/* ---------- Translations ---------- */
const TMISS = { 'ANC Visit': [['Danger signs', 'Danger signs'], ['Referred to', 'Referred to'], ['Photo of MCP card', 'Photo of MCP card']], 'Pregnancy Enrolment': [['Gestational age (weeks)', 'Gestational age (weeks)'], ['First pregnancy?', 'First pregnancy?']], 'Growth Monitoring': [['MUAC', 'MUAC (mid-upper arm)']], 'App screens': [['Sync now', 'Sync now']] };
route('translations', () => layout('translations', '', head('translations', 'Translations', 'Words on the phone, in each language.') +
  improved(['Three steps written on the page, so the process is not forgotten between uses [FD#8080, FD#7049]', 'Upload accepts a file with some empty keys: they stay in English and are listed, instead of the whole file being rejected [FD#7356, FD#7598]', 'Missing keys grouped by form, with counts, and can be typed in here [Client audit]']) +
  `<ol class="tr-steps"><li><b>Download</b> the keys for a language below.</li><li><b>Translate</b> them in Lokalise or a spreadsheet, or type them in here.</li><li><b>Upload</b> the file. Empty keys are skipped and stay in English.</li></ol><p class="small muted" style="margin:-6px 0 14px">${why('FD#8080, FD#7049')}</p>
  <div class="tr-langs">${[['English', 100], ['Marathi', 86], ['Hindi', 41]].map(([l, p]) => `<div class="card"><b>${l}</b><div class="tr-bar"><span style="width:${p}%" class="${p > 80 ? 'ok' : 'low'}"></span></div><span class="small muted">${p}% · ${Math.round((100 - p) * 4.2)} keys missing</span></div>`).join('')}</div>
  <div class="fd"><div class="table-wrap"><div class="listbar"><b>Missing in Marathi, by form</b>${why('Client audit')}<span class="small muted" id="tmc" style="margin-left:auto"></span></div>${Object.entries(TMISS).map(([f, ks]) => `<details class="tr-form" open><summary><b>${f}</b> <span class="tag warn" data-tfc="${f}">${ks.length} missing</span></summary><table class="tbl"><tbody>${ks.map(([k, e]) => `<tr><td class="small">${k}</td><td>${e}</td><td><input class="input" style="height:32px" placeholder="Type Marathi" data-tk="${f}"></td></tr>`).join('')}</tbody></table></details>`).join('')}</div>
  <aside class="card"><h3>Download / upload</h3>${field({ k: 'tl', l: 'Language', type: 'select', opts: ['Marathi', 'Hindi'] })}${field({ k: 'tp', l: 'Platform', type: 'select', opts: ['Android', 'Web'] })}<div class="row"><button class="btn" onclick="toast('mr.json downloaded')">${icon('download')}Download</button><button class="btn primary" id="tup">${icon('upload')}Upload</button></div><div id="tres"></div></aside></div>`), () => {
  const cnt = () => { let t = 0; Object.keys(TMISS).forEach((f) => { const n = $$(`[data-tk="${f}"]`).filter((i) => !i.value.trim()).length; t += n; const tag = $(`[data-tfc="${f}"]`); tag.textContent = n ? `${n} missing` : 'Done'; tag.className = `tag ${n ? 'warn' : 'ok'}`; }); $('#tmc').textContent = `${t} missing`; };
  $$('[data-tk]').forEach((i) => i.oninput = cnt); cnt();
  $('#tup').onclick = () => { $('#tres').innerHTML = `<div class="callout ok" style="margin-top:12px">${icon('ok')}<div><b>mr.json uploaded.</b> 34 keys added, 6 empty keys skipped and kept in English. ${why('FD#7356, FD#7598')}<details style="margin-top:6px"><summary class="small">See the 6 skipped keys</summary><ul class="small" style="margin:4px 0 0;padding-left:18px">${['Danger signs', 'Referred to', 'Photo of MCP card', 'Gestational age (weeks)', 'MUAC', 'Sync now'].map((k) => `<li>${k}</li>`).join('')}</ul></details></div></div>`; };
});

/* ---------- Documentation ---------- */
route('documentation', () => layout('documentation', '', head('documentation', 'Documentation', 'Help pages your users see in the app.', `<button class="btn primary" onclick="createDialog('Documentation')">${icon('plus')}New page</button>`) +
  improved(['Link a help page to a form or a question: the app then shows a help icon right there [Client audit]', 'Pages in a tree on the left, the editor on the right; language switch above the editor.']) +
  `<div class="fd" style="grid-template-columns:260px minmax(0,1fr)"><div class="card">${treeHtml({ 'Getting started': ['Logging in', 'Syncing'], 'Pregnancy': ['Registering a pregnancy', 'ANC visits'] }).replace(/<span class="ty">[^<]*<\/span>/g, '')}</div><div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">ANC visits</h3><select class="input" style="width:140px"><option>English</option><option>Marathi</option></select></div><textarea class="input" style="min-height:200px;margin-top:12px">Do an ANC visit every month from the 3rd month.\n\n1. Open the woman's profile.\n2. Tap "Do visit" next to the due ANC.\n3. Fill weight and BP. The app checks the values.</textarea>
   <div class="doc-link"><b class="small">Show this page in the app</b> ${why('Client audit')}<div class="formgrid">${field({ k: 'dlf', l: 'Form', type: 'select', opts: ['Not linked', 'ANC Visit', 'Pregnancy Enrolment', 'Delivery'], v: 'ANC Visit' })}<div class="field"><label for="f-dlq">Question (optional)</label><select class="input" id="f-dlq"></select></div></div><p class="small muted" id="dlh" style="margin:0"></p></div>
   <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" onclick="toast('Saved. The help icon appears on phones after their next sync.')">Save</button></div></div></div>`), () => {
  const Qs = { 'ANC Visit': ['Whole form', 'Weight', 'Systolic BP', 'Danger signs'], 'Pregnancy Enrolment': ['Whole form', 'Last menstrual period', 'Date of pregnancy confirmation'], Delivery: ['Whole form', 'Date of delivery', 'Place of delivery'], 'Not linked': [] };
  const hint = () => { const f = $('#f-dlf').value, q = $('#f-dlq').value; $('#dlh').textContent = f === 'Not linked' ? 'Not shown inside any form. Users find it in the Help menu.' : q === 'Whole form' ? `Shows a help icon at the top of ${f}.` : `Shows a help icon next to “${q}” in ${f}.`; };
  const fill = () => { const qs = Qs[$('#f-dlf').value]; $('#f-dlq').innerHTML = qs.map((q) => `<option>${q}</option>`).join(''); $('#f-dlq').disabled = !qs.length; hint(); };
  $('#f-dlf').onchange = fill; $('#f-dlq').onchange = hint; fill();
});

/* ---------- Media Viewer ---------- */
function photo(i) { const g = [['#9DBFA5', '#5E8A6B', '#E8D9B5'], ['#D8B98A', '#A97C47', '#F1E3C6'], ['#A8C4D9', '#5E86A6', '#E9EEF2'], ['#C9A9A0', '#8E5C50', '#F3E1DA']][i % 4]; return `<div class="art" style="background:radial-gradient(circle at 30% 35%, ${g[2]} 0 18%, transparent 19%), linear-gradient(160deg, ${g[0]} 0 55%, ${g[1]} 55% 100%)"></div>`; }
/* person, subject type, form, question, date, village, art, sensitive */
const MEDIA = PEOPLE.slice(0, 6).flatMap((p, i) => [[p[0], 'Individual', 'Profile picture', 'Photo', '2026-10-02', p[3], i * 2, false], [p[0], 'Individual', i % 2 ? 'ANC Visit' : 'Registration', i % 2 ? 'MCP card' : 'ID proof', i % 2 ? '2026-11-30' : '2026-10-30', p[3], i * 2 + 1, !(i % 2)]]).concat([['Budhar household', 'Household', 'Household Registration', 'House photo', '2026-11-12', 'Bhovadi', 5, false]]);
const MV = { f: { st: new Set(), form: new Set(), vil: new Set() }, from: '', picked: new Set(), ver: {}, retake: {}, sens: false, setup: true };
const mvList = () => MEDIA.map((m, i) => ({ m, i })).filter(({ m }) => (!MV.f.st.size || MV.f.st.has(m[1])) && (!MV.f.form.size || MV.f.form.has(m[2])) && (!MV.f.vil.size || MV.f.vil.has(m[5])) && (!MV.from || m[4] >= MV.from));
const mvGroup = (k, label, vals) => `<div class="mv-grp"><span class="small muted">${label}</span>${vals.map((v) => `<button class="chip ${MV.f[k].has(v) ? 'on' : ''}" data-mf="${k}" data-v="${esc(v)}" aria-pressed="${MV.f[k].has(v)}">${esc(v)}</button>`).join('')}</div>`;
route('media', () => {
  if (!MV.setup) return layout('media', '', head('media', 'Media Viewer', 'Photos and files from forms.') + `<div class="card empty"><h3>Media Viewer is not set up for this organisation yet</h3><p class="muted">Photos are saved, but the viewer needs reporting turned on for this organisation. Support does this in a day. ${why('FD#8387, FD#8379')}</p><div class="row" style="justify-content:center"><button class="btn primary" onclick="ticket('Please set up Media Viewer for ${ORG.name}')">Ask support</button><a href="#" class="small" onclick="MV.setup=true;render();return false">Demo: back to a set-up organisation</a></div></div>`);
  return layout('media', '', head('media', 'Media Viewer', 'Photos and files from forms.') +
    improved(['Filters that filter, and each filter takes several values [FD#6602, FD#5009, FD#8540, Client audit]', 'Open a photo full size or in a new tab to check it [FD#7162]', 'Mark verified or ask for a retake; the tile shows which [Client audit]', 'Download shows the folders you will get (place › subject type › person) first [FD#5009]', 'ID-proof photos stay locked unless your group has “Download sensitive photos” [Client audit]', 'When the viewer is not set up, a plain message instead of “error 400” [FD#8387, FD#8379]']) +
    `<div class="table-wrap mv-bar"><div class="listbar">${mvGroup('st', 'Subject type', ['Individual', 'Household'])}${mvGroup('form', 'Form', [...new Set(MEDIA.map((m) => m[2]))])}</div><div class="listbar">${mvGroup('vil', 'Village', [...new Set(MEDIA.map((m) => m[5]))])}<div class="mv-grp"><label class="small muted" for="mvfrom">From</label><input type="date" class="input" id="mvfrom" value="${MV.from}" style="width:150px;height:28px"></div>${why('FD#6602, FD#5009, FD#8540')}<button class="btn sm ghost" id="mvclr">Clear</button><span class="small muted" id="mc" style="margin-left:auto"></span><button class="btn" id="mdl" disabled>${icon('download')}Download selected</button></div></div>
    <p class="small muted mv-demo"><a href="#" id="mvsens">Demo: ${MV.sens ? 'remove' : 'give'} “Download sensitive photos”</a> · <a href="#" id="mvoff">Demo: organisation without Media Viewer set up</a></p>
    <div class="mgrid" id="mgrid"></div>`);
}, () => {
  if (!MV.setup) return;
  const draw = () => {
    const l = mvList();
    $('#mc').textContent = `${l.length} of ${MEDIA.length} files`;
    $('#mgrid').innerHTML = l.length ? l.map(({ m, i }) => `<div class="ph ${MV.picked.has(i) ? 'picked' : ''}" data-m="${i}">${photo(m[6])}${m[7] && !MV.sens ? `<div class="mv-lock">${icon('lock')}<span>ID proof</span></div>` : ''}<span class="sel" data-pick="${i}" role="checkbox" aria-checked="${MV.picked.has(i)}" aria-label="Select">${MV.picked.has(i) ? '✓' : ''}</span>${MV.ver[i] ? '<span class="tag ok mv-flag">Verified</span>' : MV.retake[i] ? '<span class="tag warn mv-flag">Retake asked</span>' : ''}<div class="cap"><b>${esc(m[0])}</b>${esc(m[2])} · ${esc(m[3])} · ${m[4].slice(8)}/${m[4].slice(5, 7)}</div></div>`).join('') : `<div style="grid-column:1/-1">${MEDIA.length ? emptyState({ ic: 'image', title: 'No photos match these filters', text: 'Clear a filter to see more.' }) : emptyState({ ic: 'image', title: 'No photos yet', text: 'Photos taken in forms (ID proofs, MCP cards, profile pictures) appear here after the phone syncs.', actions: `<a class="btn" href="#/appdesigner/forms">Add a photo question to a form</a>` })}</div>`;
    $('#mdl').disabled = !MV.picked.size; $('#mdl').innerHTML = `${icon('download')}Download ${MV.picked.size || ''} selected`;
    $$('[data-pick]').forEach((s) => s.onclick = (e) => { e.stopPropagation(); const i = +s.dataset.pick; MV.picked.has(i) ? MV.picked.delete(i) : MV.picked.add(i); draw(); });
    $$('[data-m]').forEach((c) => c.onclick = () => open(+c.dataset.m));
  };
  const open = (i) => {
    const m = MEDIA[i], locked = m[7] && !MV.sens, list = mvList().map((x) => x.i), pos = list.indexOf(i);
    dialog(`<div class="lightbox"><div class="stage">${photo(m[6])}${locked ? `<div class="mv-lock big">${icon('lock')}<span>ID proof: needs “Download sensitive photos”</span></div>` : ''}</div><div style="padding:18px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(m[0])}</h3><button class="btn ghost sm" onclick="closeDialog()" aria-label="Close">${icon('x')}</button></div>
      <dl class="kv" style="grid-template-columns:90px 1fr;margin-top:10px"><dt>Form</dt><dd>${esc(m[2])}</dd><dt>Question</dt><dd>${esc(m[3])}</dd><dt>Date</dt><dd>${m[4]}</dd><dt>Village</dt><dd>${esc(m[5])}</dd><dt>By</dt><dd>Sunita Bhoir</dd><dt>Status</dt><dd>${MV.ver[i] ? '<span class="tag ok">Verified</span>' : MV.retake[i] ? `<span class="tag warn">Retake asked</span> <span class="small muted">${esc(MV.retake[i])}</span>` : '<span class="muted">Not checked</span>'}</dd></dl>
      <div class="row mv-acts"><button class="btn sm" id="mvfull" ${locked ? 'disabled' : ''}>Open full size</button><button class="btn sm" id="mvtab" ${locked ? 'disabled' : ''}>Open in new tab</button>${why('FD#7162')}</div>
      <div class="row mv-acts"><button class="btn sm primary" id="mvver">${icon('ok')}Mark verified</button><button class="btn sm" id="mvre">Ask for retake</button>${why('Client audit')}</div>
      <div class="row mv-acts"><button class="btn sm" data-nav="-1" ${list.length < 2 ? 'disabled' : ''}>‹ Previous</button><span class="small muted">${pos + 1} of ${list.length}</span><button class="btn sm" data-nav="1" ${list.length < 2 ? 'disabled' : ''}>Next ›</button></div>
      <div class="row mv-acts"><a class="btn ghost sm" href="#/app/subject/${encodeURIComponent(m[0])}" onclick="closeDialog()">Open profile</a><button class="btn ghost sm" id="mvdl" ${locked ? 'disabled title="Needs Download sensitive photos"' : ''}>${icon('download')}Download</button></div></div></div>`, (d) => {
      $$('[data-nav]', d).forEach((b) => b.onclick = () => open(list[(pos + +b.dataset.nav + list.length) % list.length]));
      const art = () => photo(m[6]).replace('class="art" style="', 'style="position:fixed;inset:0;');
      $('#mvfull', d).onclick = () => dialog(`<div class="mv-full">${art()}<button class="btn sm mv-fullx" onclick="closeDialog()">Close full size</button></div>`);
      $('#mvtab', d).onclick = () => { const w = window.open(URL.createObjectURL(new Blob([`<!doctype html><title>${esc(m[0])}: ${esc(m[3])}</title><body style="margin:0">${art()}</body>`], { type: 'text/html' })), '_blank'); if (!w) toast('Your browser blocked the new tab'); };
      $('#mvver', d).onclick = () => { MV.ver[i] = true; delete MV.retake[i]; draw(); open(i); toast('Marked verified', () => { delete MV.ver[i]; draw(); }); };
      $('#mvre', d).onclick = () => dialog(`<div class="dh"><h3>Ask for a retake</h3></div><div class="db">${field({ k: 'rtn', l: 'Note to Sunita Bhoir', type: 'textarea', req: true, ph: 'e.g. Card is blurred, please take it again in daylight' })}<p class="small muted">She sees this on her phone after her next sync.</p></div><div class="df"><button class="btn" id="rtc">Back</button><button class="btn primary" id="rto">Send</button></div>`, (d2) => {
        $('#rtc', d2).onclick = () => open(i);
        $('#rto', d2).onclick = () => { const v = $('#f-rtn', d2).value.trim(); if (!v) { $('#e-rtn', d2).hidden = false; $('#e-rtn', d2).innerHTML = `${icon('alert')}Say what to fix`; return; } MV.retake[i] = v; delete MV.ver[i]; draw(); open(i); toast('Retake asked'); };
      });
      $('#mvdl', d).onclick = () => toast('Downloaded');
    });
  };
  $$('[data-mf]').forEach((b) => b.onclick = () => { const s = MV.f[b.dataset.mf], v = b.dataset.v; s.has(v) ? s.delete(v) : s.add(v); b.classList.toggle('on', s.has(v)); b.setAttribute('aria-pressed', s.has(v)); draw(); });
  $('#mvfrom').onchange = (e) => { MV.from = e.target.value; draw(); };
  $('#mvclr').onclick = () => { Object.values(MV.f).forEach((s) => s.clear()); MV.from = ''; render(); };
  $('#mvsens').onclick = (e) => { e.preventDefault(); MV.sens = !MV.sens; render(); };
  $('#mvoff').onclick = (e) => { e.preventDefault(); MV.setup = false; render(); };
  $('#mdl').onclick = () => {
    const ids = [...MV.picked], locked = ids.filter((i) => MEDIA[i][7] && !MV.sens), ok = ids.filter((i) => !locked.includes(i)), tree = {};
    ok.forEach((i) => { const m = MEDIA[i], st = ((tree[m[5]] ||= {})[m[1]] ||= {}); (st[m[0]] ||= []).push(`${m[2]} - ${m[3]}.jpg`); });
    const ul = (o) => `<ul class="mv-tree">${Object.entries(o).map(([k, v]) => `<li>${Array.isArray(v) ? `${esc(k)}/<ul class="mv-tree">${v.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : `${esc(k)}/${ul(v)}`}</li>`).join('')}</ul>`;
    dialog(`<div class="dh"><h3>Download ${ok.length} file${ok.length === 1 ? '' : 's'}</h3><button class="btn ghost sm" onclick="closeDialog()" aria-label="Close">${icon('x')}</button></div><div class="db"><p class="small">media.zip will have these folders: place › subject type › person. ${why('FD#5009')}</p>${ok.length ? ul(tree) : ''}${locked.length ? `<div class="callout warn">${icon('lock')}<div>${locked.length} ID-proof photo${locked.length > 1 ? 's' : ''} left out: your group does not have “Download sensitive photos”. ${why('Client audit')}</div></div>` : ''}</div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" ${ok.length ? '' : 'disabled'} onclick="closeDialog();toast('media.zip downloaded')">Download zip</button></div>`);
  };
  draw();
});

/* ---------- Support And Training ---------- */
const MYTICKETS = [['#8550', 'Visit not scheduled after ANC 2', 'Waiting for you', '1 Dec'], ['#8541', 'Add two villages to Mokhada', 'In progress', '28 Nov'], ['#8512', 'Export failed for November', 'Resolved', '20 Nov']];
route('help', () => layout('help', '', head('help', 'Support And Training') +
  improved(['A ticket shows exactly what gets attached: organisation, page, app version, your phone’s last sync, browser', 'Your open tickets and their status, here [Client audit]', 'How fast support replies this month, in the open [Client audit]', 'What changed in this release, in plain words']) +
  `<div class="tiles sp-choices">${[['book', 'Read the docs', 'Step-by-step guides on avni.readme.io', "toast('Opens avni.readme.io')"], ['eye', 'Watch training videos', 'Short videos for admins and field users', "toast('Opens the training playlist')"], ['send', 'Raise a support ticket', 'Median first reply this month: 3 h', 'ticket()']].map(([ic, t, d, fn]) => `<button class="sptile" onclick="${fn}"><span class="sptile-ic">${icon(ic)}</span><span><b>${t}</b><span class="small muted">${d}</span></span></button>`).join('')}</div>
  <div class="sp-cols"><div class="table-wrap"><div class="listbar"><b>My tickets</b>${why('Client audit')}<span class="small muted" style="margin-left:auto">Median first reply this month: <b>3 h</b> ${why('Client audit')}</span></div><table class="tbl"><thead><tr><th>Ticket</th><th>Subject</th><th>Status</th><th>Updated</th></tr></thead><tbody>${MYTICKETS.map(([n, s, st, d]) => `<tr><td class="small">${n}</td><td><b>${s}</b></td><td><span class="tag ${st === 'Resolved' ? 'ok' : st === 'Waiting for you' ? 'warn' : 'info'}">${st}</span></td><td class="small">${d}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h3>What's new in 18.3</h3><ul class="sp-new"><li>Data Entry App search can be narrowed to one program. ${why('FD#8238')}</li><li>Card filters in the dashboard editor no longer crash. ${why('FD#8687')}</li><li>Completed visits are ordered by date; cancelled ones show their reason. ${why('FD#8040, FD#7135')}</li></ul></div></div>`));
function ticket(prefill) {
  const ver = '18.3.0', ua = navigator.userAgent.match(/(Chrome|Firefox|Safari|Edg)\/[\d.]+/), page = location.hash.replace(/^#\/?/, '') || 'home';
  dialog(`<div class="dh"><h3>Raise a support ticket</h3><button class="btn ghost sm" onclick="closeDialog()" aria-label="Close">${icon('x')}</button></div><div class="db">${field({ k: 'ts', l: 'What went wrong?', req: true, v: prefill || '' })}${field({ k: 'td', l: 'Details', type: 'textarea' })}
    <div class="sp-attach"><b class="small">Attached automatically</b> <dl class="kv"><dt>Organisation</dt><dd>${ORG.name}</dd><dt>Your login</dt><dd>${ORG.user}</dd><dt>Page</dt><dd>${esc(page)}</dd><dt>App version</dt><dd>Web ${ver}</dd><dt>Your phone’s last sync</dt><dd>2 Dec, 18:42</dd><dt>Browser</dt><dd>${ua ? ua[0].replace('/', ' ') : 'Unknown'}</dd></dl><p class="small muted" style="margin:4px 0 0">No passwords are sent. Never type one into a ticket.</p></div></div>
    <div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="tsend">Send</button></div>`, (d) => {
    $('#tsend', d).onclick = () => { if (!$('#f-ts', d).value.trim()) { $('#e-ts', d).hidden = false; $('#e-ts', d).innerHTML = `${icon('alert')}Please say what went wrong`; return; } closeDialog(); toast('Ticket #8561 raised. First reply usually within 3 h.'); };
  });
}
