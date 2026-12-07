# Ruang TOGA UMT

Aplikasi web katalog dan manajemen Tanaman Obat Keluarga untuk Capstone Project Pemrograman Web Lanjut Universitas Muhammadiyah Tangerang.

## 1. Arsitektur

Monorepo ini memisahkan antarmuka Next.js dan REST API Express. API membaca database MySQL `db_tanaman_herbal` yang sudah tersedia.

```text
.
├── backend/
│   └── src/
│       ├── config/       # Pool koneksi MySQL
│       ├── controllers/  # Logika auth, tanaman, favorit, dan admin
│       ├── middleware/  # JWT, RBAC, dan error handler
│       ├── routes/      # Endpoint REST
│       └── utils/       # Query relasi tanaman-kategori
└── frontend/
    ├── app/             # Halaman App Router
    ├── components/      # Navbar, katalog, kartu, dan UI
    └── lib/             # Client API dan sesi JWT
```

Frontend memakai Next.js 16 App Router, React, Tailwind CSS 4, Lucide, serta komponen lokal berbasis Radix dengan pola shadcn/ui. Backend memakai Express, `mysql2`, bcrypt, dan JWT.

## 2. Prasyarat dan database

- Node.js 20.9 atau lebih baru
- MySQL aktif dengan database `db_tanaman_herbal`
- Tabel dan kolom database mengikuti skema yang tercantum di brief

Tidak ada migrasi atau seed yang dijalankan otomatis; aplikasi memakai database lokal yang sudah ada.

## 3. Jalankan REST API

Buka terminal pertama dari folder proyek:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Isi koneksi MySQL dan ganti `JWT_SECRET` di `backend/.env`, lalu jalankan:

```powershell
npm run dev
```

API aktif di `http://localhost:4000/api`. Pemeriksaan koneksi tersedia di `http://localhost:4000/api/health`.

## 4. Jalankan aplikasi web

Buka terminal kedua dari folder proyek:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. URL API dapat diganti lewat `NEXT_PUBLIC_API_URL` di `frontend/.env.local`.

## 5. Buat akun admin

Daftar melalui `/register`. Setelah itu, ubah role akun pengurus di MySQL:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@contoh.id';
```

Keluar lalu masuk kembali agar JWT memuat role terbaru. Registrasi publik selalu menghasilkan role `user`. Endpoint dashboard dan CRUD memeriksa role admin di backend.

## Fitur yang tersedia

- Beranda dengan statistik jumlah tanaman dan kategori dari API serta pencarian cepat.
- Katalog dengan pencarian nama, nama latin, manfaat, pengolahan, budidaya, kata kunci kategori, filter kategori berwarna, dan pagination.
- Detail tanaman dengan informasi bagian, manfaat, cara pengolahan, cara menanam, rating, ulasan, dan bookmark.
- Register dan login JWT dengan hash password bcrypt.
- Halaman favorit untuk user yang login.
- Dashboard admin dengan statistik, kategori dan kata kunci pencarian terpopuler, CRUD tanaman beserta relasi kategori, moderasi ulasan, dan log pencarian.

## Endpoint utama

| Method | Endpoint | Akses | Kegunaan |
|---|---|---|---|
| `POST` | `/api/auth/register` | Publik | Registrasi user |
| `POST` | `/api/auth/login` | Publik | Login dan memperoleh JWT |
| `GET` | `/api/auth/me` | Login | Profil pengguna dari token |
| `GET` | `/api/kategori` | Publik | Kategori dan warna |
| `GET` | `/api/tanaman?q=&kategori=&page=&limit=` | Publik | Katalog dan pencarian |
| `GET` | `/api/tanaman/:id` | Publik | Detail tanaman dan ulasan |
| `POST` | `/api/tanaman/:id/ulasan` | Login | Menambahkan rating dan ulasan |
| `GET`, `POST` | `/api/favorit` | Login | Melihat dan menyimpan favorit |
| `DELETE` | `/api/favorit/:tanamanId` | Login | Menghapus favorit |
| `GET` | `/api/admin/ringkasan` | Admin | Statistik dashboard |
| `POST` | `/api/admin/tanaman` | Admin | Menambahkan tanaman |
| `PUT`, `DELETE` | `/api/admin/tanaman/:id` | Admin | Mengubah atau menghapus tanaman |
| `GET` | `/api/admin/ulasan` | Admin | Daftar ulasan untuk moderasi |
| `DELETE` | `/api/admin/ulasan/:id` | Admin | Menghapus ulasan |
| `GET` | `/api/admin/pencarian` | Admin | Log pencarian warga |

## Catatan skema dan keamanan

Kode memakai nama tabel/kolom yang dicantumkan di brief, termasuk `users.password`, `users.role`, dan tabel relasi `tanaman_kategori`. Query katalog tidak bergantung pada format agregasi view `v_tanaman_lengkap`. Password akun baru disimpan sebagai hash bcrypt; akun lama dengan password teks biasa perlu direset sebelum dapat login.

Tabel `tanaman_favorit` disarankan memiliki indeks unik gabungan `(user_id, tanaman_id)` untuk mencegah duplikasi saat ada permintaan bersamaan. JWT versi capstone disimpan pada `localStorage`; untuk deployment publik, pertimbangkan pemindahan token ke cookie `HttpOnly` dan konfigurasi HTTPS.

Log pencarian dicatat untuk pengguna yang login. Skema brief tidak menyebut kolom status ulasan, jadi moderasi dilakukan dengan menghapus ulasan yang tidak layak.
