/* ABOUT: the first screen. For the Samanvay team: what this demo is, why we made it, how, and where to look.
   Illustrations and diagrams are plain SVG/HTML in the demo's own palette. Ticket counts: audit/04 (support tickets read in full). */

/* hero illustration: the same Home screen, today and in the demo */
function heroArt() {
  const W = 260, H = 214, tw = 42, th = 50, gx = 6, gy = 8;
  const frame = (x, bar, inner, label, sub) => `<g transform="translate(${x},0)"><rect x="0.5" y="0.5" width="${W}" height="${H}" rx="8" fill="#fff" stroke="#D5DBE2"/><path d="M0.5 8.5a8 8 0 0 1 8-8h${W - 16}a8 8 0 0 1 8 8v12h-${W}z" fill="${bar}"/><rect x="10" y="7" width="54" height="6" rx="3" fill="#fff" opacity=".8"/>${inner}<text x="0" y="${H + 26}" font-size="13" font-weight="600" fill="#1A1F26">${label}</text><text x="0" y="${H + 44}" font-size="12" fill="#586170">${sub}</text></g>`;
  const tiles = (fn) => Array.from({ length: 10 }, (_, i) => fn(12 + (i % 5) * (tw + gx), 34 + Math.floor(i / 5) * (th + gy), i)).join('');
  const before = tiles((x, y) => `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="3" fill="#fff" stroke="#E1E5EA"/><circle cx="${x + tw / 2}" cy="${y + 19}" r="7" fill="#90A4AE"/><rect x="${x + 9}" y="${y + 34}" width="${tw - 18}" height="4" rx="2" fill="#B0BAC5"/>`)
    + `<rect x="12" y="152" width="236" height="50" rx="4" fill="#F6F7F9"/><text x="130" y="181" text-anchor="middle" font-size="11" fill="#8B94A1">empty</text>`;
  const warn = [0, 1, 3, 7];
  const after = tiles((x, y, i) => `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="3" fill="#fff" stroke="#E1E5EA"/><rect x="${x + 5}" y="${y + 6}" width="6" height="6" rx="1" fill="#1565C0"/><rect x="${x + 14}" y="${y + 7}" width="${tw - 20}" height="4" rx="2" fill="#1A1F26"/><rect x="${x + 5}" y="${y + 17}" width="${tw - 10}" height="3" rx="1.5" fill="#C6CCD5"/><rect x="${x + 5}" y="${y + 23}" width="${tw - 16}" height="3" rx="1.5" fill="#C6CCD5"/><line x1="${x}" x2="${x + tw}" y1="${y + 35}" y2="${y + 35}" stroke="#E1E5EA"/><circle cx="${x + 8}" cy="${y + 42}" r="2.5" fill="${warn.includes(i) ? '#B3261E' : '#B3BBC6'}"/><rect x="${x + 13}" y="${y + 40.5}" width="${tw - 19}" height="3" rx="1.5" fill="#586170"/>`)
    + [0, 1, 2].map((k) => `<rect x="${12 + k * 80}" y="152" width="76" height="50" rx="4" fill="#fff" stroke="#E1E5EA"/><rect x="${18 + k * 80}" y="158" width="36" height="4" rx="2" fill="#1A1F26"/>${[0, 1, 2].map((r) => `<rect x="${18 + k * 80}" y="${169 + r * 10}" width="${[56, 44, 50][r]}" height="3" rx="1.5" fill="#C6CCD5"/>`).join('')}`).join('');
  return `<svg class="hero-art" viewBox="0 0 560 262" role="img" aria-labelledby="hero-art-t"><title id="hero-art-t">The Home screen today: ten identical tiles and an empty space. In the demo: the same ten tiles, each with a line saying what needs attention, and work panels below.</title>
    ${frame(0, '#2196F3', before, 'Today', 'Same ten tiles, no sign of what needs you')}
    <path d="M272 107h12" stroke="#8B94A1" stroke-width="1.5"/><path d="M282 102l6 5-6 5" fill="none" stroke="#8B94A1" stroke-width="1.5"/>
    ${frame(300, '#1565C0', after, 'In this demo', 'Each tile says what needs you')}</svg>`;
}

