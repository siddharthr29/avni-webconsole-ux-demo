/* Create App › Offline Dashboard › a dashboard, with the Full page view type as built in avni-webapp#1847, avni-server#1115,
   avni-models#76 and avni-client#2247. The phone previews are the Desai Foundation Custom Design Card pages that were built on it
   (Home, Today, Camp day, Batch register, Health camps), redrawn with made-up demo data in their own style. */
const DASHES = {
  'Field Home': { desc: 'The field worker’s day: one next job, then the rest', groups: ['Field worker'], primary: true, sections: [{ name: 'Home', type: 'FullPage', cards: ['Field Home page'] }], page: 'home' },
  'Today': { desc: 'Coordinator’s day sheet: overdue and due work by village', groups: ['Coordinator'], primary: true, sections: [{ name: 'Today', type: 'FullPage', cards: ['Today page'] }], page: 'today' },
  'Camp day': { desc: 'Opened from a camp: who came, who is still to be screened', groups: ['Field worker', 'Coordinator'], primary: false, sections: [{ name: 'Camp day', type: 'FullPage', cards: ['Camp day page'] }], page: 'camp' },
  'Batch register': { desc: 'Attendance of a course batch, day by day', groups: ['Coordinator'], primary: false, sections: [{ name: 'Batch register', type: 'FullPage', cards: ['Batch register page'] }], page: 'batch' },
  'Health camps': { desc: 'Camps this year: came, screened, followed up', groups: ['Management'], primary: true, sections: [{ name: 'Health camps', type: 'FullPage', cards: ['Health camps page'] }], page: 'camps' },
  'Supervisor tiles': { desc: 'Classic tiles and lists', groups: ['Supervisor'], primary: false, sections: [{ name: 'Work', type: 'Tile', cards: ['Due ANC visits', 'Overdue visits', 'High risk pregnancies'] }, { name: 'Team', type: 'List', cards: ['Not synced 7+ days'] }] },
};
const DESIGN = /page$|Custom Design Card/;
const VIEW_LABEL = { Default: 'Default', Tile: 'Tile', List: 'List', FullPage: 'Full page' };
/* the save check from DashboardService.validate in avni-webapp#1847, messages word for word */
function fullPageErrors(d) {
  const live = d.sections.filter((s) => !s.deleted);
  for (const s of live) if (!s.cards.length) return ['Please add cards to the section.'];
  if (!live.some((s) => s.type === 'FullPage')) return [];
  if (live.length > 1) return ['A Full page dashboard has only one section. Remove the other sections, or choose Tile or List.'];
  if (live[0].cards.length !== 1 || !DESIGN.test(live[0].cards[0])) return ['Full page needs exactly one Custom Design Card in its section.'];
  return [];
}
PAGES.appdesigner.dashboard = (a) => a[0] ? dashEditor(decodeURIComponent(a[0])) :
  improved(['Full page is a section view type beside Tile, List and Default; the phone shows the section’s one Custom Design Card as the whole dashboard [avni-webapp#1834, avni-product#1915]', 'Priority for a user group’s Home and ready-made dashboards are the Home templates epic, on hold [avni-product#1928, avni-webapp#1852]']) +
  listPage('appdesigner', 'od', 'Offline Dashboard', 'Dashboards field users see on the phone.', ['Dashboard', 'Sections', 'Shown as', 'Primary for'], Object.entries(DASHES).map(([n, d]) => [n, String(d.sections.length), d.sections.map((s) => VIEW_LABEL[s.type]).join(', '), d.primary ? d.groups.join(', ') : '<span class="muted">—</span>']), { open: (n) => go(`#/appdesigner/dashboard/${encodeURIComponent(n)}`) });
PAGES.appdesigner.__after.dashboard = (a) => { if (a[0]) wireDash(decodeURIComponent(a[0])); };

