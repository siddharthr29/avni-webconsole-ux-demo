/* CREATE APP, part 2: make the model visible.
   The same four pages (Subject Types, Programs, Encounter Types, Forms) keep their lists; each now opens with a map of how
   they connect, a one-line meaning, and Forms › Create asks plain questions instead of model words.
   Sources: audit/07 §5 (modelling learning curve), audit/10 pattern 7 (one "New form" with several starting points). */
const MEANING = {
  subjectType: 'Who or what you register: a person, a household, a school, a water point.',
  program: 'Something a person is enrolled in for a while, with its own visits: a pregnancy, a child’s growth.',
  encounterType: 'The visits you record: inside a program (an ANC visit) or on their own (a home visit).',
  forms: 'The questions asked at each step: registering, enrolling, every visit, and leaving a program.',
};
const SUBJ = [['Individual', 'Person'], ['Household', 'Household']];
const GENERAL_VISITS = [['Home Visit', 'Home Visit']];
function appModel() {
  return SUBJ.map(([s, kind]) => {
    const reg = FORMS.find((f) => f[1] === 'IndividualProfile' && f[2] === s);
    const progs = [...new Set(FORMS.filter((f) => f[2] === s && f[3] !== '—').map((f) => f[3]))].map((p) => ({
      p, enrol: FORMS.find((f) => f[1] === 'ProgramEnrolment' && f[3] === p), exit: FORMS.find((f) => f[1] === 'ProgramExit' && f[3] === p),
      visits: FORMS.filter((f) => f[1] === 'ProgramEncounter' && f[3] === p).map((f) => [f[4], f[0]]),
    }));
    return { s, kind, reg, progs, general: s === 'Individual' ? GENERAL_VISITS : [] };
  });
}
const fLink = (f, label) => f ? `<a href="#/appdesigner/forms/${encodeURIComponent(f[0])}">${label || f[0]}</a>` : '';
function appMap(cur) {
  const open = localStorage.getItem('avni-amap') !== '0', m = appModel(), nForms = FORMS.length;
  const col = (k, t, avni) => `<div class="am-col ${cur === k ? 'on' : ''}"><b>${t}</b><span>${avni}</span></div>`;
  return `<details class="amap ${'cur-' + cur}" ${open ? 'open' : ''} ontoggle="localStorage.setItem('avni-amap', this.open ? '1' : '0')">
    <summary><span class="am-t">How your app fits together</span><span class="small muted">${m.length} subject types · ${m.reduce((n, x) => n + x.progs.length, 0)} programs · ${m.reduce((n, x) => n + x.progs.reduce((k, p) => k + p.visits.length, 0) + x.general.length, 0)} visit types · ${nForms} forms</span><span class="sp"></span><span class="small am-tog">${open ? 'Hide map' : 'Show map'}</span></summary>
    <div class="am-head">${col('subjectType', 'Who you register', 'Subject types')}${col('program', 'What they are enrolled in', 'Programs')}${col('encounterType', 'Visits you record', 'Encounter types')}</div>
    ${m.map((x) => `<div class="am-row"><a class="am-node am-s" href="#/appdesigner/subjectType"><b>${x.s}</b><span>${x.kind} · registered with ${x.reg ? x.reg[0] : 'a form'}</span></a>
      <div class="am-branch">${x.progs.length || x.general.length ? [...x.progs.map((p) => `<div class="am-leaf"><a class="am-node am-p" href="#/appdesigner/program"><b>${p.p}</b><span>${[p.enrol && 'enrolment', p.exit && 'exit'].filter(Boolean).join(' and ') || 'no'} form${p.enrol && p.exit ? 's' : ''}</span></a><span class="am-arr" aria-hidden="true"></span>
          <div class="am-visits">${p.visits.length ? p.visits.map(([v, f]) => `<a class="am-v" href="#/appdesigner/forms/${encodeURIComponent(f)}" title="Form: ${esc(f)}">${v}</a>`).join('') : '<span class="muted small">No visits yet</span>'}</div></div>`),
        ...x.general.map(([v, f]) => `<div class="am-leaf"><span class="am-node am-none"><span>No program</span></span><span class="am-arr" aria-hidden="true"></span><div class="am-visits"><a class="am-v" href="#/appdesigner/encounterType" title="Form: ${esc(f)}">${v}</a></div></div>`)].join('')
        : '<div class="am-leaf"><span class="muted small">Registration only: no programs or visits</span></div>'}</div></div>`).join('')}
    <p class="am-foot small muted">Each box opens its page; each visit opens its form. Avni’s words are under the plain ones.</p></details>`;
}
/* add meaning + map to the four list pages, without changing the list itself */
function withMap(key, title) {
  const prev = PAGES.appdesigner[key];
  PAGES.appdesigner[key] = (a, l) => {
    const h = prev(a, l); if (a && a[0]) return h;
    return h.replace(`<h1>${title}</h1></div>`, `<h1>${title}</h1><p>${MEANING[key]}</p></div>`).replace(`<h1>${title}</h1><p>`, `<h1>${title}</h1><p>`)
      .replace('<div class="table-wrap">', appMap(key) + '<div class="table-wrap">')
      .replace(`createDialog('${title}')`, key === 'forms' ? 'newFormDialog()' : `createDialog('${title}')`);
  };
}
withMap('subjectType', 'Subject Types'); withMap('program', 'Programs'); withMap('encounterType', 'Encounter Types'); withMap('forms', 'Forms');

