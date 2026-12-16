/* Departments, apps, sidebar, cards, breadcrumbs and view switching */
/* To link a dashboard to a published Power BI report, give it an `embedUrl`:
   in Power BI open the report, then File > Embed report > Website or portal, and paste the link
   (https://app.powerbi.com/reportEmbed?reportId=...). It then opens inside the portal, and it shows
   in presentation mode even when it is not in PRESENTATION_VISIBLE_APPS. Optionally add `reportUrl`
   (the report's normal Power BI address) for the "Open in Power BI" link. */
/* Power BI report shown on the landing page (TRP Integrated Dashboard) only.
   It is not listed under any department. Remove embedUrl to show the "coming soon" panel. */
const HOME_REPORT = {
name: 'TRP Integrated Dashboard',
// One-page landing report, "Website or portal" embed link (shared 10 Dec 2026).
// navContentPaneEnabled=false hides Power BI's page-tab bar; filterPaneEnabled=false hides the filter pane.
embedUrl: 'https://app.powerbi.com/reportEmbed?reportId=450a1677-ca94-4dfd-baa8-07b540058ee2&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c&navContentPaneEnabled=false&filterPaneEnabled=false'
};
const departments = [
{
id: '000',
name: 'Executive Management',
icon: '👔',
apps: [
{ id: 'exec-summary', name: 'Executive Summary Dashboard', type: 'dashboard', icon: '📊', description: 'High-level KPI overview for executive decision making' },
{ id: 'board-report', name: 'Board Performance Report', type: 'dashboard', icon: '📈', description: 'Quarterly board-level performance metrics' }
]
},
{
id: '100',
name: 'Mining',
icon: '⛏️',
apps: [
{
id: 'mining-production-report', name: 'TRP Production Report', type: 'dashboard', icon: '📌',
description: 'Mining production performance (Power BI)',
// Power BI "Website or portal" embed link (TRP Production Report, updated 9 Dec 2026)
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=fab243ca-dcf0-401c-9fc7-cdde56378c6c&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c'
},
{
id: 'mining-grade-report', name: 'Grade Report', type: 'dashboard', icon: '💎',
description: 'Mining grade results (Power BI)',
// Power BI "Website or portal" embed link
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=704954fe-971c-464e-9327-4eaae74eb67d&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c'
},
{ id: 'daily-loading', name: 'Daily Loading Performance', type: 'dashboard', icon: '📊', description: 'Real-time loading and extraction metrics' },
{ id: 'production-meeting', name: 'Daily Production Meeting', type: 'form', icon: '📝', description: 'Log daily production activities and incidents' },
{ id: 'maintenance-form', name: 'Engineering Maintenance Form', type: 'form', icon: '🔧', description: 'Report and track maintenance requirements' },
{ id: 'lhd-status', name: 'LHD Status Dashboard', type: 'dashboard', icon: '🚜', description: 'Load-haul-dump vehicle performance tracking' },
{ id: 'blast-capture', name: 'Daily Blast Capture Form', type: 'form', icon: '💣', description: 'Record blast data and outcomes' },
{ id: 'mining-shift-capture', name: 'Mining Shift Capture Form', type: 'form', icon: '⛏️', description: 'Capture daily shift production, tonnage and incident figures per operational date' }
]
},
{
id: '200',
name: 'Engineering',
icon: '⚙️',
apps: [
{
id: 'eng-machine-availability', name: 'TRP Machine Availability Report', type: 'dashboard', icon: '🚜',
description: 'Machine availability across TRP (Power BI)',
// Power BI "Website or portal" embed link (shared 16 Dec 2026)
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=e1df6029-ebc2-416d-a73b-173ae0b35eeb&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c'
},
{ id: 'equipment-health', name: 'Equipment Health Dashboard', type: 'dashboard', icon: '📊', description: 'Monitor equipment status and downtime' },
{ id: 'maintenance-log', name: 'Maintenance Log', type: 'form', icon: '📋', description: 'Log maintenance activities and repairs' },
{ id: 'capital-projects', name: 'Capital Projects Dashboard', type: 'dashboard', icon: '🏗️', description: 'Track capital project progress and spend' }
]
},
{
id: '300',
name: 'Metallurgical Plant',
icon: '🏭',
apps: [
{
id: 'plant-daily-report', name: 'Plant Daily Report', type: 'dashboard', icon: '🏭',
description: 'Daily plant performance (Power BI)',
// Power BI "Website or portal" embed link; navContentPaneEnabled=false hides the page-tab bar (one-page report)
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=d0dc6cfc-f9ba-4c0c-ac63-f77572ad48d8&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c&navContentPaneEnabled=false'
},
{
id: 'plant-lab-results', name: 'Plant Lab Results Dashboard', type: 'dashboard', icon: '🧪',
description: 'Plant laboratory assay results (Power BI)',
// Power BI "Website or portal" embed link
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=40a7f1c8-3c60-43e2-a146-93069c562978&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c'
},
{ id: 'plant-yield', name: 'Plant Yield Dashboard', type: 'dashboard', icon: '📊', description: 'Monitor processing efficiency and yield metrics' },
{ id: 'plant-log', name: 'Daily Plant Assays Log', type: 'form', icon: '🏭', description: 'Capture daily plant readings: 6HR PGM, Cr2O3 and TSP batch results per shift' }
]
},
{
id: '400',
name: 'Mineral Resource Management',
icon: '🗺️',
apps: [
{
id: 'mrm-grade-report', name: 'Grade Report', type: 'dashboard', icon: '💎',
description: 'Mining grade results (Power BI). Same report as Mining → Grade Report.',
// Same Power BI embed link as the Mining Grade Report
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=704954fe-971c-464e-9327-4eaae74eb67d&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c'
},
{ id: 'resource-dashboard', name: 'Mineral Resource Dashboard', type: 'dashboard', icon: '📊', description: 'Track resource depletion and reserves' },
{ id: 'survey-form', name: 'Survey Data Entry', type: 'form', icon: '📍', description: 'Submit geological survey findings' }
]
},
{
id: '500',
name: 'SHEQ',
icon: '🛡️',
apps: [
{
id: 'sheq-daily-injury-report', name: 'SHEQ Daily Injury Report', type: 'dashboard', icon: '📊',
description: 'Daily injury KPIs and trends (Power BI)',
embedUrl: 'https://app.powerbi.com/reportEmbed?reportId=f19d4e58-009a-48c5-bbf3-14fa78da2e62&groupId=0c72bad3-81a4-443a-a8b7-bbdb591283c0&autoAuth=true&ctid=501792e6-99e9-4735-a770-044ad30f1c75',
reportUrl: 'https://app.powerbi.com/groups/0c72bad3-81a4-443a-a8b7-bbdb591283c0/reports/f19d4e58-009a-48c5-bbf3-14fa78da2e62?ctid=501792e6-99e9-4735-a770-044ad30f1c75'
},
{ id: 'safety-dashboard', name: 'Safety Performance Dashboard', type: 'dashboard', icon: '📊', description: 'Safety incidents, trends and KPIs' },
{ id: 'sheq-injury-form', name: 'SHEQ Injury Form', type: 'form', icon: '🩹', description: 'Capture injury records: incident, injured person, location and record close-out' },
{ id: 'incident-report', name: 'Incident Report Form', type: 'form', icon: '⚠️', description: 'Report safety and health incidents' },
{ id: 'toolbox-talk', name: 'Toolbox Talk Log', type: 'form', icon: '💬', description: 'Record daily toolbox briefings' }
]
},
{
id: '600',
name: 'Finance & Administration',
icon: '💰',
apps: [
{ id: 'budget-dashboard', name: 'Budget vs Actuals Dashboard', type: 'dashboard', icon: '💹', description: 'Financial performance and budget tracking' },
{ id: 'capex-tracker', name: 'CAPEX Tracker', type: 'dashboard', icon: '📈', description: 'Capital expenditure tracking and reporting' },
{ id: 'expense-form', name: 'Expense Submission Form', type: 'form', icon: '💳', description: 'Submit and track expense claims' }
]
},
{
id: '700',
name: 'Human Resources',
icon: '👥',
apps: [
{
id: 'hr-manning-board', name: 'Manning Board', type: 'dashboard', icon: '👷',
description: 'Manning levels and workforce on site (Power BI)',
// Power BI "Website or portal" embed link (updated Manning Board, shared 16 Dec 2026)
embedUrl: 'https://app.fabric.microsoft.com/reportEmbed?reportId=c35ce0f8-4c7d-4df9-a994-02e251eaf1b5&autoAuth=true&ctid=d62437a7-7450-4d52-bda7-915e266c3a8c'
},
{ id: 'headcount-dashboard', name: 'Headcount Analysis', type: 'dashboard', icon: '📊', description: 'Employee count, structure and analytics' },
{ id: 'leave-form', name: 'Leave Application', type: 'form', icon: '🗓️', description: 'Apply for annual or special leave' },
{ id: 'performance-review', name: 'Performance Reviews', type: 'form', icon: '⭐', description: 'Submit and track performance reviews' }
]
}
];
let currentFilter = 'all';
let currentDepartment = null;
/* Presentation mode: the menu structure stays, but only the apps listed below are shown.
   All dashboards/forms stay defined in `departments` — set PRESENTATION_MODE to false to bring everything back. */
