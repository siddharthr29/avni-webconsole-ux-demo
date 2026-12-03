/* Revision 2 of the tech spec: every finding of the product-ops /spec-review (5 Critical, 13 Important, 4 Minor) applied here.
   Each change names its finding (CR-n, IM-n, MI-n). */
const SPX = (id) => SPEC.find((s) => s.id === id);
const MIG = 'New Flyway migration, version chosen at implementation time; index pre-created with CREATE INDEX CONCURRENTLY IF NOT EXISTS from the deploy runbook, the migration repeats it idempotently (V1_404 pattern)';

Object.assign(SPX('S0'), {
  summary: 'Several web read and write paths check less than the phone does. Features in this spec build on those paths, so their checks come first. Tracked in a private platform issue (owner: platform lead); not described here because this page is public.',
  build: { server: ['Add the existing privilege checks to the affected endpoints', 'Require parameters on list endpoints that can return a whole organisation', 'Enforce the Data Entry App privilege on the server, not only in the browser'], etl: ['Bind every value as a query parameter in the media search'] },
  rollout: ['A push rejected by a new check is reported in the sync result and parked, not retried for ever; the user keeps syncing everything else and support can resolve the parked record', 'Release note for orgs on old app builds'],
  effort: { server: 3.5, etl: 1 },
});
const a1 = SPX('A1');
a1.build.server.push('Evict ADDRESSES_PER_CATCHMENT when a catchment is saved (today it only expires, after OPENCHS_CACHE_TTL_SECONDS, default 600 s)');
a1.build.web = ['Handle 403 on the subject dashboard: “Outside your catchment”', 'Organisation Details: switch for restrictDEAViewToCatchment; Users: per-user exemption beside ignoreSyncSettingsInDEA (adminApp/user.jsx)'];
a1.data = [MIG + ': individual (organisation_id, address_id)', 'individual holds every organisation’s rows: measure build time and size on a production-sized copy before the release'];
a1.perf = a1.perf.map((p) => p.replace('which sync already invalidates on catchment edits', 'plus the eviction above (CR-3)').replace('PostgreSQL 14+ hashes constant arrays', 'PostgreSQL 14+ hashes constant arrays (production version to be confirmed)'));
a1.rollout = a1.rollout.concat(['Users with no catchment: exempt by default (decision D7)', 'The setting travels in the bundle (organisation config): uploading a UAT bundle copies it to prod. Intended; listed in the bundle notes']);
a1.tests.push('A village removed from a catchment disappears from search on the next request (eviction)');
const a2 = SPX('A2'); a2.build.server.push('Coded-answer label search: out of v1 (decision D6)');
Object.assign(SPX('A3'), {
  build: { server: ['Privilege ViewPhoneNumber (migration, no grants) plus org setting maskPhoneNumbers (off by default)', 'PhoneMasker applied in ObservationService.getObservationContract, the /web/individual projection and search custom fields', 'Save guard: when an incoming phone value equals the mask, keep the stored value (a subject save replaces every observation, IndividualController:395,408)'], web: ['Lock icon on masked values; masked fields read-only', 'App Designer › Concept: “This text field is a phone number” switch (sets isPhoneNumber)', 'Organisation Details: maskPhoneNumbers switch'] },
  rollout: ['External API, exports and Metabase stay unmasked in v1 (decision D3)', 'Android out of scope: phones hold synced data, masking there is cosmetic'],
  phase: 2, effort: { server: 3.5, web: 2, migration: 0.5 },
});
const a4 = SPX('A4');
a4.why += ', depends on S0';
a4.build.server = ['GET /web/approvals?status&entityType&entityTypeUuid&addressIds&from&to&page&size (privileges ApproveSubject/Encounter/Enrolment per type): latest row per entity, not voided, scoped as in A1', 'POST /web/approvals/{entityApprovalStatusUuid}/decision, delegating to EntityApprovalStatusService.save (web writes under /web)', 'is_latest flag maintained in EntityApprovalStatusService and in the native-SQL void and sync-attribute updates (EntityApprovalStatusRepository:90-128), with a nightly consistency check', 'Self-approval guard inside EntityApprovalStatusService.save, so sync and web behave the same; org setting preventSelfApproval, off by default (decision D2)'];
a4.api = ['GET /web/approvals (new)', 'POST /web/approvals/{uuid}/decision (new, web)', 'POST /entityApprovalStatuses stays the phone sync push'];
a4.data = [MIG + ': entity_approval_status.is_latest + partial index (organisation_id, entity_type) WHERE is_latest AND NOT is_voided; batched backfill per org', 'ETL/Metabase: is_latest not exported in v1'];
a4.rollout = ['Prerequisite: approval on for the form mapping (enable_approval) in App Designer', 'Two levels: out of v1 (decision D6)'];
a4.tests = ['Queue shows only privileged types', 'A user without the approve privilege gets 403 on a decision (S0)', 'With preventSelfApproval on, the creator cannot approve on web or phone'];
const a5 = SPX('A5'); a5.rollout = ['Web uploads have no EXIF GPS: orgs that use ImageV2 as location proof choose block or allow (decision D4)', 'Before building, confirm the uri Android stores after upload matches what /web/uploadMedia returns (MI-4)'];
Object.assign(SPX('A6'), {
  why: 'FD#7175, FD#8661, FD#7729',
  exists: SPX('A6').exists.concat(['Undo already works on the server: PUT /web/session/{uuid} takes a Held status with a roster (SessionService:159-178)']),
  build: { server: ['editWindowDays in attendance_type.config (jsonb, no migration), absent = no limit (today’s DEA behaviour)', 'The window is measured from the session’s marked time (marked_at, set on the device), not the server clock, so a session marked in time and synced late is accepted'], web: ['Disable dates and Edit/Delete outside the window; “Undo cancellation” button'], android: ['Read the window from config (fallback 30, today’s constant); same undo button'] },
  rollout: ['No limit until an org sets one; per-user-group windows deferred'],
  tests: ['A session marked on day 29 and synced on day 32 is accepted', 'A session marked outside the window is rejected from web and API'],
  effort: { server: 1, web: 1.5, android: 1.5, tests: 1 },
});
Object.assign(SPX('A7'), {
  build: { models: ['maxBackdateDays read from the form mapping’s keyValues; checked in AbstractEncounter.validate (shared by Android and the DEA)'], server: ['Same check in AbstractEncounter.validate on the server domain, measured from the encounter’s recorded time, not the sync time', 'CSV: extend EncounterCreator (it already rejects future dates)', 'Enforcement follows the existing org setting failOnValidationError (off = report only)'], web: ['Picker min/max; App Designer field on the form mapping'], android: ['Picker minimumDate'] },
  rollout: ['One limit, on the form mapping; B6’s per-question date limits are separate and do not include a days-ago key (IM-6)', 'Authoritative only where failOnValidationError is on; old app versions do not enforce it'],
  tests: ['A visit recorded within the limit and synced after it is accepted', 'CSV row older than the limit is rejected'],
});
Object.assign(SPX('A8'), { build: { web: ['Port Android’s validateAgainstRule into the DEA RuleEvaluationService; run it on the Summary page; log failures to /web/ruleFailureLog'], server: ['Numeric range check in EnhancedValidationService; blocking follows the existing org setting failOnValidationError (no new mode)'] } });
const b1 = SPX('B1'); b1.build.server = ['Extend the usage endpoint additively: rules[], dashboardFilters[], searchSettings[], reportCards[], excludedIn[] (privilege EditConcept)', 'GET /web/concepts?name= also matches uuid and answer uuids (resolved to their coded parents)']; b1.api = ['GET /web/concept/usage/{uuid} (extended)', 'GET /web/concepts?name= (uuid and answer-uuid match)'];
const b2 = SPX('B2'); b2.api = ['POST /web/concept/{uuid}/restore (EditConcept)', 'GET /web/concepts?includeVoided=true (for “Show deleted”)'];
Object.assign(SPX('B4'), { build: { web: ['On concept rename, list what uses the old name (from B1) and re-save declarative rules', 'On data-type change of a used concept: “N forms and existing data use this concept as X”'] }, effort: { web: 3 } });
Object.assign(SPX('B5'), {
  build: { server: ['form_revision written inside FormService.saveForm, so App Designer, bundle upload and B8 all create a revision', 'GET /web/form/{uuid}/revisions, GET …/{n}, POST …/{n}/restore (privilege EditForm, same as a form save)'], web: ['History dialog'] },
  data: [MIG + ': form_revision with RLS; not in the bundle; not exported to ETL'],
  tests: ['A bundle upload creates a revision', 'Restore re-saves through the normal path'],
});
const b6 = SPX('B6'); b6.why += ', depends on A8';
b6.build = { models: ['Keys dateNotInFuture, dateNotInPast in FormElement.validate; release and bump the pin in both apps'], web: ['“Date limits” block in FormElementDetails', '“Not before” compiled into a clearly marked block of the form’s declarative validation rule; the implementer’s own conditions are kept and the block is rebuilt on each save'] };
const b7 = SPX('B7');
b7.build.web = ['Read the Blob text and show it', 'Upload screen: “Check first (dry run)” button and a catchments choice “keep locations not in the bundle / replace”'];
b7.build.server = b7.build.server.map((x) => x.replace('catchmentMode=merge (default) | replace on upload', 'catchmentMode=replace (default, today’s behaviour) | merge, chosen on the upload screen'));
b7.rollout = ['Default unchanged (replace); merge only when chosen (decision D2)', 'Dry-run lock time to be measured on the largest location bundle before release'];
const b9 = SPX('B9'); b9.build.release = ['Rebase the four PRs from 18.3 onto the current release line (server and webapp master contain 19.0; client has 18.4) before merging', 'Then server → models (tag 1.33.91) → webapp and client pins → docs; deploy the server first', 'Platform translation keys per environment'];
Object.assign(SPX('C2'), {
  build: { server: ['privilege_audit written inside GroupPrivilegeService (covers App Designer and bundle savePrivilegesFromBundle) and in the user-group service path (UserService, GroupsController, CSV UserAndCatchmentWriter)', 'GET /web/groups/{id}/privilegeAudit?page= (privilege EditUserGroup)'], web: ['“Changes to this group” section'] },
  data: [MIG + ': privilege_audit with RLS; not in the bundle; not exported to ETL'],
  tests: ['A bundle upload that changes privileges writes audit rows'],
});
const c4 = SPX('C4'); c4.build.server[0] += ' (privileges EditLocation + MultiTxEntityTypeUpdate)';
const d1 = SPX('D1');
d1.build = { server: ['GET /web/ruleFailureTelemetry/groups?from&to (EditRuleFailure), bounded to a date window (default 30 days)', 'PUT …/groups/close (EditRuleFailure)', 'Store a normalised message key when the failure is saved, so grouping reads an indexed column instead of computing per request'], web: ['Grouped view with drill-down and a “Close group” action'] };
d1.data = [MIG + ': (organisation_id, is_closed, error_date_time desc) and (organisation_id, message_key) WHERE NOT is_closed'];
d1.perf = ['Grouping over a 30-day window of open rows; measure on the largest org (hundreds of thousands of rows) before release'];
SPX('C1').phase = 2; SPX('D1').phase = 2;
const shipped = SHIPPED_LIST.find((r) => r[0].startsWith('Attendance')); if (shipped) shipped[2] = 'In-product';
const a6row = SPEC.find((s) => s.id === 'A6'); a6row.summary = undefined;

