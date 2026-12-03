/* HOME, part 2: built for people who use the console now and then (Baymard: infrequent users never learn the navigation).
   The 10 cards stay as they are. Added: one search for tasks, pages, forms and people; common tasks in plain verbs;
   help that is always there. Removed: telling users about a feature they can't use (progressive disclosure, NN/g). */
const TASKS = [
  ['Add a user', 'Admin › Users', '#/admin/user/new', 'users'],
  ['Upload users or places', 'Admin › Upload', '#/admin/upload', 'upload'],
  ['Edit a form', 'Create App › Forms', '#/appdesigner/forms/ANC%20Visit', 'tool'],
  ['Find a person', 'Data Entry App › Search', '#/app/search', 'search'],
  ['Approve entries', 'Data Entry App › Approvals', '#/app/approvals', 'check'],
  ['Download data', 'Reports', '#/export/export', 'download'],
  ['Send news to users', 'Broadcast', '#/broadcast/news', 'cast'],
  ['Translate the app', 'Translations', '#/translations', 'lang'],
];
const EXTRA_TASKS = [
  ['See who is not syncing', 'Admin › Users', '#/admin/user', 'sync'], ['Give someone permission', 'Admin › User Groups', '#/admin/userGroups', 'lock'],
  ['Add a village', 'Admin › Locations', '#/admin/locations', 'map'], ['Start a new app', 'Create App › Scoping questionnaire', '#/appdesigner/scoping', 'spark'],
  ['Make a new form', 'Create App › Forms', '#/appdesigner/forms', 'doc'], ['Type in paper registers', 'Data Entry App › Quick entry', '#/app/quick', 'keyboard'],
  ['See visits that are due', 'Data Entry App › Due work', '#/app/due', 'cal'], ['Fix a failing rule', 'Create App › Rule Failures', '#/appdesigner/ruleFailures', 'bolt'],
  ['Look at photos', 'Media Viewer', '#/media', 'image'], ['Get help from Avni support', 'Support And Training', '#/help', 'help'],
];
function homeIndex() {
  const pages = Object.entries(MENUS).filter(([a]) => APPS.some((x) => x.id === a)).flatMap(([a, m]) => m.map(([id, l]) => [l, `${APPS.find((x) => x.id === a).name}`, `#/${a}/${id}`, 'grid']));
  const forms = FORMS.map((f) => [f[0], `Form · ${FTYPE[f[1]] || f[1]}`, `#/appdesigner/forms/${encodeURIComponent(f[0])}`, 'doc']);
  const people = PEOPLE.map((p) => [p[0], `Person · ${p[3]} · ID ${p[6]}`, `#/app/subject/${encodeURIComponent(p[0])}`, 'users']);
  return [['Tasks', [...TASKS, ...EXTRA_TASKS]], ['Pages', pages], ['Forms', forms], ['People', people]];
}
function homeSearch(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const words = q.split(/\s+/);
  return homeIndex().map(([g, items]) => [g, items.filter(([t, s]) => words.every((w) => (t + ' ' + s).toLowerCase().includes(w))).slice(0, g === 'Tasks' ? 5 : 4)]).filter(([, r]) => r.length);
}
const HS = { sel: 0 };
function drawHomeSearch() {
  const q = $('#hq').value, box = $('#hres'), res = homeSearch(q), flat = res.flatMap(([, r]) => r);
  HS.sel = Math.min(HS.sel, Math.max(0, flat.length - 1));
  if (!q.trim()) { box.hidden = true; $('#hq').setAttribute('aria-expanded', 'false'); return; }
  let k = -1;
  box.innerHTML = flat.length ? res.map(([g, r]) => `<div class="hr-g">${g}</div>${r.map(([t, s, h, ic]) => { k++; return `<a role="option" id="hr-${k}" class="hr-i ${k === HS.sel ? 'on' : ''}" aria-selected="${k === HS.sel}" href="${h}">${icon(ic)}<span><b>${esc(t)}</b><span>${esc(s)}</span></span></a>`; }).join('')}`).join('')
    : `<div class="hr-none">Nothing matches “${esc(q)}”. Try a task like “add a user”, a page name, a form or a person. <a href="#/help">Ask support</a></div>`;
  box.hidden = false; $('#hq').setAttribute('aria-expanded', 'true'); $('#hq').setAttribute('aria-activedescendant', flat.length ? `hr-${HS.sel}` : '');
}
function wireHomeSearch() {
  const inp = $('#hq'); if (!inp) return;
  inp.oninput = () => { HS.sel = 0; drawHomeSearch(); };
  inp.onkeydown = (e) => {
    const items = $$('#hres .hr-i');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; HS.sel = (HS.sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; drawHomeSearch(); $(`#hr-${HS.sel}`).scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && items[HS.sel]) { e.preventDefault(); go(items[HS.sel].getAttribute('href')); }
    if (e.key === 'Escape') { inp.value = ''; drawHomeSearch(); }
  };
}
document.addEventListener('click', (e) => { const b = $('#hres'); if (b && !e.target.closest('.hsearch')) b.hidden = true; if (!e.target.closest('.c10-info')) $$('.c10.tip-open').forEach((x) => { x.classList.remove('tip-open'); x.querySelector('.c10-info').setAttribute('aria-expanded', 'false'); }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.c10.tip-open').forEach((x) => x.classList.remove('tip-open')); });
document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $('#hq')) { e.preventDefault(); $('#hq').focus(); } });

