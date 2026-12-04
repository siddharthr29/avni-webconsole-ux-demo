/* DATA ENTRY APP: same screens as today (Search → Subject dashboard: Profile / General / Programs → forms with
   Previous / Next and a summary), plus what clients and the product board asked for, each cited on the page. */
const ME = { name: 'Meena Wagh', group: 'Supervisor', catchment: 'Mokhada Block', villages: ['Bhovadi', 'Kurlod', 'Khodala'], phonePerm: false };
/* name, gender, age, village, program, next, id, phone, matchable answers, registered, exited */
const PEOPLE = [
  ['Sapna Hari Budhar', 'Female', 24, 'Bhovadi', 'Pregnancy', '1 visit overdue', '1043', '9876543210', { 'Pregnancy Enrolment › Husband name': 'Hari Budhar' }, '2026-10-02'],
  ['Meena Ravi Wagh', 'Female', 27, 'Kurlod', 'Pregnancy', 'ANC 3 due 6 Dec', '1051', '9822001100', { 'ANC Visit › Referred to': 'Mokhada PHC' }, '2026-09-14'],
  ['Kusum Dhodi', 'Female', 31, 'Bhovadi', 'Pregnancy', '', '1012', '9822001101', { 'Pregnancy Exit › Reason': 'Delivery' }, '2026-03-02', 'Exited 30 Nov'],
  ['Arjun Budhar', 'Male', 1, 'Bhovadi', 'Child', 'Growth due 10 Dec', '1077', '', { 'Child Enrolment › Mother': 'Sapna Hari Budhar' }, '2026-11-20'],
  ['Lakshmi Gavit', 'Female', 22, 'Khodala', 'Pregnancy', '', '1090', '9822001102', { 'Registration › Father name': 'Ravi Gavit' }, '2026-11-28'],
  ['Ravi Wagh', 'Male', 30, 'Kurlod', '—', '', '1031', '9822001103', { 'Registration › Occupation': 'Farmer' }, '2026-08-01'],
  ['Sunanda Pardhi', 'Female', 19, 'Bhovadi', 'Pregnancy', 'ANC 1 due 4 Dec', '1101', '9822001104', { 'Pregnancy Enrolment › First pregnancy?': 'Yes' }, '2026-12-01'],
  ['Hari Budhar', 'Male', 29, 'Bhovadi', '—', '', '1044', '9822001105', { 'Registration › Wife': 'Sapna Hari Budhar' }, '2026-10-02'],
];
const maskPhone = (p) => p ? (ME.phonePerm ? p : `${p.slice(0, 2)}••••••${p.slice(-2)}`) : '—';
const deaTabs = (cur) => deaNav(cur); /* the tab bar lives in dea2.js: Search, Due work, Entries, Duplicates, Approvals, Attendance */
const deaCrumb = (...parts) => `<div class="crumbs"><a href="#/home">Home</a> <span>›</span> <a href="#/app">Data Entry App</a>${parts.map((p, i) => ` <span>›</span> ${i < parts.length - 1 ? p : `<span>${p}</span>`}`).join('')}</div>`;
const scopeBar = () => `<div class="callout" style="margin-bottom:12px">${icon('lock')}<div>You see people in <b>${ME.catchment}</b> only (${ME.villages.join(', ')}), as on your phone. Phone numbers are hidden: your user group does not have <i>View phone number</i>. <a href="#" onclick="ME.phonePerm=!ME.phonePerm;render();return false">Demo: ${ME.phonePerm ? 'remove' : 'give'} that permission</a></div></div>`;

