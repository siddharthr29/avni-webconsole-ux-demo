/* Designed empty states, and a "new organisation" demo mode that empties all data so every empty state can be seen.
   An empty state says what the thing is, why it is empty, and the one next step. */
const EMPTY = localStorage.getItem('avni-empty') === '1';

/* small line drawing: a card with placeholder rows and the subject's icon in a badge; one colour, no gradients */
function esArt(ic) {
  return `<svg class="es-svg" viewBox="0 0 120 84" aria-hidden="true">
    <rect x="14" y="10" width="84" height="62" rx="6" fill="#fff" stroke="#C9D0DA"/>
    <rect x="24" y="22" width="34" height="5" rx="2.5" fill="#DFE3E9"/><rect x="24" y="34" width="56" height="4" rx="2" fill="#ECEEF2"/><rect x="24" y="44" width="48" height="4" rx="2" fill="#ECEEF2"/><rect x="24" y="54" width="38" height="4" rx="2" fill="#ECEEF2"/>
    <circle cx="94" cy="62" r="15" fill="#E8F1FC" stroke="#BBD5F5"/>
    <g transform="translate(85 53) scale(.75)" fill="none" stroke="#1565C0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${P[ic] || P.search}"/></g></svg>`;
}
function emptyState({ ic = 'search', title, text, actions = '', src = '' }) {
  return `<div class="empty-state"><div class="es-art">${esArt(ic)}</div><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${actions ? `<div class="es-actions">${actions}</div>` : ''}${src ? `<div class="es-src">${why(src)}</div>` : ''}</div>`;
}

/* what each list is for, shown when it has no rows (key = listPage key) */
const EMPTY_COPY = {
  users: ['users', 'No users yet', 'Users log in on the phone or the web. Add them one by one or upload a CSV.', 'Upload users', '#/admin/upload'],
  alt: ['map', 'No location types yet', 'Location types are the levels of your area, like District › Block › Village.', null],
  cat: ['map', 'No catchments yet', 'A catchment is the set of places a user syncs to their phone. Create locations first.', 'Go to Locations', '#/admin/locations'],
  ug: ['users', 'Only the default groups', 'User groups decide what people can see and do.', null],
  forms: ['doc', 'No forms yet', 'Forms are what field users fill. Start from a template or the scoping questionnaire.', 'Browse templates', '#/appdesigner/templates'],
  st: ['users', 'No subject types yet', 'Subject types are who or what you register: a person, a household, a school.', 'Start scoping', '#/appdesigner/scoping'],
  pr: ['heart', 'No programs yet', 'A program is something a person is enrolled in for a while, like a pregnancy.', 'Start scoping', '#/appdesigner/scoping'],
  et: ['cal', 'No encounter types yet', 'Encounter types are visits: ANC, Growth Monitoring, a home visit.', 'Start scoping', '#/appdesigner/scoping'],
  rf: ['ok', 'No rule failures', 'Rules ran without errors on every phone in the last 7 days.', null],
  ids: ['flag', 'No identifier sources', 'Identifier sources give each registration a readable ID, like 1043.', null],
  vid: ['eye', 'No training videos yet', 'Add short videos that field users can watch in the app.', null],
};

/* list helper: designed empty state for "no rows" and "no matches" */
function listEmpty(key, L) {
  if (L.q) return emptyState({ ic: 'search', title: `No matches for “${esc(L.q)}”`, text: 'Check the spelling, or search by a different word.', actions: `<button class="btn" onclick="(function(){const i=document.querySelector('[data-ls=&quot;${key}&quot;]');i.value='';i.dispatchEvent(new Event('input'))})()">Clear search</button>` });
  const c = EMPTY_COPY[key];
  if (c) return emptyState({ ic: c[0], title: c[1], text: c[2], actions: (c[3] ? `<a class="btn" href="${c[4]}">${c[3]}</a>` : '') + (L.create === false ? '' : `<button class="btn primary" onclick="createDialog('${esc(c[1].replace(/^No | yet$/g, ''))}')">${icon('plus')}Create</button>`) });
  return emptyState({ ic: 'doc', title: 'Nothing here yet', text: 'Items you create appear here.', actions: L.create === false ? '' : `<button class="btn primary" onclick="createDialog('item')">${icon('plus')}Create</button>` });
}

/* new-organisation mode: empty every data set once, before the first render */
if (EMPTY) {
  [PEOPLE, APPROVALS, MEDIA, STUDENTS, SYNC, ATTN, CHANGES].forEach((a) => a.splice(0));
  Object.keys(FORMQ).forEach((k) => delete FORMQ[k]); EXTRA_CONCEPTS.splice(0); CARDS_Q.splice(0); SEARCH_FILTERS.splice(0); FD.pages.splice(0, FD.pages.length, { name: 'Page 1', els: [Q('New question', 'Text')] });
  const _lp = listPage; listPage = (appId, key, title, sub, cols, rows, opts) => _lp(appId, key, title, sub, cols, [], opts);
  Object.keys(STATUS).forEach((k) => { STATUS[k] = [{ admin: 'No users yet', appdesigner: 'No forms yet', app: 'No one registered yet', export: 'No exports yet', translations: 'English only', media: 'No photos yet', assignment: 'Nothing to assign', broadcast: 'No news yet', documentation: 'No pages yet', help: 'No open tickets' }[k], STATUS[k][1], 0]; });
}
function toggleEmpty() { localStorage.setItem('avni-empty', EMPTY ? '0' : '1'); location.reload(); }

/* Home for a new organisation: the work band becomes a setup checklist */
const _home = ROUTES.home;
ROUTES.home = (a) => {
  if (!EMPTY) return _home(a);
  const steps = [['Answer the scoping questionnaire', 'Who you track, programs, visits and questions. Takes about an hour; videos explain each step.', '#/appdesigner/scoping', 'Start'], ['Or start from a template', 'Mother and child health, Education, Water and sanitation.', '#/appdesigner/templates', 'Browse'], ['Add your places', 'Upload districts, blocks and villages from a CSV.', '#/admin/upload', 'Upload'], ['Add users', 'One by one, or many from a CSV.', '#/admin/user', 'Add'], ['Try the app on a phone', 'Log in as a field user and fill one form.', '#/help', 'How']];
  return _home(a).replace(/<div class="work">[\s\S]*<\/div>\s*<\/main>$/, `<div class="work">
    <section class="panel"><header><h2>Set up ${ORG.name}</h2><span class="small muted">0 of ${steps.length} done</span>${why('Client audit')}</header><ol class="setup">${steps.map(([t, d, h, b], i) => `<li class="todo"><span class="n">${i + 1}</span><span class="st-t"><b>${t}</b><span>${d}</span></span><a class="btn sm" href="${h}">${b}</a></li>`).join('')}</ol></section>
    <section class="panel"><header><h2>Field sync</h2></header>${emptyState({ ic: 'sync', title: 'No phones have synced yet', text: 'When users log in on the phone, their last sync and app version show here.' })}</section>
    <section class="panel"><header><h2>Recent changes</h2></header>${emptyState({ ic: 'clock', title: 'Nothing has changed yet', text: 'Form edits, uploads and permission changes will be listed here with who made them.' })}</section>
  </div></main>`);
};
