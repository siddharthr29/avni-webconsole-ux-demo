/* Create App items that were placeholder lists: real columns and believable rows (Client audit: "15 pages show Checklist 1/2/3").
   Three of them are single settings screens in Avni, not lists, so they get settings pages. */
const listing = (id, title, sub, notes, cols, rows, opts) => (a) => improved(['Real columns and example rows, instead of placeholder rows [Client audit]', ...notes]) + listPage('appdesigner', id, title, sub, cols, rows, opts);

PAGES.appdesigner.myDashboardFilters = listing('mdf', 'My Dashboard Filters', 'Filters shown above the dashboard on the phone.', ['The order here is the order on the phone'],
  ['Filter', 'Type', 'Subject type', 'Order'], [['Village', 'Address', 'Individual', '1'], ['Program', 'Program', 'Individual', '2'], ['Visit due date', 'Due date', 'Individual', '3'], ['Gender', 'Gender', 'Individual', '4']]);
PAGES.appdesigner.searchFilters = listing('sf', 'Search Filters', 'Fields people can filter by when searching, on the phone and in Data Entry.', ['Program filter [FD#8238, avni-webapp#1797]', 'Date of birth filter [FD#7988]', 'Village filter for other subject types [FD#6689]'],
  ['Field', 'Type', 'Subject type', 'Used in'], [['Name', 'Name', 'Individual', 'Phone, Data Entry'], ['Age', 'Age', 'Individual', 'Phone, Data Entry'], ['Village', 'Address', 'Individual, Household', 'Phone, Data Entry'], ['Program', 'Program', 'Individual', 'Data Entry'], ['Mobile number', 'Concept', 'Individual', 'Phone, Data Entry'], ['Date of birth', 'Concept (date range)', 'Individual', 'Phone, Data Entry']]);
PAGES.appdesigner.checklist = listing('chk', 'Checklist', 'Lists of items with due dates, such as vaccinations.', [],
  ['Checklist', 'Program', 'Items', 'Due from'], [['Child immunisation', 'Child', '14', 'Date of birth'], ['ANC tests', 'Pregnancy', '6', 'Last menstrual period']]);
PAGES.appdesigner.relationship = listing('rel', 'Relationships', 'How people can be related to each other.', [],
  ['Relation', 'Gender', 'Reverse relation'], [['Mother', 'Female', 'Son / Daughter'], ['Father', 'Male', 'Son / Daughter'], ['Husband', 'Male', 'Wife'], ['Wife', 'Female', 'Husband'], ['Son', 'Male', 'Mother / Father'], ['Daughter', 'Female', 'Mother / Father']]);
PAGES.appdesigner.relationshiptype = listing('relt', 'Relationship Types', 'Pairs of relations that go together.', [],
  ['Person A is', 'Person B is'], [['Mother', 'Son'], ['Mother', 'Daughter'], ['Father', 'Son'], ['Father', 'Daughter'], ['Husband', 'Wife']]);
PAGES.appdesigner.video = listing('vid', 'Video Playlist', 'Training videos that field users can watch in the app.', ['Shows how many times each video was opened, so you know what is used'],
  ['Title', 'Length', 'Language', 'Opened'], [['How to register a pregnancy', '4:12', 'Marathi', '138'], ['Doing an ANC visit', '6:05', 'Marathi', '97'], ['Syncing your phone', '2:40', 'Marathi', '211'], ['Growth monitoring', '5:31', 'Hindi', '44']]);
PAGES.appdesigner.reportingViews = (a) => improved(['Real columns and example rows, instead of placeholder rows [Client audit]', 'Shows when each view was last refreshed, so a mismatch with the app can be explained [FD#7570, FD#6804]']) +
  listPage('appdesigner', 'rv', 'Reporting Views', 'Database views that reports and Metabase read from.', ['View', 'Built from', 'Columns', 'Last refreshed'], [['individual_pregnancy_anc', 'ANC Visit', '42', 'Today, 06:00'], ['individual_child_growth_monitoring', 'Growth Monitoring', '18', 'Today, 06:00'], ['individual_pregnancy_delivery', 'Delivery', '24', 'Today, 06:00'], ['household', 'Household Registration', '9', 'Today, 06:00']], { create: false, extra: `<button class="btn" onclick="toast('Views refreshed. Metabase shows the new data in a few minutes.')">${icon('sync')}Refresh views now</button>` });
PAGES.appdesigner.applicationMenu = listing('am', 'Application Menu', 'Extra items in the phone app’s menu.', [],
  ['Menu item', 'Opens', 'Shows for', 'Order'], [['Call helpline', 'Phone call: 1800 123 4567', 'Everyone', '1'], ['Training videos', 'Video Playlist', 'ASHA', '2'], ['Report a problem', 'Support form', 'Everyone', '3']]);