const PRESENTATION_MODE = true;
const PRESENTATION_VISIBLE_APPS = ['mining-shift-capture', 'sheq-injury-form', 'plant-log'];
function visibleApps(dept) {
return PRESENTATION_MODE ? dept.apps.filter(a => PRESENTATION_VISIBLE_APPS.includes(a.id) || a.embedUrl) : dept.apps;
}
// Initialize
document.addEventListener('DOMContentLoaded', () => {
if (PRESENTATION_MODE) document.body.classList.add('presentation-mode');
renderSidebar();
showHomeDashboard();
});
function renderSidebar() {
const nav = document.getElementById('sidebarNav');
nav.innerHTML = '';
// Landing report + full app catalogue sit above the department tree
[
{ id: 'navIntegratedDashboard', label: '📌 TRP Integrated Dashboard', action: () => showHomeDashboard() },
{ id: 'navAllApplications', label: '🗂️ All applications', action: () => renderAllApps() }
].forEach(entry => {
const section = document.createElement('div');
section.className = 'nav-section';
const item = document.createElement('div');
item.className = 'nav-item parent';
item.id = entry.id;
item.innerHTML = `<span>${entry.label}</span>`;
item.onclick = () => { entry.action(); setActiveNav(item); };
section.appendChild(item);
section.appendChild(Object.assign(document.createElement('div'), { className: 'nav-submenu' }));
nav.appendChild(section);
});
departments.forEach(dept => {
// Department section
const section = document.createElement('div');
section.className = 'nav-section';
// Department item
const deptItem = document.createElement('div');
deptItem.className = 'nav-item parent';
deptItem.id = `navDept-${dept.id}`;
deptItem.onclick = () => openDepartment(dept);
deptItem.innerHTML = `
<span>${dept.icon} ${dept.name}</span>
<span class="nav-toggle">▼</span>
`;
// Submenu
const submenu = document.createElement('div');
submenu.className = 'nav-submenu';
submenu.id = `dept-${dept.id}`;
const sidebarApps = visibleApps(dept);
if (sidebarApps.length === 0) {
const soon = document.createElement('div');
soon.className = 'nav-item coming-soon';
soon.innerHTML = '<span>Coming soon</span>';
submenu.appendChild(soon);
}
sidebarApps.forEach(app => {
const appItem = document.createElement('div');
appItem.className = 'nav-item';
appItem.innerHTML = `
<span>${app.icon} ${app.name}</span>
`;
// Open the report or form straight from the menu
appItem.onclick = () => {
currentDepartment = dept;
openApp(app, dept);
setActiveNav(appItem);
};
submenu.appendChild(appItem);
});
section.appendChild(deptItem);
section.appendChild(submenu);
nav.appendChild(section);
});
}
/* Clicking a department opens its menu and shows the list of its reports and forms.
   Clicking it again while its list is showing folds the menu away. */
