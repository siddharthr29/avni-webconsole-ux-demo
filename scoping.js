/* NEW in Create App: Scoping questionnaire.
   The scoping and modelling sheets turned into questions answered one step at a time. Each step has a video slot and a
   live preview of the sheet it fills. At the end: download Scoping, Modelling and Forms workbooks (same tabs and
   columns as the Samanvay templates, e.g. Durga India) and create the app. */
MENUS.appdesigner.unshift(['scoping', 'Scoping questionnaire']);
GROUPS.appdesigner = { ...GROUPS.appdesigner, scoping: 'Start', templates: '' };
BADGES['appdesigner/scoping'] = 'New';

const S = {
  summary: { org: 'AROEHAN', geo: 'Palghar: Mokhada, Jawhar', prev: 'Paper registers, Excel', challenges: 'Late reports, missed ANC visits', migrate: 'No' },
  users: [['ASHA', 'Registers women and does home visits', '8', 'Own village'], ['Supervisor', 'Checks ASHA work, follows up high risk', '2', 'Block'], ['Programme Manager', 'Reports to donors', '1', 'All']],
  places: [['District', 'Palghar'], ['Block', 'Mokhada, Jawhar'], ['Village', 'Bhovadi, Kurlod, Kelghar']],
  subjects: [['Individual', 'Person', 'Village', 'Field app']],
  programs: [['Pregnancy', 'Individual', 'Pregnancy confirmed', 'Delivery or abortion'], ['Child', 'Individual', 'Born', 'Age 5 years']],
  visits: [['ANC', 'Pregnancy', 'Scheduled', 'Monthly'], ['Delivery', 'Pregnancy', 'Unscheduled', ''], ['Growth Monitoring', 'Child', 'Scheduled', 'Monthly']],
  w3h: { 'Individual Registration': ['Once, when first met', 'ASHA', 'Field app (Android, offline)'], 'Pregnancy Enrolment': ['When pregnancy is confirmed', 'ASHA', 'Field app (Android, offline)'], 'Pregnancy Exit': ['After delivery', 'ASHA', 'Field app (Android, offline)'], 'Child Enrolment': ['At birth', 'ASHA', 'Field app (Android, offline)'], 'Child Exit': ['At 5 years', 'Supervisor', 'Data Entry App (web, online)'], ANC: ['Every month', 'ASHA', 'Field app (Android, offline)'], Delivery: ['Within 7 days of birth', 'ASHA', 'Field app (Android, offline)'], 'Growth Monitoring': ['Every month', 'ASHA', 'Field app (Android, offline)'] }, perms: {},
  questions: {
    'Pregnancy Enrolment': [['Pregnancy details', 'Last menstrual period', 'Date', 'Yes', '', '', '', 'No', '', ''], ['Pregnancy details', 'Date of pregnancy confirmation', 'Date', 'Yes', '', '', '', 'No', '', ''], ['Pregnancy details', 'First pregnancy?', 'Pre added Options', 'Yes', '', '', '', '', 'Yes, No', '']],
    'ANC': [['Vitals', 'Weight', 'Numeric', 'Yes', '25', '150', 'kg', '', '', ''], ['Danger signs', 'Danger signs', 'Pre added Options', 'Yes', '', '', '', '', 'None, Bleeding, Severe headache', ''], ['Danger signs', 'Referred to', 'Text', 'No', '', '', '', '', '', 'Danger signs is not None']],
  },
  reports: [['Due and overdue ANC by village', 'Offline dashboard'], ['Monthly pregnancies registered', 'Metabase']],
  step: 0, sheet: 'Scoping', curForm: 'ANC',
};
const STEPS = [
  ['summary', 'About the project', 'Scoping', 'Project Summary', 'Where you work, what you use today, and why you are moving to Avni.'],
  ['users', 'Who will use Avni', 'Scoping', 'User persona', 'Each kind of user, what they do, how many there are and which area they cover.'],
  ['places', 'Your places', 'Modelling', 'Location Hierarchy', 'From the largest area to the smallest, with a few real names for each.'],
  ['subjects', 'Who or what you track', 'Modelling', 'Subject Types', 'People, households, groups or things you register once and follow over time.'],
  ['programs', 'Programs', 'Modelling', 'Program', 'Things a person is enrolled in for a period, with a clear start and end.'],
  ['visits', 'Visits', 'Modelling', 'Encounters', 'Each visit or activity, whether the app should schedule it, and how often.'],
  ['w3h', 'Who does what, when (W3H)', 'Scoping', 'W3H', 'For every form: when it is filled, who fills it, and on the phone or the web.'],
  ['questions', 'Questions in each form', 'Forms', '', 'The questions, their answer type, limits and when to show them.'],
  ['perms', 'Permissions', 'Scoping', 'Permissions', 'Which user type can see and fill which form.'],
  ['reports', 'Reports', 'Scoping', 'Reports', 'What you need to see, and where.'],
  ['review', 'Review and create', 'Scoping', 'Review checklist', 'The same review checklist the Samanvay team uses, checked for you.'],
];
/* forms follow from the answers: registration per subject type, enrolment and exit per program, one per visit */
function sForms() {
  return [...S.subjects.filter((s) => s[0]).map((s) => [`${s[0]} Registration`, 'Registration', s[0]]),
    ...S.programs.filter((p) => p[0]).flatMap((p) => [[`${p[0]} Enrolment`, 'Program Enrolment', p[1]], [`${p[0]} Exit`, 'Program Exit', p[1]]]),
    ...S.visits.filter((v) => v[0]).map((v) => [v[0], S.programs.some((p) => p[0] === v[1]) ? 'Program Encounter' : 'Encounter', v[1]])];
}
const userTypes = () => S.users.map((u) => u[0]).filter(Boolean);
const QCOLS = ['Page Name', 'Field Name', 'Data Type', 'Mandatory', 'Min', 'Max', 'Unit', 'Allow future date?', 'Options', 'Show when'];
const DTYPES = ['Text', 'Numeric', 'Date', 'Pre added Options', 'Image', 'Phone number', 'Notes'];