PAGES.appdesigner.extensions = listing('ext', 'Extensions', 'Custom screens added to the app, such as printable cards.', ['Print selected cards from Data Entry search uses the “Print MCP card” extension [FD#7048]'],
  ['Name', 'Used for', 'File', 'Last uploaded'], [['Print MCP card', 'Printing from search results', 'mcp-card.zip', '2 Dec 2026'], ['Household summary', 'Subject dashboard', 'household-summary.zip', '20 Nov 2026']]);

/* single settings screens */
PAGES.appdesigner.worklistUpdationRule = () => head('appdesigner', 'Worklist Updation Rule', 'Decides which form opens next after a form is saved on the phone.') +
  improved(['The rule is summarised in words next to the code [Client audit]', 'Test on a sample record before saving [Client audit]']) +
  `<div class="fd" style="grid-template-columns:minmax(0,1fr) 340px"><div class="card"><pre class="code" contenteditable="true" spellcheck="false" style="max-height:none;min-height:200px">${esc(`({params, imports}) => {
  const workLists = params.workLists;
  const context = params.context;
  // After Delivery, open "Child Enrolment" for the new baby
  if (context.encounterType && context.encounterType.name === 'Delivery') {
    workLists.addItemsToCurrentWorkList(new imports.models.WorkItem(
      imports.common.randomUUID(), 'REGISTRATION', { subjectTypeName: 'Individual' }));
  }
  return workLists;
};`)}</pre><div class="row" style="margin-top:10px"><button class="btn" onclick="toast('Ran on 2 sample Delivery visits: Child registration opens next.')">${icon('bolt')}Test on sample records</button><button class="btn primary" onclick="toast('Rule saved')">Save</button></div></div>
  <aside class="card"><h3>In plain words</h3><p class="small">After a <b>Delivery</b> is saved, the phone opens a new <b>Individual registration</b> for the baby.</p><p class="small muted">All other forms: nothing opens next.</p></aside></div>`;
PAGES.appdesigner.userMessagingConfig = () => head('appdesigner', 'User Messaging Config', 'Connect WhatsApp messaging (Glific) to send messages from Broadcast.') +
  improved(['Says whether messaging is connected and when the key expires, so it is renewed before messages stop [ops#392]']) +
  `<div class="card" style="max-width:720px"><div class="row" style="justify-content:space-between"><div><b>Glific (WhatsApp)</b><p class="small muted" style="margin:2px 0 0">Connected · key expires 4 Feb 2027</p></div><span class="tag ok">Connected</span></div><hr class="soft">
   <div class="formgrid">${field({ k: 'gu', l: 'Glific URL', v: 'https://api.aroehan.glific.com' })}${field({ k: 'gp', l: 'Phone number', v: '+91 98765 00001' })}</div>
   <div class="row"><button class="btn" onclick="toast('Test message sent to your phone')">Send test message</button><button class="btn primary" onclick="toast('Saved')">Save</button></div></div>`;
let STORAGE = { type: 'Amazon S3', bucket: 'aroehan-media', folder: 'uat/' };
PAGES.appdesigner.appStorageConfig = () => head('appdesigner', 'App Storage Config', 'Where photos and files from forms are stored.') +
  improved(['A saved configuration can be removed, with a confirmation, instead of an error that says “undefined” [avni-webapp#1819]']) +
  `<div class="card" style="max-width:720px" id="stor"></div>`;
PAGES.appdesigner.__after.appStorageConfig = () => {
  const draw = () => {
    $('#stor').innerHTML = STORAGE ? `<div class="row" style="justify-content:space-between"><div><b>${STORAGE.type}</b><p class="small muted" style="margin:2px 0 0">Bucket ${STORAGE.bucket} · folder ${STORAGE.folder}</p></div><span class="tag ok">In use</span></div><hr class="soft"><div class="row"><button class="btn" onclick="toast('Connection works: test file written and read')">Test connection</button><button class="btn danger" id="srm">Remove this configuration</button></div>`
      : `<p><b>No storage configured.</b> Photos are stored in Avni’s default storage.</p><button class="btn primary" id="sadd">Add configuration</button>`;
    const rm = $('#srm'); if (rm) rm.onclick = () => dialog(`<div class="dh"><h3>Remove storage configuration?</h3></div><div class="db"><p>New photos go to Avni’s default storage. Photos already saved in ${STORAGE.bucket} stay there and still open.</p></div><div class="df"><button class="btn" onclick="closeDialog()">Cancel</button><button class="btn danger" id="srmok">Remove</button></div>`, (d) => $('#srmok', d).onclick = () => { const was = STORAGE; STORAGE = null; closeDialog(); draw(); toast('Storage configuration removed', () => { STORAGE = was; draw(); }); });
    const ad = $('#sadd'); if (ad) ad.onclick = () => { STORAGE = { type: 'Amazon S3', bucket: 'aroehan-media', folder: 'uat/' }; draw(); };
  };
  draw();
};
