/* HOME: the same 10 cards in the same order as today, each with a one-line description and its live status. */
/* screen-reader-only text helper used across pages */
document.head.insertAdjacentHTML('beforeend', '<style>.sr{position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap}</style>');
/* status line per card: text, where it leads, and whether it needs a look */
const STATUS = {
  admin: ['1 failed upload · 3 not syncing', '#/admin/upload', 1], appdesigner: ['12 rule failures this week', '#/appdesigner/ruleFailures', 1],
  documentation: ['4 pages', '#/documentation', 0], assignment: ['2 people unassigned', '#/assignment/subjectAssignment', 1], broadcast: ['1 draft', '#/broadcast/news', 0],
  translations: ['Marathi 86% · Hindi 41%', '#/translations', 0], export: ['1 export failed', '#/export/export', 1], app: ['2 entries to approve', '#/app/approvals', 1],
  media: ['10 photos this week', '#/media', 0], help: ['1 open ticket', '#/help', 0],
};
/* the space under the cards is for work: what needs a look, field sync health, and recent changes */
const ATTN = [
  ['alert', 'villages.csv: 2 of 42 rows skipped', 'Parent village not found. Fix the rows and upload again.', '#/admin/upload', 'FD#7193, FD#7070'],
  ['sync', '3 users have not synced for 7+ days', 'Their phones have not received last week’s form change.', '#/admin/user', 'FD#8814, FD#8458'],
  ['bolt', 'ANC Visit › Visit Schedule Rule failed 9 times', '9 users, app 18.3.0, since 1 Dec.', '#/appdesigner/ruleFailures', ''],
  ['check', '2 entries wait for your approval', 'Oldest from 28 Nov.', '#/app/approvals', 'FD#8446, ops#304'],
  ['flag', 'Household IDs: 38 left', 'New registrations stop when they run out.', '#/admin/identifierSource', 'FD#6935'],
  ['doc', 'ANC Visit has 2 missing checks', 'Weight has no limit on one form; a date can be in the future.', '#/appdesigner/forms/ANC%20Visit', 'Client audit, AROEHAN UAT 2 Dec'],
];
const SYNC = [['Sunita Bhoir', 'Mokhada', '2 h ago', '18.3.0', 0], ['Kavita Dhodi', 'Jawhar', 'Yesterday', '18.3.0', 0], ['Rekha Gavit', 'Jawhar', '11 days ago', '17.2.1', 2], ['Savita Pardhi', 'Mokhada', '8 days ago', '18.3.0', 1], ['Anita Bhusara', 'Jawhar', '9 days ago', '18.2.0', 1], ['Lata Valvi', 'Jawhar', '3 days ago', '18.3.0', 0]];
const CHANGES = [
  ['3 Dec, 10:12', 'Pooja Kadu', 'changed', 'ANC Visit › Weight limits 25–150 kg', '#/appdesigner/forms/ANC%20Visit/1.0'],
  ['2 Dec, 18:40', 'Siddharth', 'uploaded', 'bundle (3 forms, 12 concepts, 0 skipped)', '#/appdesigner/bundle'],
  ['2 Dec, 16:10', 'Siddharth', 'uploaded', 'users-mokhada.csv (8 users)', '#/admin/upload'],
  ['1 Dec, 11:02', 'Kavita Dhodi', 'removed', 'PCV Vaccination from group ASHA', '#/admin/userGroups/ASHA'],
  ['28 Nov, 09:30', 'Pooja Kadu', 'published', 'News: Training on 10 Dec', '#/broadcast/news'],
];
/* Home insights (the three panels) are a group privilege, set in Admin › User Groups › <group> › Home page */
const ORG_GROUP = 'Administrators';
/* off for every group until an admin ticks it */
function insightsMap() { try { return JSON.parse(localStorage.getItem('avni-home-insights')) || {}; } catch (e) { return {}; } }
function insightsFor(g) { return !!insightsMap()[g]; }
function setInsights(g, on) { const m = insightsMap(); m[g] = on; localStorage.setItem('avni-home-insights', JSON.stringify(m)); }
/* a user sees the panels if any of their groups has it on, and every user is in Everyone (permissions add up across groups) */
function homeInsightsOn() { return insightsFor(ORG_GROUP) || insightsFor('Everyone'); }
function insightsOff() { return `<div class="insights-off">${icon('lock')}<span>Home insights (Needs a look, Field sync, Recent changes) are not on for your user group. An admin can turn them on in <a href="#/admin/userGroups/${encodeURIComponent(ORG_GROUP)}">User Groups › ${ORG_GROUP} › Home page</a>.</span></div>`; }
route('home', () => `${appbar()}<main class="home" id="main">
    <div class="home-h"><div><h1>${ORG.name}</h1><p>${ORG.user} · Administrators</p></div><span class="sp"></span><a class="small" href="#/about" style="margin-right:16px">What this demo is, and why</a><a class="small" href="#/spec" style="margin-right:16px">Tech spec and implementation plan</a><a class="small" href="#/asks">Why each change is here (${ASKS.length})</a></div>
    <div class="cards10">${APPS.map((a) => { const [t, h, warn] = STATUS[a.id]; return `<div class="c10"><a class="c10-main" href="#/${a.id}"><span class="bigic">${icon(a.ic)}</span><h3>${a.name}</h3><p>${a.d}</p></a><a class="st ${warn ? 'warn' : ''}" href="${h}" title="${t}">${t}</a></div>`; }).join('')}</div>
    ${homeInsightsOn() ? `    <div class="work">
      <section class="panel"><header><h2>Needs a look</h2><span class="small muted">${ATTN.length} items</span></header><ul class="attn">${ATTN.map(([ic, t, d, h, w]) => `<li><a href="${h}"><span class="ai">${icon(ic)}</span><span class="at"><b>${t}</b><span>${d}</span></span></a>${why(w)}</li>`).join('')}</ul></section>
      <section class="panel"><header><h2>Field sync</h2>${why('FD#8814, FD#8458')}</header><table class="tbl mini"><thead><tr><th>User</th><th>Area</th><th>Last sync</th><th>App</th></tr></thead><tbody>${SYNC.map(([n, ar, ls, v, st]) => `<tr onclick="go('#/admin/user')"><td>${n}</td><td class="small muted">${ar}</td><td class="${st === 2 ? 'bad' : st ? 'warnc' : ''}">${ls}</td><td class="small ${v !== '18.3.0' ? 'warnc' : 'muted'}">${v}</td></tr>`).join('')}</tbody></table><p class="small muted foot">Changes you make reach a phone only when it syncs.</p></section>
      <section class="panel"><header><h2>Recent changes</h2>${why('FD#8259, FD#8601')}</header><ol class="log">${CHANGES.map(([w, who, verb, what, h]) => `<li><span class="lw">${w}</span><span><b>${who}</b> ${verb} <a href="${h}">${what}</a></span></li>`).join('')}</ol></section>
    </div>` : insightsOff()}
  </main>`);