route('app', (a) => {
  const v = a[0] || 'search';
  if (v === 'subject') { const nm = decodeURIComponent(a[1] || PEOPLE[0][0]); return layout('app', '', PEOPLE.some((x) => x[0] === nm) ? subjectDash(nm) : errorPanel(nm)); }
  if (v === 'register' || v === 'visit' || v === 'exit') { WHO = a[1] ? decodeURIComponent(a[1]) : ''; return layout('app', '', formWizard(v === 'register' ? 'register' : v)); }
  if (v === 'approvals') return layout('app', '', approvalsPage());
  if (v === 'attendance') return layout('app', '', attendancePage());
  return layout('app', '', deaCrumb('Find a person') + `<div class="page-h"><div><h1>Find a person</h1></div></div>` + deaTabs('search') +
    improved(['Search All across names, IDs, phone numbers and answers [In-product]', 'New: each result says where Search All matched (name, ID, phone or which answer) [avni-webapp#1850, avni-product#1917, ops#265]', 'Filter by program and village; exited enrolments are tagged “Exited” [avni-webapp#1797, avni-webapp#1843]', 'Every column sorts; age sorts as a number [avni-product#1917, avni-webapp#1397]', 'Only people in your catchment, and phone numbers only with a permission, same as the phone. Needs a server change: web search does not filter by catchment today [avni-product#1854, ops#264]', 'Works at phone width [Notion: Webapp Responsive on Mobile]']) + scopeBar() +
    `<div class="dea-search"><aside class="card"><h3>Filters</h3>${field({ k: 'st', l: 'Subject type', type: 'select', opts: ['Individual', 'Household'] })}${field({ k: 'prg', l: 'Program', type: 'select', opts: ['Any', 'Pregnancy', 'Child', 'Not enrolled'] })}${field({ k: 'vil', l: 'Village', type: 'select', opts: ['Any', ...ME.villages] })}${field({ k: 'gen', l: 'Gender', type: 'select', opts: ['Any', 'Female', 'Male'] })}${field({ k: 'reg', l: 'Registered after', type: 'date' })}<label class="row small" style="margin:4px 0 12px"><input type="checkbox" id="exi" checked> Include exited enrolments</label><button class="btn ghost sm" id="reset">Reset filters</button></aside>
     <div><label class="ask" style="max-width:none;margin:0 0 10px">${icon('search')}<input id="sq" placeholder="Search All: name, ID, phone or any answer (try “Mokhada PHC” or “Hari”)"></label><div id="sres"></div></div></div>`);
}, (a) => {
  const v = a[0] || 'search';
  if (v === 'register' || v === 'visit' || v === 'exit') return wireWizard(v);
  if (v === 'approvals') return wireApprovals();
  if (v === 'attendance') return wireAttendance();
  if (v === 'subject') return $$('[data-dt]').forEach((b) => b.onclick = () => { $$('[data-dt]').forEach((x) => x.classList.toggle('on', x === b)); $$('[data-dp]').forEach((p) => p.hidden = p.dataset.dp !== b.dataset.dt); });
  let sort = 0, dir = 1;
  const draw = () => {
    const q = $('#sq').value.trim().toLowerCase(), stp = $('#f-st').value, vil = $('#f-vil').value, prg = $('#f-prg').value, gen = $('#f-gen').value, reg = $('#f-reg').value, ex = $('#exi').checked;
    let r = PEOPLE.filter((p) => stp === 'Individual' && ME.villages.includes(p[3])).map((p) => {
      if (!q) return [p, ''];
      if (p[0].toLowerCase().includes(q)) return [p, 'Name'];
      if (p[6].includes(q)) return [p, 'ID'];
      if (q.replace(/\D/g, '').length >= 4 && p[7].includes(q.replace(/\D/g, ''))) return [p, 'Phone number'];
      const hit = Object.entries(p[8]).find(([, ans]) => ans.toLowerCase().includes(q)); return hit ? [p, `${hit[0]}: “${hit[1]}”`] : null;
    }).filter(Boolean).filter(([p]) => (vil === 'Any' || p[3] === vil) && (prg === 'Any' || (prg === 'Not enrolled' ? p[4] === '—' : p[4] === prg)) && (gen === 'Any' || p[1] === gen) && (!reg || p[9] >= reg) && (ex || !p[10]));
    const key = [(p) => p[0], (p) => p[1], (p) => p[2], (p) => p[3], (p) => p[4], (p) => p[9]][sort];
    r.sort((x, y) => (typeof key(x[0]) === 'number' ? key(x[0]) - key(y[0]) : String(key(x[0])).localeCompare(String(key(y[0])))) * dir);
    const hl = (s) => q ? String(s).replace(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>') : s;
    const cols = ['Name', 'Gender', 'Age', 'Village', 'Program', 'Registered'];
    $('#sres').innerHTML = `<p class="small muted" style="margin:0 0 6px">${r.length} ${r.length === 1 ? 'person' : 'people'}${q ? ` matching “${esc(q)}”` : ''}</p>` + (r.length ? `<div class="table-wrap"><table class="tbl"><thead><tr>${cols.map((c, i) => `<th><button data-so="${i}">${c}${sort === i ? (dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}<th>Phone</th><th>Next</th><th><span class="sr">Select</span></th></tr></thead><tbody>${r.map(([p, m]) => `<tr data-p="${p[0]}"><td><b>${hl(p[0])}</b><div class="matched">ID ${hl(p[6])}${m && m !== 'Name' ? ` · Matched in <b>${hl(m)}</b>` : ''}</div></td><td>${p[1]}</td><td>${p[2]} yr</td><td>${p[3]}</td><td>${p[4] === '—' ? '<span class="muted">—</span>' : `${p[4]}${p[10] ? ' <span class="tag">Exited</span>' : ''}`}</td><td class="small">${new Date(p[9]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td><td class="small">${maskPhone(p[7])}</td><td>${p[5] ? `<span class="tag ${p[5].includes('overdue') ? 'bad' : 'info'}">${p[5]}</span>` : ''}</td><td><input type="checkbox" data-pick="${p[0]}" aria-label="Select ${p[0]}"></td></tr>`).join('')}</tbody></table><div class="listbar" style="border-top:1px solid var(--line)"><span class="small muted" id="pkn">Tick people to print their cards</span><button class="btn sm" id="prn" disabled>Print selected</button>${why('FD#7048')}</div></div>`
      : !PEOPLE.length ? emptyState({ ic: 'users', title: 'No one registered yet', text: `People registered on phones in ${ME.catchment} appear here after their phones sync. You can also register someone here, or upload many from a CSV.`, actions: `<a class="btn" href="#/admin/upload">Upload from CSV</a><a class="btn primary" href="#/app/register">${icon('plus')}Register a person</a>` })
      : (() => {
        const why0 = [stp !== 'Individual' && `No ${stp.toLowerCase()}s are registered in ${ME.catchment} yet.`, q && `Nothing matches “${esc(q)}” in names, IDs, phone numbers or answers.`, vil !== 'Any' && `Village is set to ${vil}.`, prg !== 'Any' && `Program is set to ${prg}.`, gen !== 'Any' && `Gender is set to ${gen}.`, reg && `Registered after ${reg}.`, `Only people in your catchment (${ME.catchment}) are searched.`].filter(Boolean);
        const pre = q.slice(0, 3), sim = q.length >= 3 ? PEOPLE.filter((p) => p[0].toLowerCase().split(' ').some((w) => w.startsWith(pre) || (w.length > 3 && pre.startsWith(w.slice(0, 3))))).slice(0, 3) : [];
        return `<div class="empty card" style="text-align:left">${icon('search')}<h3>No one found</h3><p class="small muted" style="margin:0 0 6px">Why: ${why('FD#7788')}</p><ul class="small" style="margin:0 0 10px;padding-left:18px">${why0.map((x) => `<li>${x}</li>`).join('')}</ul>
          ${sim.length ? `<p class="small" style="margin:0 0 10px">Did you mean: ${sim.map((p) => `<a href="#/app/subject/${encodeURIComponent(p[0])}">${p[0]}</a> (${p[3]})`).join(', ')}? ${why('FD#7330')}</p>` : ''}
          <div class="row"><button class="btn" id="clr0">Clear search and filters</button><button class="btn primary" onclick="go('#/app/register')">${icon('plus')}Register a new person</button></div></div>`; })());
    const c0 = $('#clr0'); if (c0) c0.onclick = () => $('#reset').click();
    $$('[data-p]').forEach((tr) => tr.onclick = (e) => { if (e.target.matches('input')) return; go(`#/app/subject/${encodeURIComponent(tr.dataset.p)}`); });
    $$('[data-pick]').forEach((c) => c.onchange = () => { const n = $$('[data-pick]:checked').length; $('#pkn').textContent = n ? `${n} selected` : 'Tick people to print their cards'; $('#prn').disabled = !n; });
    const pr = $('#prn'); if (pr) pr.onclick = () => toast(`Printing ${$$('[data-pick]:checked').length} cards`);
    $$('[data-so]').forEach((b) => b.onclick = () => { const i = +b.dataset.so; dir = sort === i ? -dir : 1; sort = i; draw(); });
  };
  $('#sq').oninput = draw; ['st', 'vil', 'prg', 'gen', 'reg'].forEach((k) => $('#f-' + k).onchange = draw); $('#exi').onchange = draw;
  $('#reset').onclick = () => { $('#f-st').value = 'Individual'; ['vil', 'prg', 'gen'].forEach((k) => $('#f-' + k).value = 'Any'); $('#f-reg').value = ''; $('#sq').value = ''; $('#exi').checked = true; draw(); };
  draw();
});

/* ---------- subject dashboard ---------- */
function subjectDash(name) {
  const p = PEOPLE.find((x) => x[0] === name) || PEOPLE[0], exited = !!p[10];
  const visits = [['ANC 2', 'Overdue since 28 Nov', 'bad'], ['ANC 3', 'Due 12 Dec', 'info']];
  const done = [['ANC 2 (unplanned)', '1 Dec 2026', 'Sunita Bhoir', 'Waiting for approval'], ['ANC 1', '30 Oct 2026', 'Sunita Bhoir', 'Approved'], ['Pregnancy Enrolment', '2 Oct 2026', 'Sunita Bhoir', 'Approved']];
  const cancelled = [['ANC 2', '28 Nov 2026', 'Woman not at home (went to her mother’s village)']];
  return deaCrumb('<a href="#/app/search">Find a person</a>', p[0]) +
    `<div class="card" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><span style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--leaf);color:var(--forest);font-weight:600;font-size:18px">${p[0].split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
      <div style="flex:1;min-width:220px"><h1 style="margin:0;font-size:20px;font-weight:600">${p[0]}</h1><p class="muted small" style="margin:2px 0 0">${p[1]} · ${p[2]} years · ${p[3]}, Mokhada · ID ${p[6]} · ${maskPhone(p[7])}</p><p class="small muted" style="margin:4px 0 0">Last changed on Sunita Bhoir’s phone, 1 Dec 18:20 · synced 1 Dec 19:02 ${why('FD#8588, FD#8458')}</p></div>
      <button class="thumb" onclick="viewPhoto('${esc(p[0])}', 'Profile picture')" title="Open profile picture">${typeof photo === 'function' ? photo(2) : ''}</button>
      <button class="btn" onclick="toast('Opened in edit mode')">Edit profile</button>${exited ? '' : `<button class="btn primary" onclick="go('#/app/visit/${encodeURIComponent(p[0])}')">${icon('plus')}New program visit</button>`}</div>` +
    improved(['Breadcrumb and app bar always visible above the profile, never under the top bar [avni-webapp#1855, avni-webapp#1824]', 'An exited program shows its exit date and reason; Edit exit keeps the original date [avni-webapp#1825]', 'Undo exit [In-product]', 'Each completed visit shows its approval level, so the filler knows what is pending [ops#304]', 'Phone number masked without the permission [ops#264]']) +
    `<div class="tabsbar">${['Profile', 'General', 'Programs'].map((t, i) => `<button data-dt="${t}" class="${i === 2 ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div data-dp="Profile" hidden><div class="card"><dl class="kv"><dt>First name</dt><dd>${p[0].split(' ')[0]}</dd><dt>Last name</dt><dd>${p[0].split(' ').pop()}</dd><dt>Age</dt><dd>${p[2]} years</dd><dt>Gender</dt><dd>${p[1]}</dd><dt>Address</dt><dd>${p[3]}, Khodala, Mokhada, Palghar</dd><dt>Phone</dt><dd>${maskPhone(p[7])}</dd><dt>Registration date</dt><dd>${p[9]}</dd></dl></div></div>
    <div data-dp="General" hidden><div class="card empty">${icon('cal')}<h3>No general visits</h3><p class="muted">Visits outside a program show here.</p></div></div>
    <div data-dp="Programs"><div class="card">${p[4] === '—' ? `<div class="row" style="justify-content:space-between"><h3 style="margin:0">Not enrolled in any program</h3><button class="btn primary" onclick="go('#/app/visit/${encodeURIComponent(p[0])}')">Enrol in program</button></div>` :
      `<div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3 style="margin:0">${p[4]} ${exited ? '<span class="tag">Exited</span>' : '<span class="tag ok">Active</span>'}</h3><p class="small muted" style="margin:2px 0 0">Enrolled 2 Mar 2026${exited ? '' : ' · LMP 15 Aug 2026 · 15 weeks'}</p></div>${exited ? '' : `<button class="btn sm" onclick="go('#/app/exit/${encodeURIComponent(p[0])}')">Exit program</button>`}</div>
      ${exited ? `<div class="callout" style="margin-top:12px"><div><b>Exited on 30 Nov 2026</b> · Reason: Delivery · by Sunita Bhoir<br><span class="small">Exit form: Delivery date 28 Nov 2026, Place: Mokhada PHC, Outcome: Live birth</span></div><div style="margin-left:auto" class="row"><button class="btn sm" onclick="go('#/app/exit/${encodeURIComponent(p[0])}')">Edit exit</button><button class="btn sm ghost" onclick="toast('Exit undone. Program is active again.')">Undo exit</button></div></div>` :
      `<h4 class="small muted" style="margin:16px 0 6px">PLANNED VISITS</h4><div class="stack">${visits.map((v) => `<div class="visit"><b style="flex:1">${v[0]}</b><span class="tag ${v[2]}">${v[1]}</span><button class="btn sm primary" onclick="go('#/app/visit/${encodeURIComponent(p[0])}')">Do visit</button><button class="btn sm ghost" onclick="toast('Visit cancelled', () => toast('Visit restored'))">Cancel visit</button></div>`).join('')}</div>`}
      <h4 class="small muted" style="margin:16px 0 6px">COMPLETED VISITS <span class="small" style="text-transform:none;letter-spacing:0">newest first</span> ${why('FD#8040')}</h4><div class="stack">${done.map((v) => `<div class="visit"><b style="flex:1">${v[0]}</b><span class="when">${v[1]} · ${v[2]}</span><span class="tag ${v[3] === 'Approved' ? 'ok' : 'warn'}">${v[3]}</span><button class="btn sm ghost" onclick="toast('Opened ${v[0]}')">View</button></div>`).join('')}</div>
      <h4 class="small muted" style="margin:16px 0 6px">CANCELLED VISITS ${why('FD#8040, FD#7135')}</h4><div class="stack">${cancelled.map((v) => `<div class="visit"><b style="flex:1">${v[0]}</b><span class="when">${v[1]} · Reason: ${v[2]}</span></div>`).join('')}</div>`}</div></div>`;
}

/* ---------- forms: Previous / Next, summary, Save; same rules as the phone ---------- */
const WZ = { page: 0, vals: {} };
const FACILITIES = ['Not referred', 'Mokhada PHC', 'Mokhada RH', 'Jawhar SDH', 'Jawhar PHC', 'Khodala PHC', 'Kurlod SC', 'Bhovadi SC', 'Vikramgad RH', 'Talasari PHC', 'Dahanu SDH', 'Wada RH', 'Palghar DH', 'Nashik CH', 'Thane CH', 'Mumbai JJ', 'Mumbai KEM', 'Asha Kiran Hospital', 'Sadhana Hospital', 'Mission Hospital Jawhar', 'Mobile Medical Unit 1', 'Mobile Medical Unit 2', 'Anganwadi Bhovadi', 'Anganwadi Kurlod', 'Anganwadi Khodala'];
const WPAGES = {
  register: { title: 'Individual Registration', pages: [['Basic details', [{ k: 'fn', l: 'First name', req: true }, { k: 'ln', l: 'Last name', req: true }, { k: 'dob', l: 'Date of birth', req: true, type: 'date' }, { k: 'g', l: 'Gender', type: 'select', opts: ['', 'Female', 'Male', 'Other'], req: true }]], ['Address and photo', [{ k: 'vil', l: 'Village', type: 'select', opts: ['', ...ME.villages], req: true }, { k: 'ph', l: 'Phone number', hint: '10 digits' }, { k: 'pic', l: 'Photo of ID proof', type: 'image', req: true }]]] },
  visit: { title: 'ANC Visit', pages: [['Pregnancy details', [{ k: 'vd', l: 'Visit date', type: 'date', req: true, v0: new Date().toISOString().slice(0, 10), hint: 'Change it when entering a paper form from an earlier day' }, { k: 'lmp', l: 'Last menstrual period', type: 'date', req: true }, { k: 'conf', l: 'Date of pregnancy confirmation', type: 'date', req: true }]], ['Vitals', [{ k: 'wt', l: 'Weight (kg)', type: 'number', req: true }, { k: 'sys', l: 'Systolic BP', type: 'number' }, { k: 'dia', l: 'Diastolic BP', type: 'number' }, { k: 'mcp', l: 'Photo of MCP card', type: 'image', req: true }]], ['Referral', [{ k: 'ref', l: 'Referred to', list: FACILITIES, hint: `Type to search ${FACILITIES.length} places` }, { k: 'hbscan', l: 'Hb from the camera scan', type: 'phoneonly' }]]] },
  exit: { title: 'Pregnancy Exit', pages: [['Exit', [{ k: 'exd', l: 'Exit date', type: 'date', req: true, v0: '2026-11-30' }, { k: 'exr', l: 'Reason', type: 'select', opts: ['Delivery', 'Abortion', 'Migrated', 'Death'], req: true, v0: 'Delivery' }]]] },
};
/* limits come from the form designer (Create App › Forms › ANC Visit), so web data entry enforces exactly what the designer shows */
function limit(name, v) { if (!v) return ''; const e = (typeof FORMQ !== 'undefined' ? FORMQ['ANC Visit'] : []).flatMap((p) => p.els).find((x) => x.n === name); return e && e.lo != null && (+v < e.lo || +v > e.hi) ? `${name} must be between ${e.lo} and ${e.hi}${e.unit ? ' ' + e.unit : ''}` : ''; }
let WHO = '';
const WCHECK = {
  dob: (v) => v && new Date(v) > new Date() ? 'Date of birth cannot be in the future' : v && (new Date() - new Date(v)) / 3.15576e10 > 110 ? 'That makes the person older than 110. Check the year.' : '',
  vd: (v, all) => v && new Date(v) > new Date() ? 'Visit date cannot be in the future' : v && all.lmp && v < all.lmp ? 'Visit date cannot be before the LMP' : '',
  ph: (v) => v && !/^\d{10}$/.test(v) ? 'Enter a 10-digit mobile number' : '',
  lmp: (v) => { if (!v) return ''; const d = (new Date() - new Date(v)) / 864e5; return d < 0 ? 'LMP cannot be in the future' : d > 294 ? 'LMP must be within the last 294 days (42 weeks)' : ''; },
  conf: (v, all) => v && all.lmp && v < all.lmp ? 'Date of pregnancy confirmation cannot be before LMP' : v && new Date(v) > new Date() ? 'Cannot be in the future' : '',
  wt: (v) => limit('Weight', v), sys: (v) => limit('Systolic BP', v),
  dia: (v, all) => limit('Diastolic BP', v) || (v && all.sys && +v >= +all.sys ? 'Diastolic must be less than systolic' : ''),
  exd: (v) => v && new Date(v) > new Date() ? 'Exit date cannot be in the future' : '',
};
function wfield(f) {
  if (f.type === 'phoneonly') return `<div class="field" style="grid-column:1/-1"><label>${f.l}</label>${note('phoneOnly')}</div>`;
  if (f.list) return `<div class="field"><label for="f-${f.k}">${f.l}</label><input class="input" id="f-${f.k}" data-k="${f.k}" list="dl-${f.k}" value="${esc(WZ.vals[f.k] || '')}" placeholder="Start typing" autocomplete="off"><datalist id="dl-${f.k}">${f.list.map((o) => `<option value="${esc(o)}">`).join('')}</datalist><span class="hint">${f.hint || ''}</span><div class="err" id="e-${f.k}" hidden></div></div>`;
  if (f.type !== 'image') return field({ ...f, v: WZ.vals[f.k] });
  const has = WZ.vals[f.k];
  return `<div class="field" style="grid-column:1/-1"><label>${f.l}${f.req ? ' <span style="color:var(--clay)">*</span>' : ''}</label><div class="row">${has ? `<span class="ph" style="width:120px;display:block">${typeof photo === 'function' ? photo(3) : ''}</span><span class="small">${has}</span><button type="button" class="btn sm ghost" data-img="${f.k}" data-clear="1">Remove</button>` : `<button type="button" class="btn" data-img="${f.k}">${icon('upload')}Choose photo</button><span class="small muted">JPG or PNG, up to 5 MB. Same question as on the phone.</span>`}</div><div class="err" id="e-${f.k}" hidden></div></div>`;
}
function formWizard(kind) {
  const W = WPAGES[kind];
  return deaCrumb('<a href="#/app/search">Find a person</a>', kind === 'register' ? W.title : `<a href="#/app/subject/${encodeURIComponent(WHO || PEOPLE[0][0])}">${esc(WHO || PEOPLE[0][0])}</a>`, ...(kind === 'register' ? [] : [W.title])) +
    `<div class="page-h"><div><h1>${W.title}</h1><p id="wsub"></p></div><div class="actions"><button class="btn ghost" onclick="history.back()">Cancel</button></div></div>` +
    improved(['Same pages, rules and checks as the phone, so data entered on the web follows the same logic [Notion: Durga India DEA, ops#261]', 'Wrong values are flagged while typing, not after Save fails [Notion: Goonj demand flows]', 'Image questions show an upload control; a missing mandatory photo is named instead of silently blocking Next [avni-webapp#1801, avni-webapp#1658]', kind === 'exit' ? 'Editing an exit keeps the date already saved [avni-webapp#1825]' : 'Visits go into the approval queue after Save [ops#304]']) +
    (kind === 'register' ? '' : personStrip(WHO || PEOPLE[0][0])) + `<div class="card wz-card"><ol class="wz-steps" id="wst"></ol><div id="wbody"></div><div id="wblock"></div><div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn" id="wprev">‹ Previous</button><button class="btn primary" id="wnext">Next ›</button></div></div>`;
}
function wireWizard(kind) {
  const W = WPAGES[kind], n = W.pages.length; WZ.page = 0; WZ.vals = {};
  const all = W.pages.flatMap(([, fs]) => fs); all.forEach((f) => { if (f.v0) WZ.vals[f.k] = f.v0; });
  const errOf = (f) => { const v = WZ.vals[f.k] || ''; return (f.req && !v) ? (f.type === 'image' ? `Add “${f.l}”` : `${f.l} is required`) : (WCHECK[f.k] ? WCHECK[f.k](v, WZ.vals) : ''); };
  const draw = () => {
    $('#wst').innerHTML = [...W.pages.map((p) => p[0]), 'Review and save'].map((t, i) => `<li class="${i === WZ.page ? 'on' : i < WZ.page ? 'done' : ''}" ${i === WZ.page ? 'aria-current="step"' : ''}><span>${i < WZ.page ? '✓' : i + 1}</span>${t}</li>`).join('');
    $('#wsub').textContent = WZ.page < n ? `Step ${WZ.page + 1} of ${n + 1}: ${W.pages[WZ.page][0]}` : `Step ${n + 1} of ${n + 1}: Review and save`;
    $('#wprev').disabled = WZ.page === 0; $('#wblock').innerHTML = '';
    if (WZ.page < n) {
      $('#wbody').innerHTML = `<h3>${W.pages[WZ.page][0]}</h3><div class="formgrid">${W.pages[WZ.page][1].map(wfield).join('')}</div>`;
      $$('#wbody [data-k]').forEach((el) => { const f = all.find((x) => x.k === el.dataset.k); const show = () => { const m = el.value ? (WCHECK[f.k] ? WCHECK[f.k](el.value, WZ.vals) : '') : ''; const e = $(`#e-${f.k}`); e.hidden = !m; e.innerHTML = m ? `${icon('alert')}${m}` : ''; el.classList.toggle('bad', !!m); };
        el.oninput = el.onchange = () => { WZ.vals[f.k] = el.value; show(); }; if (el.value) show(); });
      $$('#wbody [data-img]').forEach((b) => b.onclick = () => { WZ.vals[b.dataset.img] = b.dataset.clear ? '' : 'mcp-card.jpg · 1.2 MB'; draw(); });
      $('#wnext').textContent = 'Next ›';
    } else {
      const bad = W.pages.flatMap(([pn, fs], pi) => fs.map((f) => [pi, pn, f, errOf(f)])).filter((x) => x[3]);
      const who0 = kind === 'register' ? 'the new person' : (WHO || PEOPLE[0][0]);
      const next = `<div class="wz-next"><b>When you save</b>${kind === 'visit' ? note('pending', approverOf()) : ''}${kind === 'register' ? `<p class="dea-note">${icon('users')}<span>The person appears in Find a person straight away.</span></p>` : ''}${note('phoneSync', kind === 'register' ? 'The ASHA for that village' : ashaOf(who0))}</div>`;
      $('#wbody').innerHTML = `<h3>Review and save</h3>${next}${bad.length ? `<div class="callout bad">${icon('alert')}<div><b>${bad.length} thing${bad.length > 1 ? 's' : ''} to fix before saving</b><ul style="margin:6px 0 0;padding-left:18px">${bad.map((b) => `<li>${b[3]} · <a href="#" data-goto="${b[0]}">${b[1]}</a></li>`).join('')}</ul></div></div>` : `<div class="callout ok">${icon('ok')}<div>All checks passed.${kind === 'visit' ? ' After saving, this visit goes to Level 1 review.' : ''}</div></div>`}
        <dl class="kv" style="margin-top:12px">${all.map((f) => `<dt>${f.l}</dt><dd>${esc(WZ.vals[f.k] || '—')}</dd>`).join('')}</dl>`;
      $$('[data-goto]').forEach((x) => x.onclick = (e) => { e.preventDefault(); WZ.page = +x.dataset.goto; draw(); });
      $('#wnext').textContent = 'Save'; $('#wnext').disabled = bad.length > 0;
    }
  };
  $('#wprev').onclick = () => { WZ.page--; $('#wnext').disabled = false; draw(); };
  $('#wnext').onclick = () => {
    if (WZ.page < n) {
      const bad = W.pages[WZ.page][1].map((f) => [f, errOf(f)]).filter(([f, e]) => e && (f.req || WZ.vals[f.k]));
      if (bad.length) { $('#wblock').innerHTML = `<div class="callout bad" style="margin-top:8px">${icon('alert')}<div><b>Next is waiting for:</b> ${bad.map(([, e]) => e).join('; ')}</div></div>`; bad.forEach(([f]) => { const e = $(`#e-${f.k}`); if (e) { e.hidden = false; e.innerHTML = `${icon('alert')}${errOf(f)}`; } }); return; }
      WZ.page++; draw();
    } else {
      let who = WHO || PEOPLE[0][0];
      if (kind === 'register') { who = `${WZ.vals.fn} ${WZ.vals.ln}`.trim(); const age = Math.floor((new Date() - new Date(WZ.vals.dob)) / 3.15576e10); PEOPLE.unshift([who, WZ.vals.g, age, WZ.vals.vil, '—', '', String(1110 + PEOPLE.length), WZ.vals.ph || '', {}, new Date().toISOString().slice(0, 10)]); }
      toast(`${W.title} saved for ${who}. ${kind === 'visit' ? `Waiting for ${approverOf()} to approve. ` : ''}${kind === 'register' ? 'The ASHA for that village gets it' : `${ashaOf(who)}’s phone gets it`} at the next sync.`); go(`#/app/subject/${encodeURIComponent(who)}`);
    }
  };
  draw();
}

/* ---------- Approvals: two levels, coded rejection reasons ---------- */
const APPROVALS = [
  { id: 1, who: 'Sapna Hari Budhar', form: 'ANC Visit', by: 'Sunita Bhoir', on: '1 Dec', level: 1, ans: [['Weight', '48 kg'], ['BP', '150/96'], ['Danger signs', 'Severe headache']] },
  { id: 2, who: 'Sunanda Pardhi', form: 'Pregnancy Enrolment', by: 'Savita Pardhi', on: '1 Dec', level: 1, ans: [['LMP', '20 Sep 2026'], ['First pregnancy?', 'Yes']] },
  { id: 3, who: 'Meena Ravi Wagh', form: 'ANC Visit', by: 'Sunita Bhoir', on: '30 Nov', level: 2, ans: [['Weight', '52 kg'], ['BP', '118/76']] },
  { id: 4, who: 'Lakshmi Gavit', form: 'Individual Registration', by: 'Kavita Dhodi', on: '28 Nov', level: 2, ans: [['Age', '22'], ['Village', 'Khodala']] },
  { id: 5, who: 'Geeta Thakare', form: 'ANC Visit', by: 'Meena Wagh', on: '2 Dec', level: 1, ans: [['Weight', '50 kg'], ['BP', '120/80']] },
];
const REASONS = ['Wrong person', 'Values look wrong', 'Photo missing or unclear', 'Duplicate entry', 'Other'];
let APSEL = 1;
function approvalsPage() {
  return deaCrumb('Approvals') + `<div class="page-h"><div><h1>Approvals</h1><p>You are <b>${ME.group}</b>: you approve Level 1. Level 2 is the Programme Manager.</p></div></div>` + deaTabs('approvals') +
    improved(['Two-level validation on the web: Level 1 (Supervisor) then Level 2 (Programme Manager); only your level can act [ops#304, ops#213]', 'Rejecting needs a reason from a list, plus an optional note; the filler sees it on the phone [avni-product#1901, ops#279]', 'Answers shown beside the queue, so you approve without opening each form; undo after approve or reject', 'You cannot approve your own entry; Approve is disabled while a rejection reason is picked; high values are flagged before approving [Notion: Restrictions in the Approval Flow, Client audit]', 'An empty queue says why it is empty [FD#8446]', 'Needs server: the server has one approval level today (Pending, Approved, Rejected), so Level 2 is a platform change']) +
    `<div class="fd"><div class="table-wrap"><div class="listbar">${['Level 1 (you)', 'Level 2', 'Sent back'].map((l, i) => `<button class="chip ${i ? '' : 'on'}" data-lv="${i + 1}">${l} <span class="small muted" id="lvc${i + 1}"></span></button>`).join('')}</div><table class="tbl"><thead><tr><th>Person</th><th>Form</th><th>Filled by</th><th>On</th></tr></thead><tbody id="aplist"></tbody></table></div><aside class="card" id="apd"></aside></div>`;
}
function wireApprovals() {
  let lv = 1;
  const inLv = (x) => lv === 3 ? x.rej : !x.rej && x.level === lv;
  const draw = () => {
    [1, 2, 3].forEach((l) => $('#lvc' + l).textContent = APPROVALS.filter((x) => l === 3 ? x.rej : !x.rej && x.level === l).length);
    const rows = APPROVALS.filter(inLv); if (!rows.some((x) => x.id === APSEL)) APSEL = rows[0] && rows[0].id;
    $('#aplist').innerHTML = rows.map((x) => `<tr data-ap="${x.id}" style="${x.id === APSEL ? 'background:var(--leaf)' : ''}"><td><b>${x.who}</b></td><td>${x.form}</td><td>${x.by}</td><td>${x.on}</td></tr>`).join('') || `<tr><td colspan="4"><b>Nothing waiting here.</b><div class="small muted">Approval is on for: ${Object.entries(ORGSET.approvalForms || {}).filter(([, on]) => on).map(([f]) => f).join(', ') || 'no forms'}. Your group (${ME.group}) approves Level 1. Entries appear after the filler’s phone syncs. ${why('FD#8446')}</div></td></tr>`;
    $$('[data-ap]').forEach((tr) => tr.onclick = () => { APSEL = +tr.dataset.ap; draw(); });
    const x = APPROVALS.find((y) => y.id === APSEL);
    $('#apd').innerHTML = !x ? emptyState({ ic: lv === 3 ? 'undo' : 'check', title: lv === 3 ? 'Nothing sent back' : APPROVALS.length ? 'Nothing at this level' : 'Nothing waiting for approval', text: lv === 3 ? 'Entries you reject go back to the person who filled them and show here until they are fixed.' : 'Entries from forms with approval turned on show here after the filler’s phone syncs.', actions: `<a class="btn" href="#/admin/organisationDetails">Choose which forms need approval</a>` }) : `<h3>${x.form}</h3><p class="small muted" style="margin-top:-6px">${x.who} · by ${x.by} on ${x.on}</p><dl class="kv" style="grid-template-columns:120px 1fr">${x.ans.map(([q, v]) => `<dt>${q}</dt><dd>${v}</dd>`).join('')}</dl>
      ${x.ans.some(([q, v]) => q === 'BP' && +v.split('/')[0] >= 140) ? `<div class="callout warn" style="margin-top:10px">${icon('alert')}<div>BP ${x.ans.find(([q]) => q === 'BP')[1]} is high${x.ans.some(([q, v]) => q === 'Danger signs' && v !== 'None') ? ' and a danger sign is recorded' : ''}. Check that a referral was made before approving. ${why('Client audit')}</div></div>` : ''}
      ${x.by === ME.name && !x.rej ? `<div class="callout" style="margin-top:12px">${icon('lock')}<div><b>You filled this entry.</b> Another supervisor must approve it. No one can approve their own entry. ${why('Notion: Restrictions in the Approval Flow')}</div></div>` : x.rej ? `<div class="callout bad" style="margin-top:12px"><div><b>Sent back:</b> ${x.rej}</div></div>` : x.level === 1 ? `<hr class="soft">${field({ k: 'rr', l: 'If rejecting: reason', type: 'select', opts: ['', ...REASONS] })}${field({ k: 'rn', l: 'Note to the filler (optional)', type: 'textarea' })}<div class="row"><button class="btn primary" id="apok">${icon('ok')}Approve → Level 2</button><button class="btn danger" id="apno">Reject</button></div>` : `<div class="callout" style="margin-top:12px">${icon('lock')}<div>Waiting for Level 2 (Programme Manager). You can view but not act.</div></div>`}`;
    const rr = $('#f-rr'); if (rr) rr.onchange = () => { $('#apok').disabled = !!rr.value; $('#apok').title = rr.value ? 'A rejection reason is picked. Clear it to approve.' : ''; };
    if ($('#apok')) $('#apok').onclick = () => { x.level = 2; toast(`Approved: ${x.form}, ${x.who}. Now at Level 2.`, () => { x.level = 1; draw(); }); draw(); };
    if ($('#apno')) $('#apno').onclick = () => { const r = $('#f-rr').value; if (!r) { $('#e-rr').hidden = false; $('#e-rr').innerHTML = `${icon('alert')}Pick a reason so ${x.by} knows what to fix`; return; } x.rej = r + ($('#f-rn').value ? ` · “${esc($('#f-rn').value)}”` : ''); toast(`Sent back to ${x.by}`, () => { delete x.rej; draw(); }); draw(); };
  };
  $$('[data-lv]').forEach((c) => c.onclick = () => { lv = +c.dataset.lv; $$('[data-lv]').forEach((y) => y.classList.toggle('on', y === c)); draw(); });
  draw();
}

/* ---------- Attendance for a class or cohort session ---------- */
const FIRST = ['Aarti', 'Babu', 'Chetan', 'Durga', 'Esha', 'Ganesh', 'Komal', 'Lata', 'Manoj', 'Nikita', 'Om', 'Pooja', 'Rahul', 'Sakshi', 'Tanvi', 'Uday', 'Vaishnavi', 'Yash'];
const LAST = ['Bhoir', 'Dhodi', 'Wagh', 'Gavit', 'Pardhi', 'Valvi'];
const STUDENTS = FIRST.flatMap((f, i) => i < 16 ? [[`${f} ${LAST[i % 6]}`, i === 5 ? '2026-11-25' : i === 6 ? '2026-12-02' : '2026-06-10'], ...(i < 16 ? [[`${f} ${LAST[(i + 3) % 6]}`, '2026-06-12']] : [])] : []).sort((x, y) => x[0].localeCompare(y[0]));
const ABSENCE = ['Sick', 'Family work', 'Migrated for work', 'Festival', 'Other'];
const ATT = { saved: { '2026-11-27': 31 }, cancelled: { '2026-11-20': 'Holiday (marked by mistake)' }, as: 'Teacher' };
const daysBack = (d) => Math.floor((new Date(new Date().toISOString().slice(0, 10)) - new Date(d)) / 864e5);
function attendancePage() {
  return deaCrumb('Attendance') + `<div class="page-h"><div><h1>Attendance</h1><p>Class 4, Bhovadi school · ${STUDENTS.length} students</p></div></div>` + deaTabs('attendance') +
    improved(['Only students registered on or before the session date are listed [Notion: Gubbachi attendance]', 'Reason for absence is required or optional as set in Admin › Organisation Details, not on this screen; “Other” needs at least 3 letters [avni-webapp#1794, Client audit]', 'How far back you can mark depends on your user group (e.g. Teacher 7 days), set by the admin [FD#7175, FD#8661]', 'A cancelled session can be undone [FD#7729]', 'All students listed A–Z with a search box, never a forced search mode for big classes [FD#7602, FD#7606]', 'Future dates are blocked; saving the same session twice warns first [Client audit]']) +
    `<div class="card"><div class="row" style="flex-wrap:wrap;align-items:flex-end;gap:16px">${field({ k: 'sd', l: 'Session date', type: 'date', v: '2026-11-28' })}<div class="field"><label>Demo: marking as</label><select class="input" id="aas">${Object.keys(ORGSET.backdate).map((g) => `<option ${g === ATT.as ? 'selected' : ''}>${g}</option>`).join('')}</select></div><label class="ask" style="flex:1;min-width:200px;margin-bottom:12px">${icon('search')}<input id="aq" placeholder="Search students"></label></div>
     <div id="arule" class="small muted" style="margin:-4px 0 10px"></div><div id="astate"></div>
     <div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="small muted" id="acount"></span><span class="row"><button class="btn sm ghost" id="acan">Cancel this session</button><button class="btn sm" id="allp">Mark all present</button></span></div>
     <div class="table-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Joined</th><th>Present?</th><th>Reason for absence${ORGSET.reasonRequired ? ' <span class="small muted">(required)</span>' : ''}</th></tr></thead><tbody id="alist"></tbody></table></div>
     <div id="aerr"></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="asave">Save attendance</button></div></div>`;
}
function wireAttendance() {
  const st = {};
  const win = () => ORGSET.backdate[ATT.as] ?? 7;
  const dateProblem = (d) => !d ? 'Pick a session date' : daysBack(d) < 0 ? 'Session date cannot be in the future' : daysBack(d) > win() ? `As ${ATT.as} you can mark up to ${win() >= 9999 ? 'any day' : win() + ' days'} back. Ask an admin for older sessions.` : '';
  const draw = () => {
    const d = $('#f-sd').value, q = $('#aq').value.toLowerCase(), dp = dateProblem(d), can = ATT.cancelled[d];
    $('#arule').innerHTML = `As <b>${ATT.as}</b> you can mark ${win() >= 9999 ? 'any past day' : `up to <b>${win()} days</b> back`}. Set in Admin › Organisation Details. ${why('FD#7175, FD#8661')}`;
    $('#astate').innerHTML = dp ? `<div class="callout bad" style="margin-bottom:10px">${icon('alert')}<div>${dp}</div></div>` : can ? `<div class="callout warn" style="margin-bottom:10px">${icon('alert')}<div><b>This session was cancelled</b> (${esc(can)}). <button class="btn sm" id="aundo">Undo cancellation</button> ${why('FD#7729')}</div></div>` : ATT.saved[d] ? `<div class="callout" style="margin-bottom:10px">${icon('ok')}<div>Attendance for this date was already saved (${ATT.saved[d]} students). Saving again replaces it.</div></div>` : '';
    const list = STUDENTS.filter((x) => x[1] <= d);
    const blocked = !!dp || !!can;
    $('#alist').innerHTML = list.filter((x) => x[0].toLowerCase().includes(q)).map(([n, j]) => { st[n] = st[n] || { p: 'Present' }; const v = st[n]; /* everyone starts present; tap the absentees */ return `<tr><td><b>${n}</b></td><td class="small">${j}</td><td><div class="row">${['Present', 'Absent'].map((o) => `<button class="chip ${v.p === o ? 'on' : ''}" data-at="${n}" data-v="${o}" ${blocked ? 'disabled' : ''}>${o}</button>`).join('')}</div></td><td>${v.p === 'Absent' ? `<div class="row"><select class="input" style="width:170px" data-rs="${n}">${['', ...ABSENCE].map((r) => `<option ${r === v.r ? 'selected' : ''}>${r}</option>`).join('')}</select>${v.r === 'Other' ? `<input class="input" data-ro="${n}" placeholder="Reason in words" value="${esc(v.o || '')}" style="width:170px">` : ''}</div>` : '<span class="muted small">—</span>'}</td></tr>`; }).join('');
    if (!STUDENTS.length) $('#alist').innerHTML = `<tr><td colspan="4">${emptyState({ ic: 'users', title: 'No students in this class yet', text: 'Enrol students in the class on the phone or upload them; they appear here from the date they joined.', actions: `<a class="btn" href="#/admin/upload">Upload students</a>` })}</td></tr>`;
    const marked = list.filter((x) => st[x[0]] && st[x[0]].p).length, hidden = STUDENTS.length - list.length;
    $('#acount').textContent = `${marked} of ${list.length} marked · A–Z${hidden ? ` · ${hidden} joined after this date, not listed` : ''}`;
    ['allp', 'asave', 'acan'].forEach((id) => $('#' + id).disabled = blocked);
    $$('[data-at]').forEach((b) => b.onclick = () => { st[b.dataset.at] = { ...(st[b.dataset.at] || {}), p: b.dataset.v }; draw(); });
    $$('[data-rs]').forEach((x) => x.onchange = () => { st[x.dataset.rs].r = x.value; draw(); });
    $$('[data-ro]').forEach((i) => i.oninput = () => { st[i.dataset.ro].o = i.value; });
    const u = $('#aundo'); if (u) u.onclick = () => { const was = ATT.cancelled[d]; delete ATT.cancelled[d]; toast('Cancellation undone. You can mark attendance again.', () => { ATT.cancelled[d] = was; draw(); }); draw(); };
  };
  $('#f-sd').onchange = draw; $('#aq').oninput = draw; $('#aas').onchange = () => { ATT.as = $('#aas').value; draw(); };
  $('#allp').onclick = () => { STUDENTS.filter((x) => x[1] <= $('#f-sd').value).forEach((x) => st[x[0]] = { p: 'Present' }); draw(); };
  $('#acan').onclick = () => { const d = $('#f-sd').value; ATT.cancelled[d] = 'Holiday'; toast('Session cancelled', () => { delete ATT.cancelled[d]; draw(); }); draw(); };
  $('#asave').onclick = () => {
    const d = $('#f-sd').value, list = STUDENTS.filter((x) => x[1] <= d), req = ORGSET.reasonRequired;
    const issues = list.map(([n]) => { const v = st[n] || { p: 'Present' }; return !v.p ? `${n}: not marked` : v.p === 'Absent' && req && !v.r ? `${n}: reason for absence` : v.r === 'Other' && (v.o || '').trim().replace(/[^a-z]/gi, '').length < 3 ? `${n}: write the “Other” reason in words` : ''; }).filter(Boolean);
    $('#aerr').innerHTML = issues.length ? `<div class="callout bad" style="margin-top:10px">${icon('alert')}<div><b>Before saving:</b> ${issues.slice(0, 6).join('; ')}${issues.length > 6 ? ` and ${issues.length - 6} more` : ''}</div></div>` : '';
    if (issues.length) return;
    const doSave = () => { ATT.saved[d] = list.length; toast(`Attendance saved for ${list.length} students`); draw(); };
    if (ATT.saved[d]) dialog(`<div class="dh"><h3>Replace saved attendance?</h3></div><div class="db"><p>Attendance for ${d} was already saved for ${ATT.saved[d]} students. Saving again replaces it.</p></div><div class="df"><button class="btn" onclick="closeDialog()">Keep the saved one</button><button class="btn primary" id="arep">Replace</button></div>`, (dd) => $('#arep', dd).onclick = () => { closeDialog(); doSave(); });
    else doSave();
  };
  draw();
}

/* a plain error page instead of a stack trace; the report carries the details for support */
function errorPanel(nm) {
  return deaCrumb('<a href="#/app/search">Find a person</a>', 'Could not open') + `<div class="card errpanel"><h2>We couldn’t open this profile</h2><p>Your data is safe. This usually means the record was voided, moved out of your catchment, or the link is old.</p>
    <div class="row"><button class="btn primary" onclick="render()">Try again</button><a class="btn" href="#/app/search">Back to search</a><button class="btn ghost" onclick="toast('Report sent to support with: page, org, app version 18.3.0, browser, error details')">Report to support</button></div>
    <details class="small" style="margin-top:12px"><summary class="muted">Details for support</summary><pre class="code">GET /web/individual/… 404 · subjectDashboardSaga · app 18.3.0 · ${esc(nm).slice(0, 40)}</pre></details>
    <p class="small muted" style="margin-top:10px">The app bar and menu stay usable when one screen fails. ${why('FD#7819, FD#8673, avni-webapp#1824')}</p></div>`;
}
/* photo viewer that returns to the profile */
function viewPhoto(who, what) {
  dialog(`<div class="dh"><h3>${esc(what)} · ${esc(who)}</h3><button class="btn ghost sm" onclick="closeDialog()">${icon('x')} Back to profile</button></div><div class="db"><div class="ph" style="aspect-ratio:4/3;max-height:60vh">${typeof photo === 'function' ? photo(2) : ''}</div><p class="small muted">Close returns to the profile, not to search. The picture keeps its size on the page. ${why('FD#7308, FD#7074')}</p></div>`);
}
