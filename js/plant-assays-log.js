/* Daily Plant Assays Log */
/* =====================================================================
   DAILY PLANT LOG
   Fields are the source headers from the plant sheet; the source data types are noted on each label.
   Records are kept in this browser and written to an Excel workbook, same as the
   Mining Shift Capture form. Edit `plantFields` to add, remove or reorder fields.
   ===================================================================== */
const plantFields = [
{ section: 'Plant Details' },
{ key: 'date', label: 'Assay Date', type: 'date', dtype: 'Date', required: true, id: 'plantDate', hint: 'The date the assay results relate to. This can be earlier than today.' },
{ key: 'workingCrew', label: 'Working Crew', type: 'select', dtype: 'Text', options: ['A', 'B', 'C'], prompt: 'Select crew…' },
{ key: 'shift', label: 'Shift', type: 'select', dtype: 'Text', options: ['Day', 'Night'], prompt: 'Select shift…' },
{ section: 'Plant Readings' },
{ key: 'primRoughFeed6hrPgm', label: 'Prim Rough Feed - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'finalTail6hrPgm', label: 'Final Tail - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'finalConc6hrPgm', label: 'Final Conc - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'finalConcCr2o3', label: 'Final Conc - % Cr2O3', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'finalTailPlus75Micron', label: 'Final Tail - % +75 micron', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'primRoughTail6hrPgm', label: 'Prim Rough Tail - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'highGradeCleanerTail6hrPgm', label: 'HIGH GRADE Cleaner Tail - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'lowGradeCleanerTail6hrPgm', label: 'LOW GRADE Cleaner Tail - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'highReRecleanerConc6hrPgm', label: 'HIGH RE RECLEANER CONC - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'highReRecleanerConcCr2o3', label: 'HIGH RE RECLEANER CONC - % Cr2O3', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'lgRecleanerConc6hrPgm', label: 'LG RECLEANER Conc - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'lgRecleanerConcCr2o3', label: 'LG RECLEANER Conc - % Cr2O3', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'lowGradeCleanerFeed6hrPgm', label: 'LOW Grage Cleaner FEED - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'lowGradeCleanerFeedCr2o3', label: 'LOW Grage Cleaner FEED - Cr203', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'secondaryRoughTail6hrPgm', label: 'SECONDARY ROUGH TAIL -6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'fFeed6hrPgm', label: 'F/FEED - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'fTail6hrPgm', label: 'F/TAIL - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'conc6hrPgm', label: 'Conc - 6HR PGM', type: 'number', dtype: 'Number', step: 'any' },
{ section: 'TSP Batches' },
{ key: 'tspBatchesGt', label: 'TSP Batches - g/T', type: 'number', dtype: 'Number', step: 'any' },
{ key: 'tspBatchesCr2o3', label: 'TSP Batches - CR203', type: 'number', dtype: 'Number', step: 'any' },
{ section: 'System Fields' },
{ key: 'dateCaptured', label: 'Date Captured', type: 'text', readonly: true, id: 'plantDateCaptured' }
];

