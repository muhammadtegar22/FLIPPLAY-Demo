// Route guard: hanya role 'creator' yang boleh mengakses halaman Creator Studio
(function enforceCreatorGuard() {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');

    if (!token || role !== 'creator') {
        alert('Akses ditolak. Halaman ini khusus untuk Creator.');
        window.location.href = 'login.html';
    }
})();

let editingMediaId = null;

async function loadCreatorMedia() {
    const tableBody = document.querySelector('#creator-media-list');
    const statusEl = document.querySelector('#creator-status');

    statusEl.textContent = 'Memuat daftar konten...';
    statusEl.className = 'text-sm text-indigo-300 mb-3';

    try {
        const result = await apiFetch('/media?page=1');
        statusEl.textContent = '';

        const items = result.data || [];
        if (items.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-slate-400">Belum ada konten media.</td></tr>';
            return;
        }

        tableBody.innerHTML = items.map((media) => `
            <tr class="border-b border-slate-700/60 hover:bg-slate-800/40">
                <td class="py-3 px-4">
                    ${media.file_url
                        ? `<img src="${escapeHTML(media.file_url)}" alt="${escapeHTML(media.title)}" class="w-14 h-14 object-cover rounded-lg border border-slate-700">`
                        : `<div class="w-14 h-14 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] text-slate-500">No Img</div>`
                    }
                </td>
                <td class="py-3 px-4 font-medium text-white">${escapeHTML(media.title)}</td>
                <td class="py-3 px-4 text-slate-300">${escapeHTML(media.type)}</td>
                <td class="py-3 px-4 text-slate-300">${escapeHTML(media.genre)} (${escapeHTML(media.release_year)})</td>
                <td class="py-3 px-4 text-right space-x-2">
                    <button onclick='startEdit(${JSON.stringify(media).replace(/'/g, "&#39;")})' class="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold">Edit</button>
                    <button onclick="deleteMedia(${Number(media.id)})" class="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold">Hapus</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        statusEl.textContent = `Gagal memuat konten: ${error.message}`;
        statusEl.className = 'text-sm text-rose-400 mb-3';
    }
}

function startEdit(media) {
    editingMediaId = media.id;
    const form = document.querySelector('#media-form');
    clearFieldErrors(form);

    document.querySelector('#form-title').textContent = `Edit Konten: ${media.title}`;
    document.querySelector('#submit-btn').textContent = 'Update Konten';
    document.querySelector('#cancel-edit-btn').classList.remove('hidden');

    form.querySelector('[name="title"]').value = media.title || '';
    form.querySelector('[name="type"]').value = media.type || 'Anime';
    form.querySelector('[name="genre"]').value = media.genre || '';
    form.querySelector('[name="release_year"]').value = media.release_year || '';
    form.querySelector('[name="episodes"]').value = media.episodes || '';
    form.querySelector('[name="volumes"]').value = media.volumes || '';
    form.querySelector('[name="description"]').value = media.description || '';
    form.querySelector('[name="file_path"]').value = '';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetFormMode() {
    editingMediaId = null;
    const form = document.querySelector('#media-form');
    form.reset();
    clearFieldErrors(form);
    document.querySelector('#form-title').textContent = 'Tambah Konten Baru';
    document.querySelector('#submit-btn').textContent = 'Simpan Konten';
    document.querySelector('#cancel-edit-btn').classList.add('hidden');
}

async function handleMediaSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const submitBtn = document.querySelector('#submit-btn');
    const feedbackEl = document.querySelector('#form-feedback');

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Menyimpan...';
    feedbackEl.textContent = '';
    clearFieldErrors(form);

    try {
        const formData = new FormData(form);

        // Hapus file_path jika kosong agar tidak gagal validasi saat update
        const fileInput = form.querySelector('[name="file_path"]');
        if (!fileInput.files || fileInput.files.length === 0) {
            formData.delete('file_path');
        }

        if (editingMediaId) {
            formData.append('_method', 'PATCH');
            await apiFetch(`/media/${editingMediaId}`, {
                method: 'POST',
                body: formData,
            });
            feedbackEl.textContent = 'Konten berhasil diperbarui!';
            feedbackEl.className = 'text-sm text-emerald-400 mt-2';
        } else {
            await apiFetch('/media', {
                method: 'POST',
                body: formData,
            });
            feedbackEl.textContent = 'Konten berhasil ditambahkan!';
            feedbackEl.className = 'text-sm text-emerald-400 mt-2';
        }

        resetFormMode();
        await loadCreatorMedia();
    } catch (error) {
        if (error.status === 422 && error.body?.errors) {
            showFieldErrors(form, error.body.errors);
        } else if (error.status === 403) {
            feedbackEl.textContent = 'Akses ditolak (403): Hanya Creator yang diizinkan.';
            feedbackEl.className = 'text-sm text-rose-400 mt-2';
        } else {
            feedbackEl.textContent = `Gagal menyimpan: ${error.message}`;
            feedbackEl.className = 'text-sm text-rose-400 mt-2';
        }
    } finally {
        submitBtn.disabled = false;
        if (editingMediaId) {
            submitBtn.textContent = 'Update Konten';
        } else {
            submitBtn.textContent = originalText === 'Menyimpan...' ? 'Simpan Konten' : originalText;
        }
    }
}

async function deleteMedia(mediaId) {
    if (!confirm('Yakin ingin menghapus konten ini? Tindakan tidak dapat dibatalkan.')) {
        return;
    }

    try {
        await apiFetch(`/media/${mediaId}`, { method: 'DELETE' });
        await loadCreatorMedia();
    } catch (error) {
        if (error.status === 403) {
            alert('Kamu tidak punya akses untuk menghapus konten ini (403).');
        } else if (error.status === 404) {
            alert('Konten tidak ditemukan (404).');
            loadCreatorMedia();
        } else {
            alert(`Gagal menghapus: ${error.message}`);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#media-form');
    const cancelBtn = document.querySelector('#cancel-edit-btn');

    if (form) form.addEventListener('submit', handleMediaSubmit);
    if (cancelBtn) cancelBtn.addEventListener('click', resetFormMode);

    loadCreatorMedia();
});
