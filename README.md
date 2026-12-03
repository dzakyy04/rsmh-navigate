# RSMH NAVIGATE — 3D Indoor Hospital Navigation System

Prototype sistem navigasi dalam gedung rumah sakit (**3D Indoor Hospital Navigation System**) berbasis web untuk membantu pasien dan pengunjung menemukan lokasi poliklinik serta fasilitas pelayanan rumah sakit dengan mudah.

> **Catatan:** Denah 3D dan koordinat ruangan merupakan **data simulasi prototype**, bukan denah arsitektur resmi RSUP Dr. Mohammad Hoesin (RSMH). Cakupan poliklinik saat ini berfokus pada **Poli Rawat Jalan Reguler** (3 lantai).

## Fitur Utama

- **Peta 3D Interaktif (`/peta`)**: Visualisasi gedung 3 lantai menggunakan Three.js & React Three Fiber (putar, zoom, geser, pemilih lantai `Semua / L1 / L2 / L3`, mode **Auto-Orbit** presentasi, dan **Tampak Atas**).
- **Pencarian Lokasi (`/cari`)**: Pencarian poli rawat jalan reguler berdasarkan nama bagian, kode bagian (misalnya `BQ02`, `BB06`, `BG00`), kategori, atau lantai.
- **Penentuan Lokasi Awal (`/scan` & Manual)**: Simulasi pemindaian QR Code beserta pemilihan lokasi awal secara manual (dengan opsi bantuan GPS khusus area luar gedung).
- **Mesin Routing Dijkstra (`/api/route`)**: Perhitungan rute terpendek antar-ruangan dan antar-lantai dengan dukungan preferensi aksesibilitas:
  - **Rute Normal** (jalur terpendek, dapat melewati tangga)
  - **Ramah Kursi Roda** (menghindari tangga, memprioritaskan Lift Pengunjung)
  - **Tanpa Tangga**
- **Petunjuk Navigasi Bertahap (`/navigasi`)**: Instruksi arah langkah demi langkah (*berjalan lurus, belok kiri/kanan, naik/turun lift atau tangga*).
- **Kamera Navigasi AR (`/kamera`)**: Tampilan kamera langsung dengan kompas dan panah penunjuk arah menuju waypoint berikutnya (dilengkapi mode simulasi & kalibrasi sudut untuk perangkat desktop).
- **Admin Dashboard & Manajemen Peta (`/admin`, `/admin/peta`)**: Pengelolaan CRUD gedung, lantai, ruangan, fasilitas, node navigasi, edge jalur, dan titik QR Code.

## Teknologi

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS
- **3D Engine**: Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`
- **Icons & QR**: `lucide-react`, `qrcode.react`

## Cara Menjalankan di Lokal

```bash
# 1. Install dependensi
npm install

# 2. Jalankan mode development
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

Untuk build produksi:

```bash
npm run build
npm start
```