/* ---------- Forms › Create: four ways to start; "blank" asks plain questions and says what it will create ---------- */
const NF = { src: 'blank', name: '', who: 'Individual', when: 'visit', prog: 'Pregnancy', newProg: '' };
const WHEN = [['register', 'Once, when they are registered', 'IndividualProfile'], ['enrol', 'Once, when they join a program', 'ProgramEnrolment'], ['visit', 'Every visit (filled again and again)', 'ProgramEncounter'], ['exit', 'Once, when they leave a program', 'ProgramExit'], ['general', 'Every visit, not part of any program', 'Encounter']];
function newFormDialog() {
  dialog(`<div class="dh"><h3>New form</h3><button class="btn ghost sm" onclick="closeDialog()" aria-label="Close">${icon('x')}</button></div><div class="db nf" id="nfb"></div><div class="df" id="nff"></div>`, () => drawNF());
}
function nfPlan() {
  const w = WHEN.find((x) => x[0] === NF.when), prog = NF.prog === '__new' ? (NF.newProg.trim() || 'New program') : NF.prog, nm = NF.name.trim() || 'Untitled form';
  const needsProg = ['enrol', 'visit', 'exit'].includes(NF.when) && NF.who === 'Individual';
  const lines = [[`Form “${esc(nm)}”`, `${FTYPE[w[2]] || w[2]} form`]];
  if (NF.prog === '__new' && needsProg) lines.push([`Program “${esc(prog)}” for ${NF.who}`, 'Program, with an enrolment form to fill in next']);
  if (NF.when === 'visit' || NF.when === 'general') lines.push([`Visit type “${esc(nm.replace(/ form$/i, ''))}”${NF.when === 'visit' ? ` in ${esc(prog)}` : ''}`, 'Encounter type']);
  return { w, prog, nm, needsProg, lines, type: w[2] };
}
function drawNF() {
  const b = $('#nfb'), f = $('#nff'); if (!b) return;
  if (NF.src !== 'blank' || !NF.step) {
    b.innerHTML = `<p class="muted" style="margin-top:0">How do you want to start?</p><div class="nf-src" role="radiogroup" aria-label="Start from">${[['blank', 'Start blank', 'Answer two questions; Avni sets up the rest.', 'plus'], ['template', 'From a template', 'Mother and child health, education, water and sanitation.', 'layers'], ['scoping', 'From the scoping questionnaire', 'The forms your scoping answers describe.', 'check'], ['sheet', 'Upload a sheet', 'One question per row in Excel: question, type, options, required.', 'upload']].map(([k, t, d, ic]) => `<label class="nf-opt ${NF.src === k ? 'on' : ''}"><input type="radio" name="nfsrc" value="${k}" ${NF.src === k ? 'checked' : ''}>${icon(ic)}<span><b>${t}</b><span>${d}</span></span></label>`).join('')}</div>`;
    f.innerHTML = `<button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="nfgo">${NF.src === 'blank' ? 'Next' : NF.src === 'sheet' ? 'Choose file' : 'Open'}</button>`;
    $$('input[name=nfsrc]', b).forEach((r) => r.onchange = () => { NF.src = r.value; drawNF(); });
    $('#nfgo').onclick = () => { if (NF.src === 'blank') { NF.step = 1; drawNF(); setTimeout(() => $('#nfname') && $('#nfname').focus(), 20); } else if (NF.src === 'template') { closeDialog(); go('#/appdesigner/templates'); } else if (NF.src === 'scoping') { closeDialog(); go('#/appdesigner/scoping'); } else { closeDialog(); toast('Demo: the sheet’s questions would open in the form designer for checking before saving'); } };
    return;
  }
  const P = nfPlan(), progs = [...new Set(FORMS.filter((x) => x[3] !== '—').map((x) => x[3]))];
  b.innerHTML = `<div class="field"><label for="nfname">Form name <span style="color:var(--clay)">*</span></label><input class="input" id="nfname" value="${esc(NF.name)}" placeholder="e.g. Home visit, Nutrition check"><div class="err" id="nferr" hidden></div></div>
    <div class="field"><label>Who is this form about?</label><div class="seg" role="radiogroup">${SUBJ.map(([s]) => `<button type="button" class="${NF.who === s ? 'on' : ''}" data-who="${s}" role="radio" aria-checked="${NF.who === s}">${s === 'Individual' ? 'A person' : 'A household'}</button>`).join('')}</div></div>
    <fieldset class="nf-when"><legend>When is it filled?</legend>${WHEN.filter(([k]) => NF.who === 'Individual' || ['register', 'general'].includes(k)).map(([k, t]) => `<label><input type="radio" name="nfwhen" value="${k}" ${NF.when === k ? 'checked' : ''}> ${t}</label>`).join('')}</fieldset>
    ${P.needsProg ? `<div class="field"><label for="nfprog">Which program?</label><select class="input" id="nfprog">${progs.map((p) => `<option ${NF.prog === p ? 'selected' : ''}>${p}</option>`).join('')}<option value="__new" ${NF.prog === '__new' ? 'selected' : ''}>A new program…</option></select>${NF.prog === '__new' ? `<input class="input" id="nfnp" style="margin-top:8px" placeholder="Program name, e.g. Nutrition" value="${esc(NF.newProg)}">` : ''}</div>` : ''}
    <div class="nf-plan"><b>This will create</b><ul>${P.lines.map(([plain, avni]) => `<li><span>${plain}</span><span class="small muted">${avni}</span></li>`).join('')}</ul></div>`;
  f.innerHTML = `<button class="btn" id="nfback">Back</button><span class="sp"></span><button class="btn primary" id="nfmake">Create and open</button>`;
  const keep = (sel, k) => { const el = $(sel, b); if (el) el.oninput = el.onchange = () => { NF[k] = el.value; const pos = el.selectionStart; drawNF(); const e2 = $(sel); if (e2) { e2.focus(); if (pos != null && e2.setSelectionRange) try { e2.setSelectionRange(pos, pos); } catch (e) { } } }; };
  keep('#nfname', 'name'); keep('#nfnp', 'newProg'); const ps = $('#nfprog', b); if (ps) ps.onchange = () => { NF.prog = ps.value; drawNF(); };
  $$('[data-who]', b).forEach((x) => x.onclick = () => { NF.who = x.dataset.who; if (NF.who !== 'Individual' && !['register', 'general'].includes(NF.when)) NF.when = 'register'; drawNF(); });
  $$('input[name=nfwhen]', b).forEach((r) => r.onchange = () => { NF.when = r.value; drawNF(); });
  $('#nfback').onclick = () => { NF.step = 0; drawNF(); };
  $('#nfmake').onclick = () => {
    const nm = NF.name.trim(), e = $('#nferr');
    if (!nm) { e.hidden = false; e.innerHTML = `${icon('alert')}Give the form a name`; $('#nfname').classList.add('bad'); $('#nfname').focus(); return; }
    if (FORMS.some((x) => x[0].toLowerCase() === nm.toLowerCase())) { e.hidden = false; e.innerHTML = `${icon('alert')}A form called “${esc(nm)}” already exists. <a href="#/appdesigner/forms/${encodeURIComponent(FORMS.find((x) => x[0].toLowerCase() === nm.toLowerCase())[0])}" onclick="closeDialog()">Open it</a>`; return; }
    const P2 = nfPlan(), prog = P2.needsProg ? P2.prog : '—', enc = ['visit', 'general'].includes(NF.when) ? nm.replace(/ form$/i, '') : '—';
    FORMS.push([nm, P2.type, NF.who, prog, enc, '4 Dec 2026']);
    closeDialog(); Object.assign(NF, { name: '', step: 0, newProg: '' }); go(`#/appdesigner/forms/${encodeURIComponent(nm)}`); toast(`Created “${nm}”. Add its questions.`);
  };
}

