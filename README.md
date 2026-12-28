# FLIPPLAY DEMO — Platform Hiburan Digital (Laravel 12 REST API + Frontend JS)

**FLIPPLAY DEMO** adalah platform hiburan digital terpadu untuk mengelola dan menjelajahi katalog **Anime, Manga, dan Drama**, lengkap dengan fitur koleksi pribadi pengguna, autentikasi berbasis **JWT**, otorisasi berbasis **Role (RBAC)** untuk **Creator Studio**, unggah gambar cover ke **Public Storage**, serta integrasi **Frontend** menggunakan HTML5 semantik, Tailwind CSS, dan JavaScript (`Fetch API`).

---

## 1. Teknologi yang Digunakan

- **Backend**: PHP 8.3, Laravel 12, MySQL
- **Autentikasi & Keamanan**: `php-open-source-saver/jwt-auth` (JWT Bearer Token), RBAC Middleware (`role`), CORS (`config/cors.php`)
- **Frontend**: HTML5 Semantik, Tailwind CSS v4 (CDN), Vanilla JavaScript ES6+ (`Fetch API`)
- **Testing & Tools**: Postman Collection, Composer, Laragon

---

## 2. Daftar Fitur & Cara Penggunaan

1. **Autentikasi JWT (`/api/auth/*`)**:
   - Pengguna dapat mendaftar (`register.html` / `POST /api/auth/register`) dengan role default `user`.
   - Login (`login.html` / `POST /api/auth/login`) mengembalikan JWT token yang disimpan di `localStorage`.
   - Logout (`POST /api/auth/logout`) memasukkan token ke blacklist sehingga tidak dapat dipakai lagi.
2. **Katalog Media & Pencarian Publik (`index.html`)**:
   - Menampilkan daftar media dengan pagination (`GET /api/media`), pencarian judul (`?search=`), filter tipe (`?type=Anime|Manga|Drama`), dan filter genre (`?genre=`).
3. **Koleksi Pribadi Pengguna**:
   - Pengguna yang sudah login dapat menambahkan media ke koleksi (`+ Koleksi`), melihat halaman **Koleksi Saya**, dan menghapus media dari koleksi (penanganan duplikat `409 Conflict`).
4. **Creator Studio (`creator.html`, Khusus Role `creator`)**:
   - Menu **Creator Studio** hanya tampil untuk pengguna dengan role `creator` dan dilindungi route guard di frontend serta middleware `role:creator` di backend (`403 Forbidden` jika diakses role `user`).
   - Creator dapat menambah, mengubah (dengan method spoofing `_method=PATCH`), dan menghapus konten media beserta unggah gambar cover (`FormData` ke disk `public`).

---

## 3. Instalasi, Konfigurasi & Cara Menjalankan

### A. Backend (Laravel)

1. **Clone repository & masuk ke folder proyek**:
   ```bash
   git clone <URL_REPOSITORY_GITHUB>
   cd flipplay-modul4-main
   ```

2. **Install dependensi PHP**:
   ```bash
   composer install
   ```

3. **Salin file environment**:
   ```powershell
   Copy-Item .env.example .env
   ```

4. **Buat database MySQL** (misalnya melalui phpMyAdmin atau HeidiSQL):
   ```text
   flipplay_modul4
   ```

5. **Sesuaikan konfigurasi database di `.env`**:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=flipplay_modul4
   DB_USERNAME=root
   DB_PASSWORD=
   ```

6. **Generate key, JWT secret, migrasi + seeder, dan storage link**:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan storage:link
   ```

7. **Jalankan server Laravel**:
   ```bash
   php artisan serve
   ```
   Base URL API: `http://127.0.0.1:8000/api`

### B. Frontend

1. Buka folder `frontend/` menggunakan **VS Code Live Server** (misalnya di `http://127.0.0.1:5500/frontend/index.html`) atau static server lokal lainnya.
2. Pastikan nilai `API_BASE_URL` di `frontend/js/api.js` mengarah ke URL backend (`http://127.0.0.1:8000/api`).

---

## 4. Akun Demo

Seeder (`DatabaseSeeder` & `CreatorSeeder`) menyediakan akun berikut untuk pengujian:

| Role | Email | Password | Keterangan |
|---|---|---|---|
| `creator` | `creator@flipplay.com` | `password` | Akses penuh Creator Studio (CRUD + Upload) |
| `user` | `tegar@example.com` | `password` | Pengguna biasa (Katalog & Koleksi Pribadi) |
| `user` | `rani@example.com` | `password` | Pengguna biasa (Katalog & Koleksi Pribadi) |

---

## 5. Struktur Folder Penting

```text
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/   # AuthController, MediaController, UserCollectionController
│   │   ├── Middleware/        # CheckRole (RBAC)
│   │   ├── Requests/          # Form Request Validation
│   │   └── Resources/         # MediaResource, UserResource
│   └── Models/                # User (JWTSubject), Media
├── config/                    # auth.php (guard api:jwt), cors.php, jwt.php
├── database/
│   ├── migrations/            # users (+role), media (+file_path), media_user
│   └── seeders/               # DatabaseSeeder, CreatorSeeder
├── frontend/                  # Frontend HTML5 + Tailwind CSS + Vanilla JS
│   ├── js/                    # api.js, auth.js, app.js, creator.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   └── creator.html
├── postman/
│   └── FlipPlay_API.postman_collection.json
└── routes/
    └── api.php
```

---

## 6. Dokumentasi Endpoint API

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| `POST` | `/auth/register` | Tidak | Public | Mendaftarkan pengguna baru (role default `user`) |
| `POST` | `/auth/login` | Tidak | Public | Login dan mengembalikan token JWT |
| `GET` | `/auth/me` | Ya (Bearer) | User, Creator | Menampilkan profil pengguna aktif |
| `POST` | `/auth/logout` | Ya (Bearer) | User, Creator | Mengakhiri sesi dan blacklist token JWT |
| `GET` | `/media` | Tidak | Public | Menampilkan daftar media (support `?search=`, `?type=`, `?genre=`, pagination) |
| `GET` | `/media/{id}` | Tidak | Public | Menampilkan detail satu media beserta relasi users |
| `POST` | `/media` | Ya (Bearer) | Creator | Menambahkan media baru (mendukung upload `file_path`) |
| `PATCH` | `/media/{id}` | Ya (Bearer) | Creator | Memperbarui data media (gunakan `POST` + `_method=PATCH` untuk `FormData`) |
| `DELETE` | `/media/{id}` | Ya (Bearer) | Creator | Menghapus media beserta file gambar di storage |
| `GET` | `/users/{user}/collection` | Ya (Bearer) | User, Creator | Menampilkan koleksi media milik pengguna |
| `POST` | `/users/{user}/collection/{media}` | Ya (Bearer) | User, Creator | Menambahkan media ke koleksi pengguna (`409` jika duplikat) |
| `DELETE` | `/users/{user}/collection/{media}` | Ya (Bearer) | User, Creator | Menghapus media dari koleksi pengguna |

---

## 7. Pengujian API (Postman)

File Postman Collection tersedia di [`postman/FlipPlay_API.postman_collection.json`](postman/FlipPlay_API.postman_collection.json). Import file tersebut ke Postman untuk menguji seluruh endpoint (happy path maupun error testing `401`, `403`, `404`, `422`).
