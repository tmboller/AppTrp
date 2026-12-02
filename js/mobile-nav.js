/* Phone and tablet menu: on narrow screens the sidebar is hidden and slides in from the
   ☰ button in the top bar. Picking a page closes it again; tapping a department only
   expands or collapses that department. */
const MOBILE_NAV_QUERY = window.matchMedia('(max-width: 768px)');

function setSidebarOpen(open) {
const sidebar = document.getElementById('sidebar');
const toggle = document.getElementById('menuToggle');
sidebar.classList.toggle('open', open);
document.body.classList.toggle('sidebar-open', open);
toggle.setAttribute('aria-expanded', String(open));
toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

document.addEventListener('DOMContentLoaded', () => {
document.getElementById('menuToggle').addEventListener('click', () => {
setSidebarOpen(!document.getElementById('sidebar').classList.contains('open'));
});
document.getElementById('sidebarBackdrop').addEventListener('click', () => setSidebarOpen(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setSidebarOpen(false); });
// Close after choosing a page (not after expanding a department)
document.getElementById('sidebarNav').addEventListener('click', e => {
if (!MOBILE_NAV_QUERY.matches) return;
const item = e.target.closest('.nav-item');
if (!item || item.classList.contains('coming-soon')) return;
const opensPage = !item.classList.contains('parent') || item.id === 'navIntegratedDashboard' || item.id === 'navAllApplications';
if (opensPage) { setSidebarOpen(false); window.scrollTo(0, 0); }
});
// Leaving phone width (e.g. rotating a tablet) resets the menu
MOBILE_NAV_QUERY.addEventListener('change', () => setSidebarOpen(false));
});