/* ---------- Rule Failures: what went wrong in plain words, who it hit, and where to fix it ---------- */
const RFAIL = [
  { rule: 'Visit Schedule Rule', form: 'ANC Visit', err: 'Cannot read properties of undefined (reading "getTime")', plain: 'The rule needs a date that was empty. Most likely “Last menstrual period” was not filled before the visit was saved.', fix: 'Check that the date has a value before using it, or make the question mandatory.', n: 9, users: 9, app: '18.3.0', since: '1 Dec', last: '3 Dec, 10:12', trend: [0, 0, 1, 3, 2, 3] },
  { rule: 'Validation Rule', form: 'Delivery', err: 'lmp is not defined', plain: 'The rule uses a name, “lmp”, that it never sets. A question was probably renamed after the rule was written.', fix: 'Read the value with getObservationValue("Last menstrual period") instead.', n: 3, users: 2, app: '18.3.0', since: '2 Dec', last: '2 Dec, 18:40', trend: [0, 0, 0, 0, 3, 0] },
];
PAGES.appdesigner.ruleFailures = () => head('appdesigner', 'Rule Failures', typeof EMPTY !== 'undefined' && EMPTY ? 'No failures in the last 7 days.' : `${RFAIL.reduce((n, r) => n + r.n, 0)} failures in the last 7 days, from ${RFAIL.length} rules.`) +
  improved(['Each failure says what went wrong in plain words and how to fix it; the raw error is kept underneath [Live audit 3 Dec]', 'Grouped by rule and form, with how many users and which app version it hit', 'Open the rule goes straight to the form’s Rules tab', 'No error when a rule is simply not configured [avni-webapp#1746]']) +
  (typeof EMPTY !== 'undefined' && EMPTY ? emptyState({ ic: 'check', title: 'No rule failures', text: 'When a rule fails on a phone, it shows here with what went wrong and how to fix it.' }) :
  `<div class="rf-list">${RFAIL.map((r) => `<article class="card rf"><div class="rf-top"><div><h3>${r.rule} <span class="muted">in</span> ${r.form}</h3><p class="small muted">${r.n} times · ${r.users} users · app ${r.app} · since ${r.since} · last ${r.last}</p></div><span class="sp"></span><span class="rf-tr">${spark(r.trend, true)}<span class="small muted">last 6 days</span></span><a class="btn" href="#/appdesigner/forms/${encodeURIComponent(r.form)}">Open the rule</a></div>
    <p class="rf-plain">${r.plain}</p><p class="rf-fix"><b>Fix:</b> ${r.fix}</p><details class="rf-raw"><summary class="small">Error as reported by the phone</summary><code>${esc(r.err)}</code></details></article>`).join('')}</div>`);
