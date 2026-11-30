/* SHEQ Injury Form */
/* =====================================================================
   SHEQ INJURY FORM
   Fields are the "Source Physical Field Name" column of TRP_SHEQ_V0.1 (STTM sheet).
   Fields with a fixed list in the "Drop Down List" column are dropdowns.
   Records are kept in this browser and written to an Excel workbook, same as the
   Mining Shift Capture form. Edit `sheqFields` to add, remove or reorder fields.
   ===================================================================== */
const SHEQ_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
/* Event type drives which fields show. Codes: A = Accident, I = Incident, D = Dangerous Occurrence, H = HPI.
   `show` lists the event types a field/section appears for (no `show` = always visible).
   `when` adds a dependency on another field's value, e.g. Contractor Company only for contractors. */
const SHEQ_EVENT_CODES = { 'Accident': 'A', 'Incident': 'I', 'Dangerous Occurrence': 'D', 'HPI (High Potential Incident)': 'H' };
/* Pick-lists supplied by SHEQ. Occupation is to be confirmed against the SACO list. Empty list = text box. */
const SHEQ_AGENCY_OPTIONS = ['Barriers/Guards', 'Burning/Scalding', 'Caught Between', 'Chemicals', 'Contact with', 'Conveyance', 'Crushing', 'Electrical Flash', 'Electrical Shock', 'Energy Isolation', 'Falling from Heights', 'Falling in', 'Falling Material', 'FOG', 'Foreign Body', 'Handling Equipment', 'Handling Material', 'Heat Exhaustion', 'Housekeeping', 'Inhalation (Gassing)', 'Inundation (Drowning)', 'Lifting Equipment', 'Missing Person', 'Moving Machinery', 'Overbalancing', 'Rolling Rock', 'Slip & Fall', 'Speeding', 'Splinters', 'Stored Energy', 'Struck By', 'TMM', 'Transport', 'Travelling', 'Tripping'];
const SHEQ_NATURE_OF_INJURY = ['Abrasion', 'Amputation', 'Burn', 'Burst Wound', 'Concussion', 'Contusion/Bruising', 'Cracked', 'Crushing', 'Dislocation', 'Electrical Shock', 'Foreign body', 'Fracture', 'Fractured Skull', 'Haematoma', 'Hairline Fracture', 'Heat Exhaustion Cramps', 'Laceration', 'Multiple', 'Muscle Strain', 'Pepper Wounds', 'Poisoning', 'Prolapse', 'Puncture Wound', 'Scarring', 'Smoke', 'Soft Tissue', 'Sprain', 'Torn Tendon'];
const SHEQ_BODY_PARTS = ['Abdomen', 'Arm / Shoulder', 'Cheek', 'Chin / Jaw', 'Ear', 'Elbow', 'Eyes / Eyebrow', 'Face', 'Finger', 'Foot / Ankle', 'Genital area', 'Head', 'Hip', 'Knee', 'Leg', 'Liver', 'Lungs', 'Multiple Injuries', 'Neck', 'Nose', 'Pelvis', 'Ribs', 'Spine / Back', 'Thigh', 'Throat', 'Thumb', 'Toes', 'Tooth', 'Torso', 'Upper / Lower Lip', 'Waist', 'Wrist'];
const SHEQ_OCCUPATIONS = ['Artisan Assistant', 'Assistant', 'Assistant Cook & H/keeping', 'Assistant Installer', 'Assistant Rigger', 'Assistant Storekeeper', 'Banksman', 'Belt Attendant', 'Belt Crew Captain', 'Boilermaker', 'Boilermaker Aide', 'Boilermaker Ass', 'Brick Layer', 'Business Leader', 'Cadet', 'Canteen Assistant', 'CAT Operator', 'Chargehand', 'Civil Aide', 'Cleaner', 'Clerk', 'Community Learner', 'Construction Assistant', 'Contractor Supervisor', 'Diamond Drill Operator', 'Diesel Fitter', 'Drill Rig Assistant', 'Drill Rig Operator', 'Driver', 'Dump Truck Operator', 'Electrical Aide', 'Electrical Assist', 'Electrical Foreman', 'Electrician', 'Emulsion Operator', 'Eng Assistant', 'Env Assistant', 'Env Manager', 'Explosive Issuer', 'Fitter', 'Fitter Aide', 'Fitter Apprentice', 'Fitter Assist', 'Foreman', 'Forklift Driver', 'General Worker', 'GES', 'Graduate', 'Lamproom Attendant', 'LDV Operator', 'Learner Miner', 'LHD Operator', 'Millwright', 'Mine Overseer', 'Miner', 'Mud Guard', 'Nozzle Operator', 'Pipe Fitter', 'Plant Attendant', 'Plant Operator', 'PTV', 'Reaction Unit Officer', 'Reagent Operator', 'Reliner', 'Rigger', 'Rock Breaker Oper', 'Rock Drill Assistant', 'Rock Drill Operator', 'Roofbolter Assistant', 'Roofbolter Operator', 'Rubber Liner', 'Sampler Assistant', 'Security Officer', 'Semi Skilled Steel Erector', 'Shaft Timberman', 'Shift Operator', 'Shift Supervisor', 'Shutterhand', 'Site Manager', 'Site Supervisor', 'Store Attendant', 'Storekeeper', 'Strata Control Observer', 'Supervisor', 'Survey Assist', 'Teamleader', 'Technician', 'Tip Attendant', 'Trackless Aide', 'Trackless Electrician', 'Trackless Mechanic', 'Truck Driver', 'Tyre Fitter', 'UV Operator', 'Yard Assistant'];
const sheqFields = [
{ section: 'Event Details' },
{ key: 'eventType', label: 'Event Type', type: 'select', dtype: 'Text', required: true, options: Object.keys(SHEQ_EVENT_CODES), prompt: 'Select event type…', hint: 'Choose one. The form then shows only the fields that apply.' },
{ key: 'date', label: 'Accident Date', type: 'date', dtype: 'Date' },
{ key: 'month', label: 'Month', type: 'select', dtype: 'Text', options: SHEQ_MONTHS, prompt: 'Select month…' },
{ key: 'time', label: 'Accident Time', type: 'time', dtype: 'Time', hint: 'The time it actually happened. Date Captured is stamped separately by the system.' },
{ key: 'activityAtTimeOfAccident', label: 'Activity at Time of Accident', type: 'text', dtype: 'Text' },
{ key: 'highPotential', label: 'High Potential', type: 'select', dtype: 'Yes / No', options: ['Yes', 'No', 'Yes Add to do'], prompt: 'Select…', show: ['A', 'I', 'D'] },
{ key: 'severity', label: 'Severity', type: 'select', dtype: 'Text', options: ['FAC', 'FATAL', 'LTI', 'MTC', 'Reportable'], prompt: 'Select severity…', show: ['A'] },
{ key: 'agency', label: 'Agency', type: 'select', dtype: 'Text', options: SHEQ_AGENCY_OPTIONS, prompt: 'Select agency…', show: ['A', 'I', 'D', 'H'] },
{ key: 'samrassAccidentAgent', label: 'SAMRASS Accident Agent', type: 'text', dtype: 'Text', show: ['A'] },
{ key: 'natureOfInjury', label: 'Nature of Injury', type: 'select', dtype: 'Text', options: SHEQ_NATURE_OF_INJURY, prompt: 'Select nature of injury…', show: ['A'] },
{ key: 'bodyPart', label: 'Body Part', type: 'select', dtype: 'Text', options: SHEQ_BODY_PARTS, prompt: 'Select body part…', show: ['A'] },
{ key: 'descriptionOfIncident', label: 'Description of Event', type: 'textarea', dtype: 'Text', full: true },
{ section: 'Injured Person', show: ['A', 'I', 'H'] },
{ key: 'contEmployee', label: 'Employee / Contractor', type: 'select', dtype: 'Text', options: ['TRP Employee', 'Contractor'], prompt: 'Select…' },
{ key: 'contractorCompany', label: 'Contractor Company', type: 'text', dtype: 'Text', when: [['contEmployee', ['Contractor']]] },
{ key: 'coyNo', label: 'Coy No', type: 'text', dtype: 'Text' },
{ key: 'idNumber', label: 'ID Number', type: 'text', dtype: 'Text', maxlength: 13, inputmode: 'numeric', placeholder: '13-digit ID number', hint: 'Age is calculated from the ID Number.', id: 'sheqIdNumber' },
{ key: 'ageAtTimeOfIod', label: 'Age @ Time of IOD', type: 'number', dtype: 'Number', readonly: true, placeholder: 'Auto', id: 'sheqAge' },
{ key: 'initials', label: 'Initials', type: 'text', dtype: 'Text', placeholder: 'e.g. T.A.' },
{ key: 'injuredName', label: 'Injured Name', type: 'text', dtype: 'Text' },
{ key: 'gender', label: 'Gender', type: 'select', dtype: 'Text', options: ['Female', 'Male'], prompt: 'Select gender…' },
{ key: 'occupation', label: 'Occupation', type: 'select', dtype: 'Text', options: SHEQ_OCCUPATIONS, prompt: 'Select occupation…' },
{ key: 'totalTrpExperience', label: 'Total TRP Experience', type: 'text', dtype: 'Text', placeholder: 'e.g. 3 years 4 months', when: [['contEmployee', ['TRP Employee']]] },
{ key: 'experienceInOccupation', label: 'Experience in Occupation', type: 'text', dtype: 'Text', placeholder: 'e.g. 1 year 2 months' },
{ section: 'Location & Shift' },
{ key: 'discipline', label: 'Discipline', type: 'select', dtype: 'Text', options: ['Engineering', 'Logistics', 'Mining', 'Process', 'Services'], prompt: 'Select discipline…' },
{ key: 'location', label: 'Location (Surface / Underground)', type: 'select', dtype: 'Text', options: ['Surface', 'Underground'], prompt: 'Select location…' },
{ key: 'department', label: 'Department', type: 'select', dtype: 'Text', options: ['GMO', 'Main', 'Merensky', 'Merensky Plant', 'North', 'Plant'], prompt: 'Select department…' },
{ key: 'wPlace', label: 'Workplace', type: 'text', dtype: 'Text', hint: 'Where it happened, e.g. the stope, workshop or plant area.' },
{ key: 'panel', label: 'Panel', type: 'text', dtype: 'Text', hint: 'Mining, underground only.', when: [['discipline', ['Mining']], ['location', ['Underground']]] },
{ key: 'shiftCycle', label: 'Shift Cycle', type: 'select', dtype: 'Text', options: ['Shift A (Day)', 'Shift A (Night)', 'Shift B (Day)', 'Shift B (Night)', 'Shift C (Day)', 'Shift C (Night)'], prompt: 'Select shift cycle…' },
{ key: 'hodAtTimeOfAccident', label: 'HOD At Time of Accident', type: 'text', dtype: 'Text' },
{ key: 'departmentHod', label: 'Department HOD', type: 'text', dtype: 'Text' },
{ section: 'Injury & Medical', show: ['A'] },
{ key: 'clinicHospitalTreated', label: 'Clinic / Hospital Treated', type: 'text', dtype: 'Text' },
{ key: 'daysLost', label: 'Days Lost', type: 'number', dtype: 'Number' },
{ key: 'medicalDocumentsReceived', label: 'Medical Documents Received', type: 'checkboxes', dtype: 'Text', full: true, options: ['Sick / Fit Note', 'First Medical', 'Progress', 'Final'], hint: 'Tick every document received.' },
{ key: 'from', label: 'Off Work From', type: 'date', dtype: 'Date' },
{ key: 'to', label: 'Off Work To', type: 'date', dtype: 'Date' },
{ key: 'dateFit', label: 'Date Fit', type: 'text', dtype: 'Date or text', placeholder: 'Date or status', hint: 'Date the person was declared fit for work.' },
{ section: 'Claim & Investigation' },
{ key: 'accNo', label: 'Claim Number (ACC No)', type: 'number', dtype: 'Number', show: ['A'] },
{ key: 'samrassAccClassificationCode', label: 'SAMRASS Claim Classification Code', type: 'text', dtype: 'Text', show: ['A'] },
{ key: 'dateRmd1Submitted', label: 'Date RMD1 Form Submitted', type: 'date', dtype: 'Date', show: ['A', 'D'] },
{ key: 'icamAccInvestigationDone', label: 'Accident Investigation Completed (ICAM)', type: 'select', dtype: 'Yes / No', options: ['Yes', 'No'], prompt: 'Select…', show: ['A', 'I', 'D', 'H'], hint: 'Yes once the ICAM / accident investigation is finished.' },
{ key: 'dateSamrassAccInvestigationIssuedToDmpr', label: 'Investigation Report Issued to DMPR', type: 'date', dtype: 'Date', show: ['A', 'D', 'H'], hint: 'Date the SAMRASS and ACC investigation report was sent to the DMPR.' },
{ key: 'sect115InvestigationReceived', label: 'Section 11.5 Investigation Received', type: 'select', dtype: 'Yes / No', options: ['No', 'No (No Action)', 'Yes'], prompt: 'Select…', show: ['A', 'D'] },
{ section: 'System Fields' },
{ key: 'dateCaptured', label: 'Date Captured', type: 'text', readonly: true, id: 'sheqDateCaptured' }
];
const sheqSchema = {
id: 'sheq-injury-form',
sheet: 'SHEQ Injury',
fileName: 'TRP_SHEQ_Injury_Form.xlsx',
storageKey: 'trp.captures.sheq-injury-form',
columns: [{ key: 'captureId', label: 'Capture ID', type: 's' }]
.concat(sheqFields.filter(f => f.key).map(f => ({ key: f.key, label: f.label, type: f.type === 'number' ? 'n' : 's' })))
.concat([{ key: 'capturedBy', label: 'Captured By', type: 's' }])
};
const sheqShown = ['date', 'eventType', 'injuredName', 'severity', 'department', 'location', 'daysLost', 'dateCaptured'];
let sheqRows = [];
let sheqEditingId = null;
let sheqHandle = null;
let sheqSaveCount = 0;
let sheqQueue = Promise.resolve();
let sheqStorageOk = true;
let sheqCalCurrent = new Date();
let sheqCalSelected = null; // ISO date string
let sheqTypeFilter = ''; // '' = all event types
function setSheqTypeFilter(v) { sheqTypeFilter = v; renderSheqCompact(); }
const sheqIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function renderSheqCalendar() {
const grid = document.getElementById('sheqCalGrid');
const y = sheqCalCurrent.getFullYear(), m = sheqCalCurrent.getMonth();
document.getElementById('sheqCalTitle').textContent = sheqCalCurrent.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
grid.innerHTML = '';
['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(d => grid.appendChild(Object.assign(document.createElement('div'), { className: 'cal-dow', textContent: d })));
const lead = (new Date(y, m, 1).getDay() + 6) % 7;
for (let i = 0; i < lead; i++) grid.appendChild(Object.assign(document.createElement('div'), { className: 'cal-day empty' }));
const withRecords = new Set(sheqRows.map(r => r.date).filter(Boolean));
const todayIso = sheqIso(new Date());
for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
const date = new Date(y, m, d), iso = sheqIso(date);
const el = document.createElement('div');
el.className = 'cal-day' + (iso === todayIso ? ' today' : '') + (iso === sheqCalSelected ? ' selected' : '') + (withRecords.has(iso) ? ' has-rec' : '');
el.textContent = d;
el.onclick = () => selectSheqDate(iso);
grid.appendChild(el);
}
}
function sheqCalNav(step) {
sheqCalCurrent = new Date(sheqCalCurrent.getFullYear(), sheqCalCurrent.getMonth() + step, 1);
renderSheqCalendar();
}
function setSheqDateField(iso) {
const form = document.getElementById('sheqForm');
form.elements['date'].value = iso || '';
const d = iso ? new Date(iso + 'T00:00:00') : null;
if (d && !Number.isNaN(d.getTime())) form.elements['month'].value = SHEQ_MONTHS[d.getMonth()];
}
function selectSheqDate(iso) {
sheqCalSelected = iso;
setSheqDateField(iso);
sheqCalCurrent = new Date(iso + 'T00:00:00');
renderSheqCalendar();
renderSheqTable();
}
function clearSheqDateFilter() {
sheqCalSelected = null;
renderSheqCalendar();
renderSheqTable();
}
function sheqRowsRecordTable(rows, shown) {
shown = shown || sheqShown;
const heads = shown.map(k => `<th>${sheqEsc(sheqSchema.columns.find(c => c.key === k).label)}</th>`).join('');
const body = [...rows].reverse().map(r => `<tr>
${shown.map(k => `<td>${r[k] === '' || r[k] == null ? '—' : sheqEsc(r[k])}</td>`).join('')}
<td><button class="row-edit" onclick="loadSheqForEdit('${r.captureId}')" title="Edit this record">✎</button></td>
<td><button class="row-delete" onclick="deleteSheqRow('${r.captureId}')" title="Remove this record">✕</button></td>
</tr>`).join('');
return `<table class="records-table"><thead><tr>${heads}<th></th><th></th></tr></thead><tbody>${body}</tbody></table>`;
}