function dashEditor(name) {
  const d = DASHES[name] || (DASHES[name] = { desc: '', groups: [], sections: [{ name: 'Section 1', type: 'Tile', cards: [] }] });
  return head('appdesigner', name, 'Offline dashboard', `<span class="small muted" id="dsaved"></span><button class="btn primary" id="dsave">${icon('ok')}Save</button>`) +
    improved(['Full page: one section holding one Custom Design Card; App Designer refuses any other shape with the messages below [avni-webapp#1847]', 'Stored as view_type FullPage (text, no migration) and carried through sync and bundles [avni-server#1115, avni-models#76]', 'Phone: the page fills the space between the filter bar and the bottom bar; “Updating…” while it recalculates; “Load page” if a rule never finished [avni-client#2247]', 'Status: built and tested, PRs open, not in a release yet']) +
    `<div class="db-layout"><div>
      <section class="db-card"><h3>Details</h3><div class="formgrid">${field({ k: 'dn', l: 'Name', v: name, req: true })}${field({ k: 'dd', l: 'Description', v: d.desc })}</div>
        <div class="small muted">Primary dashboard for: ${d.groups.length ? d.groups.map((g) => `<span class="chip">${g}</span>`).join(' ') : 'no user group'} · set on User Groups › Dashboards</div></section>
      <section class="db-card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Sections</h3><button class="btn sm" id="daddsec">${icon('plus')}Add section</button></div><div id="dsecs"></div><div id="derr"></div></section>
      <section class="db-card"><h3>How it is saved</h3><div id="dstore"></div></section>
    </div><aside class="db-phone"><div id="dphone"></div><div class="db-states" id="dstates"></div></aside></div>`;
}
function wireDash(name) {
  const d = DASHES[name]; let state = 'ready';
  const draw = () => {
    const errs = fullPageErrors(d), live = d.sections.filter((s) => !s.deleted);
    $('#dsecs').innerHTML = d.sections.map((s, i) => s.deleted ? '' : `<div class="db-sec">
      <div class="db-sec-h"><input class="pgname" data-sn="${i}" value="${esc(s.name)}" aria-label="Section name"><div class="seg" role="radiogroup" aria-label="View type">${['Default', 'Tile', 'List', 'FullPage'].map((t) => `<button role="radio" aria-checked="${t === s.type}" class="${t === s.type ? 'on' : ''}" data-st="${i}" data-v="${t}">${VIEW_LABEL[t]}</button>`).join('')}</div>${live.length > 1 ? `<button class="et-x" data-sdel="${i}" aria-label="Remove section">${icon('x')}</button>` : ''}</div>
      ${s.type === 'FullPage' && s.cards.length === 1 && DESIGN.test(s.cards[0]) ? `<div class="db-pagecard"><div class="db-pc-ic">${icon('doc')}</div><div style="flex:1"><b>${esc(s.cards[0])}</b><div class="small muted">Custom Design Card · page file ${esc((d.page || 'page') + '.html')} · data rule runs on the phone · uploaded 14 Nov</div><div class="small muted">The page is the whole dashboard: no tiles, headings or margins.</div></div><button class="btn sm" data-cdel="${i}.0">Replace card</button></div>`
        : `<div class="db-cards">${s.cards.map((c, j) => `<div class="db-c"><span class="dt">${DESIGN.test(c) ? 'Design' : 'Data'}</span><span style="flex:1">${esc(c)}</span><button class="et-x" data-cdel="${i}.${j}" aria-label="Remove card">${icon('x')}</button></div>`).join('') || '<p class="small muted" style="margin:6px 0">No cards yet.</p>'}
        <select class="input" data-cadd="${i}" style="max-width:320px;margin-top:6px"><option value="">Add a card…</option>${['Field Home page', 'Today page', 'Camp day page', 'Due ANC visits', 'Overdue visits', 'High risk pregnancies'].map((c) => `<option>${c}</option>`).join('')}</select></div>`}</div>`).join('');
    $('#derr').innerHTML = errs.length ? `<div class="callout bad" style="margin-top:10px">${icon('alert')}<div>${errs[0]} ${why('avni-webapp#1847')}</div></div>` : '';
    $('#dstore').innerHTML = `<table class="tbl mini"><thead><tr><th>Section</th><th>Shown as</th><th>view_type</th></tr></thead><tbody>${live.map((s) => `<tr><td>${esc(s.name)}</td><td>${VIEW_LABEL[s.type]}</td><td><code class="uuid">${s.type}</code></td></tr>`).join('')}</tbody></table><p class="small muted" style="margin:6px 0 0">The label is for display; the request sends the value, read by the server with ViewType.valueOf. ${why('avni-server#1115')}</p>`;
    $('#dphone').innerHTML = phone(d, errs, state);
    $('#dstates').innerHTML = !errs.length && live.length === 1 && live[0].type === 'FullPage' ? `<span class="small muted">Phone state</span>${[['ready', 'Ready'], ['updating', 'Updating'], ['loading', 'First open'], ['error', 'Rule error'], ['missing', 'Not downloaded'], ['held', 'Closed mid-rule']].map(([k, l]) => `<button class="chip ${state === k ? 'on' : ''}" data-ps="${k}">${l}</button>`).join('')}` : '';
    $$('[data-ps]').forEach((b) => b.onclick = () => { state = b.dataset.ps; draw(); });
    $$('[data-st]').forEach((b) => b.onclick = () => { d.sections[+b.dataset.st].type = b.dataset.v; draw(); });
    $$('[data-sn]').forEach((x) => x.oninput = () => { d.sections[+x.dataset.sn].name = x.value; });
    $$('[data-sdel]').forEach((x) => x.onclick = () => { d.sections[+x.dataset.sdel].deleted = true; draw(); });
    $$('[data-cdel]').forEach((x) => x.onclick = () => { const [i, j] = x.dataset.cdel.split('.').map(Number); d.sections[i].cards.splice(j, 1); draw(); });
    $$('[data-cadd]').forEach((x) => x.onchange = () => { if (x.value) { d.sections[+x.dataset.cadd].cards.push(x.value); draw(); } });
  };
  $('#daddsec').onclick = () => { d.sections.push({ name: `Section ${d.sections.length + 1}`, type: 'Tile', cards: [] }); draw(); };
  $('#dsave').onclick = () => { const e = fullPageErrors(d); if (e.length) { toast(e[0]); return; } $('#dsaved').textContent = 'Saved'; toast('Saved. Phones get it at their next sync.'); };
  draw();
}

