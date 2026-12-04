/* DATA ENTRY APP, part 3 (plan: audit/12-dea-plan.md, approved 4 Dec).
   Four tabs: Your work (lands here) · Find a person · Entries · Attendance. Plain words with Avni's term on hover.
   One set of plain messages for every "why not" and "what happens next". Evidence: audit/12a, 12b. */

/* ---------- plain words: the Avni term is one hover away ---------- */
const term = (plain, avni) => `<span class="term" tabindex="0" title="In Avni: ${avni}">${plain}</span>`;

/* ---------- one set of plain messages, used everywhere (top pain #3: access looks like emptiness) ---------- */
const MSG = {
  noCatchment: ['lock', 'You have no area yet, so no one is listed. Ask your admin to give you a catchment.'],
  outside: ['lock', (x) => `${x} is not in your area (${ME.catchment}). Ask your admin if you need it.`],
  noPriv: ['lock', (x) => `Your user group (${ME.group}) can’t ${x}. Ask your admin.`],
  phoneOnly: ['phone', 'This question uses the phone’s camera check, so it can only be filled on the phone.'],
  ruleFailed: ['alert', 'A rule in this form could not run. Your answers are kept; tell your admin the form name.'],
  network: ['sync', 'The connection dropped. Your answers are kept on this computer; Save again when you are back online.'],
  pending: ['clock', (by) => `Saved. It waits for ${by} to approve before it counts in reports.`],
  phoneSync: ['sync', (who) => `${who}’s phone gets this at its next sync.`],
};
function note(kind, arg, cls = '') { const [ic, t] = MSG[kind]; return `<p class="dea-note ${cls}" data-msg="${kind}">${icon(ic)}<span>${typeof t === 'function' ? t(arg) : t}</span></p>`; }
const approverOf = () => 'Meena Wagh (Supervisor)';
const ashaOf = (n) => ASHA[(PP(n) || [])[3]] || 'the ASHA';

/* ---------- four tabs; the bar sits at the top of every Data Entry page ---------- */
const DRAFTS = [
  { who: 'Rupali Bhoir', form: 'ANC Visit', saved: 'Today, 10:20', left: 'Page 2 of 3' },
  { who: 'A new person', form: 'Individual Registration', saved: 'Yesterday', left: 'Page 1 of 2', reg: true },
];
const SENT_BACK = [{ who: 'Sunanda Pardhi', form: 'ANC Visit', on: '25 Nov', by: 'Programme Manager', reason: 'Values look wrong · “Hb 11.6 but marked anaemic”' }];
const toApprove = () => APPROVALS.filter((x) => !x.rej && x.level === 1);
const sentBack = () => [...SENT_BACK, ...APPROVALS.filter((x) => x.rej && x.by === ME.name).map((x) => ({ who: x.who, form: x.form, on: x.on, by: ME.group === 'Supervisor' ? 'Programme Manager' : 'Supervisor', reason: x.rej }))];
const dueOpen = () => DUE.filter((d) => !d.done);
const workCount = () => toApprove().length + sentBack().length + dueOpen().filter((d) => dDiff(d.due) < 0).length;
deaNav = function (cur) {
  const tab = { work: 'work', due: 'work', approvals: 'work', search: 'search', duplicates: 'search', entries: 'entries', attendance: 'attendance' }[cur] || cur;
  const t = [['work', 'Your work', workCount()], ['search', 'Find a person'], ['entries', 'Entries'], ['attendance', 'Attendance']];
  return `<nav class="dea-nav" aria-label="Data Entry App">${t.map(([id, l, n]) => `<a href="#/app/${id}" class="${id === tab ? 'on' : ''}" ${id === tab ? 'aria-current="page"' : ''}>${l}${n ? ` <span class="cnt bad">${n}</span>` : ''}</a>`).join('')}<span class="sp"></span>
    <a class="btn" href="#/app/quick">${icon('keyboard')}Quick entry</a><a class="btn primary" href="#/app/register">${icon('plus')}Register</a></nav>`;
};

