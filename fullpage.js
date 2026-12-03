/* Create App › Offline Dashboard › a dashboard: the Full page view type exactly as coded in
   avni-webapp#1847 (App Designer + save check), avni-server#1115 (view_type 'FullPage'), avni-models#76, avni-client#2247 (phone).
   Messages and phone states are taken word for word from those PRs. */
const DASHES = {
  'ASHA Home': { sections: [{ name: 'Today', type: 'FullPage', cards: ['Today’s visits (Custom Design Card)'] }] },
  'Supervisor Home': { sections: [{ name: 'Work', type: 'Tile', cards: ['Due ANC visits', 'Overdue visits', 'High risk pregnancies'] }, { name: 'Team', type: 'List', cards: ['Not synced 7+ days'] }] },
  'High risk follow-up': { sections: [{ name: 'Follow-up', type: 'List', cards: ['High risk pregnancies', 'Referred, not visited'] }] },
};
const CARD_KIND = (c) => /Custom Design Card/.test(c) ? 'design' : 'data';
const VIEW_LABEL = { Default: 'Default', Tile: 'Tile', List: 'List', FullPage: 'Full page' };
/* the save check from DashboardService.validate in avni-webapp#1847 */
function fullPageErrors(d) {
  const live = d.sections.filter((s) => !s.deleted);
  for (const s of live) if (!s.cards.length) return ['Please add cards to the section.'];
  if (!live.some((s) => s.type === 'FullPage')) return [];
  if (live.length > 1) return ['A Full page dashboard has only one section. Remove the other sections, or choose Tile or List.'];
  const cs = live[0].cards;
  if (cs.length !== 1 || CARD_KIND(cs[0]) !== 'design') return ['Full page needs exactly one Custom Design Card in its section.'];
  return [];
}
const _dashPage = PAGES.appdesigner.dashboard;
PAGES.appdesigner.dashboard = (a, l) => a[0] ? dashEditor(decodeURIComponent(a[0])) : _dashPage(a, l);
const _dashAfter = PAGES.appdesigner.__after.dashboard;
PAGES.appdesigner.__after.dashboard = (a) => { if (a[0]) return wireDash(decodeURIComponent(a[0])); if (_dashAfter) _dashAfter(a); LISTS.od && (LISTS.od.open = (n) => go(`#/appdesigner/dashboard/${encodeURIComponent(n)}`)); drawList('od'); };