/* ---------- the phone ---------- */
const bar = (title) => `<div class="ph-top"><span>‹</span><b>${title}</b><span class="ph-filter">FILTER</span></div>`;
const tabs = (on) => `<div class="ph-tabs">${[['Home', 'home'], ['Attendance', 'grid'], ['Register', 'users'], ['More', 'layers']].map(([t, ic]) => `<span class="${t === on ? 'on' : ''}">${icon(ic)}${t}</span>`).join('')}</div>`;
const brand = '<div class="dp-brand"><span class="dp-logo">✿</span><span class="dp-word">Desai<br>Foundation Trust</span></div>';
const PAGESET = {
  home: () => `<div class="dp">${brand}<div class="dp-date">Sunday, 15 November</div><div class="dp-meta">Synced 11:51</div>
    <div class="dp-label">Next</div><h1 class="dp-h1">Health camp today in Kharoli</h1><p class="dp-muted">6 people have come so far</p><button class="dp-main">Open camp day</button>
    <p class="dp-muted">0 of 13 done today</p><h2 class="dp-h2">After that</h2>
    ${[['heart', 'Visit Rekha Dhodia', 'Health follow-up after the 15 Sep camp · Kharoli · ', '16 days late'], ['heart', 'Check Champa Kokni went to the hospital', 'Referral after the 22 Sep camp · Nana Ponda · ', '9 days late'], ['heart', 'Visit Kalpana Mahala', 'Health follow-up after the 22 Sep camp · Kharoli · ', '7 days late']].map(([ic, t, l, late]) => `<div class="dp-job">${icon(ic)}<div><b>${t}</b><small>${l}<span class="dp-late">${late}</span></small></div><button class="dp-act">Start</button></div>`).join('')}
    <p class="dp-more">10 more today ›</p></div>`,
  today: () => `<div class="dp"><div class="dp-hair"></div><h1 class="dp-h1">Today</h1><div class="dp-meta">Sunday, 15 November</div>
    <p class="dp-lead">6 visits are overdue, the most in Agasi (5).</p><p class="dp-sm">Every class running today is marked.</p><p class="dp-sm"><b>1</b> events have been in Draft for over a week.</p>
    <div class="dp-kpis"><div><b class="dp-late">6</b><span>Overdue</span></div><div><b>4</b><span>Due today</span></div><div><b>0</b><span>Classes not marked today</span></div></div>
    <h2 class="dp-h2">Work</h2><table class="dp-t"><tr><th></th><th>Overdue</th><th>Due today</th></tr>${[['Health follow-ups', 3, 4], ['Livelihood follow-ups', 3, 0], ['Baselines and Endlines', 0, 0]].map(([n, o, t]) => `<tr><td>${n}</td><td class="${o ? 'dp-late' : ''}">${o}</td><td>${t}</td></tr>`).join('')}</table>
    <h2 class="dp-h2">By village</h2><table class="dp-t"><tr><th></th><th>Overdue</th><th>Due today</th></tr>${[['Agasi', 5, 1], ['Kharoli', 1, 0], ['Nana Ponda', 0, 3]].map(([n, o, t]) => `<tr><td><u>${n}</u></td><td class="${o ? 'dp-late' : ''}">${o}</td><td>${t}</td></tr>`).join('')}</table></div>`,
  camp: () => `<div class="dp"><div class="dp-hair"></div><h1 class="dp-h1">Camp day</h1><div class="dp-meta">Sunday, 15 November</div>
    <p class="dp-lead">6 people came to a camp today; 6 are still to be screened.</p>
    <div class="dp-kpis four"><div><b>6</b><span>At camp</span></div><div><b>0</b><span>Screened</span></div><div><b class="dp-late">6</b><span>Still to screen</span></div><div><b>0</b><span>Follow-ups planned</span></div></div>
    <h2 class="dp-h2">By camp</h2><table class="dp-t"><tr><th></th><th>At camp</th><th>Screened</th><th>Follow-ups planned</th></tr><tr><td>Gynec</td><td>6</td><td>0</td><td>0</td></tr></table>
    <h2 class="dp-h2">Still to screen</h2><p class="dp-sm">Entered at the camp today, not screened yet.</p>
    ${['Geeta Jadav', 'Hansa Gavit', 'Kajal Naik', 'Kajal Thakare'].map((n) => `<div class="dp-job"><div><b><u>${n}</u></b><small>Gynec, Kharoli</small></div><button class="dp-act">Screen now</button></div>`).join('')}</div>`,
  batch: () => `<div class="dp"><div class="dp-hair"></div><h1 class="dp-h1">Batch register</h1><div class="dp-meta">Sunday, 15 November</div>
    <select class="dp-sel"><option>Sewing (SST) - Oct 2026 - Kharoli (2 below 75%)</option></select>
    <p class="dp-lead">Day 36 of 90 · 34 classes held · ends 16-01-2027.</p><p class="dp-sm">2 below 75%: <b>Jyoti Kunbi, Kamla Patel</b>.</p>
    <div class="dp-tog"><span class="on">All</span><span>Below 75% only</span></div><input class="dp-find" placeholder="Find a student">
    <table class="dp-t reg"><tr><th>Student</th>${['30/10', '31/10', '02/11', '03/11', '04/11', '05'].map((x) => `<th>${x}</th>`).join('')}</tr>${[['Geeta Jadav', 'PPPPPP'], ['Hansa Gavit', 'PPPPPP'], ['Hansa Varli', 'PPPAPP'], ['Jyoti Kunbi', 'APPPPP'], ['Kajal Naik', 'PPPPPP']].map(([n, r]) => `<tr><td><u>${n}</u></td>${[...r].map((c) => `<td class="${c === 'A' ? 'dp-late' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table></div>`,
  camps: () => `<div class="dp"><div class="dp-hair"></div><h1 class="dp-h1">Health camps</h1><div class="dp-meta">as on 15 November 2026</div>
    <p class="dp-lead">This FY: 31 people came to a camp and 87% were screened.</p><p class="dp-sm"><b>13</b> needed a follow-up; <b>3</b> have had it (23%).</p><p class="dp-sm"><b>5</b> had Hb below 12.</p>
    <div class="dp-tog wrap"><span>This month</span><span>Last 3 months</span><span class="on">This FY</span><span>Last FY</span></div>
    <div class="dp-kpis"><div><b>31</b><span>Came to a camp</span></div><div><b>87%</b><span>Screened</span></div><div><b class="dp-late">5</b><span>Hb below 12</span></div></div>
    <h2 class="dp-h2">From camp to follow-up</h2>${[['Came to a camp', 100, '31'], ['Screened', 87, '27'], ['Needed follow-up', 42, '13'], ['Had the follow-up', 10, '3']].map(([l, p, n]) => `<div class="dp-fun"><span>${l}</span><i style="width:${p}%"></i><b>${n}</b></div>`).join('')}</div>`,
};
function phone(d, errs, state) {
  const live = d.sections.filter((s) => !s.deleted), full = !errs.length && live.length === 1 && live[0].type === 'FullPage';
  let body;
  if (full) {
    const page = (PAGESET[d.page] || PAGESET.today)();
    body = state === 'loading' ? '<div class="dp-msg">Loading…</div>' : state === 'error' ? '<div class="dp-msg"><b class="dp-late">The page could not be made</b><span>TypeError: cannot read “village” of undefined</span></div>'
      : state === 'missing' ? '<div class="dp-msg"><b>This page is not downloaded yet.</b><span>Sync to get it.</span></div>' : state === 'held' ? '<div class="dp-msg"><b>This page did not finish last time.</b><button class="dp-act" onclick="toast(\'Runs the page rule now\')">Load page</button></div>'
      : (state === 'updating' ? '<div class="dp-upd">Updating…</div>' : '') + page;
  } else {
    body = `<div class="dp-list">${live.map((s) => `<div class="dp-sec">${esc(s.name)}</div>${s.cards.map((c) => `<div class="dp-card ${s.type === 'Tile' ? 'tile' : ''}"><span>${esc(c.replace(/ page$/, ''))}</span><b>${(c.length * 7) % 23 + 1}</b></div>`).join('')}`).join('')}${live.some((s) => s.type === 'FullPage') ? '<p class="dp-note">Not a valid Full page shape, so the phone shows the cards as a list.</p>' : ''}</div>`;
  }
  return `<div class="ph-frame"><div class="ph-status"><span>9:41</span><span>● ● ●</span></div>${bar(live[0] ? esc(live[0].name) : 'Home')}<div class="ph-body">${body}</div>${tabs('Home')}</div>
    <p class="small muted" style="margin:8px 2px 0">${full ? 'Full page: the card’s page fills the space between the filter bar and the bottom bar.' : 'Tile and List sections, as today.'}</p>`;
}
