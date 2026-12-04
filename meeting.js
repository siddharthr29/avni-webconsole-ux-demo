/* MEETING GUIDE (for presenting only, not part of the product design).
   "Explain this page" walks through the important changes on the current page with driver.js (MIT, loaded from jsDelivr
   at a fixed version only when a walkthrough starts). Steps whose element isn't on screen are skipped. */
const DRIVER_V = '1.3.1';
const DRIVER_CSS = `https://cdn.jsdelivr.net/npm/driver.js@${DRIVER_V}/dist/driver.css`;
const DRIVER_JS = `https://cdn.jsdelivr.net/npm/driver.js@${DRIVER_V}/dist/driver.js.iife.js`;
const st = (element, title, description, side) => ({ element, popover: { title, description, side: side || 'bottom', align: 'start' } });

const TOURS = {
  about: [st('.ab-hero h1', 'What this is', 'A clickable mockup of the web console. Same 10 apps, menus and names. Nothing saves.'), st('.hero-art', 'The idea in one picture', 'Today’s Home shows ten identical tiles. In the demo each tile says what needs you.', 'left'), st('.loop-art', 'Why', 'About half of the 89 tickets we read were us doing something the user could have done with a clearer screen.'), st('.tchart', 'Where people get stuck', 'Uploads, permissions, the Data Entry App and App Designer lead.', 'right'), st('.mf', 'How we made it', 'Live console, tickets, client notes, Kobo and SurveyCTO docs, and the Avni code went in. A demo and a tech spec came out.'), st('.ab-tour', 'Where to look', 'Each tile opens the app it describes. Press “Explain this page” on any page for its walkthrough.', 'top')],
  home: [st('.cards10', 'Same 10 apps', 'Same order and names as today. Each card now ends with one line saying what needs you.'), st('.c10:first-child a.st', 'A status on every card', 'Red dot: something needs action. Grey: just information. Click it to go straight there.'), st('.c10:first-child .c10-info', 'Descriptions behind ⓘ', 'The card stays clean; the explanation is one hover away.', 'left'), st('.hsearch', 'Search for a task', 'Type “add a user”, a form or a person. People who use the console now and then don’t learn menus; they search.', 'bottom'), st('.hside', 'The left panel', 'Common tasks in plain words. If a group has “See Home insights” on, this becomes their work: needs a look, field sync, recent changes.', 'right'), st('.h-help', 'Help is always here', 'A setup video, the guide and the team, without leaving Home.', 'top')],
  'admin/userGroups': [st('.callout.ev', 'The permission trap', 'Permissions add up across groups and Everyone has all of them, so restricting a group does nothing. One click fixes it, with undo.'), st('.acc', 'What can this user do?', 'Pick any user: every action, allowed or not, and which group allows it. Our most common access ticket answered on screen.', 'top')],
  'admin/userGroups/*': [st('.presets', 'Presets', 'View only, Data entry, Supervisor, Admin: the whole grid in one click.'), st('table.perm', 'One grid', 'Rows are subject types and programs, columns are actions. Approve and Edit after approval are columns.'), st('.approve-note', 'Approvals in plain words', 'What Approve does, which forms need it, and the rule that no one approves their own entry.', 'top'), st('[data-insights]', 'Home insights', 'Decides who sees the work panels on Home. Off by default.', 'right')],
  'admin/user': [st('.listbar', 'Filters support asks for first', 'Not synced 7+ days, old app version, disabled.'), st('.tbl', 'Last sync and app version', 'Per user, in the list, so a support call starts with the answer.', 'top')],
  'admin/user/*': [st('.input-sfx', 'The full login', 'The @org ending sits inside the field, because users type it on the phone.'), st('#cansee', 'What this user can see', 'Villages, actions and phone status, updated as you edit. Warns if Everyone gives them more.', 'left')],
  'admin/addressLevelType': [st('.ladder', 'A ladder, not numbers', 'District › Block › Village › Hamlet, with how many places at each level and where people are registered.')],
  'admin/catchment': [st('.callout.cover', 'Villages no phone gets', 'Places in no catchment are named, with a one-click fix.')],
  'admin/locations': [st('.tree, .card', 'Tree view', 'See where a village sits; villages with no user are flagged.')],
  'admin/upload': [st('.upgrid', 'Pick the right sample', 'Each type shows its columns with an example.'), st('#drop', 'Checked before it runs', 'Each bad row says why, before anything is saved.', 'top'), st('.tbl', 'Download problem rows', 'Fix only the rows that failed and upload them again.', 'top')],
  'admin/organisationDetails': [st('.card', 'Rules in one place', 'Attendance back-dating per group, which forms need approval, UAT or production.'), st('#f-db', 'Locked', 'DB user can’t be changed here; that would disconnect reports.', 'top')],
  'appdesigner/subjectType': [st('.page-h p', 'Plain meaning', 'Every modelling page starts with one sentence on what the thing is.'), st('.amap', 'How your app fits together', 'Who you register → programs → visits. Each box opens its page. This is the modelling learning curve, drawn.', 'bottom')],
  'appdesigner/program': [st('.amap', 'Same map, programs highlighted', 'Every modelling page shows where it sits in the whole app.')],
  'appdesigner/encounterType': [st('.amap', 'Same map, visits highlighted', 'Each visit opens its form.')],
  'appdesigner/forms': [st('.amap', 'The map, above the forms', 'Which visit each form belongs to.'), st('.page-h .btn.primary', 'New form asks plain questions', 'Who is it about? When is it filled? It shows what it will create, in plain words and in Avni’s words.', 'left')],
  'appdesigner/forms/*': [st('#lint', 'Check this form', 'Finds missing limits, future dates and broken references before phones get the form.', 'bottom'), st('#hist', 'History', 'Who changed what, and restore any version.', 'bottom'), st('#pv', 'Phone preview', 'See the page as a field worker will.', 'bottom'), st('.fd-side, .card.fd-side', 'Edit a question', 'Type, limits and rules; “used in N forms” before you change a shared question.', 'left')],
  'appdesigner/concepts': [st('#cfq', 'Find any question', 'By name or by pasting a UUID, including an answer’s UUID.'), st('#cfd', 'Everywhere it is used', 'Forms, rules, cards and filters, so you know what a change breaks.', 'left')],
  'appdesigner/scoping': [st('#scsteps, .sc-steps', 'Scoping as questions', 'The scoping and modelling sheets, step by step.'), st('#scv', 'Video follows the step', 'The training video jumps to the chapter for each step.', 'left'), st('#scnext', 'Creates the app', 'At the end, the answers become the sheets and the app.', 'top')],
  'appdesigner/templates': [st('.tpl, .card', 'Start from a template', 'What each adds, before you apply it.')],
  'appdesigner/ruleFailures': [st('.rf', 'Errors in plain words', 'What went wrong, how to fix it, who it hit, with the raw error folded away.'), st('.rf .btn', 'Open the rule', 'Straight to the form’s rules.', 'left')],
  'appdesigner/dashboard/*': [st('.db-layout', 'Full page dashboard editor', 'Sections and cards, with the checks the server enforces.'), st('#dphone', 'Phone preview', 'The Home page a field worker will see.', 'left')],
  'app/work': [st('main > .dea-nav', 'Four tabs', 'Your work, Find a person, Entries, Attendance. It used to be six tabs.'), st('.dea-intro', 'How it works, in three steps', 'Shown on the first visit; one line on web and phone sharing the same data.'), st('.wk-sum', 'Everything waiting for you', 'To approve, sent back, overdue, due this week, drafts: one list, the product’s “one list of work”.'), st('.wk-g', 'One action per row', 'Review, Fix it, Do visit or Continue. Your own entry says you can’t approve it, and why.', 'top')],
  'app/visit/*': [st('.pstrip', 'Whose form this is', 'Always visible while filling.'), st('#wst', 'Named steps', 'You see where you are and what is left, ending with Review and save.', 'right')],
  'app/search': [st('#ffbtn', 'Filters on request', 'One search box first; filters open only when needed.'), st('#sq', 'One search box', 'Name, ID, phone or any answer. Press / to search, Enter opens the first result.'), st('#sres', 'Where it matched', 'Each result says if it matched the name, ID, phone or an answer.', 'top')],
  'app/due': [st('.due-sum', 'Due work', 'The phone’s dashboard on the web: overdue, due this week, later.'), st('.due-g', 'By village, with the ASHA', 'Do visit opens the form; cancel needs a reason; tick rows to print a day sheet.', 'top')],
  'app/quick': [st('.qe-set', 'Quick entry from paper', 'Pick the form, village and register page once.'), st('.qe-new', 'Keyboard only', 'Tab moves, Enter saves the row, village and date carry over. Same checks as the phone.', 'top'), st('.qe-prog', 'Progress', 'Lines entered against the lines on the paper page.')],
  'app/entries': [st('.ent-bar', 'Entries per form', 'A column per question, with filters: like KoboToolbox’s data table.'), st('#etbl', 'Bad values stand out', 'Outside the designer’s limits or clinically severe values are marked. Click a row to fix it with a reason.', 'top')],
  'app/duplicates': [st('.dup-list', 'Possible duplicates', 'Found by name sound, phone, village, age and family names.', 'right'), st('.dup-t', 'Side by side', 'Differences marked; keep one record and the other’s visits move to it.', 'left')],
  'app/subject/*': [st('.pp-next', 'Next up', 'What is due for this person, first, with Do visit.'), st('ol.tl', 'One timeline', 'Registration, enrolment, visits with their values, cancellations and edits, newest first.', 'top')],
  'app/approvals': [st('#aplist', 'Approvals on the web', 'Coded reasons, and no one approves their own entry.', 'right')],
  'app/attendance': [st('#atdef', 'Everyone starts present', 'Tap only the absentees.'), st('#addst', 'Add many students at once', 'Or register a new one from here.', 'left'), st('#alist', 'Attendance', 'Back-dating limited per group; undo a cancelled session.', 'top')],
  'superadmin/home': [st('.sa-kpi', 'For the Samanvay team', 'Live production organisations at a glance. Updated daily.'), st('.sa-usage', 'Who is drifting away', 'Sync coverage, how often users sync and a 12-week trend. Churned and at-risk first. Click a row for who stopped syncing.', 'top')],
  'superadmin/organisation': [st('#saq', 'Find any organisation', 'By name, suffix, org id or a pasted login like sunita@prerna.'), st('.sa-orgs', 'Health in the list', 'What needs a look, per organisation.', 'top')],
  'superadmin/organisation/*': [st('.sa-health', 'Health', 'Users, sync, old apps, rule failures, uploads, report lag.'), st('.page-h .btn.primary', 'Go to organisation safely', 'Read-only by default, a reason is asked, and every entry is logged.', 'left')],
  'superadmin/accountOrgAdmin': [st('.callout', 'Access review', 'Who can enter every client’s data. Flags old and shared logins.')],
  spec: [st('.spec-main h1, main h1', 'Tech spec', 'What exists in the code, what is new, the APIs, and the order to build it.')],
};
function tourKey() {
  const p = (location.hash.replace(/^#\/?/, '') || 'about').split('/').filter(Boolean);
  const def = { app: 'work', admin: 'addressLevelType', appdesigner: 'forms', superadmin: 'home' };
  if (p.length === 1 && def[p[0]]) p.push(def[p[0]]);
  const cands = [p.join('/'), p.length > 2 ? `${p[0]}/${p[1]}/*` : '', `${p[0]}/${p[1]}`, p[0]].filter(Boolean);
  return cands.find((k) => TOURS[k]);
}
const guideOn = () => localStorage.getItem('avni-guide') !== 'off';
function loadDriver() {
  if (window.driver && window.driver.js) return Promise.resolve();
  return new Promise((ok, fail) => {
    if (!document.querySelector(`link[href="${DRIVER_CSS}"]`)) document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${DRIVER_CSS}" crossorigin="anonymous">`);
    const s = document.createElement('script'); s.src = DRIVER_JS; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = fail; document.head.append(s);
    setTimeout(() => fail(new Error('timeout')), 8000);
  });
}
async function explainPage() {
  const k = tourKey(); if (!k) return toast('No walkthrough for this page yet');
  const steps = TOURS[k].filter((x) => document.querySelector(x.element)).map((x) => ({ ...x, element: x.element.split(',').map((s) => s.trim()).find((s) => document.querySelector(s)) }));
  if (!steps.length) return toast('Nothing to point at on this page right now');
  try { await loadDriver(); } catch (e) { return toast('The meeting guide needs internet: it loads driver.js from jsDelivr'); }
  const d = window.driver.js.driver({ showProgress: true, progressText: '{{current}} of {{total}}', nextBtnText: 'Next', prevBtnText: 'Back', doneBtnText: 'Done', popoverClass: 'avni-guide', smoothScroll: true, steps });
  d.drive();
}
function guideButton() {
  let b = $('#guide'); const show = guideOn() && !!tourKey();
  if (!b) { document.body.insertAdjacentHTML('beforeend', `<button type="button" class="guide-btn" id="guide" title="For presenting in a meeting">${icon('spark')}Explain this page</button>`); b = $('#guide'); b.onclick = explainPage; }
  b.hidden = !show;
}
window.addEventListener('hashchange', () => setTimeout(guideButton, 0));
document.addEventListener('DOMContentLoaded', guideButton); setTimeout(guideButton, 0);
function toggleGuide() { localStorage.setItem('avni-guide', guideOn() ? 'off' : 'on'); closeDialog(); guideButton(); toast(`Meeting guide button ${guideOn() ? 'shown' : 'hidden'}`); }
/* the account menu gets a switch for the meeting button */
(() => { const prev = account; account = function () { prev(); const db = $('#dialog .db'); if (db) db.insertAdjacentHTML('beforeend', `<div class="row" style="margin-top:10px"><button class="toggle ${guideOn() ? 'on' : ''}" onclick="toggleGuide()" aria-label="Show the meeting guide button"></button><span>Show “Explain this page” (meeting guide)</span></div>`); }; })();