/* checks: each one is a line from the Samanvay review checklist or a physical impossibility */
function sProblems() {
  const p = [], ut = userTypes(), pl = S.places.map((x) => x[0]), subj = S.subjects.map((s) => s[0]);
  S.users.forEach((u, i) => { if (u[0] && !(+u[2] > 0)) p.push(['users', `User type “${u[0]}”: how many users?`]); });
  if (S.places.filter((x) => x[0]).length < 2) p.push(['places', 'Add at least two place levels (e.g. Block and Village).']);
  S.subjects.forEach((s) => { if (s[0] && !pl.includes(s[2])) p.push(['subjects', `“${s[0]}”: lowest place “${s[2] || '—'}” is not in Your places.`]); });
  S.programs.forEach((r) => { if (r[0] && !subj.includes(r[1])) p.push(['programs', `Program “${r[0]}” is for “${r[1] || '—'}”, which is not a subject type.`]); });
  S.visits.forEach((v) => { if (v[0] && ![...subj, ...S.programs.map((x) => x[0])].includes(v[1])) p.push(['visits', `Visit “${v[0]}” belongs to “${v[1] || '—'}”, which is neither a program nor a subject type.`]); if (v[0] && v[2] === 'Scheduled' && !v[3]) p.push(['visits', `Visit “${v[0]}” is scheduled: how often?`]); });
  sForms().forEach(([f]) => { const w = S.w3h[f] || []; if (!w[1]) p.push(['w3h', `“${f}”: who fills it?`]); else if (!ut.includes(w[1])) p.push(['w3h', `“${f}”: “${w[1]}” is not a user type.`]); });
  ut.forEach((u) => { if (!sForms().some(([f]) => (S.w3h[f] || [])[1] === u) && u !== 'Programme Manager') p.push(['w3h', `User type “${u}” does not fill any form. Is that right?`, 'warn']); });
  sForms().forEach(([f]) => {
    const qs = S.questions[f] || []; if (!qs.length) p.push(['questions', `“${f}” has no questions yet.`, 'warn']);
    qs.forEach((q, i) => {
      if (!q[1]) return;
      if (q[2] === 'Pre added Options' && !q[8]) p.push(['questions', `${f} › “${q[1]}”: list the options.`]);
      if (q[2] === 'Numeric' && q[4] && q[5] && +q[4] >= +q[5]) p.push(['questions', `${f} › “${q[1]}”: Min must be less than Max.`]);
      if (q[9]) { const ref = q[9].split(/ is /)[0].trim(); if (!qs.slice(0, i).some((x) => x[1] === ref)) p.push(['questions', `${f} › “${q[1]}”: “Show when” uses “${ref}”, which is not an earlier question in this form.`]); }
    });
  });
  return p;
}

/* ---------- page ---------- */
PAGES.appdesigner.scoping = () => head('appdesigner', 'Scoping questionnaire', 'Answer step by step. Your scoping, modelling and forms sheets fill in as you go, and the app is created from them.',
  `<button class="btn" id="sdl">${icon('download')}Download sheets</button><button class="btn ghost" id="sblank">Start blank</button>`) +
  improved(['New page. The questions are the tabs and columns of the Samanvay scoping and modelling sheets (e.g. Durga India): Project Summary, User persona, W3H, Location Hierarchy, Subject Types, Program, Encounters, form sheets, Permissions, Reports, Review checklist [Scoping and modelling sheets]', 'Two Samanvay videos follow the steps: General Scoping (Project Summary, User Persona, W3H) and App Scoping (Forms, Visit Scheduling, Mobile Dashboard, User Permissions). Each step opens at its chapter; the chapter list shows which part belongs to which step [Ask 3 Dec 2026]', 'Answers are checked the way the review checklist does (every “Who” is a user type, every visit belongs to a program, “Show when” uses an earlier question)', '“Download sheets” gives the three workbooks; “Create app” builds the subject types, programs, visits, forms and user groups']) + `<ol class="sc-steps" id="scsteps"></ol><div class="sc"><section class="card" id="scq"></section><aside class="sc-side"><div class="card sc-video" id="scv"></div><div class="card" id="scp"></div></aside></div>`;
