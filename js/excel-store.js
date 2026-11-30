/* Excel export: hand-built .xlsx writer and linked-workbook handling */
/* =====================================================================
EXCEL CAPTURE STORE
Form submissions are kept in the portal and written to a real .xlsx
workbook. No libraries: the workbook (OOXML in a ZIP) is built in the
browser. Chrome and Edge can write back to one linked file; other
browsers download a fresh copy of the workbook on each save.
===================================================================== */
const captureSchema = {
id: 'mining-shift-capture',
sheet: 'Mining Shift Capture',
fileName: 'TRP_Mining_Shift_Capture.xlsx',
storageKey: 'trp.captures.mining-shift-capture',
columns: [
{ key: 'captureId', label: 'Capture ID', type: 's' },
{ key: 'operationalDate', label: 'Operational Date', type: 's' },
{ key: 'dateCaptured', label: 'Date Captured', type: 's' },
{ key: 'mineOverseer', label: 'Mine Overseer', type: 's' },
{ key: 'level', label: 'Level', type: 's' },
{ key: 'shift', label: 'Shift', type: 's' },
{ key: 'shiftSupervisor', label: 'Shift Supervisor', type: 's' },
{ key: 'workingShiftCrew', label: 'Working Shift Crew', type: 's' },
{ key: 'section', label: 'Section', type: 's' },
{ key: 'workSubsection', label: 'Work Subsection', type: 's' },
{ key: 'blastCall', label: 'Blast Call', type: 'n' },
{ key: 'blastActual', label: 'Blast Actual', type: 'n' },
{ key: 'blastTmm', label: 'Blast TMM', type: 's' },
{ key: 'supportCall', label: 'Support Call', type: 'n' },
{ key: 'supportActual', label: 'Support Actual', type: 'n' },
{ key: 'supportTmm', label: 'Support TMM', type: 's' },
{ key: 'tonsCall', label: 'Tons Call', type: 'n' },
{ key: 'tonsActual', label: 'Tons Actual', type: 'n' },
{ key: 'tonsTmm', label: 'Tons TMM', type: 's' },
{ key: 'wasteBlastCall', label: 'Waste Blast Call', type: 'n' },
{ key: 'wasteBlastActual', label: 'Waste Blast Actual', type: 'n' },
{ key: 'wasteBlastTmm', label: 'Waste Blast TMM', type: 's' },
{ key: 'wasteTonsCall', label: 'Waste Tons Call', type: 'n' },
{ key: 'wasteTonsActual', label: 'Waste Tons Actual', type: 'n' },
{ key: 'wasteTonsTmm', label: 'Waste Tons TMM', type: 's' },
{ key: 'rblPanels', label: 'RBL Panel Prep', type: 'n' },
{ key: 'drgPanels', label: 'DRG Panel Prep', type: 'n' },
{ key: 'blastBreakdown', label: 'Lost Blast Reasons', type: 's' },
{ key: 'tonsBreakdown', label: 'Lost Tons Reasons', type: 's' },
{ key: 'supportBreakdown', label: 'Lost Support Reasons', type: 's' },
{ key: 'capturedBy', label: 'Captured By', type: 's' }
]
//added 3 more fields
};
let captureRows = [];
let excelFileHandle = null; // File System Access API handle, when linked
let excelSaveCount = 0; // writes made to the linked file this session
let excelWriteQueue = Promise.resolve();
let storageAvailable = true;
/* ---------- persistence ---------- */
function loadCaptures() {
try {
const raw = window.localStorage.getItem(captureSchema.storageKey);
captureRows = raw ? JSON.parse(raw) : [];
} catch (err) {
storageAvailable = false;
captureRows = captureRows || [];
}
}
function persistCaptures() {
if (!storageAvailable) return;
try {
window.localStorage.setItem(captureSchema.storageKey, JSON.stringify(captureRows));
} catch (err) {
storageAvailable = false;
}
}
/* ---------- ZIP + XLSX writer ---------- */
const crcTable = (() => {
const t = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
let c = n;
for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
t[n] = c >>> 0;
}
return t;
})();
function crc32(bytes) {
let c = 0xFFFFFFFF;
for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
return (c ^ 0xFFFFFFFF) >>> 0;
}
function zipStore(entries) {
const enc = new TextEncoder();
const chunks = [];
const central = [];
let offset = 0;
const u16 = v => [v & 0xFF, (v >>> 8) & 0xFF];
const u32 = v => [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF];
entries.forEach(entry => {
const nameBytes = enc.encode(entry.name);
const data = enc.encode(entry.content);
const crc = crc32(data);
const local = [].concat(
u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0),
u32(crc), u32(data.length), u32(data.length),
u16(nameBytes.length), u16(0)
);
chunks.push(new Uint8Array(local), nameBytes, data);
central.push([].concat(
u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0),
u32(crc), u32(data.length), u32(data.length),
u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset)
), nameBytes);
offset += local.length + nameBytes.length + data.length;
});
const centralChunks = [];
let centralSize = 0;
for (let i = 0; i < central.length; i += 2) {
const head = new Uint8Array(central[i]);
centralChunks.push(head, central[i + 1]);
centralSize += head.length + central[i + 1].length;
}
const end = new Uint8Array([].concat(
u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length),
u32(centralSize), u32(offset), u16(0)
));
const all = chunks.concat(centralChunks, [end]);
const total = all.reduce((s, c) => s + c.length, 0);
const out = new Uint8Array(total);
let p = 0;
all.forEach(c => { out.set(c, p); p += c.length; });
return out;
}
const xmlEscape = v => String(v == null ? '' : v)
.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
.replace(/"/g, '&quot;').replace(/\u0000-\u0008|\u000B|\u000C|\u000E-\u001F/g, '');
function colRef(index) {
let s = '', n = index + 1;
while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
return s;
}
function buildWorkbook(rows, schema) {
schema = schema || captureSchema;
const cols = schema.columns;
const headerCells = cols.map((c, i) =>
`<c r="${colRef(i)}1" t="inlineStr" s="1"><is><t>${xmlEscape(c.label)}</t></is></c>`).join('');
const bodyRows = rows.map((row, r) => {
const cells = cols.map((c, i) => {
const ref = `${colRef(i)}${r + 2}`;
const raw = row[c.key];
if (c.type === 'n') {
const num = raw === '' || raw == null ? null : Number(raw);
if (num === null || Number.isNaN(num)) return '';
return `<c r="${ref}"><v>${num}</v></c>`;
}
if (raw === '' || raw == null) return '';
return `<c r="${ref}" t="inlineStr"><is><t>${xmlEscape(raw)}</t></is></c>`;
}).join('');
return `<row r="${r + 2}">${cells}</row>`;
}).join('');
const widths = cols.map((c, i) =>
`<col min="${i + 1}" max="${i + 1}" width="${Math.min(38, Math.max(12, c.label.length + 4))}" customWidth="1"/>`).join('');
const lastRef = `${colRef(cols.length - 1)}${rows.length + 1}`;
const sheet =
`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetPr><outlinePr summaryBelow="1" summaryRight="1"/></sheetPr>
<dimension ref="A1:${lastRef}"/>
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${widths}</cols>
<sheetData><row r="1">${headerCells}</row>${bodyRows}</sheetData>
<autoFilter ref="A1:${colRef(cols.length - 1)}1"/>
</worksheet>`;
const files = [
{ name: '[Content_Types].xml', content:
`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>` },
{ name: '_rels/.rels', content:
`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>` },
{ name: 'xl/workbook.xml', content:
`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="${xmlEscape(schema.sheet)}" sheetId="1" r:id="rId1"/></sheets>
</workbook>` },
{ name: 'xl/_rels/workbook.xml.rels', content:
`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>` },
{ name: 'xl/styles.xml', content:
`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF003663"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>` },
{ name: 'xl/worksheets/sheet1.xml', content: sheet }
];
return zipStore(files);
}
function workbookBlob() {
return new Blob([buildWorkbook(captureRows)], {
type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
});
}
/* ---------- linked workbook: read, merge, repeat writes ---------- */
/* The file handle is kept in IndexedDB so the link survives a page reload.
Every save rewrites the whole sheet into that same file, so the workbook
is always the full record set rather than a pile of downloads. */
const handleStore = { db: 'trp-portal-handles', store: 'handles' };
function openHandleDb() {
return new Promise((resolve, reject) => {
if (!window.indexedDB) { reject(new Error('no indexedDB')); return; }
const req = window.indexedDB.open(handleStore.db, 1);
req.onupgradeneeded = () => req.result.createObjectStore(handleStore.store);
req.onsuccess = () => resolve(req.result);
req.onerror = () => reject(req.error);
});
}
async function rememberHandle(handle, id) {
try {
const db = await openHandleDb();
await new Promise((resolve, reject) => {
const tx = db.transaction(handleStore.store, 'readwrite');
tx.objectStore(handleStore.store).put(handle, id || captureSchema.id);
tx.oncomplete = resolve;
tx.onerror = () => reject(tx.error);
});
} catch (err) { /* link simply will not survive a reload */ }
}
async function recallHandle(id) {
try {
const db = await openHandleDb();
return await new Promise((resolve, reject) => {
const tx = db.transaction(handleStore.store, 'readonly');
const req = tx.objectStore(handleStore.store).get(id || captureSchema.id);
req.onsuccess = () => resolve(req.result || null);
req.onerror = () => reject(req.error);
});
} catch (err) { return null; }
}
async function forgetHandle(id) {
try {
const db = await openHandleDb();
await new Promise(resolve => {
const tx = db.transaction(handleStore.store, 'readwrite');
tx.objectStore(handleStore.store).delete(id || captureSchema.id);
tx.oncomplete = resolve;
tx.onerror = resolve;
});
} catch (err) { /* ignore */ }
}
function showReconnect(show) {
const btn = document.getElementById('reconnectExcelBtn');
if (btn) btn.style.display = show ? '' : 'none';
}
/* Reopen the link from a previous session */
async function restoreExcelLink() {
if (excelFileHandle) { renderCaptureTable(); return; }
const handle = await recallHandle();
if (!handle) { renderCaptureTable(); return; }
excelFileHandle = handle;
let permission = 'prompt';
try { permission = await handle.queryPermission({ mode: 'readwrite' }); } catch (err) { permission = 'prompt'; }
if (permission === 'granted') {
showReconnect(false);
const added = await mergeFromWorkbook(true);
setSaveStatus(`Linked to ${handle.name}. Submissions write straight to that file` +
(added ? `, and ${added} row${added === 1 ? '' : 's'} already in it were pulled back in.` : '.'), 'ok');
} else {
showReconnect(true);
setSaveStatus(`${handle.name} is still linked from your last session. Click Reconnect workbook once to let the browser write to it again.`, 'warn');
}
renderCaptureTable();
}
async function reconnectExcel() {
if (!excelFileHandle) {
setSaveStatus('No workbook is linked yet. Use Link existing workbook or Create linked workbook.', 'warn');
return;
}
try {
const permission = await excelFileHandle.requestPermission({ mode: 'readwrite' });
if (permission !== 'granted') {
setSaveStatus('The browser was not given permission to write to that file.', 'warn');
return;
}
showReconnect(false);
await mergeFromWorkbook(true);
const written = await saveToExcel(true);
if (written) setSaveStatus(`Reconnected to ${excelFileHandle.name}. Saves go to that file again.`, 'ok');
} catch (err) {
setSaveStatus('Could not reconnect: ' + err.message, 'warn');
}
}
/* ---------- reading an existing workbook ---------- */
async function inflateRaw(bytes) {
if (!window.DecompressionStream) throw new Error('This browser cannot read compressed workbooks');
const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function unzip(bytes) {
const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
let eocd = -1;
for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 66000); i--) {
if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
}
if (eocd < 0) throw new Error('That file is not a readable workbook');
const count = view.getUint16(eocd + 10, true);
let p = view.getUint32(eocd + 16, true);
const decoder = new TextDecoder();
const files = {};
for (let i = 0; i < count; i++) {
if (view.getUint32(p, true) !== 0x02014b50) break;
const method = view.getUint16(p + 10, true);
const compSize = view.getUint32(p + 20, true);
const nameLen = view.getUint16(p + 28, true);
const extraLen = view.getUint16(p + 30, true);
const commentLen = view.getUint16(p + 32, true);
const localOff = view.getUint32(p + 42, true);
const name = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen));
const localNameLen = view.getUint16(localOff + 26, true);
const localExtraLen = view.getUint16(localOff + 28, true);
const start = localOff + 30 + localNameLen + localExtraLen;
const raw = bytes.subarray(start, start + compSize);
if (name === 'xl/worksheets/sheet1.xml' || name === 'xl/sharedStrings.xml') {
if (method === 0) files[name] = decoder.decode(raw);
else if (method === 8) files[name] = decoder.decode(await inflateRaw(raw));
else throw new Error('Unsupported compression in that workbook');
}
p += 46 + nameLen + extraLen + commentLen;
}
return files;
}
function parseSharedStrings(xml) {
const doc = new DOMParser().parseFromString(xml, 'application/xml');
return Array.from(doc.getElementsByTagName('si')).map(si =>
Array.from(si.getElementsByTagName('t')).map(t => t.textContent).join(''));
}
function parseSheet(xml, shared) {
const doc = new DOMParser().parseFromString(xml, 'application/xml');
const rows = Array.from(doc.getElementsByTagName('row'));
if (!rows.length) return [];
const cellValue = cell => {
const type = cell.getAttribute('t');
if (type === 's') {
const v = cell.getElementsByTagName('v')[0];
return v ? (shared[Number(v.textContent)] || '') : '';
}
if (type === 'inlineStr') {
return Array.from(cell.getElementsByTagName('t')).map(t => t.textContent).join('');
}
const v = cell.getElementsByTagName('v')[0];
return v ? v.textContent : '';
};
const colOf = cell => (cell.getAttribute('r') || '').replace(/[0-9]/g, '');
// header row maps column letters to schema keys
const headerMap = {};
Array.from(rows[0].getElementsByTagName('c')).forEach(cell => {
const label = cellValue(cell).trim();
const col = captureSchema.columns.find(c => c.label.toLowerCase() === label.toLowerCase());
if (col) headerMap[colOf(cell)] = col.key;
});
if (!Object.keys(headerMap).length) throw new Error('That workbook does not have the capture columns');
return rows.slice(1).map(row => {
const record = {};
captureSchema.columns.forEach(c => { record[c.key] = ''; });
Array.from(row.getElementsByTagName('c')).forEach(cell => {
const key = headerMap[colOf(cell)];
if (key) record[key] = cellValue(cell);
});
return record;
}).filter(r => Object.values(r).some(v => v !== ''));
}
/* Pull rows already in the linked file into the portal so a save never
overwrites work captured on another machine or typed into Excel. */
async function mergeFromWorkbook(quiet) {
if (!excelFileHandle) return 0;
let existing;
try {
const file = await excelFileHandle.getFile();
if (!file.size) return 0;
const parts = await unzip(new Uint8Array(await file.arrayBuffer()));
if (!parts['xl/worksheets/sheet1.xml']) throw new Error('No sheet found in that workbook');
existing = parseSheet(parts['xl/worksheets/sheet1.xml'],
parts['xl/sharedStrings.xml'] ? parseSharedStrings(parts['xl/sharedStrings.xml']) : []);
} catch (err) {
if (!quiet) setSaveStatus('Could not read the linked workbook (' + err.message + '). Saving will replace its contents.', 'warn');
return 0;
}
const known = new Set(captureRows.map(r => r.captureId));
let stamp = Date.now();
const incoming = existing
.filter(r => !r.captureId || !known.has(r.captureId))
.map(r => r.captureId ? r : { ...r, captureId: 'XLS-' + (stamp++) });
if (!incoming.length) return 0;
captureRows = incoming.concat(captureRows);
persistCaptures();
renderCaptureTable();
return incoming.length;
}
/* ---------- saving ---------- */
/* Writes are chained so two quick submissions cannot open the same file twice. */
function writeToLinkedFile(bytes) {
const run = excelWriteQueue.catch(() => {}).then(async () => {
const writable = await excelFileHandle.createWritable();
await writable.write(bytes);
await writable.close();
const file = await excelFileHandle.getFile();
return file.size;
});
excelWriteQueue = run.catch(() => {}); // a failed write must not block the next one
return run;
}
async function saveToExcel(silent) {
if (!captureRows.length) {
setSaveStatus('Nothing to save yet. Submit a capture first.', 'warn');
return false;
}
if (excelFileHandle) {
let permission = 'granted';
try { permission = await excelFileHandle.queryPermission({ mode: 'readwrite' }); } catch (err) { permission = 'granted'; }
if (permission !== 'granted') {
showReconnect(true);
setSaveStatus(`${excelFileHandle.name} needs permission again. Click Reconnect workbook, then save.`, 'warn');
return false;
}
try {
const size = await writeToLinkedFile(buildWorkbook(captureRows));
excelSaveCount++;
setSaveStatus(`Save ${excelSaveCount} · ${captureRows.length} record${captureRows.length === 1 ? '' : 's'} written to ${excelFileHandle.name} at ` +
`${new Date().toLocaleTimeString('en-ZA')} (${(size / 1024).toFixed(1)} KB)`, 'ok');
renderCaptureTable();
return true;
} catch (err) {
const name = err && err.name;
if (name === 'NoModificationAllowedError') {
setSaveStatus(`${excelFileHandle.name} is locked, usually because Excel has it open. Close it in Excel and click Save to Excel again. Nothing has been lost.`, 'warn');
} else if (name === 'NotAllowedError' || name === 'SecurityError') {
showReconnect(true);
setSaveStatus('The browser withdrew write permission. Click Reconnect workbook, then save.', 'warn');
} else if (name === 'NotFoundError') {
setSaveStatus(`${excelFileHandle.name} has been moved or deleted. Link the workbook again.`, 'warn');
excelFileHandle = null;
forgetHandle();
renderCaptureTable();
} else {
setSaveStatus('Could not write to the linked workbook: ' + (err.message || name) + '. Use Download a copy to keep this data.', 'warn');
}
return false;
}
}
downloadWorkbook(silent);
return true;
}
function downloadWorkbook(silent) {
const url = URL.createObjectURL(workbookBlob());
const a = document.createElement('a');
a.href = url;
a.download = captureSchema.fileName;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 2000);
if (!silent) setSaveStatus(`Downloaded ${captureSchema.fileName} with ${captureRows.length} record${captureRows.length === 1 ? '' : 's'}. ` +
'Link a workbook if you would rather keep updating one file.', 'ok');
}
function fileApiAvailable() {
return !!(window.showSaveFilePicker && window.showOpenFilePicker);
}
const excelFileTypes = [{
description: 'Excel workbook',
accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] }
}];
/* Create a new workbook and keep writing to it */
async function linkExcelFile() {
if (!fileApiAvailable()) {
setSaveStatus('This browser cannot write to a file directly, so each save downloads a copy. Chrome or Edge on desktop can keep one file updated.', 'warn');
return;
}
try {
excelFileHandle = await window.showSaveFilePicker({ suggestedName: captureSchema.fileName, types: excelFileTypes });
excelSaveCount = 0;
await rememberHandle(excelFileHandle);
showReconnect(false);
const written = await saveToExcel(true);
if (written) setSaveStatus(`Linked to ${excelFileHandle.name}. Every submission now rewrites that same file.`, 'ok');
renderCaptureTable();
} catch (err) {
if (err && err.name !== 'AbortError') setSaveStatus('Could not link a workbook: ' + err.message, 'warn');
}
}
/* Point at a workbook that already exists and carry on appending to it */
async function linkExistingWorkbook() {
if (!fileApiAvailable()) {
setSaveStatus('This browser cannot open a file for writing. Chrome or Edge on desktop can keep one file updated.', 'warn');
return;
}
try {
const [handle] = await window.showOpenFilePicker({ multiple: false, types: excelFileTypes });
const permission = await handle.requestPermission({ mode: 'readwrite' });
if (permission !== 'granted') {
setSaveStatus('That workbook was opened read-only, so it cannot be updated.', 'warn');
return;
}
excelFileHandle = handle;
excelSaveCount = 0;
await rememberHandle(handle);
showReconnect(false);
const added = await mergeFromWorkbook();
const written = await saveToExcel(true);
if (written) setSaveStatus(`Linked to ${handle.name}` +
(added ? `, pulling in ${added} existing row${added === 1 ? '' : 's'}. ` : '. ') +
'Every submission now rewrites that same file.', 'ok');
renderCaptureTable();
} catch (err) {
if (err && err.name !== 'AbortError') setSaveStatus('Could not link that workbook: ' + err.message, 'warn');
}
}
async function unlinkExcelFile() {
if (!excelFileHandle) { setSaveStatus('No workbook is linked.', 'warn'); return; }
const name = excelFileHandle.name;
excelFileHandle = null;
excelSaveCount = 0;
showReconnect(false);
await forgetHandle();
renderCaptureTable();
setSaveStatus(`Unlinked from ${name}. That file keeps everything saved so far; new saves will download a copy instead.`, 'warn');
}
function setSaveStatus(message, tone) {
const el = document.getElementById('saveStatus');
if (!el) return;
el.textContent = message;
el.className = 'save-status ' + (tone || '');
}
/* ---------- records panel ---------- */
function addCapture(payload) {
const row = { ...payload };
row.captureId = 'MSC-' + String(Date.now()).slice(-8);
const userEl = document.querySelector('.user-name');
row.capturedBy = userEl && userEl.dataset.loggedIn !== 'false' ? userEl.textContent : ''; // blank until real login exists
captureRows.push(row);
persistCaptures();
renderCaptureTable();
renderCaptureTableCal();
return row;
}
function updateCapture(captureId, payload) {
const idx = captureRows.findIndex(r => r.captureId === captureId);
if (idx === -1) return addCapture(payload);
const existing = captureRows[idx];
captureRows[idx] = { ...existing, ...payload, captureId: existing.captureId, capturedBy: existing.capturedBy };
persistCaptures();
renderCaptureTable();
renderCaptureTableCal();
return captureRows[idx];
}
function deleteCapture(captureId) {
captureRows = captureRows.filter(r => r.captureId !== captureId);
persistCaptures();
renderCaptureTable();
renderCaptureTableCal();
setSaveStatus('Record removed from the portal. Save to Excel to update the workbook.', 'warn');
}
function clearCaptures() {
if (!captureRows.length) return;
if (!confirm('Remove all ' + captureRows.length + ' captured records from this portal? Workbooks you already saved are not affected.')) return;
captureRows = [];
persistCaptures();
renderCaptureTable();
renderCaptureTableCal();
setSaveStatus('All records cleared.', 'warn');
}
function renderCaptureTable() {
const wrap = document.getElementById('recordsTableWrap');
const count = document.getElementById('recordsCount');
const target = document.getElementById('excelTarget');
if (!wrap) return;
count.textContent = captureRows.length + ' record' + (captureRows.length === 1 ? '' : 's') + ' in the portal';
target.textContent = excelFileHandle
? `Linked workbook: ${excelFileHandle.name}` + (excelSaveCount ? ` · ${excelSaveCount} write${excelSaveCount === 1 ? '' : 's'} this session` : ' · not written yet')
: 'No linked workbook — saves download ' + captureSchema.fileName;
if (!captureRows.length) {
wrap.innerHTML = '<div class="records-empty">Captures you submit appear here and are written to the Excel workbook.</div>';
} else {
const shown = ['operationalDate', 'shift', 'level', 'mineOverseer', 'blastActual', 'tonsActual', 'supportActual', 'dateCaptured'];
const heads = shown.map(k => `<th>${captureSchema.columns.find(c => c.key === k).label}</th>`).join('');
const body = [...captureRows].reverse().map(r => `<tr>
${shown.map(k => `<td>${r[k] === '' || r[k] == null ? '—' : String(r[k])}</td>`).join('')}
<td><button class="row-edit" onclick="loadCaptureForEdit('${r.captureId}')" title="Edit this record">✎</button></td>
<td><button class="row-delete" onclick="deleteCapture('${r.captureId}')" title="Remove this record">✕</button></td>
</tr>`).join('');
wrap.innerHTML = `<table class="records-table">
<thead><tr>${heads}<th></th><th></th></tr></thead>
<tbody>${body}</tbody>
</table>
<div class="records-note">Showing the eight headline fields. All ${captureSchema.columns.length} columns are written to the workbook.</div>`;
}
if (recordsView === 'section') renderRecordsBySection();
}
/* Compact duplicate of the table above, shown under the calendar and filterable by the
   date clicked there. Same data (captureRows), same edit/delete actions, no Excel controls. */
