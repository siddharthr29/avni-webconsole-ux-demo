/* #/spec: technical spec and implementation plan for the features in this demo, reviewed through the platform-architecture lens:
   reuse before new, numbers at real scale, server enforcement, offline sync, no broken contracts, rollout and undo, tests.
   Facts come from the latest avni-server, avni-webapp, avni-client, avni-models, rules-config and avni-etl source (30 Nov 2026). */
const SPEC_SRC = 'avni-server dd6c937 · avni-webapp a5bdf67 · avni-client 3ac4abc · avni-models 1.33.90 · rules-config fc50829 · avni-etl main (30 Nov 2026)';
const SPEC = [
  { area: 'Phase 0', id: 'S0', title: 'Server access hardening (before any feature below)', status: 'New', why: 'Platform review',
    summary: 'Several web read and write paths check less than the phone does. Features in this spec build on those paths, so their checks come first. The list and fixes were shared privately with the platform team; they are not described here because this page is public.',
    build: { server: ['Add the existing privilege checks to the affected endpoints', 'Require parameters on list endpoints that can return a whole organisation', 'Bind every query value as a parameter in the ETL media search', 'Enforce the Data Entry App privilege on the server, not only in the browser'] },
    perf: ['No query cost; checks run on data already loaded'], rollout: ['Old phone builds that relied on a missing check get a clear 403 on sync; ship with a release note', 'Behind no flag: these are fixes'], tests: ['One integration test per endpoint: allowed user passes, user without the privilege gets 403'], effort: { server: 4, web: 0.5 }, phase: 0 },

  { area: 'Data Entry App', id: 'A1', title: 'Web search and reads limited to the user’s catchment', status: 'New', why: 'avni-product#1854, ops#264, FD#7288',
    exists: ['Search: POST /web/searchAPI/v2 → IndividualSearchService → BaseSubjectSearchQueryBuilder (runs with row-level security off, filters by organisation id only)', 'Phone sync already resolves catchment → address ids through AddressLevelService and the cached AddressLevelCache, plus sync-attribute and direct-assignment predicates (OperatingIndividualScopeAwareRepository)', 'Writes are already partition-checked: AccessControlService.checkSubjectAccess', 'Docs today: “Viewing of data outside of a user’s catchment … cannot be restricted. Only editing can be restricted.”'],
    build: { server: ['BaseSubjectSearchQueryBuilder.withUserScope(user, subjectType): i.address_id = any(:scopeAddressIds), sync-attribute and direct-assignment clauses copied from sync, viewable subject types from group privileges', 'checkSubjectReadAccess(Individual) reusing checkSubjectAccess; call it from the /web/individual, /web/subjectProfile and child GETs; 403 when out of scope', 'Org setting restrictDEAViewToCatchment (default off) and a per-user exemption, following ignoreSyncSettingsInDEA'], web: ['Handle 403 on the subject dashboard: “Outside your catchment”'] },
    api: ['POST /web/searchAPI/v2: same body; scope comes from the token', 'GET /web/individual/{uuid} and child reads: unchanged shape, 403 when out of scope'],
    data: ['Migration V1_411 (non-transactional): CREATE INDEX CONCURRENTLY individual_org_address_idx ON individual (organisation_id, address_id)'],
    perf: ['No index on individual.address_id today, so a catchment filter alone would not cut I/O; with the composite index a 1,000-village catchment reads ~2% of a 50k-village org', 'Bind the address ids as one array parameter (= ANY), never one bind per id; PostgreSQL 14+ hashes constant arrays (catchments can hold 65,535 locations)', 'Ids come from the existing cache, which sync already invalidates on catchment edits', 'Offset paging stays (DEA reads pages 1–5); keyset paging out of scope'],
    rollout: ['Off by default; switch on per org after a dry week with logging of “would be hidden” counts', 'Users with no catchment (common for web-only users) must be exempt or they see nothing', 'Subjects without a location (non-location subject types) are not filtered by location', 'Reports, Metabase and the external API stay unscoped: say so in the docs'],
    tests: ['Integration: two users, two catchments, same search term → disjoint results', 'Explain plan on a generated org with 1M subjects shows a bitmap index scan on the new index'], effort: { server: 4.5, web: 0.5, tests: 1.5 }, phase: 2 },

  { area: 'Data Entry App', id: 'A2', title: '“Matched in” for Search All', status: 'Partly in Avni', why: 'avni-webapp#1850, avni-product#1917, ops#265',
    exists: ['Search All already matches full name, subject observations and enrolment observations (withSearchAll: ilike pre-filter then jsonpath confirm)', 'Coded answers are stored as UUIDs and excluded by the jsonpath, so typing an answer label does not match'],
    build: { server: ['After paging, for the ≤20 page rows only, one extra query (jsonb_each + the same jsonpath) returns which source matched; map concept uuids to names in one findAllByUuidIn', 'Response rows gain matchedIn: [{source, programName?, conceptName?}]; optional request flag includeMatchedIn so other callers pay nothing'], web: ['“Matched in” line under each result in SubjectSearchTable; never show a masked value (A3)'] },
    api: ['POST /web/searchAPI/v2: additive response field, backward compatible'],
    perf: ['Search All itself is a full scan of the org’s subjects (observations cast to text); the GIN index is jsonb_path_ops and cannot serve ilike', 'The matched-in pass is bounded to ≤20 rows: a few ms', 'Making Search All fast needs pg_trgm on a generated text column: +30–50% write amplification on large jsonb. Separate decision, not in this item'],
    rollout: ['Additive; no flag needed'], tests: ['The filter and the matched-in pass share one jsonpath function, tested together so no row appears without a reason'], effort: { server: 2, web: 1, tests: 1 }, phase: 2 },

  { area: 'Data Entry App', id: 'A3', title: 'Mask phone numbers without a privilege', status: 'New', why: 'ops#264, Client audit',
    exists: ['No phone privilege in PrivilegeType; privileges are opt-in by migration (V1_408 pattern)', 'Phones reach the DEA through /web/individual, /web/subjectProfile, enrolment/encounter contracts and search custom fields'],
    build: { server: ['Privilege ViewPhoneNumber (migration, no grants) plus org setting maskPhoneNumbers (default off); masking applies only when the setting is on and the privilege is missing', 'One PhoneMasker helper applied in ObservationService.getObservationContract, the /web/individual projection and search custom fields; covers PhoneNumber concepts and Text concepts tagged isPhoneNumber'], web: ['Lock icon on masked values; masked fields are read-only so the mask can never be saved back'] },
    perf: ['In-memory pass over observations already loaded; no query cost'], rollout: ['Phones are synced to devices, so masking on Android would be cosmetic: out of scope', 'External API, exports and Metabase stay unmasked unless decided otherwise'],
    tests: ['Save path: editing a record with a masked phone keeps the stored number'], effort: { server: 3, web: 1.5, migration: 0.5 }, phase: 3 },

  { area: 'Data Entry App', id: 'A4', title: 'Approvals on the web: queue, decisions and guards', status: 'Partly in Avni', why: 'ops#304, ops#213, avni-product#1901, FD#8446, Notion: Restrictions in the Approval Flow',
    exists: ['entity_approval_status (history, one row per decision) with observations jsonb since V1_410; ApprovalStatus Pending/Approved/Rejected', 'Approval and Rejection forms with coded reasons, privileges EditApproval/EditRejection (17.3)', 'Android approval screens and report cards', 'No approval screen in the DEA; no list/queue endpoint; no self-approval guard'],
    build: { server: ['GET /web/approvals?status&entityType&entityTypeUuid&addressIds&from&to&page&size: latest row per entity, filtered by the user’s Approve* privileges and A1 scope', 'is_latest flag (or latest table) maintained in saveEAS, so the queue is an index range scan', 'Self-approval guard on decisions, behind org setting allowSelfApproval'], web: ['DEA “Approvals” page: list, filters, review panel (observations fetched on open), decision dialog rendering the Approval/Rejection form with the existing DEA form engine', 'Approval status chip on the subject dashboard'], android: ['Hide Approve for the record’s creator (decisions made offline would otherwise fail at sync)'] },
    api: ['GET /web/approvals (new)', 'POST /entityApprovalStatuses (existing, reused for web decisions)'],
    data: ['V1_41x: is_latest boolean + partial index (organisation_id, entity_type, status) WHERE is_latest; batched backfill per org'],
    perf: ['Without a latest flag, “distinct on (entity_type, entity_id)” sorts ~1.5M rows per page at 1M entities; with it, an index range scan', 'List returns 20 rows without observations'],
    rollout: ['Two levels: +8–10 days, mostly Android schema and listing; quote separately as a platform item'], tests: ['Queue shows only privileged types; creator cannot approve own entry on server and phone'], effort: { server: 4.5, web: 6, android: 1, tests: 2 }, phase: 2 },

  { area: 'Data Entry App', id: 'A5', title: 'ImageV2 questions in the Data Entry App', status: 'New', why: 'avni-webapp#1801, avni-webapp#1658',
    exists: ['DEA FormElement map has no ImageV2 key, so nothing renders and a mandatory one blocks Next; display returns an empty div', 'Upload: POST /web/uploadMedia; view: /media/signedUrl and batch /media/signedUrls'],
    build: { web: ['ImageV2FormElement wrapping MediaUploader; stores the same JSON-array shape Android writes ({uri, mode, …})', 'ImageV2 case in Observations renderMedia using the batch signed-URL call', 'Mandatory check with the JSON-string value'] },
    api: ['Existing upload and signed-URL endpoints; consider the presigned PUT (/media/uploadUrl/{fileName}) to keep large photos off the app server'],
    perf: ['One batch signed-URL call per observation block, not per image'], rollout: ['Web uploads have no EXIF GPS: orgs using ImageV2 as location proof must choose block or allow-with-flag'], tests: ['Round trip: web upload shows on Android and vice versa'], effort: { web: 3, tests: 1 }, phase: 1 },

  { area: 'Data Entry App', id: 'A6', title: 'Attendance: back-date window per group, undo a cancelled session', status: 'Partly in Avni', why: 'FD#7175, FD#8661, FD#7729, avni-webapp#1794',
    exists: ['Attendance is built: Session per (group, date, type), AttendanceRecord per member, multi-select absence reasons with free text, auto follow-up visits', 'Window today: Android hard-codes 30 days; the DEA allows any past date; the server checks nothing', 'Undo “Didn’t happen” today = delete and re-mark'],
    build: { server: ['editWindowDays in attendance_type.config (jsonb, no migration), optionally per user group; enforce in SessionService save/update (past and future)', 'Allow Didn’t happen → Held via PUT /web/session/{uuid} (verify SessionService.update first)'], web: ['Disable dates and Edit/Delete outside the window; “Undo cancellation” action'], android: ['Read the window from config instead of the constant (fallback 30); same undo action'] },
    perf: ['Calls are bounded per group and date range and already indexed'], rollout: ['Default window = 30 to match today’s phone'], tests: ['Server rejects a session outside the window from any client, including the API'], effort: { server: 1.5, web: 1.5, android: 1.5, tests: 1 }, phase: 3 },

  { area: 'Data Entry App', id: 'A7', title: 'Visit date: back-dating limit and server check', status: 'Partly in Avni', why: 'Client audit',
    exists: ['DEA shows a mandatory visit date, defaulted to now; shared models validation blocks future dates and dates outside registration/enrolment', 'No back-dating limit anywhere; the server does not validate encounterDateTime'],
    build: { models: ['Optional maxBackdateDays check in Encounter.validate / ProgramEncounter.validate'], server: ['Reject future and too-old dates in encounter saves, behind AVNI_ENHANCED_VALIDATION (covers API and CSV)'], web: ['Picker min/max'], android: ['Picker minimumDate'] },
    perf: ['None'], rollout: ['Old app versions do not enforce it: the server check is authoritative; compare calendar dates in the user’s time zone'], tests: ['Same limit enforced by models on both apps and by the server'], effort: { models: 1, server: 1, web: 0.5, android: 0.5, release: 1 }, phase: 3 },

  { area: 'Data Entry App', id: 'A8', title: 'Same validation as the phone: form validation rule in the DEA, numeric limits on the server', status: 'Partly in Avni', why: 'Notion: Durga India DEA, ops#261, Notion: Goonj demand flows',
    exists: ['DEA already enforces concept low/high limits and form-element rules with the same models and rules-config versions as Android', 'The form-level validationRule is not run in the DEA', 'The server does not enforce numeric limits, so API and CSV can store out-of-range values'],
    build: { web: ['Port Android’s validateAgainstRule into the DEA RuleEvaluationService and call it on the Summary page; log failures to /web/ruleFailureLog'], server: ['Numeric range check in EnhancedValidationService, log-only mode first'] },
    perf: ['Local rule evaluation; in-memory range check'], rollout: ['Rules that call params.services behave differently in the browser: wrap and report', 'Announce before turning the server check from log-only to reject'], tests: ['A rule that blocks save on Android blocks save in the DEA'], effort: { web: 2.5, server: 1, tests: 1 }, phase: 1 },

  { area: 'Create App', id: 'B1', title: 'Concept finder: by name or UUID, every place it is used', status: 'Partly in Avni', why: 'Ask 3 Dec 2026, FD#8150',
    exists: ['GET /web/concept/usage/{uuid} lists forms (questions) and, for answer concepts, coded parents', 'Not covered: rules (text and declarative jsonb), excluded answers (stored by name), dashboard filters, search filters/columns, report cards, sync concepts', 'Concept list searches by name only'],
    build: { server: ['Extend the usage endpoint additively: rules[], dashboardFilters[], searchSettings[], reportCards[], excludedIn[] (one native query per source; search settings read from the organisation_config row in Java)', 'GET /web/concepts?name= also matches uuid; optional GET /web/concept/search?q= resolves an answer UUID to its coded parents'], web: ['“Where used” panel and UUID-aware search, as in this demo'] },
    api: ['GET /web/concept/usage/{uuid} (extended)', 'GET /web/concepts?name= (uuid match)'],
    perf: ['Metadata tables are hundreds to thousands of rows per org: LIKE scans take milliseconds under RLS; no new index'], rollout: ['Name matches in hand-written rules are labelled “possible”'],
    tests: ['A test enumerates *_rule columns from information_schema and fails when a new one is not covered'], effort: { server: 3, web: 2 }, phase: 2 },

  { area: 'Create App', id: 'B2', title: 'Restore a voided concept', status: 'New', why: 'FD#8235',
    exists: ['App Designer delete toggles voided and appends “(voided~id)” again on undo; bundle voids keep the plain name; findByName does not skip voided rows → “already exists” with no way to select it'],
    build: { server: ['POST /web/concept/{uuid}/restore (EditConcept): un-void and strip the suffix when the base name is free', 'DELETE becomes void-only (idempotent)', '409 body {code: CONCEPT_NAME_TAKEN, existingUuid, existingVoided}'], web: ['“This name belongs to a deleted concept. Restore it” and a “Show deleted” toggle'] },
    perf: ['Single-row updates by uuid'], rollout: ['Restore does not bring back voided answers or questions: the dialog says so'], tests: ['Void, recreate, restore round trip'], effort: { server: 1, web: 1 }, phase: 1 },

  { area: 'Create App', id: 'B3', title: '“Check this form”: a deterministic form linter', status: 'New', why: 'AROEHAN UAT 2 Dec, Client audit, FD#7567',
    exists: ['Save-time checks in FormDetails.validateForm; AI advice per question (needs an API key, silent on failure); no rule-based linter'],
    build: { web: ['Pure function lintForm(form, conceptsByUuid) → [{severity, element, code, message}] in formDesigner/common, run on a button and before save (warnings never block)', 'Checks: numeric without limits, date without a date limit (B6), multi-select “None” not unique, show-when pointing at a later question, references to voided concepts, decision rules naming an old concept name, mandatory + hidden, form not mapped'] },
    perf: ['In memory, under 50 ms for 500 questions'], rollout: ['Warnings only in v1'], tests: ['Fixture forms per check'], effort: { web: 4 }, phase: 1 },

  { area: 'Create App', id: 'B4', title: 'Safe renames and type changes', status: 'New', why: 'Client audit',
    exists: ['Show-when code is generated with UUIDs and survives a rename; declarative decisions, excluded answers and translations use names and break silently', 'Only single↔multi and repeatable flips are guarded'],
    build: { web: ['On concept rename, list everything that uses the old name (from B1) and re-save declarative rules', 'On data-type change of a used concept: “N forms and existing data use this concept as X”'], server: ['Uses B1; no new endpoint'] },
    perf: ['One usage call per rename'], rollout: ['Only rules with a declarative source are regenerated; hand-written JS is listed, not edited'], tests: ['Rename a concept used in a decision rule; the rule still fires'], effort: { web: 3, server: 1 }, phase: 2 },

  { area: 'Create App', id: 'B5', title: 'Form history with restore', status: 'New', why: 'Client audit, FD#8259',
    exists: ['No form history table; POST /forms replaces the form; the bundle carries only the current form'],
    build: { server: ['form_revision(form_id, organisation_id, revision, body jsonb, created_by_id, created_date_time) with RLS; insert the exported FormContract inside FormController.save; keep the last 50', 'GET /web/form/{uuid}/revisions, GET …/{n}, POST …/{n}/restore (re-posts through the normal save path)'], web: ['History dialog as in this demo'] },
    data: ['New table with RLS (enable_rls_on_tx_table); no change to existing tables'],
    perf: ['Tens of KB per save, a few saves a day, capped at 50 per form'], rollout: ['A restore that references concepts voided since then fails validation instead of saving'], tests: ['Save, change, restore, sync to a phone'], effort: { server: 3, web: 2 }, phase: 2 },

  { area: 'Create App', id: 'B6', title: 'Date limits picked in the designer', status: 'New', why: 'AROEHAN UAT 2 Dec, Client audit',
    exists: ['form_element.key_values is free jsonb (no migration for new keys)', 'FormElement.validate in avni-models is shared by Android and the DEA; dates are checked for format only'],
    build: { models: ['Keys dateNotInFuture, dateNotInPast, dateMaxDaysAgo in FormElement.validate; release and bump the pin in both apps'], web: ['“Date limits” block in FormElementDetails; “not before” as a picked question compiled into a declarative FormValidationError rule on save (no models API change)'], server: ['Optional: EnhancedValidationService reads the keys for CSV'] },
    perf: ['Negligible'], rollout: ['Old app versions ignore new keys until updated; compare dates, not timestamps'], tests: ['Same key enforced on Android and the DEA from one models change'], effort: { models: 2, web: 4, server: 1 }, phase: 3 },

  { area: 'Create App', id: 'B7', title: 'Bundles: clear download error, catchments in Review, merge mode, dry run', status: 'Partly in Avni', why: 'FD#8549, FD#7567, FD#6920, FD#8601, FD#7193',
    exists: ['Review diff exists (POST /web/bundle/findChanges) but builds the current bundle without locations, so catchment changes never show', 'Download error shows “[object Blob]” because the webapp prints the Blob (ImplementationBundle.jsx)', 'Upload removes catchment locations missing from the bundle; one file per transaction, errors skipped'],
    build: { web: ['Read the Blob text and show it (0.5 day)'], server: ['Name the failing file and entity in export errors (422)', 'Diff includes locations/catchments when the candidate has them, with “Catchment A: 12 locations will be removed”', 'catchmentMode=merge (default) | replace on upload', 'dryRun=true: all files in one transaction then roll back, with S3 and IdP side effects stubbed'] },
    api: ['POST /web/bundle/findChanges?includeLocations=auto', 'POST /import/new?type=metadataZip&catchmentMode=merge&dryRun=true'],
    perf: ['Export is built in memory twice (zip + copy) and again per Review click: stream large exports (StreamingResponseBody)', 'A one-transaction dry run holds metadata locks: run it on the job thread'],
    rollout: ['Changing the catchment default to merge is a behaviour change: release note'], tests: ['Bundle round trip with catchments; dry run reports the same failures as the real run'], effort: { web: 1, server: 12 }, phase: 2 },

  { area: 'Create App', id: 'B8', title: 'Scoping questionnaire → app, built as a bundle in the browser', status: 'New', why: 'Ask 3 Dec 2026, Arjun audit',
    exists: ['Every entity has a create endpoint, and the whole app goes in as a bundle through /import/new', 'The AI path (avni-autopilot, external) also builds a bundle and uploads it'],
    build: { web: ['Wizard writes a JSON model; buildBundle(model) (pure, unit-tested against a known-good bundle) produces the export’s files in its order; jszip is already a dependency', 'Then the existing Review and upload (with B7 dry run)'], server: ['None; optional contract round-trip test'] },
    perf: ['One upload job; a 5-form, 300-concept app imports in under a minute'], rollout: ['Bundle JSON shapes are internal contracts: pin to the *BundleContract classes and test the round trip each release'], tests: ['Generated bundle imports into an empty org and re-exports identically'], effort: { web: 7, server: 2 }, phase: 2 },

  { area: 'Create App', id: 'B9', title: 'Full page dashboards', status: 'Built, PRs open', why: 'avni-webapp#1834, avni-product#1915, avni-server#1115, avni-models#76, avni-webapp#1847, avni-client#2247',
    exists: ['All code written and tested in four open PRs; not on master', 'Server: ViewType.FullPage stored as text, no migration; webapp: option + save checks; client: CustomCardPage WebView between filter bar and bottom bar, Updating/Loading/held states'],
    build: { release: ['Merge in order server → models (tag) → webapp → client → docs; deploy the server first', 'Platform translation keys per environment'] },
    perf: ['Page recalculates on refresh, filter change and return after save; the held state stops a rule that never finishes from locking Home'], rollout: ['Rollback SQL is in the server PR (switch FullPage rows to List with a backup table)'], tests: ['Done in the PRs (server integration, 23 webapp tests, phone QA on both databases)'], effort: { release: 1 }, phase: 1 },

  { area: 'Create App', id: 'B10', title: 'Home templates (revised design)', status: 'On hold', why: 'avni-product#1928, avni-webapp#1851, avni-webapp#1852, avni-webapp#1853',
    exists: ['14 stories filed and on hold since 24 Nov; revised design extends today’s dashboards (card actions, first items under a card, ready-made dashboards, GroupDashboard.priority)'],
    build: { android: ['Fast counts and first-N items (client#2254) first: today one card list took ~87 s on a 33k-subject org (debug build)'], server: ['Priority on group dashboards and save checks'], web: ['Priority picker, card action picker'] },
    perf: ['Target to measure, not assumed: Home ready under 3 s on a low-end phone, release build, ~33k subjects'], rollout: ['Re-estimate after the revised spec'], tests: ['Measured on a real large org before go-live'], effort: { android: 5 }, phase: 3 },

  { area: 'Admin', id: 'C1', title: 'Users: last sync and app version', status: 'New', why: 'FD#8814, FD#8458',
    exists: ['sync_telemetry has user, status, times, app and Android version; /user/activities gives last sync but is super-admin only and has no app version; the webapp shows neither'],
    build: { server: ['GET /web/users/syncSummary?userIds= (EditUserConfiguration): latest row per user via distinct on / lateral limit 1'], web: ['Two columns and a “not synced 7+ days” filter on Users; “phone gets this at next sync” after saving a user'] },
    data: ['CREATE INDEX CONCURRENTLY sync_telemetry_user_start_idx ON sync_telemetry (user_id, sync_start_time desc)'],
    perf: ['25 users per page → one indexed query under 10 ms; without the composite index each heavy user’s thousands of rows are sorted'], rollout: ['“Never synced” instead of an error; older apps may send no version'], tests: ['Page of 25 users, one query (assert query count)'], effort: { server: 1.5, web: 1.5 }, phase: 1 },

  { area: 'Admin', id: 'C2', title: 'Log of permission changes', status: 'New', why: 'FD#8259',
    exists: ['Only created/last-modified by and time; no history of privilege or group membership changes'],
    build: { server: ['privilege_audit table written in GroupPrivilegeController before saving (diff each row); same for user_group insert/void', 'GET /web/groups/{id}/privilegeAudit?page='], web: ['“Changes to this group” section, as in this demo'] },
    data: ['New table with RLS'], perf: ['Written only when an admin saves'], rollout: ['Starts empty: history begins at deploy'], tests: ['Grant, remove, list'], effort: { server: 3, web: 2 }, phase: 2 },

  { area: 'Admin', id: 'C3', title: 'CSV upload: validate-only, identifier ranges by upload', status: 'Partly in Avni', why: 'FD#7833, FD#7985, FD#7841, avni-webapp#1860',
    exists: ['Error file, skipped counts and status already exist', 'No validate-only mode; identifier assignments only through the screen (overlap check exists on the server)', 'All uploads in all orgs run one at a time (pool size 1), one row per transaction'],
    build: { server: ['validateOnly job parameter: writer runs inside a transaction marked rollback-only; writers with outside effects (IdP users, S3 pictures, identifiers) skip them', 'New type identifierUserAssignments with a writer calling the existing service (same overlap rule)'], web: ['“Check only” toggle; new type in the dropdown with its sample'] },
    perf: ['Validate-only costs the same DB time as a real upload (50–200 ms/row with rules); give validate runs their own launcher so they do not queue other orgs’ uploads'], rollout: ['Rollback does not undo IdP, S3 or sequences: each writer needs an explicit guard'], tests: ['Validate-only creates no user in the IdP'], effort: { server: 9, web: 2.5 }, phase: 2 },

  { area: 'Admin', id: 'C4', title: 'Locations: merge into another, safe delete', status: 'Partly in Avni', why: 'FD#8801',
    exists: ['Rename already keeps subjects (PUT /locations/{id})', 'Bulk subject move exists as a job (/api/subjectMigration/bulk, mode byAddress) with subject_migration rows for phones', 'Delete does not check for subjects'],
    build: { server: ['POST /web/locations/{src}/mergeInto/{target} as a job: re-parent children, move subjects in batches via the existing migration, move catchment mappings, update identifier sources, void the source', 'GET /web/locations/{id}/mergePreview (subjects, children, catchments, users affected)', 'Delete refuses when subjects exist'], web: ['Rename and “Merge into…” with the preview'] },
    perf: ['20–50 ms per subject → minutes for thousands: a job', 'Users covering source or target get a full re-sync: shown in the preview'], rollout: ['Location-type observations keep the old address UUID: listed in the preview'], tests: ['Merge 500 subjects; phones of the old catchment drop them'], effort: { server: 5, web: 2 }, phase: 2 },

  { area: 'Admin', id: 'C5', title: 'Translations: accept partial files', status: 'New', why: 'FD#7356, FD#7598, FD#8080',
    exists: ['The webapp disables Upload unless every key has a value; the server replaces the whole language; webapp and server check different privileges'],
    build: { server: ['mode=merge (default for the new UI) returning {added, updated, skippedEmpty}; replace kept as an option; accept the same privilege the webapp checks'], web: ['Remove the all-keys gate, drop empty values, show the counts'] },
    perf: ['One jsonb row per language'], rollout: ['Merge cannot delete a key: keep “Replace all” behind an option'], tests: ['Partial file keeps the keys left out'], effort: { server: 1, web: 1.5 }, phase: 1 },

  { area: 'Platform', id: 'D1', title: 'Rule failures grouped, with indexes', status: 'New', why: 'Platform review',
    exists: ['rule_failure_telemetry has only a primary key index; the web list pages raw rows; phones re-send failures every sync'],
    build: { server: ['GET /web/ruleFailureTelemetry/groups (rule, source, message prefix, count, subjects, users, first/last seen); PUT …/groups/close'], web: ['Grouped view by default with drill-down'] },
    data: ['CREATE INDEX CONCURRENTLY on (organisation_id, is_closed, error_date_time desc) and a partial (rule_uuid, individual_uuid) WHERE NOT is_closed'],
    perf: ['Tables reach hundreds of thousands of rows per org; the index matters more than the query'], rollout: ['Normalise messages (strip digits and UUIDs) so per-subject messages group'], tests: ['Group counts match the raw list'], effort: { server: 2, web: 2 }, phase: 1 },

  { area: 'Platform', id: 'D2', title: 'Media Viewer: complete downloads, encounter-date filter', status: 'Partly in Avni', why: 'FD#6602, FD#5009, FD#8540, FD#7162',
    exists: ['Media search lives in avni-etl and avni-media, not avni-server; multi-value filters and foldered zip downloads already exist', 'Downloads stop silently at 1,000 files; date filter is on upload time, not visit date'],
    build: { etl: ['Page the download request instead of the first 1,000; encounter date column in the ETL media table and filter'], media: ['Progress and limit message; open full size / new tab; verified flag (needs a store)'] },
    perf: ['ETL media tables can hold millions of rows per org; check ETL indexes before adding filters'], rollout: ['New media appears after the next ETL run: say so in the viewer'], tests: ['Download of 2,500 files returns 2,500'], effort: { etl: 4, media: 2 }, phase: 2 },
];
const SHIPPED_LIST = [
  ['Search by program, “not enrolled”, include exited enrolments', 'GlobalSearch/BasicForm.jsx', 'avni-webapp#1797, avni-webapp#1843'],
  ['Search All (names, IDs, phone, answers)', 'BaseSubjectSearchQueryBuilder.withSearchAll', 'In-product'],
  ['Undo exit', 'dataEntryApp (Undo Exit)', 'In-product'],
  ['Guided camera on photo questions', 'formDesigner ImageV2Concept', 'avni-webapp#1793'],
  ['Form designer keeps edits when the network drops (in-page)', 'common/utils/networkError.js', 'avni-webapp#1821'],
  ['Attendance with sessions, reasons and follow-ups', 'dataEntryApp/views/attendance', 'avni-webapp#1827'],
  ['Approval and rejection forms with coded reasons', 'FormType.Approval/Rejection, V1_408–410', 'avni-product#1901, avni-webapp#1805'],
  ['Concept low/high limits enforced in the DEA', 'avni-models FormElement.validate', 'In-product'],
  ['CSV error file and skipped counts', 'ErrorFileWriterListener, UploadStatus.jsx', 'In-product'],
  ['Location rename keeps subjects', 'LocationService.update', 'In-product'],
];
const CROSS = [
  ['Reuse before new', 'Every item names the existing entity, endpoint or setting it extends. New tables only where nothing exists: form_revision (B5), privilege_audit (C2). New settings go in existing jsonb (attendance_type.config, form_element.key_values, organisation_config.settings).'],
  ['Enforce on the server', 'Every rule in this spec is checked by the server as well as the screen: scope (A1), approvals (A4), visit dates (A7), numeric limits (A8), attendance window (A6). Old app versions are why: only the server sees every write.'],
  ['Scope by organisation', 'New native queries go through the row-level-security policy (V1_406, index-friendly) and are checked with SET ROLE; the one exception (web search, RLS off) gets an explicit organisation id and the A1 scope.'],
  ['Numbers at real scale', 'Size every query on a generated org with 1M subjects and on the largest real org (literal organisation id on the read replica). Each item lists its index and expected cost. Indexes are created CONCURRENTLY, outside the transaction.'],
  ['Offline sync keeps working', 'No item adds work to the phone sync path except A6 (config read) and A7/B6 (models validation). Deletions still reach phones as voided rows. Media and S3 failures never block sync.'],
  ['No broken contracts', 'Response changes are additive (A2 matchedIn, B1 usage arrays). Bundles from older servers keep importing. New enum values (FullPage) ship server-first, with rollback SQL.'],
  ['Rollout and undo', 'Behaviour changes are off by default behind an org setting (A1, A3, A4 self-approval, C5 replace mode, B7 catchment mode). Each item states its undo.'],
  ['Errors are shown, never swallowed', 'Named export errors (B7), plain error page with “Report to support” (DEA), structured 409 for name clashes (B2), rule failures logged (A8).'],
  ['Tests and acceptance criteria', 'Each item lists the test that proves it; server items get an integration test, webapp items unit tests on pure functions (lintForm, buildBundle), and the cross-app items a check on both apps from one models release.'],
  ['Do not build what nothing uses', 'No endpoint without a screen in this demo. Two-level approval, pg_trgm search and keyset paging are deferred until there is a measured need.'],
];
const PHASES = [
  [0, 'Hardening', 'Close the access gaps before features build on those paths.', 'server'],
  [1, 'Web-first wins', 'No migrations, no Android release: ImageV2 in DEA, form linter, concept restore, translations merge, users last sync, grouped rule failures, form validation rule in DEA, Full page merge.', 'webapp + small server'],
  [2, 'Server + web features', 'Catchment-scoped reads, matched-in, approvals queue, concept finder, safe renames, form history, bundles, questionnaire → bundle, permission log, CSV validate-only, location merge, media downloads.', 'server, webapp, etl'],
  [3, 'Coordinated release (models + Android)', 'Date limits, visit back-date limit, attendance window and undo, phone masking, Home templates.', 'models release + both apps'],
];
const sumEffort = (e) => Object.values(e).reduce((a, b) => a + b, 0);