PAGES.appdesigner.__after.scoping = () => { drawScoping(); $('#sdl').onclick = downloadSheets; $('#sblank').onclick = () => { ['users', 'places', 'subjects', 'programs', 'visits', 'reports'].forEach((k) => S[k] = [[]]); S.questions = {}; S.w3h = {}; S.perms = {}; S.step = 0; drawScoping(); toast('Cleared. Start from step 1.'); }; };

function drawScoping() {
  const probs = sProblems();
  $('#scsteps').innerHTML = STEPS.map((s, i) => { const n = probs.filter((p) => p[0] === s[0] && p[2] !== 'warn').length; return `<li class="${i === S.step ? 'on' : i < S.step ? 'done' : ''}" data-st="${i}"><span class="num">${i < S.step && !n ? '✓' : i + 1}</span><span>${s[1]}</span>${n && i !== S.step ? `<em>${n}</em>` : ''}</li>`; }).join('');
  $$('[data-st]').forEach((li) => li.onclick = () => { S.step = +li.dataset.st; drawScoping(); });
  const [key, title, sheet, tab, help] = STEPS[S.step];
  S.sheet = sheet;
  $('#scq').innerHTML = `<p class="small muted" style="margin:0">Step ${S.step + 1} of ${STEPS.length} · fills <b>${sheet}${tab ? ' › ' + tab : ''}</b>${plainLine(sheet, tab, key)}</p><h2 style="margin:4px 0 4px;font-size:22px">${title}</h2><p class="muted" style="margin:0 0 16px">${help}</p><div id="scbody">${stepBody(key)}</div><div id="scprob"></div>
    <div class="row" style="justify-content:space-between;margin-top:20px;border-top:1px solid var(--line);padding-top:14px"><button class="btn" id="scback" ${S.step ? '' : 'disabled'}>‹ Back</button>${key === 'review' ? `<button class="btn primary" id="sccreate">Create app</button>` : `<button class="btn primary" id="scnext">Next: ${STEPS[S.step + 1][1]} ›</button>`}</div>`;
  wireStep(key);
  $('#scback').onclick = () => { S.step--; drawScoping(); };
  if ($('#scnext')) $('#scnext').onclick = () => { const bad = sProblems().filter((p) => p[0] === key && p[2] !== 'warn'); if (bad.length) { showProbs(key, true); toast(`${bad.length} answer${bad.length > 1 ? 's' : ''} to fix on this step`); return; } S.step++; drawScoping(); };
  if ($('#sccreate')) $('#sccreate').onclick = createFromScoping;
  drawVideo(key, title); drawPreview(); showProbs(key);
}
function showProbs(key, force) {
  const p = sProblems().filter((x) => x[0] === key); const el = $('#scprob'); if (!el || key === 'review') return;
  el.innerHTML = p.length && (force || el.dataset.shown) ? `<div class="callout ${p.some((x) => x[2] !== 'warn') ? 'bad' : 'warn'}" style="margin-top:14px">${icon('alert')}<ul style="margin:0;padding-left:16px">${p.map((x) => `<li>${x[1]}</li>`).join('')}</ul></div>` : '';
  if (force) el.dataset.shown = 1;
}

