/* Power BI report viewer: opens an app's `embedUrl` (a Power BI "Website or portal" embed link)
   inside the portal. Power BI checks the viewer's own Microsoft sign-in and report permissions. */
function isPowerBiEmbedUrl(url) {
try {
const u = new URL(url);
return u.protocol === 'https:' && /(^|\.)(powerbi\.com|fabric\.microsoft\.com)$/i.test(u.hostname);
} catch (e) { return false; }
}

function openReport(app, dept) {
if (!isPowerBiEmbedUrl(app.embedUrl)) {
alert(`${app.name}\n\nThis report's link is not a Power BI embed link (https://app.powerbi.com/...).`);
return;
}
hideHomeDashboard();
hideMiningFormView();
currentDepartment = dept;
updateBreadcrumb(dept);
updatePageTitle(`${app.icon} ${app.name}`, app.description);
document.getElementById('cardsContainer').style.display = 'none';
document.querySelector('.view-tabs').style.display = 'none';
document.getElementById('reportBackBtn').textContent = '← Back to ' + dept.name;
document.getElementById('reportOpenLink').href = isPowerBiEmbedUrl(app.reportUrl) ? app.reportUrl : app.embedUrl;
const frame = document.getElementById('reportFrame');
frame.title = app.name;
frame.src = app.embedUrl;
document.getElementById('reportView').classList.add('active');
}

function hideReportView() {
const view = document.getElementById('reportView');
if (view && view.classList.contains('active')) {
view.classList.remove('active');
// Unload the report so it stops using memory and refreshing in the background
document.getElementById('reportFrame').src = 'about:blank';
document.getElementById('cardsContainer').style.display = '';
document.querySelector('.view-tabs').style.display = '';
}
}

function closeReport() {
hideReportView();
if (currentDepartment) { renderDepartmentApps(currentDepartment); updateBreadcrumb(currentDepartment); }
else renderAllApps();
}