/* don't tell people about panels they can't see; admins get a task instead */
insightsOff = () => '';
/* ---------- Home work sidebar (only for groups with "See Home insights"): one tab per panel, each with search, filters, its own scroll and pages ---------- */
ATTN.push(['alert', 'nala-users-2026.csv: 1 of 31 rows skipped', 'Catchment “Jawhar Block ” has a trailing space.', '#/admin/upload', 'FD#7193'],
  ['sync', '2 phones are on app 17.2.1', 'Ask them to update from the Play Store; old apps miss form changes.', '#/admin/user', 'FD#8458'],
  ['flag', 'Test catchment has no places', 'No phone syncs it. Delete it or add villages.', '#/admin/catchment', '']);
SYNC.push(['Meena Wagh', 'Mokhada', 'Yesterday', '18.3.0', 0], ['Pooja Kadu', 'Mokhada', '2 days ago', '18.3.0', 0], ['Usha Thakare', 'Jawhar', '15 days ago', '17.2.1', 2], ['Geeta Patil', 'Mokhada', 'Today', '18.3.0', 0], ['Rani Vasave', 'Jawhar', 'Never', '—', 2], ['Shobha Raut', 'Mokhada', '4 days ago', '18.3.0', 0]);
CHANGES.push(['27 Nov, 15:20', 'Siddharth', 'added', 'user rani@aroehanuat', '#/admin/user'], ['26 Nov, 12:05', 'Pooja Kadu', 'changed', 'Delivery › Place of delivery options', '#/appdesigner/forms/Delivery'], ['25 Nov, 17:40', 'Kavita Dhodi', 'gave', 'Approve to group Supervisor', '#/admin/userGroups/Supervisor']);
const ATTN_KIND = { alert: 'Uploads', sync: 'Sync', bolt: 'Rules', check: 'Approvals', flag: 'Setup', doc: 'Forms' };
const chKind = (h) => /forms/.test(h) ? 'Forms' : /upload|bundle|user\b|\/user$/.test(h) ? 'Users and uploads' : /userGroups/.test(h) ? 'Permissions' : /broadcast/.test(h) ? 'News' : 'Other';
const HSIDE = { tab: localStorage.getItem('avni-hside-tab') || 'attn', q: '', f: 'All', page: 0 };
const SIDE_TABS = {
  attn: { t: 'Needs a look', per: 5, filters: ['All', 'Uploads', 'Sync', 'Rules', 'Approvals', 'Setup', 'Forms'], rows: () => ATTN, kind: (r) => ATTN_KIND[r[0]], text: (r) => r[1] + ' ' + r[2],
    draw: (r) => `<li><a href="${r[3]}" class="hs-item"><span class="hs-ic ${r[0] === 'alert' ? 'bad' : ''}">${icon(r[0])}</span><span><b>${r[1]}</b><span>${r[2]}</span></span></a></li>` },
  sync: { t: 'Field sync', per: 7, filters: ['All', 'Not synced 7+ days', 'Old app'], rows: () => SYNC, kind: (r) => [r[4] >= 1 ? 'Not synced 7+ days' : '', r[3] !== '18.3.0' ? 'Old app' : ''], text: (r) => r[0] + ' ' + r[1],
    draw: (r) => `<li><a href="#/admin/user" class="hs-row"><span><b>${r[0]}</b><span>${r[1]}</span></span><span class="hs-r"><span class="${r[4] === 2 ? 'bad' : r[4] ? 'warnc' : ''}">${r[2]}</span><span class="small ${r[3] !== '18.3.0' ? 'warnc' : 'muted'}">app ${r[3]}</span></span></a></li>` },
  changes: { t: 'Recent changes', per: 5, filters: ['All', 'Forms', 'Users and uploads', 'Permissions', 'News'], rows: () => CHANGES, kind: (r) => chKind(r[4]), text: (r) => r.slice(1, 4).join(' '),
    draw: (r) => `<li><a href="${r[4]}" class="hs-item"><span class="hs-when">${r[0]}</span><span><b>${r[1]}</b> ${r[2]} <span class="hs-what">${r[3]}</span></span></a></li>` },
};
function sideRows(k) { const T = SIDE_TABS[k], q = HSIDE.q.toLowerCase(); return T.rows().filter((r) => (HSIDE.f === 'All' || [].concat(T.kind(r)).includes(HSIDE.f)) && (!q || T.text(r).toLowerCase().includes(q))); }
/* folded by default on laptop screens, where the open panel slides over the page instead of squeezing the cards */
/* two sidebars, remembered separately: Common tasks starts open everywhere; work panels start folded on laptop screens */
let SIDE_MODE = 'tasks';
const sideKey = () => SIDE_MODE === 'work' ? 'avni-hside-min' : 'avni-hside-min-tasks';
const sideMin = () => { const v = localStorage.getItem(sideKey()); return v === null ? SIDE_MODE === 'work' && window.innerWidth < 1440 : v === '1'; };
document.addEventListener('click', (e) => { const h = $('.hside:not(.min):not(.hs-taskmode)'); if (h && SIDE_MODE === 'work' && window.innerWidth < 1440 && window.innerWidth > 1100 && !e.target.closest('.hside') && !e.target.closest('[data-hsopen]')) { localStorage.setItem(sideKey(), '1'); render(); } });
const sideCount = (k) => k === 'sync' ? SYNC.filter((r) => r[4] >= 1).length : SIDE_TABS[k].rows().length;
const SIDE_IC = { attn: 'alert', sync: 'sync', changes: 'clock' };
function homeSide() {
  if (sideMin()) return `<aside class="hside min" aria-label="Your work, folded"><button type="button" class="hs-tog" id="hscol" aria-expanded="false" aria-label="Show the work panel">${icon('arrow')}</button>${Object.entries(SIDE_TABS).map(([k, T]) => `<button type="button" class="hs-rail" data-hsopen="${k}" title="${T.t}" aria-label="${T.t}: ${sideCount(k)}">${icon(SIDE_IC[k])}<span class="cnt ${k === 'attn' ? 'bad' : ''}">${sideCount(k)}</span></button>`).join('')}</aside>`;
  return `<aside class="hside" aria-label="Your work"><div class="hs-head"><b>Your work</b><button type="button" class="hs-tog" id="hscol" aria-expanded="true" aria-label="Hide the work panel">${icon('back')}</button></div><div class="hs-tabs" role="tablist">${Object.entries(SIDE_TABS).map(([k, T]) => `<button role="tab" type="button" data-hst="${k}" aria-selected="${HSIDE.tab === k}" class="${HSIDE.tab === k ? 'on' : ''}">${T.t}<span class="cnt ${k === 'attn' ? 'bad' : ''}">${sideCount(k)}</span></button>`).join('')}</div>
    <div class="hs-body" role="tabpanel"><label class="ask hs-q">${icon('search')}<input id="hsq" placeholder="Search ${SIDE_TABS[HSIDE.tab].t.toLowerCase()}" value="${esc(HSIDE.q)}" aria-label="Search ${SIDE_TABS[HSIDE.tab].t}"></label>
      <div class="hs-f" role="group" aria-label="Filter">${SIDE_TABS[HSIDE.tab].filters.map((f) => `<button type="button" class="chip ${HSIDE.f === f ? 'on' : ''}" data-hsf="${f}">${f}</button>`).join('')}</div>
      <ul class="hs-list" id="hslist"></ul></div><div class="hs-foot" id="hsfoot"></div></aside>`;
}
/* when work panels are off, the sidebar holds the tasks instead: common tasks, or set-up steps for a new organisation */
function taskList() {
  return [...TASKS, ...EXTRA_TASKS, ['Show work panels on Home', 'Admin › User Groups › Home page', `#/admin/userGroups/${encodeURIComponent(ORG_GROUP)}`, 'grid']];
}
function taskSide() {
  const title = 'Common tasks';
  if (sideMin()) return `<aside class="hside min" aria-label="${title}, folded"><button type="button" class="hs-tog" id="hscol" aria-expanded="false" aria-label="Show ${title}">${icon('arrow')}</button><button type="button" class="hs-rail" data-hsopen="tasks" title="${title}" aria-label="${title}">${icon(EMPTY ? 'flag' : 'check')}</button></aside>`;
  return `<aside class="hside hs-taskmode" aria-label="${title}"><div class="hs-head"><b>${title}</b><button type="button" class="hs-tog" id="hscol" aria-expanded="true" aria-label="Hide ${title}">${icon('back')}</button></div>
    <div class="hs-body"><label class="ask hs-q">${icon('search')}<input id="hstq" placeholder="Find a task" aria-label="Find a task"></label><ul class="hs-list hs-tasks" id="hstl"></ul></div></aside>`;
}
function drawTasks() {
  const q = ($('#hstq') || { value: '' }).value.trim().toLowerCase(), r = taskList().filter(([t, s]) => !q || (t + ' ' + s).toLowerCase().includes(q));
  /* a new organisation sees its set-up steps first, then the same common tasks */
  const setup = EMPTY ? SETUP.filter(([t]) => !q || t.toLowerCase().includes(q)) : [];
  const row = ([t, s, h, ic], badge) => `<li><a href="${h}" class="hs-item"><span class="ht-ic">${badge || icon(ic)}</span><span><b>${t}</b><span>${s}</span></span></a></li>`;
  $('#hstl').innerHTML = (setup.length ? `<li class="hs-sec">Set up ${esc(ORG.name)}</li>${setup.map(([t, h, ic], i) => row([t, `Step ${i + 1} of ${SETUP.length}`, h, ic], i + 1)).join('')}<li class="hs-sec">Common tasks</li>` : '')
    + (r.length ? r.map((x) => row(x)).join('') : `<li class="hs-none">No task matches “${esc(q)}”. Try the search at the top.</li>`);
}
function drawSide() {
  const T = SIDE_TABS[HSIDE.tab], r = sideRows(HSIDE.tab), pages = Math.max(1, Math.ceil(r.length / T.per)); HSIDE.page = Math.min(HSIDE.page, pages - 1);
  const show = r.slice(HSIDE.page * T.per, HSIDE.page * T.per + T.per);
  $('#hslist').innerHTML = show.length ? show.map(T.draw).join('') : `<li class="hs-none">Nothing here${HSIDE.q ? ` for “${esc(HSIDE.q)}”` : ''}. <button class="btn sm ghost" id="hsclr">Clear</button></li>`;
  $('#hsfoot').innerHTML = `<span class="small muted">${r.length ? `${HSIDE.page * T.per + 1}–${Math.min(r.length, (HSIDE.page + 1) * T.per)} of ${r.length}` : '0 items'}</span><span class="sp"></span><button class="btn sm" id="hsprev" ${HSIDE.page ? '' : 'disabled'} aria-label="Previous page">‹</button><button class="btn sm" id="hsnext" ${HSIDE.page < pages - 1 ? '' : 'disabled'} aria-label="Next page">›</button>`;
  $('#hsprev').onclick = () => { HSIDE.page--; drawSide(); }; $('#hsnext').onclick = () => { HSIDE.page++; drawSide(); };
  const c = $('#hsclr'); if (c) c.onclick = () => { HSIDE.q = ''; HSIDE.f = 'All'; render(); };
  $('#hslist').scrollTop = 0;
}
function wireSide() {
  if (!$('.hside')) return;
  $('#hscol').onclick = () => { localStorage.setItem(sideKey(), sideMin() ? '0' : '1'); render(); };
  $$('[data-hsopen]').forEach((b) => b.onclick = () => { localStorage.setItem(sideKey(), '0'); if (b.dataset.hsopen === 'tasks') return render(); HSIDE.tab = b.dataset.hsopen; HSIDE.q = ''; HSIDE.f = 'All'; HSIDE.page = 0; localStorage.setItem('avni-hside-tab', HSIDE.tab); render(); });
  if (sideMin()) return;
  if ($('#hstq')) { $('#hstq').oninput = drawTasks; return drawTasks(); }
  $$('[data-hst]').forEach((b) => b.onclick = () => { HSIDE.tab = b.dataset.hst; HSIDE.q = ''; HSIDE.f = 'All'; HSIDE.page = 0; localStorage.setItem('avni-hside-tab', HSIDE.tab); render(); });
  $$('[data-hsf]').forEach((b) => b.onclick = () => { HSIDE.f = b.dataset.hsf; HSIDE.page = 0; $$('[data-hsf]').forEach((x) => x.classList.toggle('on', x === b)); drawSide(); });
  $('#hsq').oninput = (e) => { HSIDE.q = e.target.value; HSIDE.page = 0; drawSide(); };
  drawSide();
}