PHASES.splice(0, PHASES.length,
  [0, 'Hardening', 'Close the access gaps before features build on those paths (private issue).', 'server, etl'],
  [1, 'Web-first wins', 'No new tables or Android work: ImageV2 in DEA, form linter, concept restore, translations merge, form validation rule in DEA, Full page merge.', 'webapp + small server'],
  [2, 'Server + web features', 'Catchment-scoped reads, matched-in, masking, approvals queue, concept finder, safe renames, form history, bundles, questionnaire → bundle, users sync, permission log, CSV validate-only, location merge, grouped rule failures, media downloads.', 'server, webapp, etl'],
  [3, 'Coordinated release (models + Android)', 'Date limits, visit back-date limit, attendance window and undo, Home templates.', 'models release + both apps']);
CROSS.splice(CROSS.findIndex((c) => c[0] === 'Rollout and undo'), 1, ['Rollout and undo', 'Nothing changes at deploy: every new behaviour is off until an org turns it on (A1 restrictDEAViewToCatchment, A3 maskPhoneNumbers, A4 preventSelfApproval, A6 window absent = no limit, A7 limit absent, B7 catchment default stays replace). Org settings travel in bundles: uploading a UAT bundle copies them. Each item states its undo.']);
CROSS.splice(CROSS.findIndex((c) => c[0] === 'Offline sync keeps working'), 1, ['Offline sync keeps working', 'Date windows are measured from when the record was made on the device, never the server clock, so late sync is never rejected. A push rejected by a new check is parked and reported, not retried for ever. Media and S3 failures never block sync.']);
CROSS.push(['Shared logic in services', 'Audit and history writes live in FormService and GroupPrivilegeService, so App Designer, bundle and CSV paths all record them. Web writes go under /web; phone sync endpoints are not reused for web.']);
CROSS.push(['ETL and bundles', 'form_revision, privilege_audit and is_latest are not exported to ETL in v1 and are not in the bundle. New org settings are in the bundle (organisation config).']);

