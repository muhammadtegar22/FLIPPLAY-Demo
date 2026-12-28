let currentPage = 1;
let currentSearch = '';
let currentType = '';
let currentGenre = '';
let showingCollection = false;

async function getMedia(page = 1) {
    currentPage = page;
    showingCollection = false;

    const listEl = document.querySelector('#media-list');
    const statusEl = document.querySelector('#status-message');
    const paginationEl = document.querySelector('#pagination');
    const sectionTitleEl = document.querySelector('#section-title');

    if (sectionTitleEl) sectionTitleEl.textContent = 'Katalog Media FlipPlay';
    statusEl.textContent = 'Memuat data media...';
    statusEl.className = 'text-sm text-indigo-300 mb-4';
    listEl.innerHTML = '';
    paginationEl.innerHTML = '';

    try {
        const params = new URLSearchParams({ page });
        if (currentSearch) params.append('search', currentSearch);
        if (currentType) params.append('type', currentType);
        if (currentGenre) params.append('genre', currentGenre);

        const result = await apiFetch(`/media?${params.toString()}`);
        statusEl.textContent = '';

        const items = result.data || [];
        if (items.length === 0) {
            listEl.innerHTML = '<p class="text-slate-400 col-span-full text-center py-8">Belum ada media yang sesuai.</p>';
            return;
        }

        const isLoggedIn = Boolean(localStorage.getItem('token'));

        listEl.innerHTML = items.map((media) => `
            <article class="bg-slate-800/80 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg">
                <div class="h-48 bg-slate-900 flex items-center justify-center overflow-hidden">
                    ${media.file_url
                        ? `<img src="${escapeHTML(media.file_url)}" alt="${escapeHTML(media.title)}" class="w-full h-full object-cover">`
                        : `<span class="text-slate-500 text-sm">No Cover Image</span>`
                    }
                </div>
                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-1">
                            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">${escapeHTML(media.type)}</span>
                            <span class="text-xs text-slate-400">${escapeHTML(media.release_year)}</span>
                        </div>
                        <h3 class="text-lg font-bold text-white">${escapeHTML(media.title)}</h3>
                        <p class="text-xs text-amber-300 mb-2">${escapeHTML(media.genre)}</p>
                        <p class="text-sm text-slate-300 line-clamp-3">${escapeHTML(media.description || 'Tidak ada deskripsi.')}</p>
                    </div>
                    <div class="pt-2 border-t border-slate-700/70 flex items-center justify-between text-xs text-slate-400">
                        <span>${media.episodes ? `${escapeHTML(media.episodes)} Eps` : media.volumes ? `${escapeHTML(media.volumes)} Vol` : '-'}</span>
                        ${isLoggedIn
                            ? `<button onclick="addToCollection(${Number(media.id)})" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition">+ Koleksi</button>`
                            : `<span class="text-slate-500">Login untuk koleksi</span>`
                        }
                    </div>
                </div>
            </article>
        `).join('');

        if (result.meta) {
            renderPagination(result.meta);
        }
    } catch (error) {
        statusEl.textContent = `Gagal memuat data: ${error.message}`;
        statusEl.className = 'text-sm text-rose-400 mb-4';
    }
}

function renderPagination(meta) {
    const paginationEl = document.querySelector('#pagination');
    paginationEl.innerHTML = '';

    if (meta.current_page > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.textContent = 'Sebelumnya';
        prevBtn.className = 'px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm';
        prevBtn.addEventListener('click', () => getMedia(meta.current_page - 1));
        paginationEl.appendChild(prevBtn);
    }

    const pageInfo = document.createElement('span');
    pageInfo.textContent = `Halaman ${meta.current_page} dari ${meta.last_page}`;
    pageInfo.className = 'text-sm text-slate-400 px-2';
    paginationEl.appendChild(pageInfo);

    if (meta.current_page < meta.last_page) {
        const nextBtn = document.createElement('button');
        nextBtn.textContent = 'Berikutnya';
        nextBtn.className = 'px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm';
        nextBtn.addEventListener('click', () => getMedia(meta.current_page + 1));
        paginationEl.appendChild(nextBtn);
    }
}

async function addToCollection(mediaId) {
    const userDataRaw = localStorage.getItem('userData');
    const user = userDataRaw ? JSON.parse(userDataRaw) : null;
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const result = await apiFetch(`/users/${user.id}/collection/${mediaId}`, {
            method: 'POST',
        });
        alert(result.message || 'Media berhasil ditambahkan ke koleksi.');
    } catch (error) {
        alert(error.message || 'Gagal menambahkan ke koleksi.');
    }
}

async function removeFromCollection(mediaId) {
    const userDataRaw = localStorage.getItem('userData');
    const user = userDataRaw ? JSON.parse(userDataRaw) : null;
    if (!user) return;

    if (!confirm('Hapus media ini dari koleksi kamu?')) return;

    try {
        const result = await apiFetch(`/users/${user.id}/collection/${mediaId}`, {
            method: 'DELETE',
        });
        alert(result.message || 'Media dihapus dari koleksi.');
        showMyCollection();
    } catch (error) {
        alert(error.message || 'Gagal menghapus dari koleksi.');
    }
}

async function showMyCollection() {
    const userDataRaw = localStorage.getItem('userData');
    const user = userDataRaw ? JSON.parse(userDataRaw) : null;
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    showingCollection = true;
    const listEl = document.querySelector('#media-list');
    const statusEl = document.querySelector('#status-message');
    const paginationEl = document.querySelector('#pagination');
    const sectionTitleEl = document.querySelector('#section-title');

    sectionTitleEl.textContent = 'Koleksi Media Saya';
    statusEl.textContent = 'Memuat koleksi...';
    statusEl.className = 'text-sm text-indigo-300 mb-4';
    listEl.innerHTML = '';
    paginationEl.innerHTML = '';

    try {
        const result = await apiFetch(`/users/${user.id}/collection`);
        statusEl.textContent = '';

        const items = result.data?.media || [];
        if (items.length === 0) {
            listEl.innerHTML = '<p class="text-slate-400 col-span-full text-center py-8">Koleksi kamu masih kosong.</p>';
            return;
        }

        listEl.innerHTML = items.map((media) => `
            <article class="bg-slate-800/80 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg">
                <div class="h-48 bg-slate-900 flex items-center justify-center overflow-hidden">
                    ${media.file_url
                        ? `<img src="${escapeHTML(media.file_url)}" alt="${escapeHTML(media.title)}" class="w-full h-full object-cover">`
                        : `<span class="text-slate-500 text-sm">No Cover Image</span>`
                    }
                </div>
                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                        <span class="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">${escapeHTML(media.type)}</span>
                        <h3 class="text-lg font-bold text-white mt-1">${escapeHTML(media.title)}</h3>
                        <p class="text-xs text-amber-300">${escapeHTML(media.genre)} • ${escapeHTML(media.release_year)}</p>
                    </div>
                    <button onclick="removeFromCollection(${Number(media.id)})" class="w-full px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition">
                        Hapus dari Koleksi
                    </button>
                </div>
            </article>
        `).join('');
    } catch (error) {
        statusEl.textContent = `Gagal memuat koleksi: ${error.message}`;
        statusEl.className = 'text-sm text-rose-400 mb-4';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('#search-input');
    const typeFilter = document.querySelector('#type-filter');
    const genreFilter = document.querySelector('#genre-filter');
    const collectionBtn = document.querySelector('#nav-collection-btn');
    const catalogBtn = document.querySelector('#nav-catalog-btn');

    let searchTimeout;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentSearch = e.target.value.trim();
                getMedia(1);
            }, 300);
        });
    }

    if (typeFilter) {
        typeFilter.addEventListener('change', (e) => {
            currentType = e.target.value;
            getMedia(1);
        });
    }

    if (genreFilter) {
        genreFilter.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentGenre = e.target.value.trim();
                getMedia(1);
            }, 300);
        });
    }

    if (collectionBtn) {
        collectionBtn.addEventListener('click', showMyCollection);
    }

    if (catalogBtn) {
        catalogBtn.addEventListener('click', () => getMedia(1));
    }

    getMedia(1);
});
