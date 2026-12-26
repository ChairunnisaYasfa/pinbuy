# PinBuy — Smart Wishlist & Store Finder

**PinBuy** adalah aplikasi web full-stack terinspirasi dari **Pinterest** untuk menyimpan daftar wishlist barang impian dan langsung menemukan rekomendasi **Where to Buy** (toko **Online** & **Offline**) secara otomatis.

---

## Fitur Utama

- **Mode Tamu Tanpa Login (Guest Mode):** Langsung masuk ke board utama tanpa login wall. Pin wishlist tamu disimpan sementara di `sessionStorage` dan hilang jika halaman/tab ditutup. Dilengkapi banner *dismissible* untuk mengajak pengguna login agar data tersimpan permanen.
- **Autentikasi Email & Password + Auto-Sync:** Daftar / login menggunakan Nama, Email, dan Password (tanpa Google OAuth). Saat pengguna berhasil login, seluruh pin di `sessionStorage` otomatis disinkronkan ke MySQL lewat `POST /api/wishlist/sync`, lalu `sessionStorage` dibersihkan.
- **Smart "Where to Buy" Store Finder:**
  - **Online Stores:** Rekomendasi toko seperti Tokopedia, Official Brand Store, Amazon, dan Shopee Mall lengkap dengan estimasi harga IDR, status ketersediaan, rating, pengiriman, dan tombol **Beli Sekarang**.
  - **Offline Stores:** Rekomendasi cabang/mall terdekat (Grand Indonesia, Plaza Senayan, Pondok Indah Mall 3, dll.) lengkap dengan alamat, status Buka/Tutup, catatan ketersediaan stok, dan tombol **Buka Google Maps**.
  - Dilengkapi **cache MySQL 24 jam** (`store_search_cache`) dan flag `USE_MOCK_DATA=true` yang siap dihubungkan ke **SerpApi** (`google_shopping` untuk toko online & `google_maps` untuk toko offline).
- **UI Pinterest-Inspired (Material UI):**
  - Canvas warm-white `#FAFAFA`, rounded cards `16px`, aksen coral-red `#E63946`, dan tipografi charcoal `#1E293B`.
  - **Responsive Masonry Grid** (1 kolom mobile, 2–3 kolom tablet, 4 kolom desktop).
  - Sticky top navbar dengan pencarian real-time, summary pills (Total Pin, Belum Dibeli, Sudah Dibeli, Est. Budget), filter kategori & status, skeleton loader, empty state, dan notifikasi snackbar.

---

## Struktur Proyek

```text
pinbuy/
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── storeController.js
│   │   └── wishlistController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── storeRoutes.js
│   │   └── wishlistRoutes.js
│   ├── services/
│   │   └── storeService.js
│   ├── .env.example
│   ├── database.sql
│   ├── package.json
│   └── server.js
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   ├── authApi.js
│   │   │   ├── client.js
│   │   │   ├── storeApi.js
│   │   │   └── wishlistApi.js
│   │   ├── components/
│   │   │   ├── AddPinModal.jsx
│   │   │   ├── AuthModal.jsx
│   │   │   ├── GuestBanner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PinCard.jsx
│   │   │   └── StoreFinderModal.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useStoreSearch.js
│   │   │   └── useWishlist.js
│   │   ├── utils/
│   │   │   ├── formatCurrency.js
│   │   │   └── storage.js
│   │   ├── view/
│   │   │   └── HomeView.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Cara Menjalankan secara Lokal

### Prasyarat
- **Node.js** v18+ (direkomendasikan v20+)
- **MySQL** v8.0+ (atau MariaDB yang kompatibel)

### 1. Import Database MySQL
Pastikan server MySQL sudah berjalan, lalu import `server/database.sql`:

```bash
mysql -u root -p < server/database.sql
```

*(Atau buka file `server/database.sql` di phpMyAdmin / MySQL Workbench / DBeaver lalu jalankan seluruh query-nya.)*

Skema ini membuat database `pinbuy` dengan 3 tabel:
1. `users`
2. `wishlist_items`
3. `store_search_cache`

### 2. Konfigurasi & Jalankan Backend (`server/`)
```bash
cd server
npm install
```

Salin `.env.example` menjadi `.env` (jika belum ada) dan sesuaikan kredensial MySQL kamu:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pinbuy

JWT_SECRET=ganti_dengan_secret_key_acak_yang_kuat
JWT_EXPIRES_IN=7d

# true = data mock realistis & dinamis
# false = aktifkan SerpApi (google_shopping + google_maps)
USE_MOCK_DATA=true
SERPAPI_KEY=
```

Jalankan backend:
```bash
npm run dev
# atau: npm start
```
Backend berjalan di `http://localhost:5000` (cek `http://localhost:5000/api/health`).

### 3. Jalankan Frontend (`client/`)
Buka terminal baru:

```bash
cd client
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173` dan otomatis melakukan proxy `/api` ke `http://localhost:5000`.

---

## Ringkasan API Endpoint

| Method | Endpoint | Auth | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Publik | Cek status server |
| `POST` | `/api/auth/register` | Publik | Registrasi user baru (bcrypt + JWT) |
| `POST` | `/api/auth/login` | Publik | Login user (verifikasi bcrypt + JWT) |
| `GET` | `/api/wishlist` | JWT | Ambil semua pin milik user |
| `POST` | `/api/wishlist` | JWT | Tambah satu pin wishlist |
| `POST` | `/api/wishlist/sync` | JWT | Bulk insert pin dari Guest Mode (`sessionStorage`) |
| `PATCH` | `/api/wishlist/:id` | JWT | Update detail pin atau toggle `is_purchased` |
| `DELETE` | `/api/wishlist/:id` | JWT | Hapus pin wishlist |
| `GET` | `/api/stores/search?q=<nama>&lat=<opsional>&lng=<opsional>` | Publik | Cari rekomendasi toko online & offline (cache 24 jam) |

---

## Mengaktifkan Live Store API (SerpApi Only)

PinBuy menggunakan **hanya SerpApi** untuk toko online (`engine=google_shopping`) maupun toko offline (`engine=google_maps`) tanpa memerlukan Google Places API.

1. Dapatkan API key dari [SerpApi](https://serpapi.com/) lalu isi `SERPAPI_KEY` di `server/.env`.
2. Ubah `USE_MOCK_DATA=false` di `server/.env`.
3. Restart server backend.

Jika `SERPAPI_KEY` kosong atau kuota SerpApi habis, backend otomatis melakukan fallback ke data mock dan menyertakan field `warning` pada response JSON agar aplikasi tetap berjalan lancar.
