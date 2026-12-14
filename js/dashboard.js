/* Integrated dashboard (Power BI style landing report) */
/* =====================================================================
TRP INTEGRATED DASHBOARD — Power BI style landing report
Mock data only. Every visual is driven off pbiSource so the series can
later be swapped for a Power BI embed or a Dataverse / SQL feed.
===================================================================== */
const pbiSource = {
asOf: '13 Nov 2025',
tonnes: {
target: 12600,
months: [
{ label: 'Sep 2025', value: 12300, waste: 180 },
{ label: 'Oct 2025', value: 11700, waste: 150 },
{ label: 'Nov 2025', value: 12500, waste: 210 }
],
days: [
{ label: '31 Oct', value: 11900, waste: 0 },
{ label: '01 Nov', value: 12200, waste: 120 },
{ label: '02 Nov', value: 13000, waste: 250 },
{ label: '03 Nov', value: 12650, waste: 130 },
{ label: '04 Nov', value: 12750, waste: 160 },
{ label: '05 Nov', value: 12400, waste: 60 },
{ label: '06 Nov', value: 12450, waste: 70 },
{ label: '07 Nov', value: 12700, waste: 180 },
{ label: '08 Nov', value: 12900, waste: 300 },
{ label: '09 Nov', value: 12900, waste: 280 },
{ label: '10 Nov', value: 11800, waste: 130 },
{ label: '11 Nov', value: 11600, waste: 120 },
{ label: '12 Nov', value: 12050, waste: 140 },
{ label: '13 Nov', value: 13000, waste: 200 }
]
},
ounces: {
target: 900,
months: [
{ label: 'Sep 2025', value: 880 },
{ label: 'Oct 2025', value: 790 },
{ label: 'Nov 2025', value: 730 }
],
days: [
{ label: '31 Oct', value: 1170 }, { label: '01 Nov', value: 650 },
{ label: '02 Nov', value: 950 }, { label: '03 Nov', value: 405 },
{ label: '04 Nov', value: 1115 }, { label: '05 Nov', value: 1140 },
{ label: '06 Nov', value: 710 }, { label: '07 Nov', value: 1175 },
{ label: '08 Nov', value: 230 }, { label: '09 Nov', value: 560 },
{ label: '10 Nov', value: 815 }, { label: '11 Nov', value: 465 },
{ label: '12 Nov', value: 530 }, { label: '13 Nov', value: 685 }
]
},
safety: {
ltifr: { value: 23, target: 25, trend: [31, 29, 30, 27, 26, 24, 23] },
lostTimeFreeDays: { value: 45, best: 96, trend: [12, 19, 26, 31, 37, 41, 45] },
injuryFreeDays: { value: 78, best: 143, trend: [45, 52, 59, 64, 69, 74, 78] },
imsCompliance: { value: 94, target: 95, trend: [88, 90, 89, 92, 93, 93, 94] },
incidents: [
{ name: 'Fall of ground', sub: 'YTD reported', actual: 4, target: 3 },
{ name: 'Machinery and equipment', sub: 'YTD reported', actual: 7, target: 8 },
{ name: 'Materials handling', sub: 'YTD reported', actual: 5, target: 6 },
{ name: 'Slip, trip and fall', sub: 'YTD reported', actual: 9, target: 7 }
]
},
drivers: [
{ name: 'EBITDA', sub: 'Month to date', actual: 412.6, target: 380, fmt: v => 'R ' + v.toFixed(1) + 'm' },
{ name: 'Rand per 6E ounce', sub: 'Unit cost, lower is better', actual: 14850, target: 15200, lowerBetter: true, fmt: v => 'R ' + v.toLocaleString('en-ZA') },
{ name: 'Cost savings', sub: 'YTD against budget', actual: 23.4, target: 20, fmt: v => 'R ' + v.toFixed(1) + 'm' },
{ name: 'IMS compliance', sub: 'Integrated management system audit', actual: 94, target: 95, fmt: v => v + '%' },
{ name: 'Grade', sub: '6E head grade', actual: 3.42, target: 3.50, fmt: v => v.toFixed(2) + ' g/t' },
{ name: 'Tip to face distance', sub: 'Average, lower is better', actual: 18.4, target: 20, lowerBetter: true, fmt: v => v.toFixed(1) + ' m' }
],
dataManagement: [
{ dept: 'Mining', last: '13 Nov 06:12', records: 42, complete: 100, status: 'on' },
{ dept: 'Engineering', last: '13 Nov 05:48', records: 18, complete: 100, status: 'on' },
{ dept: 'Metallurgical Plant', last: '13 Nov 07:31', records: 12, complete: 96, status: 'late' },
{ dept: 'Mineral Resource Mgmt',last: '12 Nov 16:40', records: 9, complete: 88, status: 'late' },
{ dept: 'SHEQ', last: '13 Nov 06:05', records: 24, complete: 100, status: 'on' },
{ dept: 'Finance & Admin', last: '12 Nov 18:20', records: 6, complete: 74, status: 'miss' }
]
};
const pbiFactors = {
shaft: { all: 1, main: 0.56, north: 0.29, south: 0.15 },
shift: { all: 1, morning: 0.42, afternoon: 0.36, night: 0.22 }
};
const pbiFilters = { period: 'rolling', shaft: 'all', shift: 'all' };
let pbiPage = 'overview';
let pbiFocus = null;
/* ---------- helpers ---------- */
const nf = n => Math.round(n).toLocaleString('en-ZA');
const factor = () => pbiFactors.shaft[pbiFilters.shaft] * pbiFactors.shift[pbiFilters.shift];
function niceMax(v) {
if (v <= 0) return 10;
const mag = Math.pow(10, Math.floor(Math.log10(v)));
return Math.ceil(v / (mag / 2)) * (mag / 2);
}
function readSlicers() {
const p = document.getElementById('slicerPeriod');
const sh = document.getElementById('slicerShaft');
const st = document.getElementById('slicerShift');
if (p) pbiFilters.period = p.value;
if (sh) pbiFilters.shaft = sh.value;
if (st) pbiFilters.shift = st.value;
}
/* Build the filtered category set for a measure */
function seriesFor(measure) {
const f = factor();
const src = pbiSource[measure];
const months = src.months.map(d => ({ ...d, type: 'month', value: d.value * f, waste: (d.waste || 0) * f }));
const days = src.days.map(d => ({ ...d, type: 'day', value: d.value * f, waste: (d.waste || 0) * f }));
let cats;
if (pbiFilters.period === 'months') cats = months;
else if (pbiFilters.period === 'days') cats = days;
else cats = months.concat(days);
return { cats, target: src.target * f };
}
/* ---------- SVG combo chart: stacked columns + target line ---------- */
function comboChart(measure, opts) {
const { cats, target } = seriesFor(measure);
const showWaste = !!opts.showWaste;
const W = 720, H = 300;
const padL = 52, padR = 14, padT = 10, padB = cats.length > 8 ? 58 : 40;
const plotW = W - padL - padR, plotH = H - padT - padB;
const peak = Math.max(...cats.map(c => c.value + (showWaste ? c.waste : 0)), target);
const yMax = niceMax(peak * 1.08);
const y = v => padT + plotH - (v / yMax) * plotH;
const band = plotW / cats.length;
const barW = Math.min(band * 0.66, 46);
let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.aria}">`;
// gridlines and y axis
const ticks = 4;
for (let i = 0; i <= ticks; i++) {
const v = (yMax / ticks) * i;
svg += `<line class="grid-line" x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}"/>`;
svg += `<text class="axis-label" x="${padL - 8}" y="${y(v) + 3.5}" text-anchor="end">${opts.yFmt(v)}</text>`;
}
svg += `<line class="axis-base" x1="${padL}" x2="${W - padR}" y1="${y(0)}" y2="${y(0)}"/>`;
// columns
cats.forEach((c, i) => {
const cx = padL + band * i + band / 2;
const x = cx - barW / 2;
const fill = c.type === 'month' ? 'var(--s-month)' : 'var(--s-day)';
const dim = pbiFocus && pbiFocus !== c.label ? ' dim' : '';
svg += `<rect class="bar${dim}" data-label="${c.label}" data-measure="${measure}" x="${x}" y="${y(c.value)}" width="${barW}" height="${Math.max(0, y(0) - y(c.value))}" fill="${fill}"/>`;
if (showWaste && c.waste > 0) {
const top = c.value + c.waste;
svg += `<rect class="bar${dim}" data-label="${c.label}" data-measure="${measure}" x="${x}" y="${y(top)}" width="${barW}" height="${Math.max(0, y(c.value) - y(top))}" fill="var(--s-waste)"/>`;
}
// x labels
if (cats.length > 8) {
svg += `<text class="axis-label" x="${cx}" y="${y(0) + 12}" text-anchor="end" transform="rotate(-55 ${cx} ${y(0) + 12})">${c.label}</text>`;
} else {
svg += `<text class="axis-label" x="${cx}" y="${y(0) + 15}" text-anchor="middle">${c.label}</text>`;
}
});
// target line
svg += `<line x1="${padL + 2}" x2="${W - padR - 2}" y1="${y(target)}" y2="${y(target)}" stroke="var(--s-target)" stroke-width="2.5" stroke-linecap="round"/>`;
svg += `</svg>`;
return svg;
}
/* ---------- KPI card ---------- */
function sparkline(values, colour) {
const w = 96, h = 26;
const min = Math.min(...values), max = Math.max(...values);
const span = (max - min) || 1;
const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / span) * (h - 4) - 2}`).join(' ');
return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${colour}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function kpiCard(cfg) {
return `<div class="visual kpi">
<div class="kpi-label">${cfg.label}</div>
<div class="kpi-value">${cfg.value}${cfg.unit ? `<span class="unit">${cfg.unit}</span>` : ''}</div>
<div class="kpi-foot">
<span class="chip ${cfg.state}">${cfg.chip}</span>
${cfg.trend ? sparkline(cfg.trend, cfg.state === 'bad' ? 'var(--s-bad)' : 'var(--s-good)') : ''}
</div>
<div class="kpi-note">${cfg.note}</div>
</div>`;
}
/* ---------- driver list visual ---------- */
function driverList(title, sub, rows) {
const body = rows.map(r => {
const ratio = r.lowerBetter ? r.target / r.actual : r.actual / r.target;
const good = ratio >= 1;
const width = Math.max(6, Math.min(100, (r.lowerBetter ? (r.target / r.actual) : (r.actual / r.target)) * 72));
return `<div class="driver-row">
<div class="driver-name">${r.name}<span>${r.sub}</span></div>
<div class="driver-value">${r.fmt ? r.fmt(r.actual) : r.actual}</div>
<div class="driver-track">
<div class="driver-fill ${good ? 'over' : 'under'}" style="width:${width}%"></div>
<div class="driver-target" style="left:72%" title="Target ${r.fmt ? r.fmt(r.target) : r.target}"></div>
</div>
</div>`;
}).join('');
return `<div class="visual half">
<div class="visual-head"><span class="visual-title">${title}</span><span class="visual-sub">${sub}</span></div>
${body}
<div class="legend"><span class="legend-item"><span class="legend-line"></span>Target</span></div>
</div>`;
}
/* ---------- data management table ---------- */
function dataMgmtVisual(span) {
const label = { on: 'On time', late: 'Late', miss: 'Missing' };
const rows = pbiSource.dataManagement.map(d => `<tr>
<td>${d.dept}</td>
<td>${d.last}</td>
<td class="num">${d.records}</td>
<td class="num">${d.complete}%</td>
<td><span class="pill ${d.status}">${label[d.status]}</span></td>
</tr>`).join('');
return `<div class="visual ${span}">
<div class="visual-head"><span class="visual-title">Data management</span><span class="visual-sub">Daily capture status by department</span></div>
<table class="dm-table">
<thead><tr><th>Department</th><th>Last capture</th><th class="num">Records</th><th class="num">Complete</th><th>Status</th></tr></thead>
<tbody>${rows}</tbody>
</table>
</div>`;
}
/* ---------- chart visual wrapper ---------- */
function chartVisual(measure, title, sub, opts) {
const legend = measure === 'tonnes'
? `<span class="legend-item"><span class="legend-swatch" style="background:var(--s-month)"></span>Months</span>
<span class="legend-item"><span class="legend-swatch" style="background:var(--s-day)"></span>Days</span>
<span class="legend-item"><span class="legend-swatch" style="background:var(--s-waste)"></span>Waste</span>
<span class="legend-item"><span class="legend-line"></span>Target</span>`
: `<span class="legend-item"><span class="legend-swatch" style="background:var(--s-month)"></span>Months</span>
<span class="legend-item"><span class="legend-swatch" style="background:var(--s-day)"></span>Days</span>
<span class="legend-item"><span class="legend-line"></span>Target</span>`;
return `<div class="visual ${opts.span || 'chart'}">
<div class="visual-head"><span class="visual-title">${title}</span><span class="visual-sub">${sub}</span></div>
${comboChart(measure, opts)}
<div class="legend">${legend}</div>
</div>`;
}
/* ---------- aggregate helpers for KPI strip ---------- */
function mtd(measure) {
const f = factor();
return pbiSource[measure].days.reduce((s, d) => s + d.value, 0) * f;
}
function vsTarget(measure) {
const { target } = seriesFor(measure);
const days = pbiSource[measure].days.length;
return (mtd(measure) / (target * days) - 1) * 100;
}
/* ---------- page builders ---------- */
function pageOverview() {
const s = pbiSource.safety;
const ozDelta = vsTarget('ounces');
return [
kpiCard({
label: 'LTI frequency rate', value: s.ltifr.value,
chip: s.ltifr.value <= s.ltifr.target ? 'Within target' : 'Above target',
state: s.ltifr.value <= s.ltifr.target ? 'good' : 'bad',
trend: s.ltifr.trend, note: `Per million hours worked · target ≤ ${s.ltifr.target}`
}),
kpiCard({
label: 'Lost time free days', value: s.lostTimeFreeDays.value,
chip: 'Building', state: 'good', trend: s.lostTimeFreeDays.trend,
note: `Site best ${s.lostTimeFreeDays.best} days`
}),
kpiCard({
label: 'Injury free days', value: s.injuryFreeDays.value,
chip: 'Building', state: 'good', trend: s.injuryFreeDays.trend,
note: `Site best ${s.injuryFreeDays.best} days`
}),
kpiCard({
label: '6E ounces dispatched', value: nf(mtd('ounces')), unit: 'oz MTD',
chip: (ozDelta >= 0 ? '+' : '') + ozDelta.toFixed(1) + '% vs target',
state: ozDelta >= 0 ? 'good' : 'bad',
note: `14 days to ${pbiSource.asOf}`
}),
focusPanel(),
chartVisual('tonnes', 'TRP tonnes mined', 'Reef and waste against daily target', { showWaste: true, aria: 'Tonnes mined by month and day', yFmt: v => nf(v) }),
chartVisual('ounces', 'TRP ounces dispatched', '6E ounces against daily target', { showWaste: false, aria: 'Ounces dispatched by month and day', yFmt: v => nf(v) }),
driverList('Value drivers', 'Actual against target', pbiSource.drivers),
dataMgmtVisual('half')
].join('');
}
function pageProduction() {
const tDelta = vsTarget('tonnes'), oDelta = vsTarget('ounces');
const grade = pbiSource.drivers.find(d => d.name === 'Grade');
const tip = pbiSource.drivers.find(d => d.name === 'Tip to face distance');
return [
kpiCard({ label: 'Tonnes mined', value: nf(mtd('tonnes')), unit: 't MTD', chip: (tDelta >= 0 ? '+' : '') + tDelta.toFixed(1) + '% vs target', state: tDelta >= 0 ? 'good' : 'bad', note: `14 days to ${pbiSource.asOf}` }),
kpiCard({ label: '6E ounces dispatched', value: nf(mtd('ounces')), unit: 'oz MTD', chip: (oDelta >= 0 ? '+' : '') + oDelta.toFixed(1) + '% vs target', state: oDelta >= 0 ? 'good' : 'bad', note: `14 days to ${pbiSource.asOf}` }),
kpiCard({ label: 'Head grade', value: grade.actual.toFixed(2), unit: 'g/t 6E', chip: 'Target ' + grade.target.toFixed(2), state: grade.actual >= grade.target ? 'good' : 'bad', note: 'Mill feed, month to date' }),
kpiCard({ label: 'Tip to face distance', value: tip.actual.toFixed(1), unit: 'm avg', chip: 'Target ≤ ' + tip.target, state: tip.actual <= tip.target ? 'good' : 'bad', note: 'Average across active panels' }),
focusPanel(),
chartVisual('tonnes', 'TRP tonnes mined', 'Reef and waste against daily target', { showWaste: true, span: 'wide', aria: 'Tonnes mined', yFmt: v => nf(v) }),
chartVisual('ounces', 'TRP ounces dispatched', '6E ounces against daily target', { showWaste: false, span: 'wide', aria: 'Ounces dispatched', yFmt: v => nf(v) })
].join('');
}
function pageSafety() {
const s = pbiSource.safety;
return [
kpiCard({ label: 'LTI frequency rate', value: s.ltifr.value, chip: s.ltifr.value <= s.ltifr.target ? 'Within target' : 'Above target', state: s.ltifr.value <= s.ltifr.target ? 'good' : 'bad', trend: s.ltifr.trend, note: `Per million hours worked · target ≤ ${s.ltifr.target}` }),
kpiCard({ label: 'Lost time free days', value: s.lostTimeFreeDays.value, chip: 'Building', state: 'good', trend: s.lostTimeFreeDays.trend, note: `Site best ${s.lostTimeFreeDays.best} days` }),
kpiCard({ label: 'Injury free days', value: s.injuryFreeDays.value, chip: 'Building', state: 'good', trend: s.injuryFreeDays.trend, note: `Site best ${s.injuryFreeDays.best} days` }),
kpiCard({ label: 'IMS compliance', value: s.imsCompliance.value, unit: '%', chip: `Target ${s.imsCompliance.target}%`, state: s.imsCompliance.value >= s.imsCompliance.target ? 'good' : 'bad', trend: s.imsCompliance.trend, note: 'Integrated management system audit score' }),
driverList('Incidents by category', 'Year to date against tolerance', pbiSource.safety.incidents.map(i => ({ ...i, lowerBetter: true, fmt: v => v + ' cases' }))),
dataMgmtVisual('half')
].join('');
}
function pageFinancial() {
const d = n => pbiSource.drivers.find(x => x.name === n);
const ebitda = d('EBITDA'), unit = d('Rand per 6E ounce'), savings = d('Cost savings');
return [
kpiCard({ label: 'EBITDA', value: 'R ' + ebitda.actual.toFixed(1), unit: 'm MTD', chip: '+' + (ebitda.actual - ebitda.target).toFixed(1) + 'm vs budget', state: 'good', note: 'Month to date, unaudited' }),
kpiCard({ label: 'Rand per 6E ounce', value: 'R ' + nf(unit.actual), chip: 'R ' + nf(unit.target - unit.actual) + ' below budget', state: 'good', note: 'Unit cost, lower is better' }),
kpiCard({ label: 'Cost savings', value: 'R ' + savings.actual.toFixed(1), unit: 'm YTD', chip: 'Target R ' + savings.target + 'm', state: savings.actual >= savings.target ? 'good' : 'bad', note: 'Realised savings against budget' }),
kpiCard({ label: '6E ounces dispatched', value: nf(mtd('ounces')), unit: 'oz MTD', chip: 'Revenue driver', state: 'flat', note: `14 days to ${pbiSource.asOf}` }),
driverList('Value drivers', 'Actual against target', pbiSource.drivers),
chartVisual('ounces', 'Ounces dispatched', 'Revenue-bearing output against target', { showWaste: false, aria: 'Ounces dispatched', yFmt: v => nf(v) })
].join('');
}
function pageDataMgmt() {
const complete = pbiSource.dataManagement.reduce((s, d) => s + d.complete, 0) / pbiSource.dataManagement.length;
const onTime = pbiSource.dataManagement.filter(d => d.status === 'on').length;
const records = pbiSource.dataManagement.reduce((s, d) => s + d.records, 0);
return [
kpiCard({ label: 'Capture completeness', value: complete.toFixed(0), unit: '%', chip: 'Target 98%', state: complete >= 98 ? 'good' : 'bad', note: 'Average across departments, yesterday' }),
kpiCard({ label: 'Departments on time', value: onTime + ' of ' + pbiSource.dataManagement.length, chip: onTime === pbiSource.dataManagement.length ? 'All in' : 'Follow up needed', state: onTime === pbiSource.dataManagement.length ? 'good' : 'bad', note: 'Cut-off is 07:00 for the previous shift' }),
kpiCard({ label: 'Records captured', value: nf(records), unit: 'rows', chip: 'Yesterday', state: 'flat', note: 'Across all portal capture forms' }),
kpiCard({ label: 'Manual spreadsheets', value: 11, chip: '3 retired this sprint', state: 'good', note: 'Excel sources still feeding the report' }),
dataMgmtVisual('wide'),
driverList('Source migration progress', 'Excel sources moved to the platform', [
{ name: 'Mining daily capture', sub: 'Dataverse', actual: 100, target: 100, fmt: v => v + '%' },
{ name: 'Engineering breakdowns', sub: 'Dataverse', actual: 80, target: 100, fmt: v => v + '%' },
{ name: 'Plant metallurgical balance', sub: 'SQL staging', actual: 55, target: 100, fmt: v => v + '%' },
{ name: 'Finance cost ledger', sub: 'SAP extract', actual: 30, target: 100, fmt: v => v + '%' }
])
].join('');
}
function focusPanel() {
return `<div class="focus-panel" id="pbiFocusPanel"></div>`;
}
/* ---------- render ---------- */
function renderDashboard() {
readSlicers();
const canvas = document.getElementById('pbiCanvas');
if (!canvas) return;
const builders = { overview: pageOverview, production: pageProduction, safety: pageSafety, financial: pageFinancial, datamgmt: pageDataMgmt };
canvas.innerHTML = (builders[pbiPage] || pageOverview)();
const shaftText = document.querySelector('#slicerShaft option:checked').textContent;
const shiftText = document.querySelector('#slicerShift option:checked').textContent;
document.getElementById('pbiFilterSummary').textContent = `${shaftText} · ${shiftText} · data to ${pbiSource.asOf}`;
document.getElementById('pbiRefreshStamp').textContent = 'Last refreshed ' + new Date().toLocaleString('en-ZA', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
bindBars();
paintFocus();
}
function bindBars() {
const tip = document.getElementById('pbiTooltip');
document.querySelectorAll('#pbiCanvas .bar').forEach(bar => {
bar.addEventListener('mousemove', e => {
const label = bar.dataset.label;
const measure = bar.dataset.measure;
const cat = seriesFor(measure).cats.find(c => c.label === label);
const t = seriesFor(measure).target;
const unit = measure === 'tonnes' ? 't' : 'oz';
tip.innerHTML = `<b>${label}</b><br>${measure === 'tonnes' ? 'Reef' : 'Dispatched'}: ${nf(cat.value)} ${unit}` +
(measure === 'tonnes' ? `<br>Waste: ${nf(cat.waste)} t` : '') +
`<br>Target: ${nf(t)} ${unit}<br>Variance: ${((cat.value / t - 1) * 100).toFixed(1)}%`;
tip.classList.add('show');
tip.style.left = Math.min(e.clientX + 14, window.innerWidth - 240) + 'px';
tip.style.top = (e.clientY + 14) + 'px';
});
bar.addEventListener('mouseleave', () => tip.classList.remove('show'));
bar.addEventListener('click', () => {
pbiFocus = pbiFocus === bar.dataset.label ? null : bar.dataset.label;
renderDashboard();
});
});
}
function paintFocus() {
const panel = document.getElementById('pbiFocusPanel');
if (!panel) return;
if (!pbiFocus) { panel.classList.remove('show'); return; }
const t = seriesFor('tonnes'), o = seriesFor('ounces');
const tc = t.cats.find(c => c.label === pbiFocus);
const oc = o.cats.find(c => c.label === pbiFocus);
panel.innerHTML = `
<span class="focus-title">Cross-filter: ${pbiFocus}</span>
${tc ? `<span class="focus-metric">Reef tonnes<b>${nf(tc.value)} t</b></span>
<span class="focus-metric">Waste tonnes<b>${nf(tc.waste)} t</b></span>
<span class="focus-metric">Tonnes vs target<b>${((tc.value / t.target - 1) * 100).toFixed(1)}%</b></span>` : ''}
${oc ? `<span class="focus-metric">6E ounces<b>${nf(oc.value)} oz</b></span>
<span class="focus-metric">Ounces vs target<b>${((oc.value / o.target - 1) * 100).toFixed(1)}%</b></span>` : ''}
<button class="pbi-clear focus-close" onclick="pbiClearFocus()">Clear selection</button>`;
panel.classList.add('show');
}
function pbiClearFocus() { pbiFocus = null; renderDashboard(); }
function pbiSwitchPage(page, el) {
pbiPage = page;
document.querySelectorAll('.pbi-tab').forEach(t => t.classList.remove('active'));
el.classList.add('active');
renderDashboard();
}
function pbiResetFilters() {
document.getElementById('slicerPeriod').value = 'rolling';
document.getElementById('slicerShaft').value = 'all';
document.getElementById('slicerShift').value = 'all';
pbiFocus = null;
renderDashboard();
}
function pbiRefresh() { renderDashboard(); }
function pbiExport() {
alert('Export to PDF or PowerPoint\n\nIn production this calls the Power BI export API for the current page and filter selection.');
}
function pbiFullscreen() {
const el = document.getElementById('integratedDashboardView');
if (!document.fullscreenElement) { el.requestFullscreen && el.requestFullscreen(); }
else { document.exitFullscreen(); }
}
/* ---------- portal view switching ---------- */
/* HOME_REPORT (js/data-navigation.js), when it has a valid embedUrl, is the portal's front page */
function findHomeReport() {
return HOME_REPORT && isPowerBiEmbedUrl(HOME_REPORT.embedUrl) ? { app: HOME_REPORT } : null;
}
/* Size the landing report to fill the rest of the screen, so the page itself never scrolls */
function fitHomeReport() {
const view = document.getElementById('integratedDashboardView');
if (!view.classList.contains('active') || !view.classList.contains('has-home-report')) return;
const wrap = document.querySelector('#homeReport .report-frame-wrap');
const content = document.querySelector('.content');
const bottomGap = content ? parseFloat(getComputedStyle(content).paddingBottom) || 0 : 0;
const h = Math.floor(window.innerHeight - wrap.getBoundingClientRect().top - bottomGap - (content ? content.scrollTop : 0));
wrap.style.height = Math.max(h, 320) + 'px';
}
window.addEventListener('resize', () => requestAnimationFrame(fitHomeReport));
function showHomeDashboard() {
hideMiningFormView();
currentDepartment = null;
const view = document.getElementById('integratedDashboardView');
view.classList.add('active');
const home = findHomeReport();
view.classList.toggle('has-home-report', !!home);
if (home) {
const frame = document.getElementById('homeReportFrame');
if (frame.getAttribute('src') !== home.app.embedUrl) frame.src = home.app.embedUrl;
frame.title = home.app.name;
document.getElementById('homeReportOpenLink').href = isPowerBiEmbedUrl(home.app.reportUrl) ? home.app.reportUrl : home.app.embedUrl;
requestAnimationFrame(fitHomeReport);
}
document.getElementById('cardsContainer').style.display = 'none';
document.querySelector('.view-tabs').style.display = 'none';
document.querySelector('.content-header').style.display = 'none';
document.querySelector('.top-bar-right').style.display = 'none';
updatePageTitle('Operations home', home ? `${home.app.name} · Power BI` : PRESENTATION_MODE ? 'Power BI dashboards coming soon' : 'Integrated performance report · data to ' + pbiSource.asOf);
updateBreadcrumb(null);
document.querySelectorAll('#sidebarNav .nav-item').forEach(i => i.classList.remove('active'));
const homeNav = document.getElementById('navIntegratedDashboard');
if (homeNav) homeNav.classList.add('active');
if (!PRESENTATION_MODE && !home) renderDashboard();
}
function hideHomeDashboard() {
const view = document.getElementById('integratedDashboardView');
if (!view || !view.classList.contains('active')) return;
view.classList.remove('active');
document.getElementById('cardsContainer').style.display = '';
document.querySelector('.view-tabs').style.display = '';
document.querySelector('.content-header').style.display = '';
document.querySelector('.top-bar-right').style.display = '';
const home = document.getElementById('navIntegratedDashboard');
if (home) home.classList.remove('active');
}
