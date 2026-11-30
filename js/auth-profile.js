/* Signed-in user for the sidebar profile.
   Azure Static Web Apps signs people in with Microsoft Entra ID (see staticwebapp.config.json)
   and describes the current user at /.auth/me. Opened from disk, there is no sign-in, so the
   profile shows "Local preview" instead. */
let currentUser = null;

function nameFromEmail(email) {
const local = String(email || '').split('@')[0];
return local.split(/[._-]+/).filter(Boolean)
.map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join(' ');
}

function initialsOf(name) {
const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
if (parts.length === 0) return '?';
const first = parts[0].charAt(0);
const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
return (first + last).toUpperCase();
}

/* Turns the /.auth/me client principal into { name, email, roles }. */
function userFromPrincipal(p) {
const claims = Array.isArray(p.claims) ? p.claims : [];
const claim = typ => { const c = claims.find(c => c.typ === typ); return c && c.val ? c.val : ''; };
const email = p.userDetails || claim('preferred_username') || '';
const given = claim('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname');
const surname = claim('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname');
const name = claim('name') || [given, surname].filter(Boolean).join(' ') || nameFromEmail(email) || 'Signed in';
const roles = (p.userRoles || []).filter(r => r !== 'anonymous' && r !== 'authenticated');
return { name, email, roles };
}

function renderProfile(user, fallbackLabel) {
const footer = document.querySelector('.sidebar-footer');
if (!footer) return;
const avatar = footer.querySelector('.user-avatar');
const nameEl = footer.querySelector('.user-name');
const roleEl = footer.querySelector('.user-role');
const btn = footer.querySelector('.logout-btn');
if (user) {
avatar.textContent = initialsOf(user.name);
nameEl.textContent = user.name;
nameEl.title = user.name;
// Show a portal role once roles are assigned (see the roadmap); until then, the email
const roleLabel = user.roles.length ? user.roles.map(r => r.replace(/[-_]/g, ' ')).join(', ') : user.email;
roleEl.textContent = roleLabel;
roleEl.title = user.email;
btn.textContent = '🚪';
btn.title = 'Sign out';
btn.setAttribute('aria-label', 'Sign out');
btn.onclick = () => { window.location.href = '/.auth/logout?post_logout_redirect_uri=/'; };
} else {
avatar.textContent = '?';
nameEl.textContent = fallbackLabel;
nameEl.title = '';
roleEl.textContent = 'Not signed in';
roleEl.title = '';
const local = location.protocol === 'file:';
btn.textContent = local ? '' : '🔑';
btn.style.display = local ? 'none' : '';
btn.title = 'Sign in';
btn.setAttribute('aria-label', 'Sign in');
btn.onclick = () => { window.location.href = '/.auth/login/aad?post_login_redirect_uri=/'; };
}
}

async function loadCurrentUser() {
if (location.protocol === 'file:') { renderProfile(null, 'Local preview'); return; }
try {
const res = await fetch('/.auth/me', { cache: 'no-store' });
if (!res.ok) throw new Error('HTTP ' + res.status);
const data = await res.json();
const principal = data && data.clientPrincipal;
currentUser = principal ? userFromPrincipal(principal) : null;
renderProfile(currentUser, 'Guest');
} catch (e) {
// Served without Static Web Apps auth (e.g. a plain local web server)
renderProfile(null, 'Local preview');
}
}

document.addEventListener('DOMContentLoaded', loadCurrentUser);