/* why: the support loop today, and the goal */
function loopArt() {
  const box = (x, y, w, t, s, tone) => `<g transform="translate(${x},${y})"><rect width="${w}" height="56" rx="8" fill="${tone === 'red' ? '#FEF4F3' : tone === 'green' ? '#EFF7F1' : '#fff'}" stroke="${tone === 'red' ? '#F0C4BF' : tone === 'green' ? '#CFE6D6' : '#D5DBE2'}"/><text x="14" y="24" font-size="14" font-weight="600" fill="#1A1F26">${t}</text><text x="14" y="42" font-size="12" fill="#586170">${s}</text></g>`;
  const arr = (x1, y, x2) => `<path d="M${x1} ${y}H${x2 - 6}" stroke="#8B94A1" stroke-width="1.5"/><path d="M${x2 - 7} ${y - 5}l6 5-6 5" fill="none" stroke="#8B94A1" stroke-width="1.5"/>`;
  return `<svg class="loop-art" viewBox="0 0 900 236" role="img" aria-labelledby="loop-t"><title id="loop-t">Today: an NGO admin meets a confusing screen, raises a ticket, and Samanvay does the task, again next time. With this demo: the screen explains itself and checks the work, and the admin finishes alone.</title>
    <text x="0" y="16" font-size="12" font-weight="600" fill="#B3261E" letter-spacing=".02em">TODAY</text>
    ${box(0, 28, 190, 'NGO admin', 'needs a change done', '')}${arr(196, 56, 236)}
    ${box(236, 28, 200, 'A confusing screen', 'model words, code, raw errors', 'red')}${arr(442, 56, 482)}
    ${box(482, 28, 190, 'Ticket or a call', 'waits for us', '')}${arr(678, 56, 718)}
    ${box(718, 28, 182, 'Samanvay does it', 'and again next time', 'red')}
    <path d="M809 90v18a8 8 0 0 1-8 8H103a8 8 0 0 1-8-8V90" fill="none" stroke="#C6CCD5" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M90 96l5-7 5 7" fill="none" stroke="#C6CCD5" stroke-width="1.5"/>
    <text x="452" y="134" text-anchor="middle" font-size="12" fill="#586170">About half of the 89 tickets we read ended this way</text>
    <text x="0" y="168" font-size="12" font-weight="600" fill="#1B7A3D" letter-spacing=".02em">WITH THIS DEMO</text>
    ${box(0, 180, 190, 'NGO admin', 'needs a change done', '')}${arr(196, 208, 236)}
    ${box(236, 180, 300, 'The screen explains and checks', 'plain words, a preview, the reason for an error', 'green')}${arr(542, 208, 582)}
    ${box(582, 180, 190, 'Done', 'no ticket', 'green')}</svg>`;
}

/* where people get stuck: support tickets read in full, by theme (one series: one hue, sorted, value at the bar end, table view) */
const THEMES = [['Uploads and bundles', 15], ['Access and permissions', 11], ['Data Entry App screens breaking', 11], ['App Designer losing work or failing', 11], ['Media Viewer', 10], ['Web, phone and reports disagree', 9], ['Finding a person', 8], ['Attendance', 6], ['Translations', 4], ['Approvals', 3]];
function themeChart() {
  return `<figure class="tchart"><figcaption><b>Where people get stuck</b><span class="small muted">Support tickets about the web console, read in full, by theme</span></figcaption>
    <ol class="tbars">${THEMES.map(([t, n]) => `<li title="${t}: ${n} tickets"><span class="tb-l">${t}</span><span class="tb-t"><span class="tb-b" style="width:${n / 15 * 100}%"></span></span><span class="tb-v">${n}</span></li>`).join('')}</ol>
    <details class="small tb-tab"><summary>Show as a table</summary><table class="tbl mini"><thead><tr><th>Theme</th><th class="num">Tickets</th></tr></thead><tbody>${THEMES.map(([t, n]) => `<tr><td>${t}</td><td class="num">${n}</td></tr>`).join('')}</tbody></table></details></figure>`;
}

/* how we made it */
function makeFlow() {
  const col = (t, items, cls = '') => `<div class="mf-col ${cls}"><h3>${t}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`;
  return `<div class="mf">${col('What we looked at', ['The live console, every screen, read-only', '89 support tickets, every message', 'Client notes and product-board cards', 'KoboToolbox and SurveyCTO help pages', 'The Avni code, latest version'])}
    <span class="mf-arr" aria-hidden="true"></span>${col('What we built', ['This clickable demo', 'Same 10 apps, menus and names', 'Each app reworked inside its pages', 'Each change cites where it came from'], 'mf-main')}
    <span class="mf-arr" aria-hidden="true"></span>${col('What we wrote', [`<a href="#/spec">Tech spec</a>: ${SPEC.length} items, APIs, order to build`, 'Audits: live console, Kobo and SurveyCTO, Admin, visual design', `<a href="#/asks">${ASKS.length} client and board asks</a> traced to screens`])}
    <span class="mf-arr" aria-hidden="true"></span>${col('What we need from you', ['Tell us what is wrong or missing', 'Product and engineering pick what to build first', 'Implementation tries it with one client'], 'mf-ask')}</div>`;
}