/* Home, laid out to fit one laptop screen (1280 × 720) with no scrolling:
   header with search · the same 10 cards, tighter · common tasks and help side by side. Work panels, when on, follow below. */
const SETUP = [['Answer the scoping questionnaire', '#/appdesigner/scoping', 'spark'], ['Or start from a template', '#/appdesigner/templates', 'layers'], ['Add your places', '#/admin/upload', 'map'], ['Add users', '#/admin/user/new', 'users'], ['Try the app on a phone', '#/help', 'phone']];
(() => {
  const prev = ROUTES.home, prevAfter = AFTER.home;
  ROUTES.home = (a) => {
    const work = !EMPTY && insightsFor(ORG_GROUP); SIDE_MODE = work ? 'work' : 'tasks';
    const off = !insightsFor(ORG_GROUP), tasks = off ? [...TASKS.slice(0, 7), ['Show work panels', 'Admin › User Groups', `#/admin/userGroups/${encodeURIComponent(ORG_GROUP)}`, 'grid']] : TASKS;
    /* under the cards: common tasks (a new organisation also gets a link to its set-up steps) */
    const left = `<section class="panel h-tasks"><header><h2>Common tasks</h2>${EMPTY ? `<a class="small h-setup" href="${SETUP[0][1]}">Set up ${esc(ORG.name)}: 0 of ${SETUP.length} done · start</a>` : ''}</header><ul>${tasks.map(([t, s, h, ic]) => `<li><a href="${h}"><span class="ht-ic">${icon(ic)}</span><span><b>${t}</b><span>${s}</span></span></a></li>`).join('')}</ul></section>`;
    return `${appbar()}<main class="home home3 has-side ${sideMin() ? 'side-min' : ''} ${work ? '' : 'tasks-side'}" id="main">${work ? homeSide() : taskSide()}<div class="hmain">
      <div class="h3-head"><div class="h3-id"><h1>${ORG.name}</h1><p>${ORG.user} · Administrators<span class="h3-links"><a href="#/about">About this demo</a><a href="#/spec">Tech spec</a><a href="#/asks">Why each change (${ASKS.length})</a></span></p></div>
        <div class="hsearch" role="combobox" aria-haspopup="listbox" aria-owns="hres"><label class="hs-box">${icon('search')}<input id="hq" type="search" autocomplete="off" aria-label="What do you want to do?" aria-controls="hres" aria-expanded="false" placeholder="What do you want to do? Try “add a user” or a name"><kbd aria-hidden="true">/</kbd></label><div class="hres" id="hres" role="listbox" hidden></div></div></div>
      <div class="cards10">${APPS.map((x) => { const [t, h, warn] = EMPTY ? ['Not set up yet', `#/${x.id}`, 0] : STATUS[x.id]; return `<div class="c10"><a class="c10-main" href="#/${x.id}"><span class="bigic">${icon(x.ic)}</span><h3>${x.name}</h3></a><button type="button" class="c10-info" aria-label="What is ${x.name}?" aria-describedby="tip-${x.id}" aria-expanded="false"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="6.4" r="1" fill="currentColor"/></svg></button><span class="c10-tip" role="tooltip" id="tip-${x.id}">${x.d}</span><a class="st ${warn ? 'warn' : ''}" href="${h}" title="${t}">${t}</a></div>`; }).join('')}</div>
      <div class="h-below ${work || sideMin() ? '' : 'help-only'}">${work || sideMin() ? left : ''}
        <section class="panel h-help"><header><h2>New to Avni?</h2></header><ul>
          <li><a href="https://www.youtube.com/watch?v=IMoGKHE5vk0" target="_blank" rel="noopener">${icon('spark')}<span><b>Watch how an app is set up</b><span>A video with chapters</span></span></a></li>
          <li><a href="https://avniproject.github.io/docs/" target="_blank" rel="noopener">${icon('book')}<span><b>Read the guide</b><span>Step by step, with pictures</span></span></a></li>
          <li><a href="#/help">${icon('help')}<span><b>Ask the Avni team</b><span>A ticket, a call, or the community</span></span></a></li></ul></section></div>
      </div></main>`;
  };
  AFTER.home = (a) => {
    prevAfter && prevAfter(a); wireHomeSearch(); wireSide();
    /* info buttons: hover or keyboard focus shows the description; a tap pins it (touch screens); Esc or a tap elsewhere closes */
    $$('.c10-info').forEach((btn) => btn.onclick = (e) => { e.stopPropagation(); const c = btn.closest('.c10'), open = !c.classList.contains('tip-open'); $$('.c10.tip-open').forEach((x) => { x.classList.remove('tip-open'); x.querySelector('.c10-info').setAttribute('aria-expanded', 'false'); }); c.classList.toggle('tip-open', open); btn.setAttribute('aria-expanded', String(open)); });
  };
})();