/* editable table bound to an array of rows */
function etable(key, cols, rows) {
  return `<div class="et-wrap"><table class="et"><thead><tr>${cols.map((c) => `<th>${c.h}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map((r, i) => `<tr>${cols.map((c, j) => `<td>${c.opts ? `<select data-et="${key}" data-i="${i}" data-j="${j}">${['', ...c.opts()].map((o) => `<option ${o === (r[j] || '') ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input data-et="${key}" data-i="${i}" data-j="${j}" value="${esc(r[j] || '')}" placeholder="${c.ph || ''}" ${c.num ? 'inputmode="numeric"' : ''}>`}</td>`).join('')}<td><button class="et-x" data-del="${key}" data-i="${i}" title="Remove row" aria-label="Remove row">${icon('x')}</button></td></tr>`).join('')}</tbody></table></div><button class="btn sm ghost" data-add="${key}">${icon('plus')}Add row</button>`;
}
const TBL = {
  users: [{ h: 'User type', ph: 'e.g. ASHA' }, { h: 'What they do', ph: 'Responsibilities' }, { h: 'Number', ph: '0', num: true }, { h: 'Area they cover', ph: 'e.g. Own village' }],
  places: [{ h: 'Place type (largest first)', ph: 'e.g. Block' }, { h: 'A few real names', ph: 'e.g. Mokhada, Jawhar' }],
  subjects: [{ h: 'Name', ph: 'e.g. Individual' }, { h: 'Type', opts: () => ['Person', 'Individual', 'Household', 'Group'] }, { h: 'Lowest place', opts: () => S.places.map((p) => p[0]).filter(Boolean) }, { h: 'Data entry', opts: () => ['Field app', 'Data Entry App', 'CSV upload'] }],
  programs: [{ h: 'Program', ph: 'e.g. Pregnancy' }, { h: 'For', opts: () => S.subjects.map((s) => s[0]).filter(Boolean) }, { h: 'Starts when', ph: 'e.g. Pregnancy confirmed' }, { h: 'Ends when', ph: 'e.g. Delivery' }],
  visits: [{ h: 'Visit', ph: 'e.g. ANC' }, { h: 'Belongs to', opts: () => [...S.programs.map((p) => p[0]), ...S.subjects.map((s) => s[0])].filter(Boolean) }, { h: 'Scheduled?', opts: () => ['Scheduled', 'Unscheduled'] }, { h: 'How often', ph: 'e.g. Monthly' }],
  reports: [{ h: 'Report', ph: 'What you need to see' }, { h: 'Where', opts: () => ['Offline dashboard', 'Metabase', 'Longitudinal Export'] }],
};
function stepBody(key) {
  if (key === 'summary') return `<div class="formgrid">${[['org', 'Organisation name'], ['geo', 'Where you work'], ['prev', 'How you keep data today'], ['challenges', 'What is hard today'], ['migrate', 'Old data to bring into Avni?']].map(([k, l]) => `<div class="field"><label>${l}</label><input class="input" data-sum="${k}" value="${esc(S.summary[k])}"></div>`).join('')}</div>`;
  if (TBL[key]) return etable(key, TBL[key], S[key]);
  if (key === 'w3h') return `<p class="small muted" style="margin-top:0">These forms come from your subject types, programs and visits. Add more by going back.</p><div class="et-wrap"><table class="et"><thead><tr><th>Form (What)</th><th>When</th><th>Who</th><th>How</th></tr></thead><tbody>${sForms().map(([f, t]) => { const w = S.w3h[f] || (S.w3h[f] = ['', '', 'Field app (Android, offline)']); return `<tr><td><b>${f}</b><br><span class="small muted">${t}</span></td><td><input data-w="${f}" data-j="0" value="${esc(w[0])}" placeholder="e.g. Every month"></td><td><select data-w="${f}" data-j="1">${['', ...userTypes()].map((u) => `<option ${u === w[1] ? 'selected' : ''}>${u}</option>`).join('')}</select></td><td><select data-w="${f}" data-j="2">${['Field app (Android, offline)', 'Data Entry App (web, online)'].map((u) => `<option ${u === w[2] ? 'selected' : ''}>${u}</option>`).join('')}</select></td></tr>`; }).join('')}</tbody></table></div>`;
  if (key === 'questions') { const fs = sForms().map((f) => f[0]); if (!fs.includes(S.curForm)) S.curForm = fs[0]; const qs = S.questions[S.curForm] || (S.questions[S.curForm] = [[]]);
    return `<div class="row" style="margin-bottom:12px;flex-wrap:wrap">${fs.map((f) => `<button class="chip ${f === S.curForm ? 'on' : ''}" data-qf="${f}">${f} <span class="small muted">${(S.questions[f] || []).filter((q) => q[1]).length}</span></button>`).join('')}</div>` +
      qtable(qs); }
  if (key === 'perms') { const ut = userTypes(); return `<div class="et-wrap"><table class="perm"><thead><tr><th>Form</th>${ut.map((u) => `<th>${u}</th>`).join('')}</tr></thead><tbody>${sForms().map(([f]) => `<tr><td>${f}</td>${ut.map((u) => { const v = S.perms[`${f}|${u}`] ?? ((S.w3h[f] || [])[1] === u ? 'Fill' : 'View'); return `<td><select data-pm="${f}|${u}">${['Fill', 'View', 'None'].map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; }
  if (key === 'review') { const p = sProblems(), forms = sForms();
    const items = [['Is the Project Summary complete?', Object.values(S.summary).every(Boolean)], ['Are the user personas defined completely?', S.users.every((u) => !u[0] || (u[1] && +u[2] > 0))], ['Is everyone in the Who part of the W3H a user persona?', !p.some((x) => x[0] === 'w3h' && x[1].includes('is not a user type'))], ['Does every user persona use the app?', !p.some((x) => x[1].includes('does not fill any form'))], ['Does every subject type sit on a place level?', !p.some((x) => x[0] === 'subjects')], ['Does every program and visit belong to something that exists?', !p.some((x) => x[0] === 'programs' || x[0] === 'visits')], ['Does every form have questions?', forms.every(([f]) => (S.questions[f] || []).some((q) => q[1]))], ['Are option lists, limits and “Show when” rules complete?', !p.some((x) => x[0] === 'questions' && !x[2])]];
    return `<div class="row" style="gap:24px;margin-bottom:14px">${[['Users', S.users.filter((u) => u[0]).length], ['Place levels', S.places.filter((x) => x[0]).length], ['Subject types', S.subjects.filter((x) => x[0]).length], ['Programs', S.programs.filter((x) => x[0]).length], ['Forms', forms.length], ['Questions', Object.values(S.questions).flat().filter((q) => q[1]).length]].map(([l, n]) => `<div><div style="font-size:26px;font-weight:700">${n}</div><div class="small muted">${l}</div></div>`).join('')}</div>
      <table class="tbl"><thead><tr><th>Review item</th><th>Pass/Fail</th></tr></thead><tbody>${items.map(([t, ok]) => `<tr><td>${t}</td><td>${ok ? '<span class="tag ok">Pass</span>' : '<span class="tag bad">Fail</span>'}</td></tr>`).join('')}</tbody></table>
      ${p.length ? `<h4 style="margin:16px 0 6px">To fix</h4><ul class="small" style="padding-left:18px;margin:0">${p.map((x) => `<li>${x[1]} <a href="#" data-fix="${STEPS.findIndex((s) => s[0] === x[0])}">Go to step</a></li>`).join('')}</ul>` : '<div class="callout ok" style="margin-top:14px">' + icon('ok') + '<div>Everything passes. Create the app, or download the sheets for the team review first.</div></div>'}`; }
  return '';
}
function wireStep(key) {
  const touched = () => { drawPreview(); const s = $(`#scsteps li[data-st="${S.step}"]`); showProbs(key); };
  $$('[data-sum]').forEach((i) => i.oninput = () => { S.summary[i.dataset.sum] = i.value; touched(); });
  $$('[data-et]').forEach((i) => { const arr = i.dataset.et === 'q' ? S.questions[S.curForm] : S[i.dataset.et]; const h = () => { (arr[+i.dataset.i] ||= [])[+i.dataset.j] = i.value; touched(); if (i.tagName === 'SELECT' && key !== 'q') { /* options downstream may change */ } }; i.oninput = h; i.onchange = h; });
  $$('[data-redraw]').forEach((x) => x.addEventListener('change', () => { $('#scbody').innerHTML = stepBody(key); wireStep(key); drawPreview(); }));
  $$('[data-qfut]').forEach((c) => c.onchange = () => { (S.questions[S.curForm][+c.dataset.qfut])[7] = c.checked ? 'Yes' : 'No'; drawPreview(); });
  $$('[data-qw]').forEach((x) => x.onchange = () => { const q = S.questions[S.curForm][+x.dataset.qw], cur = (q[9] || '').match(/^(.*?) (is not|is) (.*)$/) || [, '', 'is', 'Yes'];
    const parts = { q: cur[1], op: cur[2], a: cur[3] }; parts[x.dataset.p] = x.value; q[9] = parts.q ? `${parts.q} ${parts.op || 'is'} ${parts.a || 'Yes'}` : ''; $('#scbody').innerHTML = stepBody(key); wireStep(key); drawPreview(); });
  $$('[data-add]').forEach((b) => b.onclick = () => { (b.dataset.add === 'q' ? S.questions[S.curForm] : S[b.dataset.add]).push([]); $('#scbody').innerHTML = stepBody(key); wireStep(key); drawPreview(); const ins = $$('#scbody tbody tr:last-child input'); ins[0] && ins[0].focus(); });
  $$('[data-del]').forEach((b) => b.onclick = () => { const arr = b.dataset.del === 'q' ? S.questions[S.curForm] : S[b.dataset.del], i = +b.dataset.i, [gone] = arr.splice(i, 1); $('#scbody').innerHTML = stepBody(key); wireStep(key); drawPreview(); toast('Row removed', () => { arr.splice(i, 0, gone); $('#scbody').innerHTML = stepBody(key); wireStep(key); drawPreview(); }); });
  $$('[data-w]').forEach((i) => { const h = () => { S.w3h[i.dataset.w][+i.dataset.j] = i.value; touched(); }; i.oninput = h; i.onchange = h; });
  $$('[data-pm]').forEach((i) => i.onchange = () => { S.perms[i.dataset.pm] = i.value; touched(); });
  $$('[data-qf]').forEach((b) => b.onclick = () => { S.curForm = b.dataset.qf; $('#scbody').innerHTML = stepBody(key); wireStep(key); drawPreview(); });
  $$('[data-fix]').forEach((a) => a.onclick = (e) => { e.preventDefault(); S.step = +a.dataset.fix; drawScoping(); });
}

/* ---------- video per step: one YouTube video, a start time per step. Paste the link once; it is remembered. ---------- */
/* Two Samanvay videos follow the steps. Start times come from each video's own chapters and captions (fetched 3 Dec). */
const VIDEOS = {
  general: { id: 'IMoGKHE5vk0', title: 'General Scoping: How to Fill the Avni Scoping Document', chapters: [[0, 'Introduction'], [78, 'Project Summary'], [98, 'Location hierarchy'], [188, 'Program details'], [226, 'Who is enrolled'], [325, 'Reports you need'], [372, 'User Persona'], [423, 'W3H (What, When, Who, How)']] },
  app: { id: 'YNBf2V2VzUE', title: 'How to Fill the App Scoping Details in the Scoping Document', chapters: [[0, 'Forms'], [436, 'Visit Scheduling'], [667, 'Mobile Dashboard'], [825, 'User Permissions']] },
};
/* step → [video, start second]; the chapter it starts on is highlighted */
const STEP_VIDEO = { summary: ['general', 78], users: ['general', 372], places: ['general', 98], subjects: ['general', 226], programs: ['general', 188], visits: ['app', 436], w3h: ['general', 423], questions: ['app', 0], perms: ['app', 825], reports: ['general', 325], review: ['general', 0] };
const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
function drawVideo(key, title, override) {
  const [vk, start] = override || STEP_VIDEO[key] || ['general', 0], v = VIDEOS[vk];
  const chapters = Object.entries(VIDEOS).flatMap(([k, x]) => x.chapters.map(([t, n]) => ({ k, t, n })));
  const steps = (k, t) => STEPS.filter(([sk]) => STEP_VIDEO[sk][0] === k && STEP_VIDEO[sk][1] === t).map((s) => s[1]);
  $('#scv').innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><b>How this step works</b><a class="small" href="https://www.youtube.com/watch?v=${v.id}&t=${start}s" target="_blank" rel="noopener">Open on YouTube at ${mmss(start)}</a></div>
    ${location.protocol === 'file:' ? `<div class="vframe empty-v"><div><p><b>The video can't play from a local file.</b></p><p class="small">YouTube needs a web address. Close this tab and double-click <b>Open demo.command</b> in the demo folder, or use “Open on YouTube” above.</p></div></div>` : `<div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?start=${start}&rel=0&modestbranding=1" title="${esc(v.title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`}
    <p class="small muted" style="margin:6px 0 10px">${esc(v.title)} · from ${mmss(start)}. The video moves with the steps.</p>
    ${Object.entries(VIDEOS).map(([k, x]) => `<div class="vch-h">${k === 'general' ? 'General scoping' : 'App scoping'}</div><ol class="vch">${x.chapters.map(([t, n]) => { const on = k === vk && t === start, st = steps(k, t); return `<li class="${on ? 'on' : ''}" data-vk="${k}" data-vt="${t}"><span class="t">${mmss(t)}</span><span class="n">${n}</span>${st.length ? `<span class="s">${st.join(', ')}</span>` : ''}</li>`; }).join('')}</ol>`).join('')}`;
  $$('#scv [data-vk]').forEach((li) => li.onclick = () => drawVideo(key, title, [li.dataset.vk, +li.dataset.vt]));
}
/* ---------- the three workbooks, built from the answers ---------- */
function sheetsData() {
  const forms = sForms();
  return {
    Scoping: [['Project Summary', ['Question', 'Answer'], [['Organisation', S.summary.org], ['Geographical location', S.summary.geo], ['Previous System of Data Management', S.summary.prev], ['Challenges with existing system', S.summary.challenges], ['Any data to be migrated', S.summary.migrate]]],
      ['User persona', ['User Type', 'Description', 'Number', 'Catchment'], S.users.filter((u) => u[0])],
      ['W3H', ['What', 'When', 'Who', 'How'], forms.map(([f]) => [f, ...(S.w3h[f] || ['', '', ''])])],
      ['Permissions', ['Form', ...userTypes()], forms.map(([f]) => [f, ...userTypes().map((u) => S.perms[`${f}|${u}`] ?? ((S.w3h[f] || [])[1] === u ? 'Fill' : 'View'))])],
      ['Reports', ['Sr. No', 'Reports', 'Implementation-mode'], S.reports.filter((r) => r[0]).map((r, i) => [i + 1, ...r])]],
    Modelling: [['Location Hierarchy', ['Location Type', 'Examples'], S.places.filter((x) => x[0])],
      ['Subject Types', ['Subject Type Name', 'Type', 'Lowest Address Level', 'Mode of Data Entry'], S.subjects.filter((x) => x[0])],
      ['Program', ['Program Name', 'Target Subject Type', 'Program Start Condition', 'Program End Condition', 'Enrolment Form', 'Exit Form'], S.programs.filter((x) => x[0]).map((p) => [p[0], p[1], p[2], p[3], `${p[0]} Enrolment`, `${p[0]} Exit`])],
      ['Encounters', ['Encounter Name', 'Belongs to', 'Encounter Type (Scheduled/Unscheduled)', 'Frequency', 'Forms Linked'], S.visits.filter((x) => x[0]).map((v) => [...v.slice(0, 4), v[0]])]],
    Forms: forms.map(([f]) => [f.slice(0, 31), QCOLS, (S.questions[f] || []).filter((q) => q[1])]),
  };
}
function drawPreview() {
  const data = sheetsData(), [, , sheet, tab] = STEPS[S.step];
  const tabs = data[S.sheet]; const t = S.sheet === 'Forms' ? tabs.find((x) => x[0] === S.curForm.slice(0, 31)) || tabs[0] : tabs.find((x) => x[0] === tab) || tabs[0];
  $('#scp').innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Your sheets</b><span class="small muted">updates as you type</span></div><div class="ruletabs">${['Scoping', 'Modelling', 'Forms'].map((s) => `<button data-sh="${s}" class="${s === S.sheet ? 'on' : ''}">${s}</button>`).join('')}</div>
    <div class="xl-tabs">${tabs.map((x) => `<span class="${x === t ? 'on' : ''}">${x[0]}</span>`).join('')}</div>
    ${t ? `<div class="xl"><table><thead><tr><th></th>${t[1].map((_, i) => `<th>${String.fromCharCode(65 + i)}</th>`).join('')}</tr></thead><tbody><tr><td>1</td>${t[1].map((h) => `<td class="h">${h}</td>`).join('')}</tr>${t[2].map((r, i) => `<tr><td>${i + 2}</td>${t[1].map((_, j) => `<td>${esc(r[j] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="muted small">No forms yet.</p>'}`;
  $$('[data-sh]').forEach((b) => b.onclick = () => { S.sheet = b.dataset.sh; const keep = S.step; drawPreviewFor(b.dataset.sh); });
}
function drawPreviewFor(s) { const st = S.step; const orig = STEPS[st][2]; STEPS[st][2] = s; drawPreview(); STEPS[st][2] = orig; S.sheet = orig; }
/* SpreadsheetML 2003: a real multi-tab workbook Excel and Google Sheets open, with no library */
function xmlBook(tabs) {
  const x = (v) => String(v ?? '').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const row = (r, b) => `<Row>${r.map((c) => `<Cell${b ? ' ss:StyleID="h"' : ''}><Data ss:Type="String">${x(c)}</Data></Cell>`).join('')}</Row>`;
  return `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/><Interior ss:Color="#E5F1FD" ss:Pattern="Solid"/></Style></Styles>${tabs.map(([n, h, rows]) => `<Worksheet ss:Name="${x(n.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}"><Table>${row(h, 1)}${rows.map((r) => row(r)).join('')}</Table></Worksheet>`).join('')}</Workbook>`;
}
function downloadSheets() {
  const d = sheetsData(), org = (S.summary.org || 'Org').replace(/\s+/g, ' ').trim();
  Object.entries(d).forEach(([name, tabs], i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xmlBook(tabs)], { type: 'application/vnd.ms-excel' })); a.download = `${org} ${name}.xls`; a.click(); }, i * 300));
  toast(`3 workbooks downloaded: ${org} Scoping, Modelling and Forms`);
}
function createFromScoping() {
  const p = sProblems(); if (p.length) { toast(`${p.length} things to fix first. See “To fix”. Create runs only when every review item passes.`); return; }
  const forms = sForms(), steps = [`${S.places.filter((x) => x[0]).length} location types`, `${S.subjects.filter((x) => x[0]).length} subject types`, `${S.programs.filter((x) => x[0]).length} programs`, `${S.visits.filter((x) => x[0]).length} encounter types`, `${forms.length} forms with ${Object.values(S.questions).flat().filter((q) => q[1]).length} questions`, `${userTypes().length} user groups with permissions`];
  dialog(`<div class="dh"><h3>Creating ${esc(S.summary.org)} app</h3></div><div class="db"><ul class="createlist">${steps.map((s, i) => `<li id="cs${i}">${s}</li>`).join('')}</ul></div><div class="df" id="csf"></div>`);
  steps.forEach((_, i) => setTimeout(() => { $(`#cs${i}`).classList.add('done'); if (i === steps.length - 1) {
    forms.forEach(([f, t, s]) => {
      const prog = t.startsWith('Program') ? (S.visits.find((v) => v[0] === f) || [, f.replace(/ (Enrolment|Exit)$/, '')])[1] : '—', subj = S.programs.find((x) => x[0] === prog) ? S.programs.find((x) => x[0] === prog)[1] : s;
      const same = FORMS.find((x) => x[0] === f || (t.includes('Encounter') && x[4] === f) || x[0] === `${f} Visit`);
      const name = same ? same[0] : f;
      if (same) { same[5] = 'Just now'; } else FORMS.unshift([f, t.replace(/ /g, ''), subj, prog, t.includes('Encounter') ? f : '—', 'Just now']);
      const qs = (S.questions[f] || []).filter((q) => q[1]);
      if (qs.length && typeof FORMQ !== 'undefined') { const pages = []; qs.forEach((q) => { let pg = pages.find((x) => x.name === (q[0] || 'Page 1')); if (!pg) pages.push(pg = { name: q[0] || 'Page 1', els: [] });
        pg.els.push({ n: q[1], t: { 'Pre added Options': 'Coded', 'Phone number': 'PhoneNumber', Image: 'ImageV2' }[q[2]] || q[2] || 'Text', m: q[3] === 'Yes', ...(q[4] && q[5] ? { lo: +q[4], hi: +q[5] } : {}), ...(q[6] ? { unit: q[6] } : {}), ...(q[2] === 'Date' && q[7] !== 'Yes' ? { noFuture: true } : {}), ...(q[8] ? { opts: q[8].split(',').map((a) => a.trim()).filter(Boolean) } : {}), ...(q[9] ? { skip: q[9] } : {}) }); });
        FORMQ[name] = pages; if (name === FD_FORM) FD.pages = pages; }
    });
    $('#csf').innerHTML = `<button class="btn" onclick="closeDialog();downloadSheets()">${icon('download')}Download sheets</button><button class="btn primary" onclick="closeDialog();go('#/appdesigner/forms')">Open forms</button>`; } }, 350 * (i + 1)));
}

/* Questions step: one row per question; the "Details" cell shows only what the answer type needs (Arjun, Client audit) */
function qtable(qs) {
  const det = (q, i) => {
    const t = q[2] || 'Text', inp = (j, ph, w) => `<input data-et="q" data-i="${i}" data-j="${j}" value="${esc(q[j] || '')}" placeholder="${ph}" style="width:${w}px">`;
    if (t === 'Numeric') return `<span class="qdet">${inp(4, 'Min', 64)}<span class="muted">to</span>${inp(5, 'Max', 64)}${inp(6, 'Unit', 64)}</span>`;
    if (t === 'Date') return `<span class="qdet"><label class="small"><input type="checkbox" data-qfut="${i}" ${q[7] === 'Yes' ? 'checked' : ''}> Future dates allowed</label></span>`;
    if (t === 'Pre added Options') return `<span class="qdet">${inp(8, 'Answers, comma separated', 240)}</span>`;
    return '<span class="small muted">Nothing more needed</span>';
  };
  const earlier = (i) => qs.slice(0, i).filter((x) => x[1]);
  const when = (q, i) => { const e = earlier(i), cur = (q[9] || '').match(/^(.*?) (is not|is) (.*)$/) || []; if (!e.length) return '<span class="small muted">—</span>';
    const src = e.find((x) => x[1] === cur[1]); const ans = src && src[2] === 'Pre added Options' ? (src[8] || '').split(',').map((a) => a.trim()).filter(Boolean) : ['Yes', 'No'];
    return `<span class="qdet"><select data-qw="${i}" data-p="q"><option value="">Always</option>${e.map((x) => `<option ${x[1] === cur[1] ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>${cur[1] ? `<select data-qw="${i}" data-p="op"><option ${cur[2] === 'is' ? 'selected' : ''}>is</option><option ${cur[2] === 'is not' ? 'selected' : ''}>is not</option></select><select data-qw="${i}" data-p="a">${ans.map((a) => `<option ${a === cur[3] ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>` : ''}</span>`; };
  return `<div class="et-wrap"><table class="et"><thead><tr><th>Page</th><th>Question</th><th>Answer type</th><th>Must answer</th><th>Details</th><th>Show when ${why('Arjun audit, Client audit')}</th><th></th></tr></thead><tbody>${qs.map((q, i) => `<tr>
    <td><input data-et="q" data-i="${i}" data-j="0" value="${esc(q[0] || '')}" placeholder="Page" style="width:110px"></td><td><input data-et="q" data-i="${i}" data-j="1" value="${esc(q[1] || '')}" placeholder="Question" style="min-width:170px"></td>
    <td><select data-et="q" data-i="${i}" data-j="2" data-redraw="1">${DTYPES.map((d) => `<option ${d === (q[2] || 'Text') ? 'selected' : ''}>${d}</option>`).join('')}</select></td>
    <td><select data-et="q" data-i="${i}" data-j="3"><option ${q[3] === 'Yes' ? 'selected' : ''}>Yes</option><option ${q[3] !== 'Yes' ? 'selected' : ''}>No</option></select></td>
    <td>${det(q, i)}</td><td>${when(q, i)}</td><td><button class="et-x" data-del="q" data-i="${i}" aria-label="Remove row">${icon('x')}</button></td></tr>`).join('')}</tbody></table></div><button class="btn sm ghost" data-add="q">${icon('plus')}Add question</button>`;
}

/* plain meanings for the words the client persona did not know (Client audit) */
const PLAIN = { Modelling: 'how your work is turned into Avni: who you track, programs and visits', 'Subject Types': 'the people, households or groups you register once', Encounters: 'visits or activities you record', W3H: 'What is done, When, by Who, and How (phone or web)', 'Lowest place': 'the smallest area a person or household belongs to, e.g. Village' };
function plainLine(sheet, tab, key) { const words = [sheet === 'Modelling' && 'Modelling', tab === 'Subject Types' && 'Subject Types', tab === 'Encounters' && 'Encounters', key === 'w3h' && 'W3H', key === 'subjects' && 'Lowest place'].filter(Boolean); return words.length ? `<span class="plain"> · ${words.map((w) => `<b>${w}</b> means ${PLAIN[w]}`).join('; ')} ${why('Client audit')}</span>` : ''; }
