# pinbuy.

> *Curated wishlist board & smart store finder* — simpan barang impian sesuai budget, lalu temukan opsi toko **Online** & **Offline** terbaik secara otomatis.

![React](https://img.shields.io/badge/React_Vite-1C1917?style=flat-square&logo=react&logoColor=F6F2EB)
![Express](https://img.shields.io/badge/Express_API-1C1917?style=flat-square&logo=express&logoColor=F6F2EB)
![MySQL](https://img.shields.io/badge/MySQL-4D6B53?style=flat-square&logo=mysql&logoColor=F6F2EB)
![SerpApi](https://img.shields.io/badge/SerpApi-C85A32?style=flat-square)

---

## Highlights

- **Warm-Cream Editorial UI** — Tampilan *responsive Masonry Grid* dengan palet `#F6F2EB`, `#1C1917`, dan aksen terakota `#C85A32`.
- **Multi-Option & Budget Match** — Setiap pin menampilkan beberapa opsi produk dengan *image switcher* dan filter otomatis sesuai target budget (IDR).
- **Online & Offline Store Finder** — Terhubung dengan **SerpApi** (`google_shopping` + `google_maps`) dilengkapi *cache* MySQL 24 jam dan *mock fallback* aman.
- **Guest Mode + Auto-Sync** — Bisa langsung pakai tanpa login (`sessionStorage`), dan otomatis tersimpan ke MySQL begitu masuk akun.

---

## Tech Stack

- **Frontend:** React, Vite, Material UI (Custom Editorial Theme), Axios
- **Backend:** Node.js, Express, JWT, bcryptjs
- **Database:** MySQL (`users`, `wishlist_items`, `store_search_cache`)
- **API:** SerpApi (Online Shopping & Local Maps)

---

## Quick Start

### 1. Database
Jalankan MySQL, lalu import `server/database.sql` (otomatis membuat database `pinbuy`).

### 2. Backend
```bash
cd server
npm install
cp .env.example .env
npm run dev
