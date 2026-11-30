/* Mining Shift Capture form, calendar and integration stubs */
/* =====================================================================
MINING SHIFT CAPTURE — mockup form, mining calendar, integration stubs
===================================================================== */
/* Integration configuration (placeholder).
When the Power Platform assets exist, populate these URLs and the portal
will render the embedded experience inside #powerPlatformEmbedHost
instead of the static mockup form. AAD group IDs drive visibility. */
const integrationConfig = {
auth: {
provider: 'AzureAD', // MSAL.js / Entra ID
tenantId: '<TENANT_ID>',
clientId: '<APP_REGISTRATION_CLIENT_ID>',
// Department access mapped to AAD security groups
groups: {
mining: 'TRP-Portal-Mining',
engineering: 'TRP-Portal-Engineering',
admins: 'TRP-Portal-Admins'
}
},
apps: {
'mining-shift-capture': {
powerAppsUrl: '', // e.g. https://apps.powerapps.com/play/e/<env>/a/<appId>?source=portal&hideNavBar=true
powerBiUrl: '', // e.g. https://app.powerbi.com/reportEmbed?reportId=<id>&autoAuth=true
dataverseTable: 'trp_miningshiftcapture'
}
}
};
let calCurrent = new Date();
let calSelectedDate = null;
function openMiningForm(dept) {
hideHomeDashboard();
currentDepartment = dept;
updateBreadcrumb(dept);
updatePageTitle('⛏️ Mining Shift Capture', 'Select an operational date, then capture shift figures');
document.getElementById('cardsContainer').style.display = 'none';
document.querySelector('.view-tabs').style.display = 'none';
document.getElementById('miningShiftCaptureView').classList.add('active');
calCurrent = new Date();
loadMonthlyTargets();
renderMiningCalendar();
setDateCaptured();
loadCaptures();
recordsActiveSection = null;
setRecordsView('all');
renderCaptureTable();
calendarFilterDate = null;
recordsActiveSectionCal = null;
setRecordsViewCal('all');
renderCalendarRecordsFilterBanner();
renderCaptureTableCal();
restoreExcelLink();
setSaveStatus(storageAvailable
? 'Records are kept in this browser and written to Excel when you save.'
: 'This browser blocks local storage, so records last for this session only. Save to Excel to keep them.',
storageAvailable ? '' : 'warn');
// Future state: if a Power Apps URL is configured, embed it instead of the mockup
const cfg = integrationConfig.apps['mining-shift-capture'];
if (cfg && cfg.powerAppsUrl) {
document.getElementById('miningShiftForm').style.display = 'none';
const host = document.getElementById('powerPlatformEmbedHost');
host.src = cfg.powerAppsUrl;
host.style.display = 'block';
}
}
function closeMiningForm() {
document.getElementById('miningShiftCaptureView').classList.remove('active');
document.getElementById('cardsContainer').style.display = '';
document.querySelector('.view-tabs').style.display = '';
resetMiningForm();
if (currentDepartment) {
renderDepartmentApps(currentDepartment);
updateBreadcrumb(currentDepartment);
} else {
renderAllApps();
}
}
/* ---- Mining calendar ---- */
function renderMiningCalendar() {
const grid = document.getElementById('calGrid');
const title = document.getElementById('calTitle');
const year = calCurrent.getFullYear();
const month = calCurrent.getMonth();
title.textContent = calCurrent.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
grid.innerHTML = '';
['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(d => {
const el = document.createElement('div');
el.className = 'cal-dow';
el.textContent = d;
grid.appendChild(el);
});
const firstDay = new Date(year, month, 1);
const daysInMonth = new Date(year, month + 1, 0).getDate();
const leadBlanks = (firstDay.getDay() + 6) % 7; // Monday-first
for (let i = 0; i < leadBlanks; i++) {
const el = document.createElement('div');
el.className = 'cal-day empty';
grid.appendChild(el);
}
const today = new Date();
for (let d = 1; d <= daysInMonth; d++) {
const el = document.createElement('div');
el.className = 'cal-day';
el.textContent = d;
const thisDate = new Date(year, month, d);
if (thisDate.toDateString() === today.toDateString()) el.classList.add('today');
if (calSelectedDate && thisDate.toDateString() === calSelectedDate.toDateString()) el.classList.add('selected');
// Clicking a mining calendar date opens the form for that operational date
el.onclick = () => selectOperationalDate(thisDate);
grid.appendChild(el);
}
renderMonthlyTargetsPanel();
}
function calNav(step) {
calCurrent = new Date(calCurrent.getFullYear(), calCurrent.getMonth() + step, 1);
renderMiningCalendar();
}
/* ---- Monthly Call Targets ----
   Blast/Support/Tons/Waste Call values are usually fixed for the whole month, so they're set
   once here (per calendar month) rather than retyped on every shift capture. The Production
   Call fields on the form pre-fill from this when a date is picked, but stay editable there
   for the rare mid-month correction. */
