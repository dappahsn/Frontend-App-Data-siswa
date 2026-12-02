<div align="center">
  <img src="public/logo.png" alt="Logo DataSiswa" width="110" />
  <h1>DataSiswa — Frontend</h1>
  <p><strong>Antarmuka Web Manajemen Data Siswa berbasis React, Vite, dan Tailwind CSS</strong></p>
  <p>
    <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Oxlint-1.94-F59E0B?style=flat-square" alt="Oxlint" />
  </p>
</div>

---

## Ringkasan

Aplikasi antarmuka pengguna (SPA) untuk sistem **DataSiswa** yang dibangun menggunakan **React 19**, **Vite 8**, dan **Tailwind CSS 4** dengan palet tema *Warm Academic Terracotta* (didefinisikan di [`src/index.css`](src/index.css)).

---

## Fitur Antarmuka

- **Header & Tombol Refresh** — Menampilkan identitas aplikasi beserta tombol muat ulang data dari server.
- **Kartu Ringkasan** — Menampilkan **Total Data Siswa** (menyesuaikan filter aktif) dan **Jumlah Jurusan** terdaftar.
- **Pencarian & Filter Jurusan** — Pencarian instan berdasarkan `kode_siswa`, `nama_siswa`, atau `jurusan_siswa`, filter dropdown jurusan, serta tombol **Reset**.
- **Tabel Data Siswa** — Menampilkan nomor urut, badge `kode_siswa`, nama, tanggal dalam format Indonesia (beserta format ISO di bawahnya), badge jurusan, serta tombol **Edit** dan **Hapus**.
- **Modal Tambah / Edit & Konfirmasi Hapus** — Form dengan validasi field wajib dan preset jurusan (`datalist`), serta modal konfirmasi sebelum menghapus data.
- **Loading Skeleton, Empty State, Toast, & Error Banner** — Menangani status pemuatan data, hasil pencarian kosong, notifikasi aksi, dan gangguan koneksi ke backend.

---

## Struktur Folder

```text
frontend/
├── public/
│   └── logo.png          # Logo & favicon aplikasi DataSiswa
├── src/
│   ├── App.jsx           # Komponen utama dashboard, filter, tabel, & modal CRUD
│   ├── index.css         # Konfigurasi Tailwind CSS v4 & token warna tema
│   └── main.jsx          # Entry point React (StrictMode)
├── index.html            # Template HTML utama
├── vite.config.js        # Konfigurasi Vite + plugin React & Tailwind CSS
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

---

## Prasyarat & Cara Menjalankan

1. Pastikan **Node.js** sudah terpasang dan server **backend** sudah berjalan di `http://localhost:5000`.
2. Instal dependensi:

```bash
npm install
```

3. Jalankan server development:

```bash
npm run dev
```

4. Buka URL yang ditampilkan Vite di terminal (secara default `http://localhost:5173`).

> **Catatan Konfigurasi API:** URL endpoint backend saat ini diatur pada konstanta `API_URL` (`http://localhost:5000/api/siswa`) di [`src/App.jsx`](src/App.jsx). Sesuaikan nilai tersebut jika backend berjalan di host atau port yang berbeda.

---

## Script Tersedia

| Script | Perintah | Fungsi |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Menjalankan server development dengan HMR |
| `npm run build` | `vite build` | Membuat bundle produksi ke folder `dist/` |
| `npm run preview` | `vite preview` | Menjalankan pratinjau hasil build produksi |
| `npm run lint` | `oxlint src` | Menjalankan pemeriksaan kode dengan Oxlint di folder `src/` |