const plantSchema = {
id: 'plant-log',
sheet: 'Plant Assays Log',
fileName: 'TRP_Daily_Plant_Assays_Log.xlsx',
storageKey: 'trp.captures.plant-log',
columns: [{ key: 'captureId', label: 'Capture ID', type: 's' }]
.concat(plantFields.filter(f => f.key).map(f => ({ key: f.key, label: f.label, type: f.type === 'number' ? 'n' : 's' })))
.concat([{ key: 'capturedBy', label: 'Captured By', type: 's' }])
};
const plantShown = ['date', 'shift', 'primRoughFeed6hrPgm', 'finalConc6hrPgm', 'finalConcCr2o3', 'dateCaptured'];
let plantRows = [];
let plantEditingId = null;
let plantHandle = null;
let plantSaveCount = 0;
let plantQueue = Promise.resolve();
let plantStorageOk = true;
let plantCalCurrent = new Date();
let plantCalSelected = null; // ISO date string
const plantIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function renderPlantCalendar() {
const grid = document.getElementById('plantCalGrid');
const y = plantCalCurrent.getFullYear(), m = plantCalCurrent.getMonth();
document.getElementById('plantCalTitle').textContent = plantCalCurrent.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
grid.innerHTML = '';
['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(d => grid.appendChild(Object.assign(document.createElement('div'), { className: 'cal-dow', textContent: d })));
const lead = (new Date(y, m, 1).getDay() + 6) % 7;
for (let i = 0; i < lead; i++) grid.appendChild(Object.assign(document.createElement('div'), { className: 'cal-day empty' }));
const withRecords = new Set(plantRows.map(r => r.date).filter(Boolean));
const todayIso = plantIso(new Date());
for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
const date = new Date(y, m, d), iso = plantIso(date);
const el = document.createElement('div');
el.className = 'cal-day' + (iso === todayIso ? ' today' : '') + (iso === plantCalSelected ? ' selected' : '') + (withRecords.has(iso) ? ' has-rec' : '');
el.textContent = d;
el.onclick = () => selectPlantDate(iso);
grid.appendChild(el);
}
}
function plantCalNav(step) {
plantCalCurrent = new Date(plantCalCurrent.getFullYear(), plantCalCurrent.getMonth() + step, 1);
renderPlantCalendar();
}
function setPlantDateField(iso) {
const form = document.getElementById('plantForm');
form.elements['date'].value = iso || '';
const d = iso ? new Date(iso + 'T00:00:00') : null;

}
function selectPlantDate(iso) {
plantCalSelected = iso; // filters the records only
plantCalCurrent = new Date(iso + 'T00:00:00');
renderPlantCalendar();
renderPlantTable();
}
function clearPlantDateFilter() {
plantCalSelected = null;
renderPlantCalendar();
renderPlantTable();
}
function plantRowsRecordTable(rows, shown) {
shown = shown || plantShown;
const heads = shown.map(k => `<th>${plantEsc(plantSchema.columns.find(c => c.key === k).label)}</th>`).join('');
const body = [...rows].reverse().map(r => `<tr>
${shown.map(k => `<td>${r[k] === '' || r[k] == null ? '—' : plantEsc(r[k])}</td>`).join('')}
<td><button class="row-edit" onclick="loadPlantForEdit('${r.captureId}')" title="Edit this record">✎</button></td>
<td><button class="row-delete" onclick="deletePlantRow('${r.captureId}')" title="Remove this record">✕</button></td>
</tr>`).join('');
return `<table class="records-table"><thead><tr>${heads}<th></th><th></th></tr></thead><tbody>${body}</tbody></table>`;
}