const REVIEW = { verdict: 'Revision 2: all 22 findings of the product-ops /spec-review addressed (first pass: NOT READY, 5 Critical, 13 Important, 4 Minor). A second review pass is the next step.',
  rows: [['CR-1', 'Late-synced data rejected by date checks', 'A6, A7: windows measured from device-recorded time; ACs for late sync'], ['CR-2', 'History and audit missed bundle/CSV writes', 'B5, C2: writes moved into FormService and GroupPrivilegeService / user-group services'], ['CR-3', 'Catchment cache never evicted', 'A1: evict on catchment save; AC added'], ['CR-4', 'Endpoints without screens and the reverse', 'D1 close action, B7 dry-run and catchment choice on the upload screen, B2 includeVoided, B1 search folded into /web/concepts'], ['CR-5', 'Wrong enforcement mechanism', 'A7, A8: AbstractEncounter.validate + EncounterCreator; blocking follows existing failOnValidationError'], ['IM-1', 'Pinned migration number, non-standard concurrent migration', 'Version chosen at implementation; V1_404 runbook pattern'], ['IM-2', 'Web decisions on the sync endpoint; is_latest drift', 'POST /web/approvals/{uuid}/decision; is_latest kept in native updates + nightly check'], ['IM-3', 'Behaviour on by default', 'All new behaviour off by default; B7 default stays replace'], ['IM-4', 'Phases contradicted items', 'C1, D1, A3 moved to phase 2; phase text rewritten'], ['IM-5', 'Undo already on the server', 'A6: server undo removed, UI only'], ['IM-6', 'Two back-date limits', 'One limit on the form mapping (A7); B6 keeps only future/past'], ['IM-7', 'B6 rule column clash, hidden A8 dependency', 'Marked generated block; depends on A8'], ['IM-8', 'Mask could be saved back; no tag UI', 'A3: server save guard; App Designer phone switch'], ['IM-9', 'Privileges not named', 'Named for B5, C2, C4, D1, A4, B1, B2'], ['IM-10', 'PRs target 18.3', 'B9: rebase onto current release line first'], ['IM-11', 'S0 not actionable', 'Private issue pointer, etl label, parked-push recovery, A4 depends on S0'], ['IM-12', 'Component categories undeclared', 'ETL, bundle, admin switches and App Designer prerequisite stated'], ['IM-13', 'No numbers at scale', 'D1 bounded window + stored key; B7 lock time and A1 index build measured before release'], ['MI-1', 'Wrong issue citations', 'A6 and the attendance row corrected'], ['MI-2', 'is_latest or table', 'is_latest chosen'], ['MI-3', 'B4 server effort', 'Removed'], ['MI-4', 'Unverified A5 claim', 'Stated as a pre-build check']],
  decisions: [['D1', 'Old phones rejected by a new check', 'Parked and reported (proposed)'], ['D2', 'Defaults for self-approval, attendance window, catchment merge', 'All off / unchanged (proposed)'], ['D3', 'Masking in API, exports, Metabase', 'Unmasked in v1 (proposed)'], ['D4', 'Web photos without GPS for location-proof orgs', 'Org chooses block or allow'], ['D5', 'Back-date limit home', 'One limit on the form mapping'], ['D6', 'Two-level approval, coded-label Search All', 'Out of v1'], ['D7', 'Users with no catchment', 'Exempt by default (proposed)']] };
