/* ADMIN, part 2: make the set-up understandable without a call to support.
   Location Types as a ladder · the "Everyone has every permission" trap made visible · "what can this user do?" checker
   · catchment coverage · login suffix shown in the field · DB user locked. Sources: audit/07 §3 (live walk-through),
   audit/04 theme 1 (11 access tickets), audit/11-admin-audit.md. */

/* ---------- Location Types: the ladder, with how many places sit at each level ---------- */
const LADDER = [['District', 1, 'Palghar'], ['Block', 2, 'Mokhada, Jawhar'], ['Village', 4, 'Khodala, Morhanda, Kasatwadi, Nyahale'], ['Hamlet', 4, 'Bhovadi, Kurlod, Dhondmaryachimet, Kelghar']];
function ladderCard() {
  return `<section class="card ladder" aria-label="Location ladder"><div class="lad-h"><h2>Your location ladder</h2><span class="small muted">Each type sits inside the one above it. Level numbers only set the order.</span></div>
    <ol class="lad">${LADDER.map(([t, n, eg], i) => `<li style="--d:${i}"><span class="lad-t">${t}</span><span class="lad-n">${n} place${n > 1 ? 's' : ''}</span><span class="lad-eg small muted">${eg}</span>${i === 1 ? '<span class="lad-note small">Catchments are usually made of these</span>' : ''}${i === LADDER.length - 1 ? '<span class="lad-note small">People are registered here (lowest level)</span>' : ''}</li>`).join('')}</ol></section>`;
}
(() => {
  const prev = PAGES.admin.addressLevelType;
  PAGES.admin.addressLevelType = (a) => prev(a).replace('<div class="table-wrap">', ladderCard() + '<div class="table-wrap">');
})();

/* ---------- Catchments: which villages no catchment covers ---------- */
const UNCOVERED = [['Nyahale', 'Jawhar']];
(() => {
  const prev = PAGES.admin.catchment;
  PAGES.admin.catchment = (a) => prev(a).replace('<div class="table-wrap">', (UNCOVERED.length ? `<div class="callout warn cover">${icon('alert')}<div><b>${UNCOVERED.length} village${UNCOVERED.length > 1 ? 's are' : ' is'} in no catchment:</b> ${UNCOVERED.map(([v, b]) => `${v} (${b})`).join(', ')}. No phone gets the people registered there. <a href="#/admin/catchment" onclick="toast('Opened Jawhar Block with Nyahale ticked; Save to add it');return false">Add to Jawhar Block</a> ${why('Client audit')}</div></div>` : '') + '<div class="table-wrap">');
})();

/* ---------- User Groups: the Everyone trap, and what a user can actually do ---------- */
PRESET_OF.Everyone = 'Admin';
let EVERYONE_ALL = true;
function setEveryone(all) { EVERYONE_ALL = all; PRESET_OF.Everyone = all ? 'Admin' : 'View only'; GROUPS_[0][2] = all ? 'All' : 'View all'; }
const groupPerms = (g) => PRESETS[PRESET_OF[g]] || [];
let CHECK_USER = USERS[0][0];
function accessChecker() {
  const u = USERS.find((x) => x[0] === CHECK_USER) || USERS[0], g = u[5], own = groupPerms(g), ev = groupPerms('Everyone');
  return `<section class="card acc"><div class="acc-h"><h2>What can this user do?</h2><span class="small muted">Permissions add up across groups, and every user is also in Everyone.</span></div>
    <div class="row acc-pick"><label for="accu" class="small">User</label><select class="input" id="accu">${USERS.map((x) => `<option value="${x[0]}" ${x[0] === u[0] ? 'selected' : ''}>${x[1]} · ${x[5]}</option>`).join('')}</select><span class="small muted">in <b>${g}</b> and <b>Everyone</b></span></div>
    <table class="tbl acc-t"><thead><tr><th>Action</th><th>Allowed?</th><th>Because of</th></tr></thead><tbody>${PERMS.map((p, j) => { const a = own.includes(j), b = ev.includes(j); return `<tr class="${!a && b ? 'only-ev' : ''}"><td>${p}</td><td>${a || b ? `<span class="tag ${!a && b ? 'warn' : 'ok'}">Yes</span>` : '<span class="tag">No</span>'}</td><td class="small">${a && b ? `${g} and Everyone` : a ? g : b ? '<b>Only Everyone</b>: every user gets this' : '—'}</td></tr>`; }).join('')}</tbody></table>
    ${own.length < ev.length ? `<p class="small acc-note">${icon('alert')}<span>${u[1]} can ${PERMS.filter((_, j) => ev.includes(j) && !own.includes(j)).map((p) => p.toLowerCase()).join(', ')} only because Everyone allows it. Changing the ${g} group will not take it away.</span></p>` : ''}</section>`;
}
(() => {
  const prev = PAGES.admin.userGroups;
  PAGES.admin.userGroups = (a) => {
    const h = prev(a); if (a && a[0]) return h;
    const warn = EVERYONE_ALL ? `<div class="callout warn ev">${icon('alert')}<div><b>Everyone has every permission.</b> All ${USERS.length} users are in Everyone, so they can all register, edit, void and approve, whatever their own group says. To limit what a group can do, make Everyone view only first. ${why('FD#7463, FD#7066')}<div class="row" style="margin-top:8px"><button class="btn" id="evfix">Make Everyone view only</button><a class="btn ghost" href="#/admin/userGroups/Everyone">Open Everyone</a></div></div></div>` : `<div class="callout ok ev">${icon('check')}<div>Everyone is view only, so each group now decides what its users can do.</div></div>`;
    return h.replace('<div class="table-wrap">', warn + '<div class="table-wrap">');
  };
  const prevAfter = PAGES.admin.__after.userGroups;
  PAGES.admin.__after.userGroups = (a) => {
    prevAfter && prevAfter(a); if (a && a[0]) return;
    const tw = $$('#main .table-wrap').pop(); if (tw && !$('.acc')) tw.insertAdjacentHTML('afterend', accessChecker());
    const wire = () => { const s = $('#accu'); if (s) s.onchange = () => { CHECK_USER = s.value; $('.acc').outerHTML = accessChecker(); wire(); }; };
    wire();
    const fx = $('#evfix'); if (fx) fx.onclick = () => { setEveryone(false); render(); toast('Everyone is now view only. Groups decide the rest. Phones get it at next sync.', () => { setEveryone(true); render(); }); };
  };
})();

/* ---------- User edit: show the login ending inside the field; Organisation details: lock DB user ---------- */
(() => {
  const prevU = PAGES.admin.__after.user;
  PAGES.admin.__after.user = (a) => {
    prevU && prevU(a); const inp = $('#f-username'); if (!inp || inp.closest('.input-sfx')) return;
    const w = document.createElement('div'); w.className = 'input-sfx'; inp.replaceWith(w); w.append(inp); w.insertAdjacentHTML('beforeend', '<span aria-hidden="true">@aroehanuat</span>');
    inp.setAttribute('aria-describedby', 'sfx-h'); const hint = w.parentElement.querySelector('.hint'); if (hint) { hint.id = 'sfx-h'; hint.textContent = 'Users type the whole login on the phone, including @aroehanuat'; }
  };
  const prevO = PAGES.admin.__after.organisationDetails;
  PAGES.admin.__after.organisationDetails = (a) => {
    prevO && prevO(a); const db = $('#f-db'); if (!db) return;
    db.readOnly = true; db.classList.add('locked'); db.insertAdjacentHTML('afterend', `<span class="hint">${icon('lock')}Set by Samanvay when the organisation is created. Changing it would disconnect reports.</span>`);
  };
})();