function plantEsc(v) {
return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function plantFieldHtml(f) {
const tag = f.dtype ? ` <span class="dtype">(${f.dtype})</span>` : '';
const cls = 'form-field' + (f.full ? ' span-full' : '');
const label = `<label>${plantEsc(f.label)}${tag}</label>`;
let control;
if (f.type === 'select') {
control = `<select name="${f.key}"><option value="">${plantEsc(f.prompt || 'Select…')}</option>` +
f.options.map(o => `<option>${plantEsc(o)}</option>`).join('') + '</select>';
} else if (f.type === 'textarea') {
control = `<textarea name="${f.key}" rows="3"></textarea>`;
} else {
const attrs = [`type="${f.type}"`, `name="${f.key}"`];
if (f.type === 'number') attrs.push('min="0"', `step="${f.step || 1}"`, 'placeholder="0"');
if (f.placeholder) attrs.push(`placeholder="${plantEsc(f.placeholder)}"`);
if (f.readonly) attrs.push('readonly');
if (f.required) attrs.push('required');
if (f.type === 'date') attrs.push(`max="${plantTodayIso()}"`);
if (f.id) attrs.push(`id="${f.id}"`);
control = `<input ${attrs.join(' ')}>`;
}
const hint = f.hint ? `<div class="field-hint">${plantEsc(f.hint)}</div>` : '';
return `<div class="${cls}">${label}${control}${hint}</div>`;
}
function renderPlantFormBody() {
const body = document.getElementById('plantFormBody');
if (body.dataset.built) return;
let html = '', open = false;
plantFields.forEach(f => {
if (f.section) {
if (open) html += '</div>';
html += `<div class="form-section-title">${plantEsc(f.section)}</div><div class="form-grid">`;
open = true;
} else html += plantFieldHtml(f);
});
if (open) html += '</div>';
body.innerHTML = html;
body.dataset.built = '1';
body.querySelector('[name="date"]').addEventListener('change', e => {
setPlantDateField(e.target.value);
plantCalSelected = e.target.value || null;
if (plantCalSelected) plantCalCurrent = new Date(plantCalSelected + 'T00:00:00');
renderPlantCalendar();
renderPlantTable();
});
}
function loadPlantRows() {
try {
const raw = window.localStorage.getItem(plantSchema.storageKey);
plantRows = raw ? JSON.parse(raw) : [];
} catch (err) { plantStorageOk = false; plantRows = plantRows || []; }
}
function persistPlantRows() {
if (!plantStorageOk) return;
try { window.localStorage.setItem(plantSchema.storageKey, JSON.stringify(plantRows)); }
catch (err) { plantStorageOk = false; }
}
function setPlantStatus(msg, tone) {
const el = document.getElementById('plantSaveStatus');
if (!el) return;
el.textContent = msg;
el.className = 'save-status ' + (tone || '');
}
function setPlantDateCaptured() {
const n = new Date(), p = v => String(v).padStart(2, '0');
document.getElementById('plantDateCaptured').value =
`${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())} ${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
}
async function openPlantForm(dept) {
hideHomeDashboard();
hideMiningFormView();
currentDepartment = dept;
updateBreadcrumb(dept);
updatePageTitle('🏭 Daily Plant Assays Log', 'Capture an plant record, then save it to Excel');
document.getElementById('cardsContainer').style.display = 'none';
document.querySelector('.view-tabs').style.display = 'none';
document.getElementById('plantBackBtn').textContent = '← Back to ' + dept.name;
document.getElementById('plantFormView').classList.add('active');
renderPlantFormBody();
resetPlantForm();
loadPlantRows();
plantCalCurrent = new Date();
plantCalSelected = null;
renderPlantCalendar();
renderPlantTable();
setPlantStatus(plantStorageOk
? 'Records are kept in this browser and written to Excel when you save.'
: 'This browser blocks local storage, so records last for this session only. Save to Excel to keep them.',
plantStorageOk ? '' : 'warn');
if (!plantHandle) {
const h = await recallHandle(plantSchema.id);
if (h) { plantHandle = h; renderPlantTable(); }
}
}
function closePlantForm() {
hidePlantView();
resetPlantForm();
if (currentDepartment) { renderDepartmentApps(currentDepartment); updateBreadcrumb(currentDepartment); }
else renderAllApps();
}
function hidePlantView() {
const view = document.getElementById('plantFormView');
if (view && view.classList.contains('active')) {
view.classList.remove('active');
document.getElementById('cardsContainer').style.display = '';
document.querySelector('.view-tabs').style.display = '';
}
}
function plantTodayIso() {
const n = new Date(), p = v => String(v).padStart(2, '0');
return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}
function setPlantToday() {
document.getElementById('plantForm').elements['date'].value = plantTodayIso();
}
function resetPlantForm() {
const form = document.getElementById('plantForm');
form.reset();
setPlantToday();
setPlantDateCaptured();
plantCalSelected = null;
plantEditingId = null;
document.getElementById('plantEditingBanner').style.display = 'none';
document.getElementById('plantSubmitBtn').textContent = 'Submit Plant Record →';
if (document.getElementById('plantFormBody').dataset.built) renderPlantTable();
}
function submitPlantForm(e) {
e.preventDefault();
const form = document.getElementById('plantForm');
const payload = Object.fromEntries(new FormData(form).entries());
const wasEditing = !!plantEditingId;
if (!payload.date) payload.date = plantTodayIso(); // fall back to today if the date was cleared
let record;
if (wasEditing) {
const idx = plantRows.findIndex(r => r.captureId === plantEditingId);
if (idx === -1) { wasEditing && (record = addPlantRow(payload)); }
else {
const old = plantRows[idx];
plantRows[idx] = { ...old, ...payload, captureId: old.captureId, capturedBy: old.capturedBy };
record = plantRows[idx];
}
} else record = addPlantRow(payload);
persistPlantRows();
renderPlantTable();
const banner = document.getElementById('plantSuccessBanner');
banner.textContent = (wasEditing ? `✅ Plant record ${record.captureId} updated. ` : `✅ Plant record ${record.captureId} saved. `) +
(document.getElementById('plantAutoSave').checked ? 'Writing it to the Excel workbook now.' : 'Click Save to Excel when you are ready to write the workbook.');
banner.classList.add('show');
banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
if (document.getElementById('plantAutoSave').checked) savePlantToExcel();
setTimeout(() => banner.classList.remove('show'), 6000);
resetPlantForm();
}
function addPlantRow(payload) {
const row = { ...payload };
row.captureId = 'PLT-' + String(Date.now()).slice(-8);
const userEl = document.querySelector('.user-name');
row.capturedBy = userEl && userEl.dataset.loggedIn !== 'false' ? userEl.textContent : '';
plantRows.push(row);
return row;
}
function loadPlantForEdit(id) {
const row = plantRows.find(r => r.captureId === id);
if (!row) return;
const form = document.getElementById('plantForm');
plantSchema.columns.forEach(c => {
if (form.elements[c.key] && row[c.key] !== undefined) form.elements[c.key].value = row[c.key];
});
plantEditingId = id;
if (row.date) { plantCalSelected = row.date; plantCalCurrent = new Date(row.date + 'T00:00:00'); renderPlantTable(); }
document.getElementById('plantEditingBanner').style.display = '';
document.getElementById('plantEditingLabel').textContent = id;
document.getElementById('plantSubmitBtn').textContent = 'Save changes →';
form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function deletePlantRow(id) {
plantRows = plantRows.filter(r => r.captureId !== id);
persistPlantRows();
renderPlantTable();
setPlantStatus('Record removed from the portal. Save to Excel to update the workbook.', 'warn');
}
function clearPlantRows() {
if (!plantRows.length) return;
if (!confirm('Remove all ' + plantRows.length + ' plant records from this portal? Workbooks you already saved are not affected.')) return;
plantRows = [];
persistPlantRows();
renderPlantTable();
setPlantStatus('All records cleared.', 'warn');
}
function renderPlantTable() {
const wrap = document.getElementById('plantTableWrap');
if (!wrap) return;
renderPlantCompact();
renderPlantCalendar();
document.getElementById('plantCount').textContent = plantRows.length + ' record' + (plantRows.length === 1 ? '' : 's') + ' in the portal';
document.getElementById('plantExcelTarget').textContent = plantHandle
? `Linked workbook: ${plantHandle.name}` + (plantSaveCount ? ` · ${plantSaveCount} write${plantSaveCount === 1 ? '' : 's'} this session` : ' · not written yet')
: 'No linked workbook — saves download ' + plantSchema.fileName;
if (!plantRows.length) {
wrap.innerHTML = '<div class="records-empty">Plant records you submit appear here and are written to the Excel workbook.</div>';
return;
}
wrap.innerHTML = plantRowsRecordTable(plantRows) +
`<div class="records-note">Showing the headline fields. All ${plantSchema.columns.length} columns are written to the workbook.</div>`;
}
function renderPlantCompact() {
const wrap = document.getElementById('plantTableWrapCal');
if (!wrap) return;
const rows = plantCalSelected ? plantRows.filter(r => r.date === plantCalSelected) : plantRows;
document.getElementById('plantCountCal').textContent = rows.length + ' record' + (rows.length === 1 ? '' : 's') + (plantCalSelected ? ' for this date' : ' in the portal');
document.getElementById('plantCalFilter').innerHTML = plantCalSelected
? `Filtered to <strong>${plantCalSelected.replace(/-/g, ':')}</strong> — <a href="#" onclick="clearPlantDateFilter(); return false;">Show all</a>`
: 'Showing all records — click a calendar date to filter.';
wrap.innerHTML = rows.length ? plantRowsRecordTable(rows, ['date', 'shift', 'finalConc6hrPgm'])
: `<div class="records-empty">${plantCalSelected ? 'No plant records for this date yet.' : 'Plant records you submit appear here.'}</div>`;
}
/* ---------- Excel ---------- */
function plantBlob() {
return new Blob([buildWorkbook(plantRows, plantSchema)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function downloadPlantWorkbook(silent) {
const url = URL.createObjectURL(plantBlob());
const a = document.createElement('a');
a.href = url; a.download = plantSchema.fileName;
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(url), 2000);
if (!silent) setPlantStatus(`Downloaded ${plantSchema.fileName} with ${plantRows.length} record${plantRows.length === 1 ? '' : 's'}. Link a workbook if you would rather keep updating one file.`, 'ok');
}
function writePlantLinkedFile(bytes) {
const run = plantQueue.catch(() => {}).then(async () => {
const w = await plantHandle.createWritable();
await w.write(bytes);
await w.close();
return (await plantHandle.getFile()).size;
});
plantQueue = run.catch(() => {});
return run;
}
async function savePlantToExcel(silent) {
if (!plantRows.length) { setPlantStatus('Nothing to save yet. Submit an plant record first.', 'warn'); return false; }
if (plantHandle) {
try {
let perm = 'granted';
try { perm = await plantHandle.queryPermission({ mode: 'readwrite' }); } catch (e) { perm = 'granted'; }
if (perm !== 'granted') perm = await plantHandle.requestPermission({ mode: 'readwrite' });
if (perm !== 'granted') { setPlantStatus(`${plantHandle.name} needs permission again. Click Save to Excel and allow it.`, 'warn'); return false; }
const size = await writePlantLinkedFile(buildWorkbook(plantRows, plantSchema));
plantSaveCount++;
setPlantStatus(`Save ${plantSaveCount} · ${plantRows.length} record${plantRows.length === 1 ? '' : 's'} written to ${plantHandle.name} at ${new Date().toLocaleTimeString('en-ZA')} (${(size / 1024).toFixed(1)} KB)`, 'ok');
renderPlantTable();
return true;
} catch (err) {
const name = err && err.name;
if (name === 'NoModificationAllowedError') setPlantStatus(`${plantHandle.name} is locked, usually because Excel has it open. Close it in Excel and save again. Nothing has been lost.`, 'warn');
else if (name === 'NotFoundError') { setPlantStatus(`${plantHandle.name} has been moved or deleted. Link the workbook again.`, 'warn'); plantHandle = null; forgetHandle(plantSchema.id); renderPlantTable(); }
else setPlantStatus('Could not write to the linked workbook: ' + (err.message || name) + '. Use Download a copy to keep this data.', 'warn');
return false;
}
}
downloadPlantWorkbook(silent);
return true;
}
async function linkPlantWorkbook() {
if (!fileApiAvailable()) { setPlantStatus('This browser cannot write to a file directly, so each save downloads a copy. Chrome or Edge on desktop can keep one file updated.', 'warn'); return; }
try {
plantHandle = await window.showSaveFilePicker({ suggestedName: plantSchema.fileName, types: excelFileTypes });
plantSaveCount = 0;
await rememberHandle(plantHandle, plantSchema.id);
const ok = await savePlantToExcel(true);
if (ok) setPlantStatus(`Linked to ${plantHandle.name}. Every submission now rewrites that same file.`, 'ok');
renderPlantTable();
} catch (err) {
if (err && err.name !== 'AbortError') setPlantStatus('Could not link a workbook: ' + err.message, 'warn');
}
}
async function unlinkPlantWorkbook() {
if (!plantHandle) { setPlantStatus('No workbook is linked.', 'warn'); return; }
const name = plantHandle.name;
plantHandle = null; plantSaveCount = 0;
await forgetHandle(plantSchema.id);
renderPlantTable();
setPlantStatus(`Unlinked from ${name}. That file keeps everything saved so far; new saves will download a copy instead.`, 'warn');
}