/* map of the demo: every app, what changed, click to open */
const DEMO_MAP = [
  ['users', 'Admin', 'Who can do what, in plain words; a location ladder; uploads that explain each skipped row', '#/admin/userGroups'],
  ['tool', 'Create App', 'A map of how your app fits together; New form asks plain questions; scoping questionnaire with videos', '#/appdesigner/subjectType'],
  ['keyboard', 'Data Entry App', 'Due work, quick entry from paper, a table per form, duplicates, a person page that starts with what is due', '#/app/due'],
  ['home', 'Home', 'Each card says what needs you; work panels for chosen user groups', '#/home'],
  ['chart', 'Reports', 'Exports that say what they contain and why one failed', '#/export/export'],
  ['image', 'Media Viewer', 'Full-size photos, several values per filter, foldered downloads', '#/media'],
  ['lang', 'Translations', 'Partial files accepted; what is missing, per language', '#/translations'],
  ['check', 'Assignment', 'Sort and scroll that work; who is unassigned', '#/assignment/subjectAssignment'],
  ['cast', 'Broadcast', 'News and WhatsApp with a preview of what users get', '#/broadcast/news'],
  ['help', 'Support And Training', 'A ticket that attaches the page, app version and last sync', '#/help'],
  ['lock', 'Super admin (internal)', 'Which organisations are drifting away; read-only entry with a reason and a log', '#/superadmin/home'],
];
const BEFORE_AFTER = [
  ['Starting a new app', 'Create subject types, programs, encounter types and forms on separate pages; the first screen has two code editors.', 'A map shows how they fit; New form asks who it is about and when it is filled, then sets up the rest.'],
  ['Finding a question', 'Hundreds of concepts in pages of 10, answers mixed with questions; “used in” only on each concept’s own page.', 'One search by name or UUID, with every form that uses it.'],
  ['An upload that fails', '“Completed with errors” and an error file to download.', 'Each row says why it was skipped and what to change.'],
  ['Who can do what', 'Privileges add up across groups, and the Everyone group has all of them until someone turns that off.', 'A warning with a one-click fix, and a checker that shows what any user can do and why.'],
];

route('about', () => `${appbar()}<main class="home about" id="main">
  <section class="ab-hero"><div class="ab-hero-t"><p class="ab-eyebrow">For the Samanvay team · a clickable mockup, nothing saves</p><h1>The Avni web console, made easier to use</h1>
    <p class="ab-lead">Same 10 apps, menus and names as today. Each screen is reworked so an NGO admin can do the job without calling us, and every change says where the ask came from.</p>
    <div class="row ab-cta"><a class="btn primary" href="#/home">Walk through the demo</a><a class="btn" href="#/spec">Tech spec and plan</a></div></div>${heroArt()}</section>
  <div class="abk"><div><b>10</b><span>apps kept as they are</span></div><div><b>89</b><span>support tickets read in full</span></div><div><b>${ASKS.length}</b><span>client and board asks traced</span></div><div><b>${SPEC.length}</b><span>items in the tech spec</span></div></div>

  <h2 class="ab-h">Why we did this</h2>
  <div class="card ab-loop">${loopArt()}</div>
  <div class="ab-why2"><div class="card">${themeChart()}</div>
    <div class="card ab-curve"><h3>The modelling learning curve</h3><p>KoboToolbox and SurveyCTO get a new user to a working form in minutes. Avni asks for subject types, programs, encounter types and concepts first, and shows code on the first screen.</p><p>Avni is far stronger after that first form: follow-ups, schedules, case history, offline work. So the console should be as quick to start as they are, then reveal the rest when it is needed.</p><p class="small muted">From the live console walk-through and 53 KoboToolbox and SurveyCTO help pages.</p></div></div>

  <h2 class="ab-h">How we made it</h2>${makeFlow()}

  <h2 class="ab-h">What changed, app by app <span class="small muted">click to open</span></h2>
  <ol class="ab-tour">${DEMO_MAP.map(([ic, t, d, h]) => `<li><a href="${h}"><span class="ab-ic">${icon(ic)}</span><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol>

  <h2 class="ab-h">Four things that change</h2>
  <div class="table-wrap"><table class="tbl ab-ba"><thead><tr><th>Task</th><th>Today</th><th>In this demo</th></tr></thead><tbody>${BEFORE_AFTER.map(([t, b, a]) => `<tr><td><b>${t}</b></td><td>${b}</td><td>${a}</td></tr>`).join('')}</tbody></table></div>

  <h2 class="ab-h">How to read the screens</h2>
  <ul class="ab-read">
    <li>Small grey references such as ${src('FD#7193')} ${src('avni-webapp#1850')} link to the ticket or card behind a change. A green ✓ means it is already in Avni.</li>
    <li>“On this page” at the top of each screen lists what changed there. Click it to open.</li>
    <li>The account menu (top right) can show the screens a new organisation sees, and opens the Super admin view.</li>
  </ul>
</main>`);