/* ---------- Your work: one list of everything waiting for you ---------- */
const WF = { f: 'all' };
function workItems() {
  return [
    ...toApprove().map((x) => ({ g: 'approve', ic: 'check', t: `${x.form} · ${x.who}`, s: `Filled by ${x.by} on ${x.on}`, tag: ['warn', 'To approve'], act: ['Review', `#/app/approvals`, x.id], own: x.by === ME.name })),
    ...sentBack().map((x) => ({ g: 'back', ic: 'undo', t: `${x.form} · ${x.who}`, s: `Sent back by the ${x.by} on ${x.on}: ${x.reason}`, tag: ['bad', 'Sent back'], act: ['Fix it', `#/app/visit/${encodeURIComponent(x.who)}`] })),
    ...dueOpen().filter((d) => dDiff(d.due) < 0).map((d) => ({ g: 'overdue', ic: 'cal', t: `${d.v} · ${d.n}`, s: `${-dDiff(d.due)} day${dDiff(d.due) < -1 ? 's' : ''} overdue · ${PP(d.n)[3]} · ASHA ${ashaOf(d.n)}`, tag: ['bad', 'Overdue'], act: ['Do visit', `#/app/visit/${encodeURIComponent(d.n)}`] })),
    ...dueOpen().filter((d) => dDiff(d.due) >= 0 && dDiff(d.due) <= 7).map((d) => ({ g: 'week', ic: 'cal', t: `${d.v} · ${d.n}`, s: `${dDiff(d.due) === 0 ? 'Due today' : `Due in ${dDiff(d.due)} day${dDiff(d.due) > 1 ? 's' : ''}`} · ${PP(d.n)[3]}`, tag: ['info', 'This week'], act: ['Do visit', `#/app/visit/${encodeURIComponent(d.n)}`] })),
    ...DRAFTS.map((x) => ({ g: 'draft', ic: 'doc', t: `${x.form} · ${x.who}`, s: `Saved ${x.saved} · ${x.left}`, tag: ['', 'Draft'], act: ['Continue', x.reg ? '#/app/register' : `#/app/visit/${encodeURIComponent(x.who)}`] })),
  ];
}
const WGROUPS = [['approve', 'To approve'], ['back', 'Sent back to you'], ['overdue', 'Overdue visits'], ['week', 'Due this week'], ['draft', 'Drafts']];
function workPage() {
  const items = workItems(), n = (g) => items.filter((x) => x.g === g).length;
  const intro = localStorage.getItem('avni-dea-intro') === 'hide' ? '' : `<section class="card dea-intro" aria-label="How the Data Entry App works"><div class="di-h"><h2>How the Data Entry App works</h2><button class="btn ghost sm" id="dihide">Got it</button></div>
    <ol class="di-steps"><li>${icon('search')}<b>Find a person</b><span>by name, ID, phone or any answer. You see only people in your ${term('area', 'Catchment')}.</span></li><li>${icon('doc')}<b>Fill a form</b><span>register someone, or do a ${term('visit', 'Encounter')}. The same questions and checks as the phone.</span></li><li>${icon('check')}<b>Approve</b><span>entries from your team wait here until you approve or send them back.</span></li></ol>
    <p class="di-sync">${icon('sync')}<span><b>Web and phone share the same data.</b> A phone gets your changes the next time it syncs, and holds only its user’s area.</span></p></section>`;
  return deaCrumb('Your work') + `<div class="page-h"><div><h1>Your work</h1><p>What needs you today in ${ME.catchment} · ${ME.name}, ${ME.group}${localStorage.getItem('avni-dea-intro') === 'hide' ? ' · <a href="#" id="dishow">How this works</a>' : ''}</p></div></div>` + deaNav('work') + intro +
    improved(['One list of everything waiting for you: approvals, entries sent back, overdue and due visits, drafts. The product’s “one list of work” decision [Live audit 3 Dec]', 'Each row has one main action', 'Approvals on the web, two levels, no self-approval [ops#304, Notion: Restrictions in the Approval Flow]', 'Facilitators asked for a worklist instead of search filters [Client audit]']) +
    `<div class="wk-sum" role="group" aria-label="Show">${[['all', 'Everything', items.length], ...WGROUPS.map(([g, l]) => [g, l, n(g)])].map(([g, l, c]) => `<button type="button" class="wk-k ${WF.f === g ? 'on' : ''}" data-wf="${g}" aria-pressed="${WF.f === g}"><b class="${['approve', 'back', 'overdue'].includes(g) && c ? 'bad' : ''}">${c}</b><span>${l}</span></button>`).join('')}</div>
    <div class="wk-list" id="wklist"></div>`;
}
function drawWork() {
  const items = workItems().filter((x) => WF.f === 'all' || x.g === WF.f);
  $('#wklist').innerHTML = items.length ? WGROUPS.filter(([g]) => items.some((x) => x.g === g)).map(([g, l]) => `<section class="wk-g"><h2>${l} <span class="muted small">${items.filter((x) => x.g === g).length}</span></h2><ul>${items.filter((x) => x.g === g).map((x) => `<li class="wk-row"><span class="wk-ic">${icon(x.ic)}</span><span class="wk-t"><b>${esc(x.t)}</b><span>${esc(x.s)}</span>${x.own ? note('noPriv', 'approve an entry you filled yourself', 'inline') : ''}</span><span class="tag ${x.tag[0]}">${x.tag[1]}</span><a class="btn sm ${x.g === 'draft' ? '' : 'primary'}" href="${x.act[1]}" ${x.act[2] ? `data-apid="${x.act[2]}"` : ''}>${x.act[0]}</a></li>`).join('')}</ul></section>`).join('')
    : `<div class="empty-s">${icon('check')}<h3>Nothing waiting for you</h3><p class="muted">New visits, approvals and drafts appear here as soon as there are any.</p></div>`;
  $$('[data-apid]').forEach((a) => a.onclick = () => { APSEL = +a.dataset.apid; });
}
function wireWork() {
  $$('[data-wf]').forEach((b) => b.onclick = () => { WF.f = b.dataset.wf; $$('[data-wf]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); drawWork(); });
  const h = $('#dihide'); if (h) h.onclick = () => { localStorage.setItem('avni-dea-intro', 'hide'); render(); };
  const s = $('#dishow'); if (s) s.onclick = (e) => { e.preventDefault(); localStorage.removeItem('avni-dea-intro'); render(); };
  drawWork();
}

/* ---------- Find a person: filters behind a button, quiet scope line, duplicates as a filter ---------- */
function wireFind() {
  const wrap = $('.dea-search'); if (!wrap) return;
  const h1 = $('.page-h h1'); if (h1) h1.textContent = 'Find a person';
  const crumbLast = $('.crumbs span:last-child'); if (crumbLast) crumbLast.textContent = 'Find a person';
  const scope = wrap.previousElementSibling && wrap.previousElementSibling.classList.contains('callout') ? wrap.previousElementSibling : $$('#main .callout').find((c) => c.textContent.includes('You see people in'));
  if (scope) scope.classList.add('scope-quiet');
  const sq = $('#sq'), box = sq.closest('label');
  if (!$('#ffbtn')) {
    box.insertAdjacentHTML('afterend', `<div class="ff-bar"><button type="button" class="btn" id="ffbtn" aria-expanded="false">${icon('sliders')}Filters<span class="cnt" id="ffn" hidden></span></button><a class="btn ghost" href="#/app/duplicates">${icon('users')}Possible duplicates <span class="cnt">${DUPS.filter((d) => !d.res).length}</span></a><span class="sp"></span><span class="small muted">Showing ${term('your area', 'Catchment')} only</span></div>`);
    const row = document.createElement('div'); row.className = 'ff-top'; box.before(row); row.append(box, $('.ff-bar'));
  }
  const count = () => { const n = ['prg', 'vil', 'gen'].filter((k) => $('#f-' + k).value !== 'Any').length + ($('#f-reg').value ? 1 : 0) + ($('#f-st').value !== 'Individual' ? 1 : 0); $('#ffn').hidden = !n; $('#ffn').textContent = n; };
  $('#ffbtn').onclick = () => { const o = wrap.classList.toggle('filters-open'); $('#ffbtn').setAttribute('aria-expanded', String(o)); };
  $$('.dea-search aside select, .dea-search aside input').forEach((el) => el.addEventListener('change', count)); $('#reset').addEventListener('click', () => setTimeout(count, 0));
  const st = $('label[for="f-st"]'); if (st) st.innerHTML = term('Type of record', 'Subject type');
  count();
}

/* ---------- route: Your work first; nav at the top of every Data Entry page ---------- */
(() => {
  const r = ROUTES.app, af = AFTER.app;
  ROUTES.app = (a) => (!a[0] || a[0] === 'work') ? layout('app', '', workPage()) : r(a);
  AFTER.app = (a) => {
    if (!a[0] || a[0] === 'work') wireWork(); else af(a);
    const nav = $('.dea-nav'); if (nav) $('#main').prepend(nav);
    if ((a[0] || 'work') === 'search') wireFind();
  };
})();

/* ---------- whose form is this: a strip above every visit and exit form ---------- */
function personStrip(n) {
  const p = PP(n); if (!p) return '';
  return `<div class="pstrip"><span class="pp-av" aria-hidden="true">${p[0].split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><span><b>${esc(p[0])}</b><span class="muted"> · ${p[2]} y · ${p[1]} · ${p[3]} · ID ${p[6]}${p[4] !== '—' ? ` · ${p[4]}` : ''}</span></span><span class="sp"></span><a class="small" href="#/app/subject/${encodeURIComponent(p[0])}">Open profile</a></div>`;
}

/* ---------- person page: say when the phone last synced; actions the group can't do say why ---------- */
(() => {
  const prev = personPage;
  personPage = function (name) {
    const h = prev(name);
    return h.replace(' · last synced 1 Dec 19:02', ` · ${ashaOf(name)}’s phone last synced 1 Dec, 19:02`)
      .replace('<button class="btn" onclick="toast(\'Opened in edit mode\')">Edit profile</button>', `<button class="btn" onclick="toast('Opened in edit mode')">Edit profile</button><button class="btn danger" type="button" id="pvoid" aria-describedby="pvoid-why" disabled>Void</button>`)
      .replace('<section class="pp-next', `${note('noPriv', 'void a person; only admins can', 'pp-why')}<section class="pp-next`);
  };
})();

/* ---------- Find a person: someone outside your area gets a reason, not a blank ---------- */
const OUTSIDE = [['Mangal Bhoir', 'Talasari'], ['Radha Vasave', 'Dahanu']];
function watchOutside() {
  const res = $('#sres'), sq = $('#sq'); if (!res || res.dataset.watch) return; res.dataset.watch = '1';
  new MutationObserver(() => {
    const q = sq.value.trim().toLowerCase(), hit = q.length > 2 && OUTSIDE.find(([n]) => n.toLowerCase().includes(q));
    if (hit && !res.querySelector('[data-msg="outside"]') && !res.querySelector('tr[data-p]')) res.insertAdjacentHTML('afterbegin', note('outside', `${hit[0]} (${hit[1]})`));
  }).observe(res, { childList: true });
}

/* ---------- attendance: everyone starts present; add many students at once, or register a new one (Durga #1, #2, #8) ---------- */
const NEW_STUDENTS = ['Anjali Raut', 'Bharat Kokani', 'Chhaya Vasave', 'Deepak Patil', 'Gauri Jadhav', 'Kiran Thakare', 'Mohan Pawar', 'Neha Raut'];
function wireAttendanceExtras() {
  const rule = $('#arule'); if (!rule || $('#atdef')) return;
  rule.insertAdjacentHTML('afterend', `<p class="dea-note" id="atdef">${icon('check')}<span>Everyone starts as present. Tap <b>Absent</b> only for those who were not there.</span></p>`);
  const head = $('.page-h'); if (head && !$('#addst')) head.insertAdjacentHTML('beforeend', `<div class="actions"><button class="btn" id="addst">${icon('plus')}Add students</button></div>`);
  $('#addst').onclick = () => dialog(`<div class="dh"><h3>Add students to Class 4</h3><button class="btn ghost sm" onclick="closeDialog()" aria-label="Close">${icon('x')}</button></div>
    <div class="db"><label class="ask" style="max-width:none;margin:0 0 10px">${icon('search')}<input id="adq" placeholder="Find registered children in Bhovadi"></label><ul class="addlist" id="adl"></ul>
    <p class="small muted" style="margin:10px 0 0">Not registered yet? <a href="#/app/register" onclick="closeDialog()">Register a new student</a>, then add them here.</p></div>
    <div class="df"><span class="small muted" id="adn">0 selected</span><span class="sp"></span><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn primary" id="adok" disabled>Add</button></div>`, (d) => {
    const pick = new Set(), list = () => { const q = $('#adq', d).value.toLowerCase(); $('#adl', d).innerHTML = NEW_STUDENTS.filter((n) => !STUDENTS.some((s) => s[0] === n) && n.toLowerCase().includes(q)).map((n) => `<li><label><input type="checkbox" data-ad="${n}" ${pick.has(n) ? 'checked' : ''}> ${n}</label></li>`).join('') || '<li class="muted">No one matches.</li>';
      $$('[data-ad]', d).forEach((c) => c.onchange = () => { c.checked ? pick.add(c.dataset.ad) : pick.delete(c.dataset.ad); $('#adn', d).textContent = `${pick.size} selected`; $('#adok', d).disabled = !pick.size; }); };
    $('#adq', d).oninput = list; list();
    $('#adok', d).onclick = () => { pick.forEach((n) => STUDENTS.push([n, '2026-11-20'])); STUDENTS.sort((x, y) => x[0].localeCompare(y[0])); closeDialog(); render(); toast(`${pick.size} student${pick.size > 1 ? 's' : ''} added to Class 4. They show from the next session.`); };
  });
}
(() => {
  const af = AFTER.app;
  AFTER.app = (a) => { af(a); if ((a[0] || 'work') === 'search') watchOutside(); if (a[0] === 'attendance') wireAttendanceExtras(); };
})();
