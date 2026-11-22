# FlipPlay – Laravel 12 REST API

FlipPlay adalah aplikasi REST API untuk mengelola data media berupa Anime, Manga, dan Drama serta koleksi media milik pengguna. Proyek ini dikembangkan menggunakan Laravel 12 dan MySQL.

## 1. Teknologi

- PHP 8.3
- Laravel 12
- MySQL
- Laravel Sanctum
- Postman
- Composer

## 2. Fitur

- CRUD data media (Create, Read, Update, Delete).
- Pencarian media berdasarkan judul.
- Filter media berdasarkan tipe dan genre.
- Relasi Many-to-Many antara User dan Media.
- Menampilkan koleksi media pengguna.
- Menambahkan media ke koleksi pengguna.
- Menghapus media dari koleksi pengguna.
- Validasi input menggunakan Form Request.
- Transformasi respons menggunakan API Resource.
- Penanganan media duplikat dalam koleksi dengan HTTP 409.

## 3. Instalasi

Clone repository:

```bash
git clone https://github.com/muhammadtegar22/flipplay-modul4.git
cd flipplay-modul4
```

Install dependency:

```bash
composer install
```

Buat file konfigurasi:

```bash
cp .env.example .env
```

Untuk Windows PowerShell, gunakan:

```powershell
Copy-Item .env.example .env
```

Generate application key:

```bash
php artisan key:generate
```

Buat database MySQL dengan nama:

```text
flipplay_modul4
```

Sesuaikan konfigurasi database di file `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_modul4
DB_USERNAME=root
DB_PASSWORD=
```

Jalankan migration dan seeder:

```bash
php artisan migrate --seed
```

Jalankan server Laravel:

```bash
php artisan serve
```

Base URL API:

```text
http://127.0.0.1:8000/api
```

## 4. Struktur Database

Proyek ini menggunakan tiga tabel utama:

| Tabel | Fungsi |
|---|---|
| users | Menyimpan data pengguna |
| media | Menyimpan data Anime, Manga, dan Drama |
| media_user | Tabel pivot untuk relasi pengguna dan media |

Relasi Many-to-Many:

- Satu User dapat memiliki banyak Media.
- Satu Media dapat dimiliki banyak User.
- Relasi disimpan melalui tabel pivot `media_user`.

## 5. Dokumentasi Endpoint API

Base URL:

```text
http://127.0.0.1:8000/api
```

### A. Media

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/media` | Menampilkan seluruh media |
| GET | `/media/{id}` | Menampilkan detail media |
| POST | `/media` | Menambahkan media |
| PATCH | `/media/{id}` | Memperbarui media |
| DELETE | `/media/{id}` | Menghapus media |

### B. Pencarian dan Filter Media

Endpoint:

```http
GET /api/media?search=Frieren
```

Parameter yang tersedia:

| Parameter | Fungsi |
|---|---|
| search | Mencari media berdasarkan judul |
| type | Filter berdasarkan tipe media |
| genre | Filter berdasarkan genre |

Contoh:

```http
GET /api/media?type=Anime
GET /api/media?genre=Fantasy
GET /api/media?search=Frieren
```

Hasil daftar media menggunakan pagination.

### C. Menambahkan Media

Method: `POST`

Endpoint:

```http
/api/media
```

Contoh JSON Body:

```json
{
    "title": "Attack on Titan",
    "type": "Anime",
    "genre": "Action",
    "release_year": 2013,
    "description": "Kisah perjuangan manusia melawan Titan.",
    "episodes": 25
}
```

Respons berhasil: `201 Created`.

### D. Memperbarui Media

Method: `PATCH`

Endpoint:

```http
/api/media/1
```

Contoh JSON Body:

```json
{
    "title": "Frieren Beyond Journey's End",
    "genre": "Fantasy"
}
```

Respons berhasil: `200 OK`.

### E. Menghapus Media

Method: `DELETE`

Endpoint:

```http
/api/media/1
```

Respons berhasil: `200 OK`.

## 6. Dokumentasi Endpoint Koleksi Pengguna

### A. Melihat Koleksi Pengguna

Method: `GET`

Endpoint:

```http
/api/users/{user}/collection
```

Contoh:

```http
GET /api/users/1/collection
```

Menampilkan informasi pengguna dan daftar media yang tersimpan dalam koleksinya.

### B. Menambahkan Media ke Koleksi

Method: `POST`

Endpoint:

```http
/api/users/{user}/collection/{media}
```

Contoh:

```http
POST /api/users/1/collection/1
```

Respons berhasil: `201 Created`.

Contoh respons:

```json
{
    "message": "Media berhasil ditambahkan ke koleksi.",
    "data": {
        "id": 1,
        "name": "Tegar",
        "email": "tegar@example.com",
        "media": [
            {
                "id": 1,
                "title": "Frieren",
                "type": "Anime",
                "genre": "Fantasy"
            }
        ]
    }
}
```

Jika media sudah ada dalam koleksi pengguna, API mengembalikan:

`409 Conflict`.

### C. Menghapus Media dari Koleksi

Method: `DELETE`

Endpoint:

```http
/api/users/{user}/collection/{media}
```

Contoh:

```http
DELETE /api/users/1/collection/1
```

Menghapus hubungan media dengan pengguna dari tabel pivot `media_user`, bukan menghapus data media utama.

Respons berhasil: `200 OK`.

## 7. HTTP Status Code

| Status | Keterangan |
|---|---|
| 200 | Request berhasil |
| 201 | Data berhasil dibuat |
| 404 | Data atau hubungan tidak ditemukan |
| 409 | Media sudah ada dalam koleksi |
| 422 | Validasi input gagal |

## 8. Validasi Data

Validasi dilakukan menggunakan:

- `StoreMediaRequest` untuk proses penambahan media.
- `UpdateMediaRequest` untuk proses pembaruan media.

Validasi mencakup judul, tipe media, genre, tahun rilis, deskripsi, jumlah episode, dan volume.

Contoh kasus validasi:

- Judul wajib diisi.
- Judul media tidak boleh duplikat.
- Tipe media harus Anime, Manga, atau Drama.
- Tahun rilis harus berupa bilangan bulat dalam rentang yang ditentukan.
- Episode dan volume harus berupa bilangan bulat minimal 1 jika diisi.

## 9. Pengujian API

Pengujian dilakukan menggunakan Postman.

Skenario pengujian meliputi:

1. GET seluruh media.
2. GET detail media.
3. GET media dengan pencarian.
4. POST menambahkan media.
5. POST dengan judul kosong.
6. POST dengan judul duplikat.
7. PATCH memperbarui media.
8. DELETE menghapus media.
9. GET koleksi pengguna.
10. POST menambahkan media ke koleksi.
11. POST menambahkan media duplikat ke koleksi.
12. DELETE media dari koleksi.
13. GET detail media dengan relasi users.

## 10. Repository

GitHub:

https://github.com/muhammadtegar22/flipplay-modul4

---

**FlipPlay – Laravel 12 REST API**  
Proyek Pemrograman Web – Modul 4
