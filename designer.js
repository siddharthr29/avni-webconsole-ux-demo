/* form types as the live Forms list words them (not the internal enum) */
const FTYPE = { IndividualProfile: 'Subject registration', ProgramEnrolment: 'Program enrolment', ProgramExit: 'Program exit', ProgramEncounter: 'Program encounter', ProgramEncounterCancellation: 'Program encounter cancellation', Encounter: 'Encounter', IndividualEncounterCancellation: 'Encounter cancellation', ChecklistItem: 'Checklist item' };
/* CREATE APP (App Designer): same 23 menu items, same form designer structure
   (form → pages/groups → questions, each with Details and Rules; form-level Rules tab). */
PAGES.appdesigner = { __after: {} };
const FORMS = [
  ['Individual Registration', 'IndividualProfile', 'Individual', '—', '—', '2 Dec 2026'],
  ['Pregnancy Enrolment', 'ProgramEnrolment', 'Individual', 'Pregnancy', '—', '3 Dec 2026'],
  ['ANC Visit', 'ProgramEncounter', 'Individual', 'Pregnancy', 'ANC', '3 Dec 2026'],
  ['Delivery', 'ProgramEncounter', 'Individual', 'Pregnancy', 'Delivery', '3 Dec 2026'],
  ['PNC Enrolment', 'ProgramEnrolment', 'Individual', 'PNC', '—', '3 Dec 2026'],
  ['PNC Visit', 'ProgramEncounter', 'Individual', 'PNC', 'PNC', '3 Dec 2026'],
  ['Child Enrolment', 'ProgramEnrolment', 'Individual', 'Child', '—', '28 Nov 2026'],
  ['Growth Monitoring', 'ProgramEncounter', 'Individual', 'Child', 'Growth Monitoring', '28 Nov 2026'],
  ['Pregnancy Exit', 'ProgramExit', 'Individual', 'Pregnancy', '—', '20 Nov 2026'],
  ['Household Registration', 'IndividualProfile', 'Household', '—', '—', '20 Nov 2026'],
  ['ANC Visit Cancellation', 'ProgramEncounterCancellation', 'Individual', 'Pregnancy', 'ANC', '20 Nov 2026'],
];
/* Templates: what each adds, start scoping from it, apply with clashes listed first and an honest result */
const TEMPLATES = [
  { n: 'Mother and Child Health', sector: 'Health', ic: 'heart', subj: ['Individual'], progs: ['Pregnancy', 'PNC', 'Child'], forms: ['Individual Registration', 'Pregnancy Enrolment', 'ANC Visit', 'Delivery', 'PNC Visit', 'Child Enrolment', 'Growth Monitoring', 'Pregnancy Exit'], cards: 6, used: 41 },
  { n: 'Education', sector: 'Education', ic: 'book', subj: ['Student', 'School'], progs: ['Learning'], forms: ['Student Registration', 'School Registration', 'Attendance', 'Baseline Assessment', 'Endline Assessment'], cards: 4, used: 17 },
  { n: 'Water and Sanitation', sector: 'WASH', ic: 'drop', subj: ['Household', 'Water point'], progs: [], forms: ['Household Registration', 'Toilet Survey', 'Water Point Inspection'], cards: 3, used: 9 },
];
PAGES.appdesigner.templates = () => head('appdesigner', 'Templates', 'Start from a ready app and change it. A template adds to your app; it never removes anything.') +
  improved(['Each template lists what it adds, with its forms, before you apply it', 'Name clashes with your app are shown before applying; the result says exactly what was added, with no false timeout message [avni-webapp#1640, avni-webapp#1708]', 'The template panel closes after applying [avni-webapp#1637]', 'Start the scoping questionnaire from a template, then edit and create: the fastest way from sign-up to an app [Client audit]']) +
  `<div class="tpl-list">${TEMPLATES.map((t, i) => `<section class="tpl">
    <div class="tpl-h"><span class="tpl-ic">${icon(t.ic)}</span><div><h3>${t.n}</h3><p class="small muted">${t.sector} · used by ${t.used} organisations</p></div></div>
    <dl class="tpl-n"><div><dt>Subject types</dt><dd>${t.subj.length}</dd></div><div><dt>Programs</dt><dd>${t.progs.length}</dd></div><div><dt>Forms</dt><dd>${t.forms.length}</dd></div><div><dt>Cards</dt><dd>${t.cards}</dd></div></dl>
    <p class="tpl-f"><span class="muted">Forms:</span> ${t.forms.join(', ')}</p>
    <div class="tpl-a"><button class="btn primary" data-tapply="${i}">Apply template</button><button class="btn" data-tscope="${i}">Start scoping from this</button></div></section>`).join('')}</div>`;
PAGES.appdesigner.__after.templates = () => {
  $$('[data-tscope]').forEach((b) => b.onclick = () => { const t = TEMPLATES[+b.dataset.tscope]; if (typeof S !== 'undefined') { S.summary.org = ORG.name.replace(/ UAT$/, ''); S.subjects = t.subj.map((x) => [x, x === 'Household' ? 'Household' : 'Person', 'Village', 'Field app']); S.programs = t.progs.map((x) => [x, t.subj[0], '', '']); S.step = 3; } toast(`Scoping started from “${t.n}”. Edit anything, then create.`); go('#/appdesigner/scoping'); });
  $$('[data-tapply]').forEach((b) => b.onclick = () => applyTemplate(TEMPLATES[+b.dataset.tapply]));
};
function applyTemplate(t) {
  const clash = t.forms.filter((f) => FORMS.some((x) => x[0] === f));
  dialog(`<div class="dh"><h3>Apply “${t.n}”?</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db">
    <p>Adds ${t.subj.length} subject type${t.subj.length > 1 ? 's' : ''}, ${t.progs.length} program${t.progs.length === 1 ? '' : 's'}, ${t.forms.length} forms and ${t.cards} dashboard cards. Nothing in your app is removed.</p>
    ${clash.length ? `<div class="callout warn">${icon('alert')}<div><b>${clash.length} form${clash.length > 1 ? 's' : ''} already exist${clash.length > 1 ? '' : 's'}:</b> ${clash.join(', ')}. Yours are kept; the template’s versions are skipped.</div></div>` : ''}</div>
    <div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="tok">Apply</button></div>`, (d) => $('#tok', d).onclick = () => {
    const add = t.forms.filter((f) => !clash.includes(f));
    add.forEach((f) => FORMS.unshift([f, 'Template', t.subj[0], t.progs[0] || '—', '—', 'Just now']));
    $('.db', d).innerHTML = `<div class="callout ok">${icon('ok')}<div><b>Applied.</b> Added ${add.length} form${add.length === 1 ? '' : 's'}${clash.length ? `, skipped ${clash.length} that you already had` : ''}. It took 4 seconds.</div></div>`;
    $('.df', d).innerHTML = `<button class="btn" onclick="closeDialog()">Close</button><button class="btn primary" onclick="closeDialog();go('#/appdesigner/forms')">Open forms</button>`;
  });
}
PAGES.appdesigner.subjectType = () => improved(['Shows the programs and forms each subject type uses.']) +
  listPage('appdesigner', 'st', 'Subject Types', '', ['Name', 'Type', 'Programs', 'Registration form'], [['Individual', 'Person', 'Pregnancy, PNC, Child', 'Individual Registration'], ['Household', 'Household', '—', 'Household Registration']]);