route('spec', () => {
  const areas = [...new Set(SPEC.map((s) => s.area))];
  const total = SPEC.reduce((a, s) => a + sumEffort(s.effort), 0);
  const phaseDays = (p) => SPEC.filter((s) => s.phase === p).reduce((a, s) => a + sumEffort(s.effort), 0);
  const list = (arr) => arr && arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const block = (label, arr) => arr && arr.length ? `<div class="sp-b"><h5>${label}</h5>${list(arr)}</div>` : '';
  return `${appbar()}<div class="spec"><nav class="spec-toc"><b>Tech spec</b>${['Summary', 'Principles', 'Phases', 'Already in Avni'].map((t) => `<a href="#sp-${t.replace(/\W/g, '')}" data-jump>${t}</a>`).join('')}${areas.map((a) => `<span class="toc-h">${a}</span>${SPEC.filter((s) => s.area === a).map((s) => `<a href="#sp-${s.id}" data-jump><span class="mono">${s.id}</span> ${esc(s.title)}</a>`).join('')}`).join('')}<a href="#sp-SpecReview" data-jump>Spec review and decisions</a><a href="#sp-Review" data-jump>Review checklist</a></nav>
  <main class="spec-main" id="main">
    <div class="crumbs"><a href="#/home">Home</a> <span>›</span> <span>Tech spec</span></div>
    <h1>Technical spec and implementation plan</h1>
    <p class="lead">How to build the improvements in this demo on today’s Avni: what already exists, what to write in each repo, the API, data changes, performance at real scale, rollout and undo, tests and effort. Written as an architecture review: reuse first, numbers at scale, enforced on the server, sync keeps working, nothing breaks.</p>
    <p class="small muted">Read from the latest source: ${SPEC_SRC}. File references are to those repos. Efforts are developer-days, rough. Docs: <a href="https://avniproject.github.io/docs/#/" target="_blank" rel="noopener">avniproject.github.io/docs</a>.</p>

    <section id="sp-Summary"><h2>Summary</h2><div class="sp-kpis"><div><b>${SPEC.length}</b><span>items</span></div><div><b>${SHIPPED_LIST.length}</b><span>already in Avni (no work)</span></div><div><b>${Math.round(total)}</b><span>developer-days, all items</span></div><div><b>${[0, 1, 2, 3].map(phaseDays).map(Math.round).join(' / ')}</b><span>days by phase 0 / 1 / 2 / 3</span></div></div>
      <table class="tbl"><thead><tr><th>Item</th><th>Status</th><th>Server</th><th>Web</th><th>Android / models</th><th>Other</th><th class="num">Days</th><th>Phase</th></tr></thead><tbody>${SPEC.map((s) => `<tr onclick="document.getElementById('sp-${s.id}').scrollIntoView({behavior:'smooth'})"><td><span class="mono">${s.id}</span> ${esc(s.title)}</td><td><span class="tag ${s.status === 'New' ? 'info' : s.status === 'On hold' ? 'warn' : ''}">${s.status}</span></td><td class="num">${s.effort.server || '—'}</td><td class="num">${s.effort.web || '—'}</td><td class="num">${(s.effort.android || 0) + (s.effort.models || 0) || '—'}</td><td class="num">${(s.effort.etl || 0) + (s.effort.media || 0) + (s.effort.release || 0) + (s.effort.migration || 0) + (s.effort.tests || 0) || '—'}</td><td class="num"><b>${sumEffort(s.effort)}</b></td><td class="num">${s.phase}</td></tr>`).join('')}</tbody></table></section>

    <section id="sp-Principles"><h2>Principles applied to every item</h2><dl class="sp-princ">${CROSS.map(([t, d]) => `<dt>${t}</dt><dd>${esc(d)}</dd>`).join('')}</dl></section>

    <section id="sp-Phases"><h2>Phases</h2><ol class="sp-phases">${PHASES.map(([p, t, d, r]) => `<li><span class="n">${p}</span><div><b>${t}</b> <span class="small muted">· ${Math.round(phaseDays(p))} days · ${r}</span><p>${esc(d)}</p></div></li>`).join('')}</ol>
      <p class="small muted">Order inside a release: server first (new enum values and endpoints), then the avni-models tag, then webapp and client pin bumps, then docs. Indexes are built CONCURRENTLY before the code that needs them is deployed.</p></section>

    <section id="sp-AlreadyinAvni"><h2>Already in Avni: no work, the demo now labels these</h2><table class="tbl"><thead><tr><th>Feature</th><th>Where</th><th>Source</th></tr></thead><tbody>${SHIPPED_LIST.map(([f, w, s]) => `<tr><td>${f}</td><td><code class="uuid">${esc(w)}</code></td><td>${why(s)}</td></tr>`).join('')}</tbody></table></section>

    ${areas.map((a) => `<h2 class="sp-area">${a}</h2>${SPEC.filter((s) => s.area === a).map((s) => `<section class="sp-item" id="sp-${s.id}">
      <header><span class="mono">${s.id}</span><h3>${esc(s.title)}</h3><span class="tag ${s.status === 'New' ? 'info' : s.status === 'On hold' ? 'warn' : ''}">${s.status}</span><span class="sp-days">${sumEffort(s.effort)} days · phase ${s.phase}</span></header>
      ${s.why ? `<p class="small">Why: ${why(s.why)}</p>` : ''}${s.summary ? `<p>${esc(s.summary)}</p>` : ''}
      <div class="sp-grid">${block('What exists today', s.exists)}${Object.entries(s.build || {}).map(([k, v]) => block({ server: 'Build: avni-server', web: 'Build: avni-webapp', android: 'Build: avni-client (Android)', models: 'Build: avni-models', release: 'Release steps', etl: 'Build: avni-etl', media: 'Build: avni-media' }[k] || k, v)).join('')}${block('API', s.api)}${block('Data and migrations', s.data)}${block('Performance and scale', s.perf)}${block('Rollout and undo', s.rollout)}${block('Tests and acceptance', s.tests)}</div>
      <p class="small muted sp-eff">Effort: ${Object.entries(s.effort).map(([k, v]) => `${k} ${v}`).join(' · ')} = <b>${sumEffort(s.effort)} days</b></p></section>`).join('')}`).join('')}

    ${typeof REVIEW !== 'undefined' ? `<section id="sp-SpecReview"><h2>Spec review (product-ops /spec-review) and open decisions</h2><p>${esc(REVIEW.verdict)}</p>
      <table class="tbl"><thead><tr><th>Finding</th><th>Problem</th><th>Fixed by</th></tr></thead><tbody>${REVIEW.rows.map(([i, p, f]) => `<tr><td class="mono">${i}</td><td>${esc(p)}</td><td>${esc(f)}</td></tr>`).join('')}</tbody></table>
      <h3 style="margin:18px 0 8px;font-size:16px">Decisions for the product owner</h3><table class="tbl"><thead><tr><th></th><th>Question</th><th>Proposed</th></tr></thead><tbody>${REVIEW.decisions.map(([i, q, a]) => `<tr><td class="mono">${i}</td><td>${esc(q)}</td><td>${esc(a)}</td></tr>`).join('')}</tbody></table></section>` : ''}
    <section id="sp-Review"><h2>Review checklist, answered</h2><table class="tbl"><thead><tr><th>Question</th><th>Answer in this spec</th></tr></thead><tbody>${[
      ['Which existing entity, endpoint or setting does this copy?', 'Named in “What exists today” for every item; new tables only in B5 and C2.'],
      ['How many rows, how much sync, how long on screen for the largest org?', '“Performance and scale” per item; sizing on a generated 1M-subject org and the largest real org before go-live.'],
      ['What does a low-end phone with no network see; does sync still finish?', 'Only A6, A7, B6 and B10 touch the phone; none adds sync payload beyond config rows.'],
      ['Do old bundles, app versions, reports and API callers still work?', 'Additive responses; server-side checks cover old apps; Full page ships server-first with rollback SQL.'],
      ['How does it reach existing orgs: migration, backfill, script?', 'A1 index, A4 is_latest backfill (batched per org), C1 and D1 indexes CONCURRENTLY; everything else is config or new tables.'],
      ['Can we undo it; does anything overwrite user data?', 'Org settings off by default; B7 merge mode stops catchment overwrite; C4 merge previews counts before running.'],
      ['Is every rule enforced on the server, scoped to org and privileges?', 'Yes, see Principles; phase 0 closes the current gaps first.'],
      ['Does every endpoint have a screen?', 'Yes: each maps to a screen in this demo.'],
      ['What happens when a call fails; can the user see the error?', 'Named errors (B7, B2), error page in the DEA, rule failures logged (A8).'],
      ['Acceptance criteria and QA around it?', '“Tests and acceptance” per item.'],
      ['ETL, Metabase, bundle, CSV, migrations, privileges?', 'Covered per item; A1 and A3 state that reports and the external API stay unscoped.'],
      ['Is v1 smaller?', 'Deferred: two-level approval, pg_trgm search, keyset paging, Android masking.'],
    ].map(([q, a]) => `<tr><td>${q}</td><td>${a}</td></tr>`).join('')}</tbody></table></section>
  </main></div>`;
}, () => { $$('[data-jump]').forEach((a) => a.onclick = (e) => { e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); t && t.scrollIntoView({ behavior: 'smooth' }); }); });
