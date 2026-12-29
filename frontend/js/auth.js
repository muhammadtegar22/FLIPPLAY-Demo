/**
 * Mengatur tampilan navigasi berdasarkan status login dan role pengguna.
 */
function renderNavigation() {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    const userDataRaw = localStorage.getItem('userData');
    let user = null;

    try {
        user = userDataRaw ? JSON.parse(userDataRaw) : null;
    } catch {
        user = null;
    }

    const creatorMenu = document.querySelector('#creator-studio-menu');
    const loginLink = document.querySelector('#nav-login');
    const registerLink = document.querySelector('#nav-register');
    const logoutBtn = document.querySelector('#nav-logout');
    const userBadge = document.querySelector('#nav-user-badge');
    const collectionBtn = document.querySelector('#nav-collection-btn');
    const linksBtn = document.querySelector('#nav-links-btn');

    if (token && user) {
        if (loginLink) loginLink.classList.add('hidden');
        if (registerLink) registerLink.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        if (collectionBtn) collectionBtn.classList.remove('hidden');
        if (linksBtn) linksBtn.classList.remove('hidden');
        if (userBadge) {
            userBadge.textContent = `${user.name} (${role})`;
            userBadge.classList.remove('hidden');
        }

        // Menu Creator Studio hanya tampil untuk role 'creator'
        if (creatorMenu) {
            if (role === 'creator') {
                creatorMenu.classList.remove('hidden');
            } else {
                creatorMenu.classList.add('hidden');
            }
        }
    } else {
        if (loginLink) loginLink.classList.remove('hidden');
        if (registerLink) registerLink.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
        if (collectionBtn) collectionBtn.classList.add('hidden');
        if (linksBtn) linksBtn.classList.add('hidden');
        if (userBadge) userBadge.classList.add('hidden');
        if (creatorMenu) creatorMenu.classList.add('hidden');
    }
}

/**
 * Proses logout: memanggil endpoint logout lalu menghapus token di localStorage.
 */
async function logout() {
    try {
        await apiFetch('/auth/logout', { method: 'POST' });
    } catch (error) {
        console.warn('Logout warning:', error.message);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userData');
        window.location.href = 'login.html';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderNavigation();

    const logoutBtn = document.querySelector('#nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});