/* every ask from Notion and the GitHub boards that this demo builds, and the page that shows it */
const ASKS = [
  ['Ask 3 Dec 2026', 'Find where any concept is used, by name or UUID', 'Samanvay', '#/appdesigner/concepts'],
  ['FD#8814, FD#8458', 'Field sync health on Home and Users; "reaches the phone at next sync"', 'Support tickets', '#/home'],
  ['FD#8259, FD#8601', 'Recent changes log (who changed forms, permissions, bundles)', 'Support tickets', '#/home'],
  ['FD#7193, FD#7070, FD#7985', 'Upload: skipped rows explained, problem rows downloadable, add missing answer', 'Support tickets', '#/admin/upload'],
  ['FD#8801', 'Rename or merge a village without losing records', 'Support tickets', '#/admin/locations'],
  ['FD#7463, FD#7066', 'View-only and approver presets in user groups', 'Support tickets', '#/admin/userGroups/ASHA'],
  ['FD#7175, FD#8661, FD#7729', 'Attendance back-date window per group; undo a cancelled session', 'Support tickets', '#/app/attendance'],
  ['FD#7162, FD#6602, FD#5009', 'Media: full size, new tab, several values per filter, foldered download', 'Support tickets', '#/media'],
  ['FD#7356, FD#7598', 'Translation upload accepts partial files', 'Support tickets', '#/translations'],
  ['FD#7819, FD#8673, avni-webapp#1824', 'Plain error message instead of a stack trace', 'Support tickets', '#/app/subject/unknown'],
  ['FD#8549, FD#7567, FD#6920', 'Bundle download names the setting that blocks it', 'Support tickets', '#/appdesigner/bundle'],
  ['IMoGKHE5vk0, YNBf2V2VzUE', 'Scoping videos follow the steps', 'Samanvay', '#/appdesigner/scoping'],
  ['avni-product#1917, ops#265', 'Data Entry App: search, sort, filter', 'Udhyam', '#/app/search'],
  ['avni-webapp#1850', 'Search All: show where it matched', 'Product board', '#/app/search'],
  ['avni-webapp#1797', 'Filter search by program', 'Product board', '#/app/search'],
  ['avni-webapp#1843', 'Exited enrolments tagged in results', 'Product board', '#/app/search'],
  ['avni-webapp#1397', 'Age sorts as a number', 'Product board', '#/app/search'],
  ['avni-product#1854, ops#264', 'Web data entry limited to own catchment and privileges (DPDP)', 'Udhyam', '#/app/search'],
  ['ops#304, ops#213', 'Two-level validation in the web Data Entry App', 'Udhyam', '#/app/approvals'],
  ['avni-product#1901, ops#279', 'Coded reasons for rejection', 'Product board', '#/app/approvals'],
  ['Notion: Durga India DEA, ops#261', 'Data Entry App works like the phone (same rules and checks)', 'Durga India', '#/app/visit'],
  ['Notion: Goonj demand flows', 'Data POCs work only on the web; edits must get the same validation', 'Goonj', '#/app/visit'],
  ['avni-webapp#1801, avni-webapp#1658', 'ImageV2 shows a control; Next says what it is waiting for', 'Product board', '#/app/register'],
  ['avni-webapp#1825', 'Exit details shown; Edit exit keeps the date', 'Product board', `#/app/subject/${encodeURIComponent('Kusum Dhodi')}`],
  ['avni-webapp#1855, avni-webapp#1824', 'Breadcrumb and app bar always visible', 'Freshdesk 8802', `#/app/subject/${encodeURIComponent('Sapna Hari Budhar')}`],
  ['Notion: Gubbachi, avni-webapp#1794', 'Attendance: reason for absence required or not, “Other” in words, only students who had joined', 'Gubbachi', '#/app/attendance'],
  ['avni-webapp#1827, ops#329', 'Search the attendance list; mark all present', 'Durga India', '#/app/attendance'],
  ['Notion: Webapp Responsive on Mobile', 'Web app usable at phone width', 'Clients', '#/app/search'],
  ['avni-webapp#1781', 'Drag to reorder questions in the form designer', 'Product board', '#/appdesigner/forms/ANC%20Visit'],
  ['avni-webapp#1793, avni-product#1888, avni-webapp#1508', 'Guided camera on photo questions, also in question groups', 'Tanuh', '#/appdesigner/forms/ANC%20Visit'],
  ['avni-webapp#1810', 'Hidden concepts marked on every question', 'Tanuh', '#/appdesigner/forms/ANC%20Visit'],
  ['avni-webapp#1858', 'Timed page start and stay time', 'Product board', '#/appdesigner/forms/ANC%20Visit'],
  ['avni-webapp#1821', 'Form designer keeps unsaved work when the network drops', 'Product board', '#/appdesigner/forms/ANC%20Visit'],
  ['avni-webapp#1461', 'Search in App Designer', 'Product board', '#/appdesigner/forms'],
  ['avni-webapp#1805, avni-webapp#1807', 'Approval and rejection forms mapped to visits and programs', 'Product board', '#/appdesigner/forms'],
  ['avni-product#1928, avni-webapp#1851, avni-webapp#1852', 'Home template per user group, with priority', 'Product board', '#/appdesigner/dashboard'],
  ['avni-product#1915, avni-webapp#1830', 'Open a dashboard from a card', 'Tanuh', '#/appdesigner/reportCard'],
  ['avni-webapp#1746', 'No error when a rule is not configured', 'Product board', '#/appdesigner/ruleFailures'],
  ['Scoping and modelling sheets', 'Answer scoping step by step inside the web app; get the three sheets and the app', 'Samanvay team', '#/appdesigner/scoping'],
  ['avni-webapp#1859', 'Create button only for users who can create', 'Freshdesk 8815', '#/admin/locations'],
  ['avni-webapp#1765', 'Readable message for a login ID with a space', 'Product board', '#/admin/user/new'],
  ['avni-webapp#1860, avni-webapp#1769, avni-webapp#1758', 'Upload identifier ranges, exited and cancelled enrolments', 'Product board', '#/admin/upload'],
  ['avni-webapp#1853', 'Organisation logo in organisation settings', 'Product board', '#/admin/organisationDetails'],
  ['avni-webapp#1854, avni-webapp#1782', 'Subject Assignment: working sort, no reload loop, scrolling', 'Product board', '#/assignment/subjectAssignment'],
  ['ops#180, avni-webapp#1779', 'Media Viewer: preview, select and download', 'Support', '#/media'],
];
route('asks', () => `${appbar()}<main class="home" id="main"><div class="crumbs"><a href="#/home">Home</a> <span>›</span> <span>Asks in this demo</span></div>
  <div class="page-h"><div><h1>Client and product-board asks in this demo</h1><p>From the Notion client pages and the avni-product, avni-webapp and product-ops boards. Each row opens the screen that shows it. Screens, menus and names are otherwise as today.</p></div></div>
  <div class="table-wrap"><table class="tbl"><thead><tr><th>Source</th><th>Ask</th><th>Status</th><th>From</th><th></th></tr></thead><tbody>${ASKS.map(([s, t, w, r]) => `<tr onclick="go('${r}')"><td style="white-space:nowrap">${s.split(/,\s*/).map(src).join('')}</td><td>${t}</td><td>${s.split(/,\s*/).every((x) => SHIPPED.has(x.trim())) ? '<span class="tag ok">Already in Avni</span>' : s.split(/,\s*/).some((x) => SHIPPED.has(x.trim())) ? '<span class="tag">Partly in Avni</span>' : '<span class="tag info">New</span>'}</td><td class="small muted">${w}</td><td><a class="btn sm" href="${r}">Open</a></td></tr>`).join('')}</tbody></table></div></main>`,
  () => $$('a.src[href]').forEach((a) => a.addEventListener('click', (e) => e.stopPropagation())));