function openDepartment(dept) {
const submenu = document.getElementById(`dept-${dept.id}`);
const deptItem = document.getElementById(`navDept-${dept.id}`);
const cards = document.getElementById('cardsContainer');
const showingList = currentDepartment === dept && cards.style.display !== 'none'
&& !document.getElementById('integratedDashboardView').classList.contains('active');
if (showingList && submenu.classList.contains('open')) { toggleDept(dept.id, deptItem); return; }
if (!submenu.classList.contains('open')) toggleDept(dept.id, deptItem);
currentDepartment = dept;
renderDepartmentApps(dept);
updateBreadcrumb(dept);
setActiveNav(deptItem);
}
function setActiveNav(item) {
document.querySelectorAll('#sidebarNav .nav-item').forEach(i => i.classList.remove('active'));
if (item) item.classList.add('active');
}
function toggleDept(deptId, element) {
const submenu = document.getElementById(`dept-${deptId}`);
submenu.classList.toggle('open');
const toggle = element.querySelector('.nav-toggle');
toggle.classList.toggle('open');
}
function hideMiningFormView() {
hideReportView();
hideSheqView();
hidePlantView();
const view = document.getElementById('miningShiftCaptureView');
if (view && view.classList.contains('active')) {
view.classList.remove('active');
document.getElementById('cardsContainer').style.display = '';
document.querySelector('.view-tabs').style.display = '';
}
}
function renderAllApps() {
hideMiningFormView();
hideHomeDashboard();
currentDepartment = null;
updatePageTitle('All Applications', PRESENTATION_MODE ? 'View all available applications' : 'View all available dashboards and data entry applications');
updateBreadcrumb(null);
const container = document.getElementById('cardsContainer');
container.innerHTML = '';
departments.forEach(dept => {
visibleApps(dept).forEach(app => {
if (currentFilter === 'all' || currentFilter === app.type) {
container.appendChild(createAppCard(app, dept));
}
});
});
}
function renderDepartmentApps(dept) {
hideMiningFormView();
hideHomeDashboard();
updatePageTitle(
`${dept.icon} ${dept.name}`,
(() => { const n = visibleApps(dept).length; return n === 0 ? 'Coming soon' : `${n} application${n === 1 ? '' : 's'} available`; })()
);
const container = document.getElementById('cardsContainer');
container.innerHTML = '';
const filtered = visibleApps(dept).filter(app =>
currentFilter === 'all' || currentFilter === app.type
);
if (filtered.length === 0) {
container.innerHTML = PRESENTATION_MODE ? `
<div style="grid-column: 1/-1;">
<div class="empty-state">
<div class="empty-state-icon">🚧</div>
<div class="empty-state-title">Coming soon</div>
<div class="empty-state-text">Applications for this department will be added at a later stage.</div>
</div>
</div>
` : `
<div style="grid-column: 1/-1;">
<div class="empty-state">
<div class="empty-state-icon">🔍</div>
<div class="empty-state-title">No Applications Found</div>
<div class="empty-state-text">No ${currentFilter !== 'all' ? currentFilter + 's' : 'applications'} available in this department</div>
</div>
</div>
`;
return;
}
filtered.forEach(app => {
container.appendChild(createAppCard(app, dept));
});
}
function createAppCard(app, dept) {
const card = document.createElement('div');
card.className = `card ${app.type}`;
card.onclick = () => openApp(app, dept);
const badge = app.type === 'dashboard'
? '<span class="card-badge badge-dashboard">📊 Dashboard</span>'
: '<span class="card-badge badge-form">📋 Form</span>';
card.innerHTML = `
${badge}
<div class="card-icon">${app.icon}</div>
<h3 class="card-title">${app.name}</h3>
<p class="card-description">${app.description}</p>
<div class="card-meta">
<div class="card-owner">
<div class="card-owner-avatar">${dept.name.charAt(0)}</div>
<span>${dept.name}</span>
</div>
</div>
<button class="card-action-btn ${app.type === 'form' ? 'secondary' : ''}">
${app.type === 'form' ? 'Open Form' : 'View Dashboard'} →
</button>
`;
return card;
}
function filterCards(filter) {
currentFilter = filter;
// Update button states
document.querySelectorAll('.filter-btn').forEach(btn => {
btn.classList.remove('active');
});
event.target.classList.add('active');
// Re-render
if (currentDepartment) {
renderDepartmentApps(currentDepartment);
} else {
renderAllApps();
}
}
function openApp(app, dept) {
if (app.id === 'mining-shift-capture') {
openMiningForm(dept);
return;
}
if (app.id === 'sheq-injury-form') {
openSheqForm(dept);
return;
}
if (app.id === 'plant-log') {
openPlantForm(dept);
return;
}
if (app.embedUrl) {
openReport(app, dept);
return;
}
alert(`${app.name}\n\nThis ${app.type === 'form' ? 'form' : 'Power BI report'} has not been linked to the portal yet.`);
}
function updatePageTitle(title, subtitle) {
document.getElementById('pageTitle').textContent = title;
document.getElementById('pageSubtitle').textContent = subtitle;
document.getElementById('contentTitle').textContent = title;
document.getElementById('contentDescription').textContent = subtitle;
}
function updateBreadcrumb(dept) {
const bc = document.getElementById('breadcrumb');
bc.innerHTML = '';
const homeLink = document.createElement('span');
homeLink.className = currentDepartment ? '' : 'active';
homeLink.textContent = '🏠 Home';
homeLink.style.cursor = 'pointer';
homeLink.onclick = () => showHomeDashboard();
bc.appendChild(homeLink);
if (dept) {
const sep = document.createElement('span');
sep.textContent = '/';
bc.appendChild(sep);
const deptLink = document.createElement('span');
deptLink.className = 'active';
deptLink.textContent = `${dept.icon} ${dept.name}`;
bc.appendChild(deptLink);
}
}
function switchView(view, e) {
document.querySelectorAll('.view-tab').forEach(tab => tab.classList.remove('active'));
e.target.classList.add('active');
// Grid vs list view can be implemented with CSS or state
const container = document.getElementById('cardsContainer');
if (view === 'list') {
container.style.gridTemplateColumns = '1fr';
} else {
container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
}
}
// Sidebar search
document.getElementById('sidebarSearch').addEventListener('input', (e) => {
const term = e.target.value.toLowerCase();
document.querySelectorAll('.nav-item.parent').forEach(item => {
const text = item.textContent.toLowerCase();
const submenu = item.nextElementSibling;
if (text.includes(term)) {
item.style.display = '';
submenu.style.display = '';
} else {
item.style.display = 'none';
submenu.style.display = 'none';
}
});
});