function renderCaptureTableCal() {
const wrap = document.getElementById('recordsTableWrapCal');
const count = document.getElementById('recordsCountCal');
if (!wrap) return;
const rows = filteredCaptureRowsCal();
count.textContent = rows.length + ' record' + (rows.length === 1 ? '' : 's') + (calendarFilterDate ? ' for this date' : ' in the portal');
if (!rows.length) {
wrap.innerHTML = '<div class="records-empty">' +
(calendarFilterDate ? 'No records captured for this date yet.' : 'Captures you submit appear here.') +
'</div>';
} else {
const shown = ['operationalDate', 'shift', 'level', 'mineOverseer', 'blastActual', 'tonsActual', 'supportActual', 'dateCaptured'];
const heads = shown.map(k => `<th>${captureSchema.columns.find(c => c.key === k).label}</th>`).join('');
const body = [...rows].reverse().map(r => `<tr>
${shown.map(k => `<td>${r[k] === '' || r[k] == null ? '—' : String(r[k])}</td>`).join('')}
<td><button class="row-edit" onclick="loadCaptureForEdit('${r.captureId}')" title="Edit this record">✎</button></td>
<td><button class="row-delete" onclick="deleteCapture('${r.captureId}')" title="Remove this record">✕</button></td>
</tr>`).join('');
wrap.innerHTML = `<table class="records-table">
<thead><tr>${heads}<th></th><th></th></tr></thead>
<tbody>${body}</tbody>
</table>`;
}
if (recordsViewCal === 'section') renderRecordsBySectionCal();
}