let monthlyTargets = {};
const monthlyTargetKeys = ['blastCall', 'supportCall', 'tonsCall', 'wasteBlastCall', 'wasteTonsCall'];
function monthKey(date) {
return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
function loadMonthlyTargets() {
try {
const raw = window.localStorage.getItem('trp.monthlyTargets');
monthlyTargets = raw ? JSON.parse(raw) : {};
} catch (e) {
monthlyTargets = {};
}
}
function persistMonthlyTargets() {
try { window.localStorage.setItem('trp.monthlyTargets', JSON.stringify(monthlyTargets)); } catch (e) {}
}
function renderMonthlyTargetsPanel() {
const label = document.getElementById('monthlyTargetsMonthLabel');
if (!label) return;
label.textContent = calCurrent.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
const key = monthKey(calCurrent);
const t = monthlyTargets[key] || {};
document.getElementById('mtBlastCall').value = t.blastCall ?? '';
document.getElementById('mtSupportCall').value = t.supportCall ?? '';
document.getElementById('mtTonsCall').value = t.tonsCall ?? '';
document.getElementById('mtWasteBlastCall').value = t.wasteBlastCall ?? '';
document.getElementById('mtWasteTonsCall').value = t.wasteTonsCall ?? '';
document.getElementById('monthlyTargetsStatus').textContent = monthlyTargets[key]
? 'Saved for this month.'
: 'Not set yet — Call fields stay blank until you save one.';
}
function saveMonthlyTargets() {
const key = monthKey(calCurrent);
monthlyTargets[key] = {
blastCall: document.getElementById('mtBlastCall').value,
supportCall: document.getElementById('mtSupportCall').value,
tonsCall: document.getElementById('mtTonsCall').value,
wasteBlastCall: document.getElementById('mtWasteBlastCall').value,
wasteTonsCall: document.getElementById('mtWasteTonsCall').value
};
persistMonthlyTargets();
renderMonthlyTargetsPanel();
// If a date in this same month is currently open on the form, refresh its Call fields too.
if (calSelectedDate && monthKey(calSelectedDate) === key && !editingCaptureId) applyMonthlyCallTargets(calSelectedDate);
}
function applyMonthlyCallTargets(date) {
const t = monthlyTargets[monthKey(date)];
if (!t) return;
const form = document.getElementById('miningShiftForm');
monthlyTargetKeys.forEach(k => {
if (form.elements[k] && t[k] !== undefined && t[k] !== '') form.elements[k].value = t[k];
});
}
/* ---- Section -> Work Subsection filtering ----
   North Decline shows only the NORTH subsections, Main Decline only the SOUTH ones.
   With no Section picked yet, all subsections are listed. */
const workSubsectionAll = [
'Capital',
'Capital & South 15',
'Concentrator Plant',
'CP & North Portal',
'Fleet 2',
'Fleet 3',
'Fleet 4',
'LHD Centralised Loading Crew',
'LHD Operators',
'Main & Merensky Portal',
'Main & North Portal',
'Main Portal',
'Main, North & Merensky Portal',
'Merensky',
'Merensky Portal, Plant & GMO - Services',
'Merensky Shaft',
'MP, NP, GMO, Plant, Merensky',
'North & Merensky Portal',
'North 10',
'North 13',
'North 13 & Capital',
'North 5 & North 7',
'North 7-9',
'North 8,9,12',
'North 9 & North 10',
'North Portal',
'Reliefs & Optimisation',
'South 10',
'South 11',
'South 11 & 13',
'South 11 & South 12',
'South 11,12,13 & Capital',
'South 12',
'South 12 & South 12 Diagonal/ledge',
'South 13',
'South 13 & South 14',
'South 13,14,15 & Capital',
'South 14',
'South 14,15',
'South 15',
'South 5',
'South 5,6,7,8',
'South 6',
'South 6 & South 5',
'South 7',
'South 7 & South 10',
'South 7 & South 8',
'South 7-8',
'South 8',
'South 9',
'South 9 & South 10',
'South 9,10,11,12',
'South 9-10',
'South Declines',
'Total Services'
];
const sectionSubsectionPrefix = { 'North Decline': 'North', 'Main Decline': 'South' };
function refreshWorkSubsections(keepValue) {
const form = document.getElementById('miningShiftForm');
if (!form) return;
const sectionSel = form.elements['section'];
const subSel = form.elements['workSubsection'];
const prefix = sectionSubsectionPrefix[sectionSel.value];
const current = keepValue !== undefined ? keepValue : subSel.value;
const options = sectionSel.value === 'Merensky' ? workSubsectionAll.filter(s => /merensky/i.test(s))
 : prefix ? workSubsectionAll.filter(s => s.startsWith(prefix)) : workSubsectionAll.slice();
if (current && !options.includes(current)) options.push(current); // never silently drop a saved value
subSel.innerHTML = '<option value="">Select work subsection…</option>' +
options.map(s => `<option>${s}</option>`).join('');
subSel.value = options.includes(current) ? current : '';
}
function selectOperationalDate(date) {
calSelectedDate = date;
renderMiningCalendar();
const form = document.getElementById('miningShiftForm');
form.classList.remove('disabled-state');
const pad2 = n => String(n).padStart(2, '0');
const iso = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
document.getElementById('operationalDateField').value = iso;
document.getElementById('formOperationalDateLabel').textContent =
'Operational Date: ' + date.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
setDateCaptured();
applyMonthlyCallTargets(date);
form.scrollIntoView({ behavior: 'smooth', block: 'start' });
setCalendarRecordsFilter(iso);
}
/* ---- Captured Records: Subsection drill-down (shared by both the main panel and
   the compact copy under the calendar) ---- */
/* Records are grouped by the main Section (not the Work Subsection). */
const recordsSectionOptions = ['North Decline', 'Main Decline', 'Merensky'];
const NO_SECTION_LABEL = '(No section)';
const recordSectionOf = r => r.section || NO_SECTION_LABEL;
let recordsView = 'all'; // 'all' | 'section' — main panel
let recordsActiveSection = null;
let recordsViewCal = 'all'; // 'all' | 'section' — compact panel under the calendar
let recordsActiveSectionCal = null;
let calendarFilterDate = null; // ISO date string, or null for no filter — drives the compact panel only
let editingCaptureId = null; // captureId of the record currently loaded for editing, if any

function filteredCaptureRowsCal() {
return calendarFilterDate ? captureRows.filter(r => r.operationalDate === calendarFilterDate) : captureRows;
}
function setCalendarRecordsFilter(iso) {
calendarFilterDate = iso;
renderCalendarRecordsFilterBanner();
renderCaptureTableCal();
if (recordsViewCal === 'section') renderRecordsBySectionCal();
}
function clearCalendarRecordsFilter() {
calendarFilterDate = null;
renderCalendarRecordsFilterBanner();
renderCaptureTableCal();
if (recordsViewCal === 'section') renderRecordsBySectionCal();
}
function renderCalendarRecordsFilterBanner() {
const el = document.getElementById('recordsCalFilter');
if (!el) return;
el.innerHTML = calendarFilterDate
? `Filtered to <strong>${calendarFilterDate.replace(/-/g, ':')}</strong> — <a href="#" onclick="clearCalendarRecordsFilter(); return false;">Show all</a>`
: 'Showing all records — click a calendar date to filter.';
}

function setRecordsView(view) {
recordsView = view;
recordsActiveSection = null;
document.getElementById('viewAllBtn').classList.toggle('active', view === 'all');
document.getElementById('viewSectionBtn').classList.toggle('active', view === 'section');
document.getElementById('recordsTableWrap').style.display = view === 'all' ? '' : 'none';
document.getElementById('recordsBySectionWrap').style.display = view === 'section' ? '' : 'none';
if (view === 'section') renderRecordsBySection();
}
function setRecordsViewCal(view) {
recordsViewCal = view;
recordsActiveSectionCal = null;
document.getElementById('viewAllBtnCal').classList.toggle('active', view === 'all');
document.getElementById('viewSectionBtnCal').classList.toggle('active', view === 'section');
document.getElementById('recordsTableWrapCal').style.display = view === 'all' ? '' : 'none';
document.getElementById('recordsBySectionWrapCal').style.display = view === 'section' ? '' : 'none';
if (view === 'section') renderRecordsBySectionCal();
}
function renderRecordsBySection() {
const wrap = document.getElementById('recordsBySectionWrap');
if (!wrap) return;
if (recordsActiveSection) {
renderSectionEntries(captureRows, recordsActiveSection, wrap, () => { recordsActiveSection = null; renderRecordsBySection(); });
} else {
renderSectionList(captureRows, wrap, name => { recordsActiveSection = name; renderRecordsBySection(); });
}
}
function renderRecordsBySectionCal() {
const wrap = document.getElementById('recordsBySectionWrapCal');
if (!wrap) return;
const rows = filteredCaptureRowsCal();
if (recordsActiveSectionCal) {
renderSectionEntries(rows, recordsActiveSectionCal, wrap, () => { recordsActiveSectionCal = null; renderRecordsBySectionCal(); });
} else {
renderSectionList(rows, wrap, name => { recordsActiveSectionCal = name; renderRecordsBySectionCal(); });
}
}
/* Generic renderers — take the row set and target element so both panels share one implementation. */
function renderSectionList(rows, wrap, onPick) {
const usedSections = [...new Set(rows.map(recordSectionOf))];
const orderedSections = recordsSectionOptions.filter(s => usedSections.includes(s));
const unlisted = usedSections.filter(s => !recordsSectionOptions.includes(s));
const sections = [...orderedSections, ...unlisted].map(name => ({
name, count: rows.filter(r => recordSectionOf(r) === name).length
}));
if (sections.length === 0) {
wrap.innerHTML = '<div class="records-empty">No captured records yet. Submit a capture to see it here, grouped by section.</div>';
return;
}
wrap.innerHTML = '<div class="records-by-section"></div>';
const list = wrap.querySelector('.records-by-section');
sections.forEach(s => {
const item = document.createElement('div');
item.className = 'prev-capture-item';
item.innerHTML = `
<span class="prev-capture-label">${s.name}</span>
<span class="prev-capture-edit">${s.count} ${s.count === 1 ? 'record' : 'records'} ›</span>
`;
item.onclick = () => onPick(s.name);
list.appendChild(item);
});
}
function renderSectionEntries(rows, sectionName, wrap, onBack) {
wrap.innerHTML = '<div class="records-by-section"></div>';
const list = wrap.querySelector('.records-by-section');
const back = document.createElement('div');
back.className = 'prev-capture-back';
back.textContent = '← All sections';
back.onclick = onBack;
list.appendChild(back);
const heading = document.createElement('div');
heading.className = 'prev-captures-section-heading';
heading.textContent = sectionName;
list.appendChild(heading);
[...rows].filter(r => recordSectionOf(r) === sectionName).reverse().forEach(row => {
const item = document.createElement('div');
item.className = 'prev-capture-item';
item.innerHTML = `
<span class="prev-capture-label">
<span class="prev-capture-crew">${row.workingShiftCrew || '?'}</span>
<span>${(row.operationalDate || '').replace(/-/g, ':')} · ${row.shift || 'Shift not set'}${row.workSubsection ? ' · ' + row.workSubsection : ''}</span>
</span>
<span class="prev-capture-edit">Edit ✎</span>
`;
item.onclick = () => loadCaptureForEdit(row.captureId);
list.appendChild(item);
});
}
/* Loads a real, previously submitted record into the form for editing. Submitting
   the form again while editingCaptureId is set updates this row instead of adding a new one. */
function loadCaptureForEdit(captureId) {
const row = captureRows.find(r => r.captureId === captureId);
if (!row) return;
const [y, m, d] = String(row.operationalDate).split('-').map(Number);
selectOperationalDate(new Date(y, m - 1, d));
const form = document.getElementById('miningShiftForm');
form.elements['section'].value = row.section || '';
refreshWorkSubsections(row.workSubsection || '');
captureSchema.columns.forEach(c => {
if (form.elements[c.key] && row[c.key] !== undefined) form.elements[c.key].value = row[c.key];
});
editingCaptureId = captureId;
document.getElementById('editingBanner').style.display = '';
document.getElementById('editingBannerLabel').textContent = captureId;
document.getElementById('captureFormSubmitBtn').textContent = 'Save changes →';
}
function cancelEditCapture() {
resetMiningForm();
}
/* Date Captured — GetDate() equivalent, stamped when the form opens/loads */
function setDateCaptured() {
const now = new Date();
const pad = n => String(n).padStart(2, '0');
document.getElementById('dateCapturedField').value =
`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
function submitMiningForm(e) {
e.preventDefault();
if (!calSelectedDate) {
alert('Please select an operational date on the mining calendar first.');
return;
}
const formData = new FormData(document.getElementById('miningShiftForm'));
const payload = Object.fromEntries(formData.entries());
const wasEditing = !!editingCaptureId;
const record = wasEditing ? updateCapture(editingCaptureId, payload) : addCapture(payload);
const banner = document.getElementById('formSuccessBanner');
banner.textContent = (wasEditing
? `✅ Capture ${record.captureId} updated for ${record.operationalDate}. `
: `✅ Capture ${record.captureId} saved for ${record.operationalDate}. `) +
(document.getElementById('autoSaveExcel').checked
? 'Writing it to the Excel workbook now.'
: 'Click Save to Excel when you are ready to write the workbook.');
banner.classList.add('show');
banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
if (document.getElementById('autoSaveExcel').checked) saveToExcel();
setTimeout(() => banner.classList.remove('show'), 6000);
editingCaptureId = null;
document.getElementById('editingBanner').style.display = 'none';
document.getElementById('captureFormSubmitBtn').textContent = 'Submit Capture →';
resetMiningForm(true);
}
function resetMiningForm(keepDate) {
const form = document.getElementById('miningShiftForm');
form.reset();
refreshWorkSubsections('');
setDateCaptured();
editingCaptureId = null;
document.getElementById('editingBanner').style.display = 'none';
document.getElementById('captureFormSubmitBtn').textContent = 'Submit Capture →';
if (keepDate && calSelectedDate) {
selectOperationalDate(calSelectedDate);
} else {
calSelectedDate = null;
document.getElementById('operationalDateField').value = '';
document.getElementById('formOperationalDateLabel').textContent =
'Select an operational date on the mining calendar to begin';
form.classList.add('disabled-state');
renderMiningCalendar();
}
}