function dashEditor(name) {
  return head('appdesigner', name, 'Offline dashboard · shown on the phone', `<span class="small muted" id="dsaved"></span><button class="btn" onclick="homeTemplate()">Home template…</button><button class="btn primary" id="dsave">${icon('ok')}Save</button>`) +
    improved(['Full page is a section view type beside Tile, List and Default; the phone shows the section’s one Custom Design Card as the whole dashboard [avni-webapp#1834, avni-product#1915]', 'App Designer refuses to save any other shape, with the exact messages below; the server stores view_type FullPage and carries it through sync and bundles, with no migration [avni-webapp#1847, avni-server#1115, avni-models#76]', 'Phone: the page fills the screen under the header and filter bar, ends above the bottom bar, keeps the old page with an “Updating…” bar while it recalculates, and holds a page whose rule never finished behind “Load page” [avni-client#2236, avni-client#2247]', 'Status: PRs open, not merged into a release yet']) +
    `<div class="fd" style="grid-template-columns:minmax(0,1fr) 360px"><div id="dsecs"></div><aside><div class="phone-frame" id="dphone"></div><div class="row" style="margin-top:8px;flex-wrap:wrap" id="dstates"></div></aside></div>`;
}
function wireDash(name) {
  const d = DASHES[name] || (DASHES[name] = { sections: [{ name: 'Section 1', type: 'Tile', cards: [] }] });
  let state = 'ready';
  const draw = () => {
    const errs = fullPageErrors(d);
    $('#dsecs').innerHTML = d.sections.map((s, i) => s.deleted ? '' : `<section class="feg"><header><input class="pgname" data-sn="${i}" value="${esc(s.name)}" aria-label="Section name"><label class="small muted">View type</label><select class="input" data-st="${i}" style="width:130px">${['Default', 'Tile', 'List', 'FullPage'].map((t) => `<option value="${t}" ${t === s.type ? 'selected' : ''}>${VIEW_LABEL[t]}</option>`).join('')}</select><button class="btn sm ghost" data-sdel="${i}" title="Remove section">${icon('x')}</button></header>
      <div class="els">${s.cards.map((c, j) => `<div class="fe"><span class="dt">${CARD_KIND(c) === 'design' ? 'Design' : 'Data'}</span><span class="nm" style="flex:1">${esc(c)}</span><button class="et-x" data-cdel="${i}.${j}" aria-label="Remove card">${icon('x')}</button></div>`).join('') || '<p class="small muted" style="margin:6px 8px">No cards yet.</p>'}
      <div class="row" style="padding:4px 6px"><select class="input" data-cadd="${i}" style="max-width:340px"><option value="">Add a card…</option>${['Today’s visits (Custom Design Card)', 'Village summary (Custom Design Card)', 'Due ANC visits', 'Overdue visits', 'High risk pregnancies'].map((c) => `<option>${c}</option>`).join('')}</select></div></div></section>`).join('') +
      `<button class="btn" id="daddsec">${icon('plus')}Add section</button>
      <div id="derr">${errs.length ? `<div class="callout bad" style="margin-top:12px">${icon('alert')}<div>${errs[0]} ${why('avni-webapp#1847')}</div></div>` : ''}</div>
      <h4 class="sec" style="margin-top:18px">How it is stored</h4><table class="tbl mini"><thead><tr><th>Section</th><th>Shown as</th><th>Saved view_type</th></tr></thead><tbody>${d.sections.filter((s) => !s.deleted).map((s) => `<tr><td>${esc(s.name)}</td><td>${VIEW_LABEL[s.type]}</td><td><code class="uuid">${s.type}</code></td></tr>`).join('')}</tbody></table><p class="small muted">The label is for display only; the request sends the enum name, which the server reads with ViewType.valueOf. ${why('avni-server#1115')}</p>`;
    drawPhone(d, errs, state);
    $('#dstates').innerHTML = `<span class="small muted">Phone state:</span>${[['ready', 'Ready'], ['loading', 'First open'], ['updating', 'Updating'], ['error', 'Rule error'], ['missing', 'Not downloaded'], ['held', 'Closed mid-rule']].map(([k, l]) => `<button class="chip ${state === k ? 'on' : ''}" data-ps="${k}">${l}</button>`).join('')}`;
    $$('[data-ps]').forEach((b) => b.onclick = () => { state = b.dataset.ps; draw(); });
    $$('[data-st]').forEach((x) => x.onchange = () => { d.sections[+x.dataset.st].type = x.value; draw(); });
    $$('[data-sn]').forEach((x) => x.oninput = () => { d.sections[+x.dataset.sn].name = x.value; });
    $$('[data-sdel]').forEach((x) => x.onclick = () => { d.sections[+x.dataset.sdel].deleted = true; draw(); });
    $$('[data-cdel]').forEach((x) => x.onclick = () => { const [i, j] = x.dataset.cdel.split('.').map(Number); d.sections[i].cards.splice(j, 1); draw(); });
    $$('[data-cadd]').forEach((x) => x.onchange = () => { if (x.value) { d.sections[+x.dataset.cadd].cards.push(x.value); draw(); } });
    $('#daddsec').onclick = () => { d.sections.push({ name: `Section ${d.sections.length + 1}`, type: 'Tile', cards: [] }); draw(); };
  };
  $('#dsave').onclick = () => { const e = fullPageErrors(d); if (e.length) { toast(e[0]); return; } $('#dsaved').textContent = 'Saved'; toast('Dashboard saved. Phones get it at their next sync.'); };
  draw();
}
function drawPhone(d, errs, state) {
  const live = d.sections.filter((s) => !s.deleted), full = !errs.length && live.length === 1 && live[0].type === 'FullPage';
  const header = `<div class="pf-bar"><b>Home</b><span>${icon('search')}</span></div><div class="pf-filter"><span class="chip on">Village: Bhovadi ✕</span><span class="chip">Due this week</span></div>`;
  const bottom = `<div class="pf-bottom"><span class="on">Home</span><span>Register</span><span>Sync</span><span>More</span></div>`;
  let body;
  if (full) {
    const page = `<div class="pf-page"><h5>Today · Bhovadi</h5><div class="pf-kpis"><div><b>6</b><span>Visits due</span></div><div><b>2</b><span>Overdue</span></div><div><b>1</b><span>High risk</span></div></div>
      <input class="pf-search" placeholder="Search a name"><ul class="pf-rows">${[['Sapna Hari Budhar', 'ANC 2 · overdue 5 days', 'bad'], ['Sunanda Pardhi', 'ANC 1 · due today', 'warn'], ['Kusum Dhodi', 'PNC 2 · due today', 'warn'], ['Arjun Budhar', 'Growth · due 10 Dec', '']].map(([n, t, c]) => `<li onclick="toast('Opens ${n}; back returns to this page')"><b>${n}</b><span class="${c}">${t}</span></li>`).join('')}</ul></div>`;
    body = state === 'loading' ? `<div class="pf-msg">Loading…</div>` : state === 'error' ? `<div class="pf-msg bad"><b>The page’s rule failed</b><span>TypeError: cannot read “village” of undefined</span></div>` : state === 'missing' ? `<div class="pf-msg"><b>This page is not downloaded yet.</b><span>Sync to get it.</span></div>` : state === 'held' ? `<div class="pf-msg"><b>The page did not finish last time.</b><button class="btn sm primary" onclick="toast('Runs the page rule now')">Load page</button></div>` : (state === 'updating' ? '<div class="pf-updating">Updating…</div>' : '') + page;
  } else {
    body = `<div class="pf-list">${live.map((s) => `<div class="pf-sec">${esc(s.name)}</div>${s.cards.map((c) => `<div class="pf-card ${s.type === 'Tile' ? 'tile' : ''}"><span>${esc(c.replace(' (Custom Design Card)', ''))}</span><b>${(c.length * 7) % 23 + 1}</b></div>`).join('')}`).join('')}${live.some((s) => s.type === 'FullPage') ? '<p class="small muted" style="padding:6px 10px">Not a valid Full page shape, so the phone shows the cards as a list.</p>' : ''}</div>`;
  }
  $('#dphone').innerHTML = `<div class="pf-screen">${header}<div class="pf-body">${body}</div>${bottom}</div><p class="small muted" style="margin:8px 0 0">${full ? 'Full page: the card’s page fills the space between the filter bar and the bottom bar. No tiles, headings or side margins.' : 'Tile and List sections, as today.'}</p>`;
}