function sheqEsc(v) {
return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function sheqFieldHtml(f) {
const tag = f.dtype ? ` <span class="dtype">(${f.dtype})</span>` : '';
const cls = 'form-field' + (f.full ? ' span-full' : '');
const label = `<label>${sheqEsc(f.label)}${tag}</label>`;
let control;
if (f.type === 'select' && (f.options || []).length) {
control = `<select name="${f.key}"${f.required ? ' required' : ''}><option value="">${sheqEsc(f.prompt || 'Select…')}</option>` +
f.options.map(o => `<option>${sheqEsc(o)}</option>`).join('') + '</select>';
} else if (f.type === 'select') {
// no list supplied yet: stay a text box so the field can still be captured
control = `<input type="text" name="${f.key}" placeholder="${sheqEsc(f.prompt || '')}">`;
} else if (f.type === 'checkboxes') {
control = '<div class="check-group">' + f.options.map(o =>
`<label class="check-option"><input type="checkbox" name="${f.key}" value="${sheqEsc(o)}"> ${sheqEsc(o)}</label>`).join('') + '</div>';
} else if (f.type === 'textarea') {
control = `<textarea name="${f.key}" rows="3"></textarea>`;
} else {
const attrs = [`type="${f.type}"`, `name="${f.key}"`];
if (f.type === 'number') attrs.push('min="0"', 'step="1"');
if (f.placeholder) attrs.push(`placeholder="${sheqEsc(f.placeholder)}"`);
else if (f.type === 'number') attrs.push('placeholder="0"');
if (f.maxlength) attrs.push(`maxlength="${f.maxlength}"`);
if (f.inputmode) attrs.push(`inputmode="${f.inputmode}"`);
if (f.readonly) attrs.push('readonly');
if (f.id) attrs.push(`id="${f.id}"`);
control = `<input ${attrs.join(' ')}>`;
}
const hint = f.hint ? `<div class="field-hint"${f.key === 'idNumber' ? ' id="sheqIdHint"' : ''}>${sheqEsc(f.hint)}</div>` : '';
const data = ` data-key="${f.key}"` + (f.show ? ` data-show="${f.show.join('')}"` : '') +
(f.when ? ` data-when="${sheqEsc(JSON.stringify(f.when))}"` : '');
return `<div class="${cls}"${data}>${label}${control}${hint}</div>`;
}
function renderSheqFormBody() {
const body = document.getElementById('sheqFormBody');
if (body.dataset.built) return;
let html = '', open = false;
sheqFields.forEach(f => {
if (f.section) {
if (open) html += '</div></div>';
html += `<div class="sheq-section"${f.show ? ` data-show="${f.show.join('')}"` : ''}><div class="form-section-title">${sheqEsc(f.section)}</div><div class="form-grid">`;
open = true;
} else html += sheqFieldHtml(f);
});
if (open) html += '</div></div>';
body.innerHTML = html;
body.dataset.built = '1';
const form = document.getElementById('sheqForm');
body.querySelector('[name="date"]').addEventListener('change', e => {
setSheqDateField(e.target.value);
sheqCalSelected = e.target.value || null;
if (sheqCalSelected) sheqCalCurrent = new Date(e.target.value + 'T00:00:00');
renderSheqCalendar();
renderSheqTable();
updateSheqAge();
});
form.addEventListener('change', applySheqConditions);
body.querySelector('[name="idNumber"]').addEventListener('input', e => {
e.target.value = e.target.value.replace(/\D/g, '').slice(0, 13);
updateSheqAge();
});
applySheqConditions();
}
/* ---- conditional logic: event type + dependent fields ---- */
function sheqEventCode() {
const v = document.getElementById('sheqForm').elements['eventType'];
return v ? (SHEQ_EVENT_CODES[v.value] || '') : '';
}
function sheqFieldVisible(el, code, form) {
const show = el.dataset.show;
if (show !== undefined && !(code && show.includes(code))) return false;
if (el.dataset.when) {
const rules = JSON.parse(el.dataset.when);
if (!rules.every(([k, vals]) => form.elements[k] && vals.includes(form.elements[k].value))) return false;
}
return true;
}
function applySheqConditions() {
const form = document.getElementById('sheqForm');
const code = sheqEventCode();
// A section's own `show` list comes first, so its fields only need their own rules
document.querySelectorAll('#sheqFormBody .sheq-section').forEach(sec => {
const secOk = sec.dataset.show === undefined || (code && sec.dataset.show.includes(code));
let anyVisible = false;
sec.querySelectorAll('.form-field').forEach(f => {
const ok = secOk && sheqFieldVisible(f, code, form);
// HPI is always high potential, so the question is not asked
f.hidden = !ok;
if (ok) anyVisible = true;
});
sec.hidden = !(secOk && anyVisible);
});
const note = document.getElementById('sheqEventNote');
if (note) note.hidden = !!code;
}
function sheqCollectPayload(form) {
const payload = Object.fromEntries(new FormData(form).entries());
sheqFields.filter(f => f.type === 'checkboxes').forEach(f => {
payload[f.key] = [...form.querySelectorAll(`input[name="${f.key}"]:checked`)].map(i => i.value).join('; ');
});
const code = sheqEventCode();
// keep only what the form is showing, so the record matches the event type
document.querySelectorAll('#sheqFormBody .form-field[data-key]').forEach(f => {
if (f.hidden) payload[f.dataset.key] = '';
});
if (code === 'H') payload.highPotential = 'Yes';
return payload;
}
/* Age @ Time of IOD from the ID Number (YYMMDD...), on the accident date, or today if no date yet */
function updateSheqAge() {
const form = document.getElementById('sheqForm');
const ageEl = form.elements['ageAtTimeOfIod'], idEl = form.elements['idNumber'];
const hint = document.getElementById('sheqIdHint');
const id = idEl.value.trim();
const setHint = (msg, bad) => { if (hint) { hint.textContent = msg; hint.classList.toggle('bad', !!bad); } };
if (!id) { ageEl.value = ''; setHint('Age is calculated from the ID Number.'); return; }
if (!/^\d{13}$/.test(id)) { ageEl.value = ''; setHint('Enter all 13 digits of the ID Number.', true); return; }
const ref = form.elements['date'].value ? new Date(form.elements['date'].value + 'T00:00:00') : new Date();
const yy = +id.slice(0, 2), mm = +id.slice(2, 4), dd = +id.slice(4, 6);
const year = (2000 + yy) <= ref.getFullYear() ? 2000 + yy : 1900 + yy;
const dob = new Date(year, mm - 1, dd);
if (dob.getFullYear() !== year || dob.getMonth() !== mm - 1 || dob.getDate() !== dd) {
ageEl.value = ''; setHint('The ID Number does not contain a valid date of birth.', true); return;
}
let age = ref.getFullYear() - year;
if (ref.getMonth() < mm - 1 || (ref.getMonth() === mm - 1 && ref.getDate() < dd)) age--;
if (age < 0) { ageEl.value = ''; setHint('The date of birth is after the accident date.', true); return; }
ageEl.value = age;
setHint(`Age ${age} on ${form.elements['date'].value || 'today'}, from the ID Number.`);
}
function loadSheqRows() {
try {
const raw = window.localStorage.getItem(sheqSchema.storageKey);
sheqRows = raw ? JSON.parse(raw) : [];
} catch (err) { sheqStorageOk = false; sheqRows = sheqRows || []; }
}
function persistSheqRows() {
if (!sheqStorageOk) return;
try { window.localStorage.setItem(sheqSchema.storageKey, JSON.stringify(sheqRows)); }
catch (err) { sheqStorageOk = false; }
}
function setSheqStatus(msg, tone) {
const el = document.getElementById('sheqSaveStatus');
if (!el) return;
el.textContent = msg;
el.className = 'save-status ' + (tone || '');
}
function setSheqDateCaptured() {
const n = new Date(), p = v => String(v).padStart(2, '0');
document.getElementById('sheqDateCaptured').value =
`${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())} ${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
}
async function openSheqForm(dept) {
hideHomeDashboard();
hideMiningFormView();
currentDepartment = dept;
updateBreadcrumb(dept);
updatePageTitle('🩹 SHEQ Injury Form', 'Capture an injury record, then save it to Excel');
document.getElementById('cardsContainer').style.display = 'none';
document.querySelector('.view-tabs').style.display = 'none';
document.getElementById('sheqBackBtn').textContent = '← Back to ' + dept.name;
document.getElementById('sheqInjuryView').classList.add('active');
renderSheqFormBody();
resetSheqForm();
loadSheqRows();
sheqCalCurrent = new Date();
sheqCalSelected = null;
renderSheqCalendar();
renderSheqTable();
setSheqStatus(sheqStorageOk
? 'Records are kept in this browser and written to Excel when you save.'
: 'This browser blocks local storage, so records last for this session only. Save to Excel to keep them.',
sheqStorageOk ? '' : 'warn');
if (!sheqHandle) {
const h = await recallHandle(sheqSchema.id);
if (h) { sheqHandle = h; renderSheqTable(); }
}
}
function closeSheqForm() {
hideSheqView();
resetSheqForm();
if (currentDepartment) { renderDepartmentApps(currentDepartment); updateBreadcrumb(currentDepartment); }
else renderAllApps();
}
function hideSheqView() {
const view = document.getElementById('sheqInjuryView');
if (view && view.classList.contains('active')) {
view.classList.remove('active');
document.getElementById('cardsContainer').style.display = '';
document.querySelector('.view-tabs').style.display = '';
}
}
function resetSheqForm() {
const form = document.getElementById('sheqForm');
form.reset();
setSheqDateCaptured();
applySheqConditions();
updateSheqAge();
sheqCalSelected = null;
sheqEditingId = null;
document.getElementById('sheqEditingBanner').style.display = 'none';
document.getElementById('sheqSubmitBtn').textContent = 'Submit Injury Record →';
if (document.getElementById('sheqFormBody').dataset.built) renderSheqTable();
}
function submitSheqForm(e) {
e.preventDefault();
const form = document.getElementById('sheqForm');
const payload = sheqCollectPayload(form);
const wasEditing = !!sheqEditingId;
let record;
if (wasEditing) {
const idx = sheqRows.findIndex(r => r.captureId === sheqEditingId);
if (idx === -1) { wasEditing && (record = addSheqRow(payload)); }
else {
const old = sheqRows[idx];
sheqRows[idx] = { ...old, ...payload, captureId: old.captureId, capturedBy: old.capturedBy };
record = sheqRows[idx];
}
} else record = addSheqRow(payload);
persistSheqRows();
renderSheqTable();
const banner = document.getElementById('sheqSuccessBanner');
banner.textContent = (wasEditing ? `✅ Injury record ${record.captureId} updated. ` : `✅ Injury record ${record.captureId} saved. `) +
(document.getElementById('sheqAutoSave').checked ? 'Writing it to the Excel workbook now.' : 'Click Save to Excel when you are ready to write the workbook.');
banner.classList.add('show');
banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
if (document.getElementById('sheqAutoSave').checked) saveSheqToExcel();
setTimeout(() => banner.classList.remove('show'), 6000);
resetSheqForm();
}
function addSheqRow(payload) {
const row = { ...payload };
row.captureId = 'INJ-' + String(Date.now()).slice(-8);
const userEl = document.querySelector('.user-name');
row.capturedBy = userEl && userEl.dataset.loggedIn !== 'false' ? userEl.textContent : '';
sheqRows.push(row);
return row;
}
function loadSheqForEdit(id) {
const row = sheqRows.find(r => r.captureId === id);
if (!row) return;
const form = document.getElementById('sheqForm');
const multi = new Set(sheqFields.filter(f => f.type === 'checkboxes').map(f => f.key));
form.reset();
sheqSchema.columns.forEach(c => {
if (multi.has(c.key)) {
const picked = String(row[c.key] || '').split('; ');
form.querySelectorAll(`input[name="${c.key}"]`).forEach(i => { i.checked = picked.includes(i.value); });
} else if (form.elements[c.key] && row[c.key] !== undefined) form.elements[c.key].value = row[c.key];
});
applySheqConditions();
sheqEditingId = id;
if (row.date) { sheqCalSelected = row.date; sheqCalCurrent = new Date(row.date + 'T00:00:00'); renderSheqTable(); }
document.getElementById('sheqEditingBanner').style.display = '';
document.getElementById('sheqEditingLabel').textContent = id;
document.getElementById('sheqSubmitBtn').textContent = 'Save changes →';
form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function deleteSheqRow(id) {
sheqRows = sheqRows.filter(r => r.captureId !== id);
persistSheqRows();
renderSheqTable();
setSheqStatus('Record removed from the portal. Save to Excel to update the workbook.', 'warn');
}
function clearSheqRows() {
if (!sheqRows.length) return;
if (!confirm('Remove all ' + sheqRows.length + ' injury records from this portal? Workbooks you already saved are not affected.')) return;
sheqRows = [];
persistSheqRows();
renderSheqTable();
setSheqStatus('All records cleared.', 'warn');
}
function renderSheqTable() {
const wrap = document.getElementById('sheqTableWrap');
if (!wrap) return;
renderSheqCompact();
renderSheqCalendar();
document.getElementById('sheqCount').textContent = sheqRows.length + ' record' + (sheqRows.length === 1 ? '' : 's') + ' in the portal';
document.getElementById('sheqExcelTarget').textContent = sheqHandle
? `Linked workbook: ${sheqHandle.name}` + (sheqSaveCount ? ` · ${sheqSaveCount} write${sheqSaveCount === 1 ? '' : 's'} this session` : ' · not written yet')
: 'No linked workbook — saves download ' + sheqSchema.fileName;
if (!sheqRows.length) {
wrap.innerHTML = '<div class="records-empty">Injury records you submit appear here and are written to the Excel workbook.</div>';
return;
}
wrap.innerHTML = sheqRowsRecordTable(sheqRows) +
`<div class="records-note">Showing the headline fields. All ${sheqSchema.columns.length} columns are written to the workbook.</div>`;
}
function renderSheqCompact() {
const wrap = document.getElementById('sheqTableWrapCal');
if (!wrap) return;
const dated = sheqCalSelected ? sheqRows.filter(r => r.date === sheqCalSelected) : sheqRows;
const typeSel = document.getElementById('sheqTypeFilter');
const typeCount = t => dated.filter(r => r.eventType === t).length;
typeSel.innerHTML = `<option value="">All event types (${dated.length})</option>` +
Object.keys(SHEQ_EVENT_CODES).map(t => `<option value="${sheqEsc(t)}">${sheqEsc(t)} (${typeCount(t)})</option>`).join('');
typeSel.value = sheqTypeFilter;
const rows = sheqTypeFilter ? dated.filter(r => r.eventType === sheqTypeFilter) : dated;
document.getElementById('sheqCountCal').textContent = rows.length + ' record' + (rows.length === 1 ? '' : 's') + (sheqCalSelected ? ' for this date' : ' in the portal') + (sheqTypeFilter ? ', ' + sheqTypeFilter : '');
document.getElementById('sheqCalFilter').innerHTML = sheqCalSelected
? `Filtered to <strong>${sheqCalSelected.replace(/-/g, ':')}</strong> — <a href="#" onclick="clearSheqDateFilter(); return false;">Show all</a>`
: 'Showing all records — click a calendar date to filter.';
wrap.innerHTML = rows.length ? sheqRowsRecordTable(rows, ['date', 'eventType', 'injuredName'])
: `<div class="records-empty">${sheqTypeFilter ? 'No ' + sheqTypeFilter + ' records' + (sheqCalSelected ? ' for this date' : '') + '.' : sheqCalSelected ? 'No injury records for this date yet.' : 'Injury records you submit appear here.'}</div>`;
}
/* ---------- Excel ---------- */
function sheqBlob() {
return new Blob([buildWorkbook(sheqRows, sheqSchema)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function downloadSheqWorkbook(silent) {
const url = URL.createObjectURL(sheqBlob());
const a = document.createElement('a');
a.href = url; a.download = sheqSchema.fileName;
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(url), 2000);
if (!silent) setSheqStatus(`Downloaded ${sheqSchema.fileName} with ${sheqRows.length} record${sheqRows.length === 1 ? '' : 's'}. Link a workbook if you would rather keep updating one file.`, 'ok');
}
function writeSheqLinkedFile(bytes) {
const run = sheqQueue.catch(() => {}).then(async () => {
const w = await sheqHandle.createWritable();
await w.write(bytes);
await w.close();
return (await sheqHandle.getFile()).size;
});
sheqQueue = run.catch(() => {});
return run;
}
async function saveSheqToExcel(silent) {
if (!sheqRows.length) { setSheqStatus('Nothing to save yet. Submit an injury record first.', 'warn'); return false; }
if (sheqHandle) {
try {
let perm = 'granted';
try { perm = await sheqHandle.queryPermission({ mode: 'readwrite' }); } catch (e) { perm = 'granted'; }
if (perm !== 'granted') perm = await sheqHandle.requestPermission({ mode: 'readwrite' });
if (perm !== 'granted') { setSheqStatus(`${sheqHandle.name} needs permission again. Click Save to Excel and allow it.`, 'warn'); return false; }
const size = await writeSheqLinkedFile(buildWorkbook(sheqRows, sheqSchema));
sheqSaveCount++;
setSheqStatus(`Save ${sheqSaveCount} · ${sheqRows.length} record${sheqRows.length === 1 ? '' : 's'} written to ${sheqHandle.name} at ${new Date().toLocaleTimeString('en-ZA')} (${(size / 1024).toFixed(1)} KB)`, 'ok');
renderSheqTable();
return true;
} catch (err) {
const name = err && err.name;
if (name === 'NoModificationAllowedError') setSheqStatus(`${sheqHandle.name} is locked, usually because Excel has it open. Close it in Excel and save again. Nothing has been lost.`, 'warn');
else if (name === 'NotFoundError') { setSheqStatus(`${sheqHandle.name} has been moved or deleted. Link the workbook again.`, 'warn'); sheqHandle = null; forgetHandle(sheqSchema.id); renderSheqTable(); }
else setSheqStatus('Could not write to the linked workbook: ' + (err.message || name) + '. Use Download a copy to keep this data.', 'warn');
return false;
}
}
downloadSheqWorkbook(silent);
return true;
}
async function linkSheqWorkbook() {
if (!fileApiAvailable()) { setSheqStatus('This browser cannot write to a file directly, so each save downloads a copy. Chrome or Edge on desktop can keep one file updated.', 'warn'); return; }
try {
sheqHandle = await window.showSaveFilePicker({ suggestedName: sheqSchema.fileName, types: excelFileTypes });
sheqSaveCount = 0;
await rememberHandle(sheqHandle, sheqSchema.id);
const ok = await saveSheqToExcel(true);
if (ok) setSheqStatus(`Linked to ${sheqHandle.name}. Every submission now rewrites that same file.`, 'ok');
renderSheqTable();
} catch (err) {
if (err && err.name !== 'AbortError') setSheqStatus('Could not link a workbook: ' + err.message, 'warn');
}
}
async function unlinkSheqWorkbook() {
if (!sheqHandle) { setSheqStatus('No workbook is linked.', 'warn'); return; }
const name = sheqHandle.name;
sheqHandle = null; sheqSaveCount = 0;
await forgetHandle(sheqSchema.id);
renderSheqTable();
setSheqStatus(`Unlinked from ${name}. That file keeps everything saved so far; new saves will download a copy instead.`, 'warn');
}
