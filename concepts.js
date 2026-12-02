/* Create App › Forms and Concepts: every form has its own questions (audit A3), and Concepts becomes a finder:
   search by name or UUID, see every form, page, question, answer list, rule, card and search filter that uses a concept. */

/* ---------- questions per form ---------- */
const Q = (n, t, more = {}) => ({ n, t, m: false, ...more });
const FORMQ = {
  'Individual Registration': [{ name: 'Basic details', els: [Q('First name', 'Text', { m: true }), Q('Last name', 'Text', { m: true }), Q('Date of birth', 'Date', { m: true, noFuture: true }), Q('Gender', 'Coded', { m: true, opts: ['Female', 'Male', 'Other'] })] }, { name: 'Address and contact', els: [Q('Village', 'Location', { m: true }), Q('Mobile number', 'PhoneNumber'), Q('Photo of ID proof', 'ImageV2', { m: true })] }],
  'Pregnancy Enrolment': [{ name: 'Pregnancy details', els: [Q('Last menstrual period', 'Date', { m: true, noFuture: true, within: 294 }), Q('Date of pregnancy confirmation', 'Date', { m: true, noFuture: true, after: 'Last menstrual period' }), Q('First pregnancy?', 'Coded', { m: true, opts: ['Yes', 'No'] }), Q('Gravida', 'Numeric', { lo: 1, hi: 15, skip: 'First pregnancy? is No' })] }, { name: 'History', els: [Q('Blood group', 'Coded', { opts: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Not known'] }), Q('Height', 'Numeric', { unit: 'cm', lo: 120, hi: 200 })] }],
  'Delivery': [{ name: 'Delivery', els: [Q('Date of delivery', 'Date', { m: true, noFuture: true, after: 'Last menstrual period' }), Q('Place of delivery', 'Coded', { m: true, opts: ['Home', 'PHC', 'District hospital', 'Private hospital'] }), Q('Delivery outcome', 'Coded', { m: true, opts: ['Live birth', 'Still birth', 'Abortion'] }), Q('Birth weight', 'Numeric', { unit: 'kg', lo: 0.5, hi: 6, skip: 'Delivery outcome is Live birth' })] }],
  'PNC Enrolment': [{ name: 'PNC', els: [Q('Date of delivery', 'Date', { m: true, noFuture: true })] }],
  'PNC Visit': [{ name: 'Mother', els: [Q('Weight', 'Numeric', { unit: 'kg', lo: 25, hi: 150 }), Q('Systolic BP', 'Numeric', { unit: 'mmHg', lo: 70, hi: 200 }), Q('Danger signs', 'Coded', { m: true, multi: true, excl: 'None', opts: ['None', 'Bleeding', 'Fever', 'Foul discharge'] })] }],
  'Child Enrolment': [{ name: 'Child', els: [Q('Date of birth', 'Date', { m: true, noFuture: true }), Q('Birth weight', 'Numeric', { unit: 'kg', lo: 0.5, hi: 6 }), Q('Mother', 'Subject')] }],
  'Growth Monitoring': [{ name: 'Measurements', els: [Q('Weight', 'Numeric', { m: true, unit: 'kg', lo: 1, hi: 40 }), Q('Height', 'Numeric', { unit: 'cm', lo: 40, hi: 130 }), Q('MUAC', 'Numeric', { unit: 'cm', lo: 6, hi: 25 })] }],
  'Pregnancy Exit': [{ name: 'Exit', els: [Q('Exit reason', 'Coded', { m: true, opts: ['Delivery', 'Abortion', 'Migrated', 'Death'] }), Q('Exit date', 'Date', { m: true, noFuture: true })] }],
  'Household Registration': [{ name: 'Household', els: [Q('Household head', 'Text', { m: true }), Q('Village', 'Location', { m: true }), Q('Mobile number', 'PhoneNumber')] }],
  'ANC Visit Cancellation': [{ name: 'Cancellation', els: [Q('Cancellation reason', 'Coded', { m: true, opts: ['Woman not at home', 'Migrated', 'Refused', 'Other'] })] }],
};
FORMQ['ANC Visit'] = FD.pages;
let FD_FORM = 'ANC Visit';
function loadForm(name, sel) {
  if (!FORMQ[name]) FORMQ[name] = [{ name: 'Page 1', els: [Q('New question', 'Text')] }];
  FD.pages = FORMQ[name]; FD_FORM = name; FD.tab = 'details';
  const s = (sel || '0.0').split('.').map(Number); FD.sel = FD.pages[s[0]] && FD.pages[s[0]].els[s[1]] ? s : [0, 0];
}
const _formsPage = PAGES.appdesigner.forms;
PAGES.appdesigner.forms = (a, l) => { if (a[0]) loadForm(decodeURIComponent(a[0]), a[1]); return _formsPage(a, l); };

/* ---------- concept registry ---------- */
const uuidOf = (s) => { let h = [0x811c9dc5, 0x1234567, 0x9e3779b9, 0x7f4a7c15]; for (const ch of s) h = h.map((x, i) => Math.imul(x ^ ch.charCodeAt(0), 16777619 + i * 2) >>> 0); const x = h.map((v) => v.toString(16).padStart(8, '0')).join(''); return `${x.slice(0, 8)}-${x.slice(8, 12)}-4${x.slice(13, 16)}-a${x.slice(17, 20)}-${x.slice(20, 32)}`; };
const CARDS_Q = [['High risk pregnancies', ['Danger signs', 'Systolic BP']], ['Due ANC visits', ['Last menstrual period']], ['Low birth weight babies', ['Birth weight']]];
const SEARCH_FILTERS = ['Mobile number', 'Village', 'Date of birth'];
const EXTRA_CONCEPTS = [['Weight (kg)', 'Numeric', { note: 'Looks like a duplicate of “Weight”' }], ['Old weight field', 'Numeric', {}], ['Lower back', 'Coded', { voided: true }], ['Aadhaar number', 'Text', { hidden: true }]];
function conceptIndex() {
  const C = {};
  const add = (n, t) => C[n] || (C[n] = { n, t, uuid: uuidOf(n), uses: [], answers: [], answerOf: [], rules: [], cards: [], filters: [] });
  Object.entries(FORMQ).forEach(([f, pages]) => pages.forEach((p, pi) => p.els.forEach((e, ei) => {
    const c = add(e.n, e.t); c.uses.push({ f, p: p.name, at: `${pi}.${ei}`, m: e.m, lo: e.lo, hi: e.hi, unit: e.unit });
    (e.opts || []).forEach((o) => { if (!c.answers.includes(o)) c.answers.push(o); const a = add(o, 'NA'); if (!a.answerOf.includes(e.n)) a.answerOf.push(e.n); });
    [['skip', e.skip], ['after', e.after], ['less', e.less]].forEach(([k, v]) => { if (!v) return; const ref = k === 'skip' ? v.split(/ is /)[0] : v; const r = add(ref, '?'); r.rules.push(`${f} › “${e.n}” ${k === 'skip' ? 'shows only when it' : k === 'after' ? 'must not be before it' : 'must be less than it'}`); });
  })));
  Object.entries(RULES).forEach(([rn, code]) => Object.keys(C).forEach((n) => { if (n.length > 4 && code.includes(`'${n}'`)) C[n].rules.push(`${FD_FORM} › ${rn}`); }));
  CARDS_Q.forEach(([card, ns]) => ns.forEach((n) => C[n] && C[n].cards.push(card)));
  SEARCH_FILTERS.forEach((n) => C[n] && C[n].filters.push('Data Entry search filter'));
  EXTRA_CONCEPTS.forEach(([n, t, x]) => Object.assign(add(n, t), x));
  return Object.values(C).filter((c) => c.t !== '?' || c.uses.length);
}
const usedCount = (c) => new Set(c.uses.map((u) => u.f)).size;

PAGES.appdesigner.concepts = () => head('appdesigner', 'Concepts', 'Every question and answer in your app. Search by name or paste a UUID to see everywhere it is used.', `<button class="btn" onclick="createDialog('Concepts')">${icon('plus')}Create</button>`) +
  improved(['Find any concept by name or UUID and see every form, page, question, answer list, rule, card and search filter that uses it [Ask 3 Dec 2026]', 'Answer UUIDs are searchable too: pasting one tells you which question it belongs to [FD#8150]', 'Voided concepts can be restored instead of “already exists” with no way out [FD#8235]', 'Limits live on the concept, so the page warns that changing them changes every form that uses it', 'Unused and look-alike concepts are one click away, the clean-up the bundle-download failures needed [FD#8549, FD#7567, FD#6920]', 'Hidden concepts are marked [avni-webapp#1810]']) +
  `<div class="fd" style="grid-template-columns:minmax(0,1fr) 430px"><div><div class="table-wrap"><div class="listbar"><label class="ask" style="flex:1;min-width:240px">${icon('search')}<input id="cfq" placeholder="Concept name or UUID, e.g. Danger signs or ${uuidOf('Danger signs').slice(0, 8)}…" autocomplete="off" spellcheck="false"></label>
    ${['All', 'Used', 'Unused', 'Look-alikes', 'Coded', 'Voided'].map((f, i) => `<button class="chip ${i ? '' : 'on'}" data-cf="${f}">${f}</button>`).join('')}<span class="small muted" id="cfn"></span></div><div id="cft"></div></div></div><aside class="card fd-side" id="cfd"><p class="muted">Pick a concept to see where it is used.</p></aside></div>`;
PAGES.appdesigner.__after.concepts = () => {
  const all = conceptIndex(); let filt = 'All', sel = null;
  const isUuid = (q) => /^[0-9a-f]{6,}(-[0-9a-f]*)*$/i.test(q);
  const draw = () => {
    const q = $('#cfq').value.trim().toLowerCase();
    let r = all.filter((c) => !q || c.n.toLowerCase().includes(q) || c.uuid.includes(q));
    r = r.filter((c) => ({ All: true, Used: usedCount(c) > 0 || c.answerOf.length, Unused: !usedCount(c) && !c.answerOf.length && !c.voided, 'Look-alikes': !!c.note, Coded: c.t === 'Coded', Voided: !!c.voided }[filt]));
    r.sort((a, b) => usedCount(b) - usedCount(a) || a.n.localeCompare(b.n));
    $('#cfn').textContent = `${r.length} of ${all.length}`;
    const hl = (s) => q ? esc(s).replace(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>') : esc(s);
    $('#cft').innerHTML = r.length ? `<table class="tbl"><thead><tr><th>Concept</th><th>Type</th><th>UUID</th><th>Used in</th></tr></thead><tbody>${r.map((c) => `<tr data-cn="${esc(c.n)}" class="${sel === c.n ? 'on' : ''}"><td><b>${hl(c.n)}</b>${c.voided ? ' <span class="tag">Voided</span>' : ''}${c.hidden ? ' <span class="tag">Hidden</span>' : ''}${c.note ? ` <span class="tag warn">Look-alike</span>` : ''}</td><td class="small">${c.t === 'NA' ? 'Answer' : c.t}</td><td><code class="uuid">${hl(c.uuid)}</code></td><td>${usedCount(c) ? `${usedCount(c)} form${usedCount(c) > 1 ? 's' : ''}` : c.answerOf.length ? `answer in ${c.answerOf.length}` : '<span class="muted">not used</span>'}</td></tr>`).join('')}</tbody></table>`
      : !all.length ? emptyState({ ic: 'book', title: 'No concepts yet', text: 'Concepts are the questions and answers of your forms. They are created when you add questions or apply a template.', actions: `<a class="btn" href="#/appdesigner/templates">Browse templates</a>` })
      : emptyState({ ic: 'search', title: `No concept matches “${esc(q)}”`, text: isUuid(q) ? 'No concept or answer has this UUID in this organisation. It may belong to another organisation, or to a voided concept (use the Voided filter).' : 'Try part of the name, or paste the full UUID.' });
    $$('[data-cn]').forEach((tr) => tr.onclick = () => { sel = tr.dataset.cn; detail(all.find((c) => c.n === sel)); draw(); });
    if (r.length === 1 && q && sel !== r[0].n) { sel = r[0].n; detail(r[0]); }
  };
  const detail = (c) => {
    const forms = [...new Set(c.uses.map((u) => u.f))], lim = c.uses.filter((u) => u.lo != null);
    const limDiff = new Set(lim.map((u) => `${u.lo}-${u.hi}`)).size > 1;
    $('#cfd').innerHTML = `<div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3 style="margin:0">${esc(c.n)}</h3><p class="small muted" style="margin:2px 0 0">${c.t === 'NA' ? 'Answer concept' : c.t}${c.answers.length ? ` · ${c.answers.length} answers` : ''}</p></div>${c.voided ? '' : `<button class="btn sm" onclick="toast('Opens the concept editor (today’s screen)')">Edit</button>`}</div>
      <div class="uuidrow"><code class="uuid">${c.uuid}</code><button class="btn sm ghost" id="cpy" title="Copy UUID">${icon('copy')}</button></div>
      ${c.voided ? `<div class="callout warn" style="margin:10px 0">${icon('alert')}<div><b>This concept is voided.</b> Creating a new one with the same name fails with “already exists”. Restore it instead. ${why('FD#8235')}<div style="margin-top:6px"><button class="btn sm primary" id="unv">Restore concept</button></div></div></div>` : ''}
      ${c.note ? `<div class="callout warn" style="margin:10px 0">${icon('alert')}<div>${c.note}. Merging keeps one concept, so reports stop splitting the same data. </div></div>` : ''}
      ${lim.length ? `<div class="callout ${limDiff ? 'warn' : ''}" style="margin:10px 0">${icon('alert')}<div>Limits live on the concept, so changing them changes <b>${forms.length} form${forms.length > 1 ? 's' : ''}</b>.${limDiff ? ' The forms here expect different ranges (e.g. adult vs child weight). Use separate concepts.' : ''} </div></div>` : ''}
      ${c.t === 'NA' && !c.uses.length ? '' : `<h4 class="sec">Used in ${forms.length} form${forms.length === 1 ? '' : 's'}</h4>`}${c.uses.length ? `<ul class="uselist">${c.uses.map((u) => `<li><a href="#/appdesigner/forms/${encodeURIComponent(u.f)}/${u.at}">${esc(u.f)}</a><span class="muted"> › ${esc(u.p)}</span>${u.m ? ' <span class="tag">Mandatory</span>' : ''}${u.lo != null ? ` <span class="small muted">${u.lo}–${u.hi}${u.unit ? ' ' + u.unit : ''}</span>` : ''}</li>`).join('')}</ul>` : c.answerOf.length ? '' : '<p class="small muted">Not on any form, rule, card or filter. Safe to void.</p>'}
      ${c.answers.length ? `<h4 class="sec">Answers</h4><table class="tbl mini"><tbody>${c.answers.map((a) => `<tr><td>${esc(a)}</td><td><code class="uuid">${uuidOf(a)}</code></td></tr>`).join('')}</tbody></table><p class="small muted" style="margin:4px 0 0">Adding an answer needs <i>Edit concept</i>; without it the button is hidden with this reason. ${why('FD#8085, FD#8064, FD#7067')}</p>` : ''}
      ${c.answerOf.length ? `<h4 class="sec">Used as an answer of</h4><ul class="uselist">${c.answerOf.map((n) => `<li><a href="#" data-goc="${esc(n)}">${esc(n)}</a></li>`).join('')}</ul>` : ''}
      ${c.rules.length ? `<h4 class="sec">Rules that read it</h4><ul class="uselist">${c.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      ${c.cards.length || c.filters.length ? `<h4 class="sec">Dashboards and search</h4><ul class="uselist">${[...c.cards.map((x) => `Card: ${x}`), ...c.filters].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <p class="small muted" style="margin-top:12px">Before renaming or voiding, everything above is what changes. ${why('Client audit: safe form edits')}</p>`;
    $('#cpy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(c.uuid).catch(() => {}); toast('UUID copied'); };
    const u = $('#unv'); if (u) u.onclick = () => { c.voided = false; toast(`“${c.n}” restored`, () => { c.voided = true; detail(c); draw(); }); detail(c); draw(); };
    $$('[data-goc]').forEach((a) => a.onclick = (e) => { e.preventDefault(); $('#cfq').value = a.dataset.goc; sel = null; draw(); });
  };
  $('#cfq').oninput = () => { sel = null; draw(); };
  $$('[data-cf]').forEach((b) => b.onclick = () => { filt = b.dataset.cf; $$('[data-cf]').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
  draw();
};

/* ---------- Bundle: download names what blocks it; upload lists what changes, catchments included ---------- */
const BUNDLE_BLOCKERS = [['Form “Old ANC (copy)” is not mapped to any subject type', 'FD#7567', '#/appdesigner/forms'], ['Form “Household Registration” has an empty duplicate', 'FD#6920', '#/appdesigner/forms'], ['Answer “Sexual orientation” has its own answers attached', 'FD#8549', '#/appdesigner/concepts']];
PAGES.appdesigner.bundle = () => head('appdesigner', 'Bundle', 'Download or upload all app settings as a zip.') +
  improved(['Download checks the app first and names the setting that blocks it, instead of “[object Blob]” [FD#8549, FD#7567, FD#6920]', 'Upload lists what will change before it runs, including catchment locations, then shows created and skipped per file [FD#8601, FD#7193]', 'Needs server: a dry run on upload is a server change']) +
  `<div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="card"><h3>Download</h3><p class="small muted">Forms, concepts, rules, programs, user groups and translations of ${ORG.name}.</p><div id="bdl"></div><button class="btn primary" id="bdlb">${icon('download')}Download bundle</button></div>
   <div class="card"><h3>Upload</h3><div id="bup"><div class="drop" id="bupd">${icon('upload')}<p><b>Choose a bundle zip</b></p><p class="small muted">Demo: click to load a UAT bundle</p></div></div></div></div>`;
PAGES.appdesigner.__after.bundle = () => {
  $('#bdlb').onclick = () => {
    const open = BUNDLE_BLOCKERS.filter((b) => !b.fixed);
    $('#bdl').innerHTML = open.length ? `<div class="callout bad" style="margin-bottom:10px">${icon('alert')}<div><b>The bundle can’t be built yet.</b><ul style="margin:6px 0 0;padding-left:18px">${BUNDLE_BLOCKERS.map((b, i) => b.fixed ? '' : `<li>${b[0]} ${why(b[1])} <button class="btn sm" data-bfix="${i}">Fix</button></li>`).join('')}</ul></div></div>` : '';
    if (!open.length) { toast('aroehan-uat-bundle.zip downloaded (3 forms, 41 concepts)'); return; }
    $$('[data-bfix]').forEach((b) => b.onclick = () => { BUNDLE_BLOCKERS[+b.dataset.bfix].fixed = true; toast('Fixed'); $('#bdlb').click(); });
  };
  $('#bupd').onclick = () => {
    $('#bup').innerHTML = `<p class="small"><b>aroehan-uat-round-2026-12-03.zip</b> will change:</p><table class="tbl mini"><tbody>
      <tr><td>Forms</td><td>3 changed (ANC Visit, Delivery, PNC Visit), 1 added</td></tr><tr><td>Concepts</td><td>12 added, 0 changed</td></tr><tr><td>Rules</td><td>4 changed</td></tr>
      <tr class="warnrow"><td>Catchments</td><td><b>Mokhada Block loses 6 villages</b> (they are not in the bundle) ${why('FD#8601')}</td></tr></tbody></table>
      <label class="row small" style="margin:8px 0"><input type="checkbox" id="bkeep" checked> Keep catchments as they are in this organisation</label>
      <button class="btn primary" id="bgo">${icon('upload')}Upload</button>`;
    $('#bgo').onclick = () => { $('#bup').insertAdjacentHTML('beforeend', `<table class="tbl mini" style="margin-top:10px"><thead><tr><th>File</th><th>Read</th><th>Done</th><th>Skipped</th></tr></thead><tbody><tr><td>forms</td><td>4</td><td>4</td><td>0</td></tr><tr><td>concepts</td><td>12</td><td>12</td><td>0</td></tr><tr><td>catchments</td><td>${$('#bkeep').checked ? '0 (kept)' : '2'}</td><td>${$('#bkeep').checked ? '0' : '2'}</td><td>0</td></tr></tbody></table><p class="small">Done. 0 skipped. ${why('FD#7193')}</p>`); $('#bgo').disabled = true; };
  };
};

/* ---------- Search Result Fields: live preview instead of an error page ---------- */
PAGES.appdesigner.searchResultFields = () => head('appdesigner', 'Search Result Fields', 'Extra columns in Data Entry search results, per subject type.') +
  improved(['A live preview of the Data Entry results table; a subject type without a registration form shows a plain message instead of a server error [FD#8673]', 'Program as a search filter [FD#8238, avni-webapp#1797]']) +
  `<div class="fd" style="grid-template-columns:320px minmax(0,1fr)"><div class="card"><div class="field"><label>Subject type</label><select class="input" id="srst"><option>Individual</option><option>Household</option><option>Volunteer</option></select></div><div id="srflds"></div></div><div class="card"><h3>Preview</h3><div id="srprev"></div></div></div>`;
PAGES.appdesigner.__after.searchResultFields = () => {
  const on = { 'Mobile number': true, Village: true, 'Last menstrual period': false, 'Date of birth': false };
  const draw = () => {
    const stp = $('#srst').value;
    if (stp === 'Volunteer') { $('#srflds').innerHTML = `<div class="callout warn">${icon('alert')}<div>“Volunteer” has no registration form yet, so there are no fields to show. <a href="#/appdesigner/forms">Map a registration form</a>. ${why('FD#8673')}</div></div>`; $('#srprev').innerHTML = ''; return; }
    $('#srflds').innerHTML = Object.keys(on).map((k) => `<label class="row small" style="margin:6px 0"><input type="checkbox" data-srf="${k}" ${on[k] ? 'checked' : ''}> ${k}</label>`).join('');
    const cols = ['Name', 'Age', ...Object.keys(on).filter((k) => on[k])];
    $('#srprev').innerHTML = `<table class="tbl"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${PEOPLE.slice(0, 3).map((p) => `<tr>${cols.map((c) => `<td>${{ Name: p[0], Age: p[2] + ' yr', 'Mobile number': maskPhone(p[7]), Village: p[3], 'Last menstrual period': '15 Aug 2026', 'Date of birth': '12 Mar ' + (2026 - p[2]) }[c]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $$('[data-srf]').forEach((c) => c.onchange = () => { on[c.dataset.srf] = c.checked; draw(); });
  };
  $('#srst').onchange = draw; draw();
};
