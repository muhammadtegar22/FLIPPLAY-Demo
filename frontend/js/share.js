document.addEventListener('DOMContentLoaded', async () => {
    const statusEl = document.querySelector('#share-status');
    const contentEl = document.querySelector('#share-content');

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
        statusEl.textContent = 'Token tautan tidak ditemukan pada URL.';
        statusEl.className = 'text-sm text-rose-400 text-center';
        return;
    }

    try {
        // Endpoint publik: tidak memerlukan autentikasi
        const response = await fetch(`${API_BASE_URL}/share-links/${encodeURIComponent(token)}`, {
            headers: { Accept: 'application/json' },
        });

        const result = await response.json().catch(() => null);

        if (!response.ok) {
            statusEl.textContent = result?.message || 'Tautan tidak valid atau sudah tidak tersedia.';
            statusEl.className = 'text-base font-medium text-rose-400 text-center py-6';
            contentEl.innerHTML = '';
            contentEl.classList.add('hidden');
            return;
        }

        const media = result.data || result;
        statusEl.classList.add('hidden');
        contentEl.classList.remove('hidden');

        contentEl.innerHTML = `
            <div class="flex flex-col md:flex-row gap-6 items-start">
                <div class="w-full md:w-56 h-72 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center shrink-0">
                    ${media.file_url
                        ? `<img src="${escapeHTML(media.file_url)}" alt="${escapeHTML(media.title)}" class="w-full h-full object-cover">`
                        : `<span class="text-slate-500 text-sm">No Cover Image</span>`
                    }
                </div>
                <div class="flex-1 space-y-3">
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-semibold px-2.5 py-1 rounded bg-indigo-500/20 text-indigo-300">${escapeHTML(media.type)}</span>
                        <span class="text-xs text-slate-400">${escapeHTML(media.release_year)}</span>
                    </div>
                    <h1 class="text-2xl md:text-3xl font-bold text-white">${escapeHTML(media.title)}</h1>
                    <p class="text-sm text-amber-300 font-medium">${escapeHTML(media.genre)}</p>
                    <p class="text-sm text-slate-300 leading-relaxed">${escapeHTML(media.description || 'Tidak ada deskripsi.')}</p>
                    <div class="pt-2 text-xs text-slate-400">
                        ${media.episodes ? `<span>Total Episode: ${escapeHTML(media.episodes)}</span>` : ''}
                        ${media.volumes ? `<span>Total Volume: ${escapeHTML(media.volumes)}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        statusEl.textContent = 'Gagal terhubung ke server API.';
        statusEl.className = 'text-sm text-rose-400 text-center';
    }
});