PAGES.appdesigner.program = () => improved(['Colour swatch and enrolment form on the list, so you can tell programs apart.']) +
  listPage('appdesigner', 'pr', 'Programs', '', ['Name', 'Colour', 'Subject type', 'Enrolment form'], [['Pregnancy', '<span class="swatch" style="--c:#C2185B"></span>Pink', 'Individual', 'Pregnancy Enrolment'], ['PNC', '<span class="swatch" style="--c:#1565C0"></span>Blue', 'Individual', 'PNC Enrolment'], ['Child', '<span class="swatch" style="--c:#2E7D32"></span>Green', 'Individual', 'Child Enrolment']]);
PAGES.appdesigner.encounterType = () => listPage('appdesigner', 'et', 'Encounter Types', '', ['Name', 'Program', 'Form'], [['ANC', 'Pregnancy', 'ANC Visit'], ['Delivery', 'Pregnancy', 'Delivery'], ['PNC', 'PNC', 'PNC Visit'], ['Growth Monitoring', 'Child', 'Growth Monitoring'], ['Home Visit', '—', 'Home Visit']]);

PAGES.appdesigner.forms = (a) => a[0] ? formDesigner(decodeURIComponent(a[0])) : improved(['Filter by form type and program with chips; search by name [avni-webapp#1461]', 'Click a row to open the form.', 'Approval and rejection forms can be mapped to a visit type or program [avni-webapp#1805, avni-webapp#1807]']) +
  listPage('appdesigner', 'forms', 'Forms', '', ['Name', 'Form Type', 'Subject Type', 'Program', 'Encounter Type', 'Last modified'], FORMS.map((f) => [f[0], FTYPE[f[1]] || f[1], ...f.slice(2)]), {
    open: (id) => go(`#/appdesigner/forms/${encodeURIComponent(id)}`),
    filters: ['All', 'Registration', 'Enrolment', 'Encounter', 'Exit'].map((f, i) => `<button class="chip ${i ? '' : 'on'}" data-ff="${f}">${f}</button>`).join('') });
PAGES.appdesigner.__after.forms = (a) => {
  if (a[0]) return wireDesigner();
  $$('[data-ff]').forEach((c) => c.onclick = () => { $$('[data-ff]').forEach((x) => x.classList.remove('on')); c.classList.add('on'); const m = { All: '', Registration: 'Profile', Enrolment: 'Enrolment', Encounter: 'Encounter', Exit: 'Exit' }[c.dataset.ff]; LISTS.forms.rows = FORMS.filter((r) => r[1].includes(m)).map((f) => [f[0], FTYPE[f[1]] || f[1], ...f.slice(2)]); drawList('forms'); });
};

/* the form designer: same structure as today (form → pages → questions; Details and Rules per question; form Rules tab) */
const CONCEPTS = [['Last menstrual period', 'Date', 2], ['Date of pregnancy confirmation', 'Date', 1], ['Weight', 'Numeric', 3], ['Height', 'Numeric', 2], ['Hb', 'Numeric', 2], ['Danger signs', 'Coded', 2], ['Referred to', 'Text', 2], ['Photo of MCP card', 'ImageV2', 1], ['Blood group', 'Coded', 1], ['Mobile number', 'PhoneNumber', 4]];
const FD = {
  pages: [
    { name: 'Pregnancy details', els: [
      { n: 'Date of pregnancy confirmation', t: 'Date', m: true, noFuture: true, after: 'Last menstrual period' },
      { n: 'Last menstrual period known?', t: 'Coded', m: true, opts: ['Yes', 'No'] },
      { n: 'Last menstrual period', t: 'Date', m: true, skip: 'Last menstrual period known? is Yes', noFuture: true, within: 294 },
      { n: 'Gestational age (weeks)', t: 'Numeric', m: false, calc: true },
    ] },
    { name: 'Vitals', els: [
      { n: 'Weight', t: 'Numeric', m: true, unit: 'kg', lo: 25, hi: 150 },
      { n: 'Systolic BP', t: 'Numeric', m: false, unit: 'mmHg', lo: 70, hi: 200 },
      { n: 'Diastolic BP', t: 'Numeric', m: false, unit: 'mmHg', lo: 40, hi: 130, less: 'Systolic BP' },
      { n: 'Photo of MCP card', t: 'ImageV2', m: true, guided: true },
    ] },
    { name: 'Danger signs', els: [{ n: 'Danger signs', t: 'Coded', m: true, opts: ['None', 'Bleeding', 'Severe headache', 'Swelling'], multi: true, excl: 'None' }, { n: 'Referred to', t: 'Text', m: false, skip: 'Danger signs is not None' }] },
  ], sel: [0, 0], tab: 'details', et: 'd', saved: true, draftAt: null };
