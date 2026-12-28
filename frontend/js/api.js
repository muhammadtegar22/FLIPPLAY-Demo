// Konfigurasi Base URL API secara terpusat
const API_BASE_URL = 'http://127.0.0.1:8000/api';

/**
 * Sanitasi teks sebelum dimasukkan ke innerHTML untuk mencegah XSS.
 */
function escapeHTML(text) {
    if (text === null || text === undefined) return '';
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
}

/**
 * Penanganan global ketika token kedaluwarsa atau tidak valid (401).
 */
function handleExpiredSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    alert('Sesi kamu telah berakhir, silakan login kembali.');
    window.location.href = 'login.html';
}

/**
 * Fungsi fetch terpusat untuk seluruh request ke Laravel REST API.
 */
async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        Accept: 'application/json',
        ...options.headers,
    };

    if (!(options.body instanceof FormData) && options.body) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        handleExpiredSession();
        throw new Error('Sesi berakhir, silakan login ulang.');
    }

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const error = new Error(errorBody?.message || `Terjadi kesalahan pada server (${response.status})`);
        error.status = response.status;
        error.body = errorBody;
        throw error;
    }

    if (response.status === 204) return null;

    return response.json();
}

/**
 * Menampilkan pesan error validasi 422 per field pada form.
 */
function showFieldErrors(form, errors = {}) {
    Object.entries(errors).forEach(([field, messages]) => {
        const errorEl = form.querySelector(`#error-${field}`);
        if (errorEl) {
            errorEl.textContent = Array.isArray(messages) ? messages[0] : messages;
        }
    });
}

/**
 * Membersihkan seluruh pesan error validasi pada form.
 */
function clearFieldErrors(form) {
    form.querySelectorAll('[id^="error-"]').forEach((el) => {
        el.textContent = '';
    });
}