const TYPES = ['Text', 'Numeric', 'Date', 'Coded', 'ImageV2', 'PhoneNumber', 'Location', 'Subject', 'Notes', 'QuestionGroup', 'Id'];
const ruleText = (e) => [e.noFuture && 'not in the future', e.after && `not before “${e.after}”`, e.within && `within the last ${e.within} days`, e.lo != null && e.hi != null && `between ${e.lo} and ${e.hi}${e.unit ? ' ' + e.unit : ''}`, e.less && `less than “${e.less}”`, e.excl && `“${e.excl}” cannot be picked with other answers`].filter(Boolean);
function formDesigner(name) {
  const f = FORMS.find((x) => x[0] === name) || FORMS[2];
  return head('appdesigner', f[0], `${FTYPE[f[1]] || f[1]} · ${f[2]}${f[3] !== '—' ? ' · ' + f[3] : ''}${f[4] !== '—' ? ' · ' + f[4] : ''}`, `<span class="small muted" id="draft"></span><button class="btn" id="lint">${icon('check')}Check this form</button><button class="btn" id="hist">${icon('clock')}History</button><button class="btn" id="pv">${icon('phone')}Preview</button><button class="btn primary" id="fsave">${icon('ok')}Save</button>`) +
    improved(['Drag questions to reorder them, within a page or a question group [avni-webapp#1781]', 'Add a question by reusing an existing concept (with “used in N forms”) or making a new one [avni-webapp#1461]', 'Checks are picked, not coded: not in the future, not before another date, between limits, “None” alone; JavaScript still one click away', 'Photo questions (ImageV2) have the Guided camera switch, also inside question groups [avni-webapp#1793, avni-product#1888, avni-webapp#1508]', 'Hidden concepts are marked on every question that uses them [avni-webapp#1810]', 'Timed page: start time and stay time are back in page settings [avni-webapp#1858]', 'Unsaved work is kept on this computer if the network drops [avni-webapp#1821]']) +
    `<div class="tabsbar"><button data-ft="details" class="on">Details</button><button data-ft="rules">Rules</button></div><div id="fdbody"></div>`;
}
function fdDetails() {
  const [pi, ei] = FD.sel;
  return `<div class="fd"><div><label class="ask" style="margin:0 0 10px;max-width:none">${icon('search')}<input id="fq" placeholder="Find a question in this form"></label>
    ${FD.pages.map((p, i) => `<section class="feg" data-dropg="${i}"><header>${icon('layers')}<input class="pgname" data-pn="${i}" value="${esc(p.name)}" aria-label="Page name"><span class="small muted">${p.els.length} questions${p.timed ? ' · timed' : ''}</span><button class="btn sm ghost" data-pset="${i}" title="Page settings">${icon('sliders')}</button></header>
      ${p.showSet ? `<div class="pset"><label class="row small"><input type="checkbox" data-timed="${i}" ${p.timed ? 'checked' : ''}> Timed page</label>${p.timed ? `<label class="small">Start time (s) <input class="input" style="width:80px;height:28px" value="${p.start || 0}" data-tst="${i}"></label><label class="small">Stay time (s) <input class="input" style="width:80px;height:28px" value="${p.stay || 60}" data-tsy="${i}"></label>` : ''}</div>` : ''}
      <div class="els">${p.els.map((x, j) => `<div class="fe ${i === pi && j === ei ? 'sel' : ''}" data-fe="${i}.${j}" draggable="true"><span class="grip" title="Drag to reorder">⋮⋮</span><span class="dt">${x.t}</span><span class="nm" style="flex:1">${esc(x.n)}${x.m ? ' <span style="color:var(--clay)">*</span>' : ''}${x.hidden ? ' <span class="tag">Hidden</span>' : ''}</span>${x.skip ? `<span class="tag info" title="Shown only when: ${esc(x.skip)}">when</span>` : ''}${ruleText(x).length ? `<span class="tag ok" title="${esc(ruleText(x).join('; '))}">${ruleText(x).length} check${ruleText(x).length > 1 ? 's' : ''}</span>` : ''}${x.guided ? '<span class="tag" title="Guided camera">guided</span>' : ''}</div>`).join('')}
      <button class="btn sm ghost" data-addq="${i}">${icon('plus')}Add question</button></div></section>`).join('')}
    <button class="btn" id="addpg">${icon('plus')}Add page</button></div>
    <aside class="card fd-side"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Question ${ei + 1} on “${esc(FD.pages[pi].name)}”</b><span class="row"><button class="btn sm ghost" id="dupq" title="Duplicate">${icon('copy')}</button><button class="btn sm danger" id="rmq">Remove</button></span></div>
      <div class="ruletabs"><button data-et="d">Details</button><button data-et="r">Rules</button></div><div id="eb"></div></aside></div>`;
}
function elPanel(tab) {
  const [pi, ei] = FD.sel, e = FD.pages[pi].els[ei], all = FD.pages.flatMap((p) => p.els);
  if (tab === 'd') return `<div class="field"><label>Question</label><input class="input" id="qn" value="${esc(e.n)}"><div class="err" id="qerr" hidden></div><div class="small muted" id="rnmsg"></div></div>
    <div class="formgrid"><div class="field"><label>Concept type</label><select class="input" id="qt">${TYPES.map((t) => `<option ${t === e.t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>${e.t === 'Numeric' ? `<div class="field"><label>Unit</label><input class="input" data-pr="unit" value="${esc(e.unit || '')}"></div>` : '<div></div>'}</div>
    ${e.t === 'Coded' ? `<div class="field"><label>Answers</label><div class="row" style="flex-wrap:wrap">${(e.opts || []).map((o, k) => `<span class="chip">${esc(o)}<button class="et-x" data-rmo="${k}" aria-label="Remove ${esc(o)}">${icon('x')}</button></span>`).join('')}<input class="input" id="newo" placeholder="Add answer, press Enter" style="width:170px;height:28px"></div></div><label class="row small"><input type="checkbox" data-pb="multi" ${e.multi ? 'checked' : ''}> More than one answer can be picked</label>` : ''}
    ${e.t === 'ImageV2' ? `<label class="row small"><input type="checkbox" data-pb="guided" ${e.guided ? 'checked' : ''}> Guided camera: show a reference picture and outline while taking the photo</label>${e.guided ? `<div class="field" style="margin-top:8px"><label>Reference picture</label><button class="btn sm" onclick="toast('Pick the reference image (synced to phones)')">${icon('upload')}Choose reference</button></div>` : ''}` : ''}
    ${e.t === 'QuestionGroup' ? `<p class="small muted">Questions inside this group are added below it on the page. <label class="row small"><input type="checkbox" data-pb="repeat" ${e.repeat ? 'checked' : ''}> Repeatable (e.g. one row per child)</label></p>` : ''}
    <hr class="soft"><label class="row small"><input type="checkbox" data-pb="m" ${e.m ? 'checked' : ''}> Mandatory</label><label class="row small"><input type="checkbox" data-pb="ro" ${e.calc ? 'checked' : ''}> Read only (filled by a rule)</label><label class="row small"><input type="checkbox" data-pb="hidden" ${e.hidden ? 'checked' : ''}> Hidden concept (never shown in the app)</label>
    <p class="small muted" style="margin-top:8px">Concept “${esc(e.n)}” is used in ${(CONCEPTS.find((c) => c[0] === e.n) || [, , 1])[2]} form(s).</p>`;
  const coded = all.filter((x) => x !== e && x.t === 'Coded'), dates = all.filter((x) => x !== e && x.t === 'Date'), nums = all.filter((x) => x !== e && x.t === 'Numeric');
  const chk = (k, label, extra = '') => `<label class="row small" style="margin:4px 0"><input type="checkbox" data-rc="${k}" ${e[k] ? 'checked' : ''}> ${label}${extra}</label>`;
  return `<h4 class="small muted" style="margin:0 0 6px">SHOW THIS QUESTION</h4><div class="card" style="padding:10px">${e.skip ? `<p style="margin:0 0 8px">Only when <b>${esc(e.skip)}</b> <button class="btn sm ghost" id="clrsk">Always show</button></p>` : '<p class="muted small" style="margin:0 0 8px">Always.</p>'}
    ${coded.length ? `<div class="row"><select class="input" id="sk1" style="flex:1">${coded.map((o) => `<option>${esc(o.n)}</option>`).join('')}</select><select class="input" id="sk2" style="width:82px"><option>is</option><option>is not</option></select><select class="input" id="sk3" style="width:120px"></select></div><button class="btn sm" id="setsk" style="margin-top:8px">Set</button>` : '<p class="small muted">Add a coded question first.</p>'}</div>
    <h4 class="small muted" style="margin:14px 0 6px">CHECK THE ANSWER</h4><div class="card" style="padding:10px">
    ${e.t === 'Date' ? chk('noFuture', 'Not in the future') + chk('after', 'Not before', ` <select class="input" data-rv="after" style="width:auto;height:26px">${dates.map((d) => `<option ${d.n === e.after ? 'selected' : ''}>${esc(d.n)}</option>`).join('')}</select>`) + chk('within', 'Within the last', ` <input class="input" data-rv="within" value="${e.within || 294}" style="width:64px;height:26px"> days`) : ''}
    ${e.t === 'Numeric' ? `<div class="formgrid"><div class="field"><label>Lowest allowed</label><input class="input" data-pr="lo" type="number" value="${e.lo ?? ''}"></div><div class="field"><label>Highest allowed</label><input class="input" data-pr="hi" type="number" value="${e.hi ?? ''}"></div></div><div class="err" id="lherr" hidden></div>${chk('less', 'Less than', ` <select class="input" data-rv="less" style="width:auto;height:26px">${nums.map((d) => `<option ${d.n === e.less ? 'selected' : ''}>${esc(d.n)}</option>`).join('')}</select>`)}` : ''}
    ${e.t === 'Coded' && e.multi ? chk('excl', '', ` <select class="input" data-rv="excl" style="width:auto;height:26px">${(e.opts || []).map((o) => `<option ${o === e.excl ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select> cannot be picked with other answers`) : ''}
    ${!['Date', 'Numeric'].includes(e.t) && !(e.t === 'Coded' && e.multi) ? '<p class="small muted" style="margin:0">No checks for this answer type.</p>' : ''}
    <p class="small" style="margin:8px 0 0">${ruleText(e).length ? 'Shows an error on the phone when the answer is ' + ruleText(e).map((t) => `<b>${esc(t.startsWith('“') ? t : 'not ' + t)}</b>`).join(', ').replace(/not not /g, '') : '<span class="muted">No checks yet.</span>'}</p></div>
    <details style="margin-top:10px"><summary class="small muted" style="cursor:pointer">Show as JavaScript</summary><pre class="code">${esc(jsFor(e))}</pre></details>`;
}
function jsFor(e) {
  const lines = [];
  if (e.skip) { const [q, op, a] = e.skip.split(/ (is not|is) /); lines.push(`// skip logic\nconst show = new imports.rulesConfig.RuleCondition({programEncounter, formElement})\n  .when.valueInEncounter("${q}")${op === 'is not' ? '.not' : ''}.containsAnswerConceptName("${a}").matches();`); }
  if (e.noFuture) lines.push(`if (value > new Date()) errors.push("${e.n} cannot be in the future");`);
  if (e.after) lines.push(`const other = programEncounter.getObservationValue("${e.after}");\nif (value && other && value < other) errors.push("${e.n} cannot be before ${e.after}");`);
  if (e.lo != null && e.hi != null) lines.push(`// set as Low/High absolute on the concept: ${e.lo}–${e.hi}`);
  if (e.less) lines.push(`if (value >= programEncounter.getObservationValue("${e.less}")) errors.push("${e.n} must be less than ${e.less}");`);
  return lines.join('\n\n') || '// no rule';
}
function wireDesigner() {
  const persist = () => { FD.saved = false; FD.draftAt = new Date(); try { localStorage.setItem('avni-fd-draft', JSON.stringify(FD.pages)); } catch (_) {} $('#draft').textContent = `Unsaved · draft kept on this computer ${FD.draftAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`; $('#fsave').innerHTML = `${icon('clock')}Save changes`; };
  const body = () => {
    $('#fdbody').innerHTML = FD.tab === 'details' ? fdDetails() : fdRules();
    if (FD.tab === 'rules') { $$('[data-rt]').forEach((b) => b.onclick = () => { $$('[data-rt]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); $('#rcode').textContent = RULES[b.dataset.rt]; }); $('#rtest').onclick = () => { $('#rout').innerHTML = `<div class="callout ok">${icon('ok')}<div>Ran on 3 sample records without errors. Record 2 is blocked: “Date of pregnancy confirmation cannot be before LMP”.</div></div>`; }; return; }
    const cur = () => FD.pages[FD.sel[0]].els[FD.sel[1]];
    const panel = (t) => { FD.et = t; $('#eb').innerHTML = elPanel(t); $$('[data-et]').forEach((x) => x.classList.toggle('on', x.dataset.et === t)); wirePanel(); };
    const refresh = () => { const t = FD.et; body(); panel(t); };
    const wirePanel = () => {
      const e = cur();
      const qn = $('#qn'); if (qn) qn.oninput = () => { const ok = qn.value.trim(); $('#qerr').hidden = !!ok; $('#qerr').innerHTML = ok ? '' : `${icon('alert')}Question name is required`; if (ok) { const old = e.n; e.n = qn.value; renameRefs(old, e.n); $(`[data-fe="${FD.sel.join('.')}"] .nm`).firstChild.textContent = qn.value; $('#rnmsg') && ($('#rnmsg').innerHTML = refsOf(e.n) ? `Rules and conditions that use this question now say “${esc(e.n)}”. ${why('Client audit')}` : ''); } persist(); };
      const qt = $('#qt'); if (qt) qt.onchange = () => {
        const to = qt.value, lost = [e.lo != null && e.hi != null && to !== 'Numeric' && `its ${e.lo}–${e.hi}${e.unit ? ' ' + e.unit : ''} limit`, (e.opts || []).length && to !== 'Coded' && `its ${e.opts.length} answers`, (e.noFuture || e.after) && to !== 'Date' && 'its date checks'].filter(Boolean);
        const apply = () => { e.t = to; if (to !== 'Numeric') { delete e.lo; delete e.hi; } if (to !== 'Date') { delete e.noFuture; delete e.after; delete e.within; } if (to === 'Coded' && !e.opts) e.opts = ['Yes', 'No']; persist(); refresh(); };
        if (!lost.length) return apply();
        qt.value = e.t;
        dialog(`<div class="dh"><h3>Change “${esc(e.n)}” from ${e.t} to ${to}?</h3></div><div class="db"><p>This removes ${lost.join(' and ')}. Answers already recorded as ${e.t} stay in the database but will not show in this question. ${why('Client audit')}</p></div><div class="df"><button class="btn" onclick="closeDialog()">Keep ${e.t}</button><button class="btn danger" id="tyok">Change to ${to}</button></div>`, (d) => $('#tyok', d).onclick = () => { closeDialog(); apply(); });
      };
      $$('[data-pb]').forEach((c) => c.onchange = () => { const k = { ro: 'calc' }[c.dataset.pb] || c.dataset.pb; e[k] = c.checked; persist(); refresh(); });
      $$('[data-pr]').forEach((i) => i.oninput = () => { const k = i.dataset.pr; e[k] = k === 'unit' ? i.value : i.value === '' ? null : +i.value; const bad = e.lo != null && e.hi != null && e.lo >= e.hi; const le = $('#lherr'); if (le) { le.hidden = !bad; le.innerHTML = bad ? `${icon('alert')}Lowest must be less than highest` : ''; } persist(); });
      const no = $('#newo'); if (no) no.onkeydown = (ev) => { if (ev.key === 'Enter' && no.value.trim()) { ev.preventDefault(); if ((e.opts || []).some((o) => o.toLowerCase() === no.value.trim().toLowerCase())) { toast('That answer is already in the list'); return; } (e.opts ||= []).push(no.value.trim()); persist(); refresh(); setTimeout(() => $('#newo').focus(), 0); } };
      $$('[data-rmo]').forEach((b) => b.onclick = () => { const k = +b.dataset.rmo, [gone] = e.opts.splice(k, 1); persist(); refresh(); toast(`Answer “${gone}” removed`, () => { e.opts.splice(k, 0, gone); refresh(); }); });
      const s1 = $('#sk1'); if (s1) { const fill = () => { const q = FD.pages.flatMap((p) => p.els).find((x) => x.n === s1.value); $('#sk3').innerHTML = (q.opts || []).map((o) => `<option>${esc(o)}</option>`).join(''); }; s1.onchange = fill; fill();
        $('#setsk').onclick = () => { e.skip = `${s1.value} ${$('#sk2').value} ${$('#sk3').value}`; persist(); refresh(); toast('Shown only when: ' + e.skip); }; }
      const cs = $('#clrsk'); if (cs) cs.onclick = () => { delete e.skip; persist(); refresh(); };
      $$('[data-rc]').forEach((c) => c.onchange = () => { const k = c.dataset.rc, v = $(`[data-rv="${k}"]`); e[k] = c.checked ? (v ? (k === 'within' ? +v.value : v.value) : true) : (k === 'within' ? 0 : ''); if (!c.checked) delete e[k]; persist(); refresh(); });
      $$('[data-rv]').forEach((s) => s.onchange = () => { const k = s.dataset.rv; if (e[k] != null && e[k] !== '') { e[k] = k === 'within' ? +s.value : s.value; persist(); refresh(); } });
    };
    $$('[data-fe]').forEach((d) => {
      d.onclick = () => { FD.sel = d.dataset.fe.split('.').map(Number); refresh(); };
      d.ondragstart = (ev) => { ev.dataTransfer.setData('text/plain', d.dataset.fe); d.classList.add('dragging'); };
      d.ondragend = () => d.classList.remove('dragging');
      d.ondragover = (ev) => { ev.preventDefault(); d.classList.add('dropto'); }; d.ondragleave = () => d.classList.remove('dropto');
      d.ondrop = (ev) => { ev.preventDefault(); ev.stopPropagation(); const [fp, fi] = ev.dataTransfer.getData('text/plain').split('.').map(Number), [tp, ti] = d.dataset.fe.split('.').map(Number); if (fp === tp && fi === ti) return; const [m] = FD.pages[fp].els.splice(fi, 1); FD.pages[tp].els.splice(ti, 0, m); FD.sel = [tp, ti]; persist(); refresh(); toast(`Moved “${m.n}”`); };
    });
    $$('[data-dropg]').forEach((g) => { g.ondragover = (ev) => ev.preventDefault(); g.ondrop = (ev) => { ev.preventDefault(); const [fp, fi] = ev.dataTransfer.getData('text/plain').split('.').map(Number), tp = +g.dataset.dropg; const [m] = FD.pages[fp].els.splice(fi, 1); FD.pages[tp].els.push(m); FD.sel = [tp, FD.pages[tp].els.length - 1]; persist(); refresh(); }; });
    $$('[data-et]').forEach((b) => b.onclick = () => panel(b.dataset.et));
    $$('[data-pn]').forEach((i) => i.oninput = () => { FD.pages[+i.dataset.pn].name = i.value || 'Untitled page'; persist(); });
    $$('[data-pset]').forEach((b) => b.onclick = () => { const p = FD.pages[+b.dataset.pset]; p.showSet = !p.showSet; refresh(); });
    $$('[data-timed]').forEach((c) => c.onchange = () => { FD.pages[+c.dataset.timed].timed = c.checked; persist(); refresh(); });
    $$('[data-tst],[data-tsy]').forEach((i) => i.oninput = () => { const p = FD.pages[+(i.dataset.tst || i.dataset.tsy)]; p[i.dataset.tst ? 'start' : 'stay'] = +i.value; persist(); });
    $$('[data-addq]').forEach((b) => b.onclick = () => addQuestion(+b.dataset.addq, () => { persist(); refresh(); $('#qn') && $('#qn').select(); }));
    $('#addpg').onclick = () => { FD.pages.push({ name: `Page ${FD.pages.length + 1}`, els: [{ n: 'New question', t: 'Text', m: false }] }); FD.sel = [FD.pages.length - 1, 0]; persist(); refresh(); };
    $('#dupq').onclick = () => { const [pi, ei] = FD.sel, c = JSON.parse(JSON.stringify(cur())); c.n += ' (copy)'; FD.pages[pi].els.splice(ei + 1, 0, c); FD.sel = [pi, ei + 1]; persist(); refresh(); };
    $('#rmq').onclick = () => { const [pi, ei] = FD.sel, p = FD.pages[pi]; if (p.els.length < 2) { toast('A page needs at least one question'); return; } const [gone] = p.els.splice(ei, 1); FD.sel = [pi, Math.max(0, ei - 1)]; persist(); refresh(); toast(`Removed “${gone.n}”`, () => { p.els.splice(ei, 0, gone); FD.sel = [pi, ei]; refresh(); }); };
    $('#fq').oninput = (ev) => { const q = ev.target.value.toLowerCase(); $$('[data-fe]').forEach((d) => d.style.display = d.textContent.toLowerCase().includes(q) ? '' : 'none'); };
    panel(FD.et);
  };
  $$('[data-ft]').forEach((b) => b.onclick = () => { FD.tab = b.dataset.ft; $$('[data-ft]').forEach((x) => x.classList.toggle('on', x === b)); body(); });
  $('#fsave').onclick = () => { const bad = FD.pages.flatMap((p) => p.els).filter((e) => !e.n.trim() || (e.t === 'Coded' && !(e.opts || []).length) || (e.lo != null && e.hi != null && e.lo >= e.hi)); if (bad.length) { toast(`Fix ${bad.length} question(s) first: ${bad.map((e) => e.n || 'unnamed').join(', ')}`); return; } const doSave = () => { FD.saved = true; VERSIONS.unshift([new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), 'You', 'Saved changes', JSON.parse(JSON.stringify(FD.pages))]); localStorage.removeItem('avni-fd-draft'); $('#draft').textContent = ''; $('#fsave').innerHTML = `${icon('ok')}Save`; toast('Form saved. Phones get it at their next sync.', () => restoreVersion(1)); };
    const issues = lintForm().length;
    dialog(`<div class="dh"><h3>Save “${esc(FD_FORM)}”?</h3></div><div class="db"><ul class="small" style="padding-left:18px;margin:0"><li>Phones get the new form at their next sync (3 users have not synced for 7+ days).</li><li>142 visits already recorded on this form keep their answers.</li>${issues ? `<li><b>${issues} check${issues > 1 ? 's are' : ' is'} missing</b> (see Check this form).</li>` : ''}<li>You can go back to the previous version from History.</li></ul><p class="small muted">${why('Client audit, FD#8814')}</p></div><div class="df"><button class="btn" id="svtry">Try it first</button><button class="btn primary" id="svok">Save</button></div>`, (d) => { $('#svok', d).onclick = () => { closeDialog(); doSave(); }; $('#svtry', d).onclick = () => { closeDialog(); previewForm(); }; }); };
  $('#pv').onclick = previewForm;
  $('#lint').onclick = () => showLint(body);
  $('#hist').onclick = showHistory;
  const off = () => { $('#draft').innerHTML = `<span class="offline">${icon('alert')}Offline: your changes are kept on this computer and saved when you are back.</span> ${why('FD#7951, avni-webapp#1821')}`; $('#fsave').disabled = true; };
  const on = () => { $('#fsave').disabled = false; $('#draft').textContent = FD.saved ? '' : 'Back online · unsaved changes kept'; };
  window.onoffline = off; window.ononline = on;
  $('#draft').insertAdjacentHTML('afterend', `<button class="btn ghost sm" id="simoff" title="Demo">Simulate network drop</button>`);
  $('#simoff').onclick = () => { off(); setTimeout(on, 4000); };
  body();
}
function addQuestion(pi, done) {
  dialog(`<div class="dh"><h3>Add question to “${esc(FD.pages[pi].name)}”</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db"><div class="ruletabs"><button class="on" data-aq="reuse">Reuse a concept</button><button data-aq="new">New concept</button></div>
    <div id="aqb"></div></div>`, (d) => {
    const show = (m) => { $$('[data-aq]', d).forEach((b) => b.classList.toggle('on', b.dataset.aq === m));
      $('#aqb', d).innerHTML = m === 'reuse' ? `<label class="ask" style="margin-bottom:8px">${icon('search')}<input id="cq" placeholder="Search concepts"></label><div id="cl"></div>` : `${field({ k: 'nq', l: 'Question', req: true })}${field({ k: 'nt', l: 'Concept type', type: 'select', opts: TYPES })}<div class="row" style="justify-content:flex-end"><button class="btn primary" id="nqok">Add</button></div>`;
      if (m === 'reuse') { const list = () => { const q = $('#cq', d).value.toLowerCase(), used = FD.pages.flatMap((p) => p.els.map((e) => e.n)); $('#cl', d).innerHTML = `<table class="tbl"><tbody>${CONCEPTS.filter((c) => c[0].toLowerCase().includes(q)).map((c) => `<tr data-cc="${esc(c[0])}"><td><b>${c[0]}</b></td><td class="small">${c[1]}</td><td class="small muted">used in ${c[2]} form${c[2] > 1 ? 's' : ''}</td><td>${used.includes(c[0]) ? '<span class="tag">already on this form</span>' : ''}</td></tr>`).join('')}</tbody></table>`;
          $$('[data-cc]', d).forEach((tr) => tr.onclick = () => { const c = CONCEPTS.find((x) => x[0] === tr.dataset.cc); if (used.includes(c[0])) { toast('This concept is already on the form'); return; } FD.pages[pi].els.push({ n: c[0], t: c[1], m: false, ...(c[1] === 'Coded' ? { opts: ['Yes', 'No'] } : {}) }); FD.sel = [pi, FD.pages[pi].els.length - 1]; closeDialog(); done(); toast(`Added “${c[0]}”`); }); };
        $('#cq', d).oninput = list; list(); setTimeout(() => $('#cq', d).focus(), 20); }
      else $('#nqok', d).onclick = () => { const v = $('#f-nq', d).value.trim(); if (!v) { $('#e-nq', d).hidden = false; $('#e-nq', d).innerHTML = `${icon('alert')}Question is required`; return; } if (CONCEPTS.some((c) => c[0].toLowerCase() === v.toLowerCase())) { $('#e-nq', d).hidden = false; $('#e-nq', d).innerHTML = `${icon('alert')}A concept with this name exists. Use “Reuse a concept”.`; return; } const t = $('#f-nt', d).value; FD.pages[pi].els.push({ n: v, t, m: false, ...(t === 'Coded' ? { opts: [] } : {}) }); CONCEPTS.push([v, t, 1]); FD.sel = [pi, FD.pages[pi].els.length - 1]; closeDialog(); done(); };
    };
    $$('[data-aq]', d).forEach((b) => b.onclick = () => show(b.dataset.aq)); show('reuse');
  });
}
function previewForm() {
  const p = FD.pages[FD.sel[0]];
  dialog(`<div class="dh"><h3>Phone preview: ${esc(p.name)}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db" style="display:grid;place-items:center"><div class="phone-prev">${p.els.filter((e) => !e.skip && !e.hidden).map((e) => `<div class="field"><label>${esc(e.n)}${e.m ? ' *' : ''}</label>${e.t === 'Coded' ? `<div class="row" style="flex-wrap:wrap">${(e.opts || []).map((o) => `<span class="chip">${esc(o)}</span>`).join('')}</div>` : e.t === 'ImageV2' ? `<button class="btn sm">${icon('image')}${e.guided ? 'Take photo (guided)' : 'Take photo'}</button>` : `<input class="input" ${e.calc ? 'disabled placeholder="Calculated"' : ''}>`}</div>`).join('')}<p class="small muted">${p.els.filter((e) => e.skip).length} more appear when their condition is true.</p></div></div>`);
}
const RULES = {
  'Decision Rule': `({params, imports}) => {\n  const decisions = {enrolmentDecisions: [], encounterDecisions: [], registrationDecisions: []};\n  return decisions;\n};`,
  'Validation Rule': `({params, imports}) => {\n  const e = params.entity; const failures = [];\n  const lmp = e.getObservationValue('Last menstrual period');\n  const conf = e.getObservationValue('Date of pregnancy confirmation');\n  if (lmp && conf && conf < lmp)\n    failures.push(imports.common.createValidationError('Date of pregnancy confirmation cannot be before LMP'));\n  return failures;\n};`,
  'Visit Schedule Rule': `({params, imports}) => {\n  const scheduleBuilder = new imports.rulesConfig.VisitScheduleBuilder({programEnrolment: params.entity});\n  return scheduleBuilder.getAll();\n};`,
  'Checklists Rule': '// none', 'Edit Form Rule': '// none',
};
function fdRules() {
  return `<div class="fd"><div class="card"><div class="ruletabs">${Object.keys(RULES).map((k, i) => `<button data-rt="${k}" class="${i === 1 ? 'on' : ''}">${k.replace(' Rule', '')}</button>`).join('')}</div><pre class="code" id="rcode" contenteditable="true" spellcheck="false" style="max-height:none;min-height:220px">${esc(RULES['Validation Rule'])}</pre>
    <div class="row" style="margin-top:12px"><button class="btn" id="rtest">${icon('bolt')}Test on sample records</button></div><div id="rout" style="margin-top:12px"></div></div>
    <aside class="card"><h3>What the rules do</h3><ul class="small" style="padding-left:18px"><li><b>Validation:</b> blocks save if confirmation date is before LMP.</li><li><b>Visit schedule:</b> none yet.</li><li><b>Decision:</b> none yet.</li></ul><p class="small muted">Each rule tab keeps today’s editor; this panel summarises them in words.</p></aside></div>`;
}

PAGES.appdesigner.concepts = () => improved(['Shows where each concept is used, so you know what breaks before you change it.']) +
  listPage('appdesigner', 'con', 'Concepts', '', ['Name', 'Data type', 'Used in forms'], [['Last menstrual period', 'Date', '2'], ['Weight', 'Numeric', '3'], ['Danger signs', 'Coded', '2'], ['Yes', 'NA (answer)', '14'], ['Old weight field', 'Numeric', '<span class="tag warn">0, unused</span>']]);
PAGES.appdesigner.bundle = () => improved(['Upload shows what it will change before it applies; download says what is inside.']) + head('appdesigner', 'Bundle', 'Download or upload all app settings as a zip.') +
  `<div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:16px"><div class="card"><h3>Download</h3><p class="muted">Forms, concepts, rules, programs, user groups and translations of this organisation.</p><button class="btn primary" onclick="toast('aroehan-uat-bundle.zip downloaded')">${icon('download')}Download bundle</button></div>
   <div class="card"><h3>Upload</h3><div id="bup"><div class="drop" onclick="bundlePick()">${icon('upload')}<p><b>Choose a zip file</b></p></div></div></div></div>`;
PAGES.appdesigner.ruleFailures = () => improved(['Failures grouped by rule and form with a count, newest first, instead of one row per occurrence.', 'Each group links to the form that has the rule.', 'No error when a rule is simply not configured [avni-webapp#1746]']) +
  listPage('appdesigner', 'rf', 'Rule Failures', typeof EMPTY !== 'undefined' && EMPTY ? 'No failures in the last 7 days.' : '12 failures in the last 7 days.', ['Rule', 'Form', 'Error', 'Count', 'Last seen'], [['Visit Schedule Rule', 'ANC Visit', 'Cannot read properties of undefined (reading "getTime")', '9', '3 Dec, 10:12'], ['Validation Rule', 'Delivery', 'lmp is not defined', '3', '2 Dec, 18:40']], { create: false, open: () => go('#/appdesigner/forms/ANC%20Visit') });
PAGES.appdesigner.dashboard = () => improved(['Mark a dashboard as the Home template for a user group, with a priority when a user is in several groups [avni-product#1928, avni-webapp#1851, avni-webapp#1852]', 'Full page dashboard option [avni-webapp#1834]']) +
  listPage('appdesigner', 'od', 'Offline Dashboard', '', ['Name', 'Sections', 'Cards', 'Home template for', 'Priority'], [['ASHA Home', '1 · Full page', '1', '<span class="chip">ASHA</span>', '1'], ['Supervisor Home', '2 · Tile, List', '4', '<span class="chip">Supervisor</span>', '1'], ['High risk follow-up', '1 · List', '2', '<span class="muted">—</span>', '—']], { open: () => homeTemplate() });
function homeTemplate() { dialog(`<div class="dh"><h3>ASHA Home</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db"><label class="row small"><input type="checkbox" checked> Use as the Home screen</label>${field({ k: 'hg', l: 'For user group', type: 'select', opts: ['ASHA', 'Supervisor', 'Everyone'] })}${field({ k: 'hp', l: 'Priority (when a user is in more than one group)', type: 'number', v: '1' })}<label class="row small"><input type="checkbox"> Full page dashboard (no tabs)</label></div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" onclick="closeDialog();toast('Home template saved for ASHA')">Save</button></div>`); }
PAGES.appdesigner.reportCard = () => improved(['Tap action per card: open its list, or open another dashboard [avni-product#1915, avni-webapp#1830]', 'Column filters on the card list no longer crash the page [avni-webapp#1848]', 'Mark attendance as a card action [avni-webapp#1766]']) + listPage('appdesigner', 'rc', 'Card', '', ['Name', 'Type', 'Colour'], [['Due ANC visits', 'Scheduled visits', '<span class="tag info">Blue</span>'], ['Overdue visits', 'Overdue visits', '<span class="tag bad">Red</span>'], ['High risk pregnancies', 'Custom query', '<span class="tag warn">Orange</span>']], { after: `<div class="card" style="margin-top:12px"><h3>Card: High risk pregnancies</h3><div class="formgrid">${field({ k: 'ca', l: 'When tapped', type: 'select', opts: ['Open the list', 'Open a dashboard', 'Mark attendance'], v: 'Open a dashboard' })}${field({ k: 'cd', l: 'Dashboard', type: 'select', opts: ['High risk follow-up', 'Supervisor Home'] })}</div><button class="btn primary sm" onclick="toast('Card saved')">Save card</button></div>` });
appRoute('appdesigner', 'forms');

function bundlePick() { $('#bup').innerHTML = `<div class="callout warn">${icon('alert')}<div><b>This bundle will change 3 forms and add 12 concepts.</b> Nothing is deleted.</div></div><button class="btn primary" style="margin-top:10px" onclick="toast('Bundle uploaded: 0 skipped')">${icon('upload')}Upload</button>`; }

/* ---------- rename follows into rules; lint; history ---------- */
function renameRefs(oldN, newN) {
  if (!oldN || oldN === newN) return;
  FD.pages.forEach((p) => p.els.forEach((x) => { ['after', 'less'].forEach((k) => { if (x[k] === oldN) x[k] = newN; }); if (x.skip && x.skip.startsWith(oldN + ' is')) x.skip = newN + x.skip.slice(oldN.length); }));
  Object.keys(RULES).forEach((k) => { RULES[k] = RULES[k].split(`'${oldN}'`).join(`'${newN}'`).split(`${oldN} cannot`).join(`${newN} cannot`).split(`before ${oldN}`).join(`before ${newN}`); });
}
function refsOf(n) { return FD.pages.flatMap((p) => p.els).some((x) => x.after === n || x.less === n || (x.skip || '').startsWith(n + ' is')) || Object.values(RULES).some((c) => c.includes(`'${n}'`)); }
/* the same basics AROEHAN's UAT rejected on 2 Dec: date relations, limits, exclusive "None", order of conditions */
function lintForm() {
  const out = [], all = FD.pages.flatMap((p, pi) => p.els.map((e, ei) => ({ e, at: [pi, ei] })));
  all.forEach(({ e, at }, idx) => {
    if (e.t === 'Date' && !e.noFuture && !e.calc) out.push([at, `“${e.n}” can be a future date.`, 'Add “not in the future”', () => { e.noFuture = true; }]);
    if (e.t === 'Numeric' && !e.calc && (e.lo == null || e.hi == null)) out.push([at, `“${e.n}” has no lowest or highest value.`, null, null]);
    if (e.t === 'Coded' && e.multi && (e.opts || []).includes('None') && !e.excl) out.push([at, `“${e.n}”: “None” can be picked with other answers.`, 'Make “None” exclusive', () => { e.excl = 'None'; }]);
    if (e.skip) { const ref = e.skip.split(/ is /)[0]; const ri = all.findIndex((x) => x.e.n === ref); if (ri > idx) out.push([at, `“${e.n}” shows when “${ref}”, which comes later in the form.`, null, null]); }
    if (/confirmation/i.test(e.n) && e.t === 'Date' && !e.after && all.some((x) => x.e.n === 'Last menstrual period')) out.push([at, `“${e.n}” can be before the LMP.`, 'Add “not before LMP”', () => { e.after = 'Last menstrual period'; }]);
  });
  return out;
}
function showLint(redraw) {
  const L = lintForm();
  dialog(`<div class="dh"><h3>Check this form: ${esc(FD_FORM)}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db">${L.length ? `<p class="small muted">The basic checks a reviewer looks for: dates not in the future, date order, limits on numbers, “None” alone, conditions on earlier questions. ${why('AROEHAN UAT 2 Dec, Client audit')}</p><table class="tbl"><tbody>${L.map(([at, t, fix], i) => `<tr><td><a href="#" data-lgo="${at.join('.')}">${FD.pages[at[0]].name}</a></td><td>${esc(t)}</td><td>${fix ? `<button class="btn sm" data-lfix="${i}">${fix}</button>` : '<span class="small muted">Set it in the question</span>'}</td></tr>`).join('')}</tbody></table>` : `<div class="callout ok">${icon('ok')}<div>No missing basic checks in this form.</div></div>`}</div>`, (d) => {
    $$('[data-lfix]', d).forEach((b) => b.onclick = () => { L[+b.dataset.lfix][3](); closeDialog(); redraw(); toast('Check added', () => {}); showLint(redraw); });
    $$('[data-lgo]', d).forEach((a) => a.onclick = (ev) => { ev.preventDefault(); FD.sel = a.dataset.lgo.split('.').map(Number); closeDialog(); redraw(); });
  });
}
const VERSIONS = [['2 Dec, 18:40', 'Siddharth', 'Bundle upload (v27)', null], ['28 Nov, 11:15', 'Pooja Kadu', 'Added “Photo of MCP card”', null], ['20 Nov, 09:02', 'Siddharth', 'First version', null]];
function showHistory() {
  dialog(`<div class="dh"><h3>History: ${esc(FD_FORM)}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')}</button></div><div class="db"><p class="small muted">Every save is kept. Going back makes a new version, so nothing is lost. ${why('Client audit, FD#8259')}</p><table class="tbl"><tbody>${VERSIONS.map(([w, who, what], i) => `<tr><td class="small" style="white-space:nowrap">${w}</td><td>${who}</td><td>${what}</td><td>${i ? `<button class="btn sm" data-rv="${i}">Go back to this</button>` : '<span class="tag ok">Current</span>'}</td></tr>`).join('')}</tbody></table></div>`, (d) => $$('[data-rv]', d).forEach((b) => b.onclick = () => { closeDialog(); restoreVersion(+b.dataset.rv); }));
}
function restoreVersion(i) { const v = VERSIONS[i]; if (v && v[3]) { FD.pages.splice(0, FD.pages.length, ...JSON.parse(JSON.stringify(v[3]))); } VERSIONS.unshift([new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), 'You', `Went back to version of ${v ? v[0] : ''}`, null]); toast('Previous version restored. Save to send it to phones.'); render(); }
