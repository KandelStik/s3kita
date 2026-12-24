# S3KITA

Aplikasi informasi dan layanan RT/RW (React + Vite + Tailwind CSS).

## Menjalankan di VS Code

1. Pasang [Node.js](https://nodejs.org) versi LTS.
2. Ekstrak ZIP, lalu buka folder `s3kita` lewat **File > Open Folder**.
3. Siapkan PostgreSQL dan jalankan aplikasi web serta API:

```powershell
npm install
docker compose up -d
Copy-Item .env.example .env
npm run db:seed
npm run dev:all
```

4. Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

> Data warga/PIN, kontak, dan akun pengurus kini disimpan di **PostgreSQL**. Siapkan
> database dan server API dulu, lihat bagian [Database PostgreSQL](#database-postgresql).

Saat VS Code menawarkan ekstensi yang direkomendasikan (Prettier dan Tailwind CSS
IntelliSense), pasang saja. Dengan Prettier, kode otomatis dirapikan setiap disimpan.

| Perintah          | Fungsi                                 |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Menjalankan aplikasi saat pengembangan |
| `npm run build`   | Membuat versi siap unggah di `dist/`   |
| `npm run preview` | Mencoba hasil build                    |
| `npm run format`  | Merapikan semua kode                   |

## Struktur folder

```
src/
├── main.jsx            titik awal aplikasi
├── App.jsx             mengatur layar, tab, halaman, dan modal
├── screens/            layar sebelum login
├── tabs/               lima tab di navigasi bawah
├── pages/              halaman detail dan pengelolaan
├── modals/             jendela pop-up (form dan konfirmasi)
├── components/
│   ├── ui/             tombol, ikon, input, dan lain-lain
│   ├── layout/         header, navigasi, halaman
│   ├── report/         kartu laporan
│   ├── announcement/   daftar pengumuman
│   ├── activity/       kartu kegiatan
│   └── analytics/      grafik dan rekap
├── hooks/              state aplikasi dan aksi bersama
├── utils/              fungsi bantu (tanggal, akun, PDF, dll.)
├── api/                klien untuk server API
├── data/               data contoh dan ikon
├── constants/          warna dan konfigurasi
└── styles/             CSS

server/                 API Express + PostgreSQL (db/schema.sql, db/seed.js, routes/)
```

## Akun percobaan

| Peran         | Username / PIN  | Kata sandi |
| ------------- | --------------- | ---------- |
| Warga         | `05030012S`     | -          |
| Administrator | `administrator` | `admin123` |
| Ketua RW      | `ketuarw03`     | `admin123` |
| Ketua RT      | `ketuart05`     | `admin123` |

## Database PostgreSQL

Skema PostgreSQL 19 mencakup **data RT/RW**, **data warga** (nama, sapaan, nomor rumah, kontak, **PIN**),
**kontak pengurus**, **akun pengurus** (kata sandi disimpan sebagai hash bcrypt),
serta tabel pengumuman, kegiatan, absensi, hasil rapat, laporan, riwayat penanganan,
dukungan laporan, dan FAQ. Data pengumuman, kegiatan, laporan, dan FAQ pada antarmuka
dibaca dan disimpan melalui API Node.js ke PostgreSQL. Lampiran PDF dan foto disimpan
sebagai data URL di PostgreSQL (maksimal 6 MB per file PDF).

```powershell
# 1. Jalankan PostgreSQL 19 (Docker memakai port localhost:55432)
docker compose up -d

# 2. Pengaturan (ubah bila perlu)
Copy-Item .env.example .env

# 3. Buat tabel dan isi data contoh
npm run db:seed

# 4. Jalankan API (port 3001) dan aplikasi (port 5173) sekaligus
npm run dev:all
```

`DATABASE_URL` pada `.env` menghubungkan API ke database `s3kita`. Periksa
koneksi dengan membuka `http://localhost:3001/api/health`; respons sukses
mencakup `"database":"connected"`.

Tanpa Docker: buat database `s3kita` di PostgreSQL 19 lokal, lalu sesuaikan
`DATABASE_URL` di `.env` dengan kredensial lokal
(`postgres://USER:PASSWORD@localhost:5432/s3kita`). `npm run db:migrate` hanya membuat tabel;
`npm run db:seed` membuat tabel dan mengisi data contoh bila tabelnya masih kosong.

| Tabel              | Isi                                                                         |
| ------------------ | --------------------------------------------------------------------------- |
| `neighborhood_units` | Nomor RT/RW yang menjadi unit lingkungan                                    |
| `residents`        | Warga: nama, sapaan, no. rumah, kontak, PIN (unik; satu rumah satu warga)   |
| `officer_accounts` | Akun Administrator / Ketua RW / Ketua RT: ID masuk, hash kata sandi, kontak |
| `contacts`         | Kontak pengurus yang tampil untuk warga                                     |
| `announcements`    | Pengumuman kategori Penting/Umum, masa berlaku, dan referensi lampiran PDF  |
| `activities`       | Kegiatan: tanggal, waktu, tempat, serta jenis wajib/opsional                 |
| `attendance_confirmations` | Konfirmasi hadir/tidak hadir per warga dan kegiatan                  |
| `meeting_results`  | Keputusan dan tindak lanjut kegiatan rapat                                  |
| `reports`          | Laporan warga: kategori, lokasi, anonim, prioritas, dan status              |
| `report_photos`    | Referensi foto laporan                                                      |
| `report_handling_history` | Riwayat perubahan status, catatan pengurus, dan foto selesai         |
| `report_supports`  | Dukungan warga terhadap laporan                                             |
| `faqs`             | Pertanyaan dan jawaban informasi umum                                       |

Data utama dimuat saat pengguna masuk melalui `GET /api/community`. Endpoint ini
memerlukan sesi login; perubahan hanya dapat dilakukan pengurus, kecuali warga yang
dapat mengirim laporan, mengonfirmasi kehadiran, dan mendukung laporan.

Skema lengkap ada di `server/db/schema.sql`.

### API

| Endpoint                        | Akses                                                   |
| ------------------------------- | ------------------------------------------------------- |
| `POST /api/auth/resident`       | Masuk warga dengan PIN                                  |
| `POST /api/auth/officer`        | Masuk pengurus (username dan kata sandi; peran ditentukan dari akun) |
| `GET /api/public/help-contacts` | Nomor "Lupa PIN/kata sandi" di layar masuk              |
| `/api/residents` (CRUD)         | Semua pengurus                                          |
| `/api/accounts` (CRUD)          | Administrator (semua RW/RT) dan Ketua RW (RT di RW-nya) |
| `/api/contacts`                 | Lihat: warga & pengurus. Ubah: pengurus                 |
| `/api/community`            | Data umum pengumuman, kegiatan, laporan, dan FAQ       |

PIN dibuat otomatis oleh server: RT + RW + no. rumah (4 karakter) + huruf pertama nama.
RT/RW diatur lewat `DEFAULT_RT` dan `DEFAULT_RW` di `.env`.

### Produksi

```powershell
$env:JWT_SECRET = "<kunci-acak-panjang>"
$env:DATABASE_URL = "postgres://USER:PASSWORD@HOST:5432/NAMA_DB"
npm run build
npm start
```

## Akun percobaan (setelah `npm run db:seed`)

| Peran         | Username / PIN  | Kata sandi |
| ------------- | --------------- | ---------- |
| Warga         | `05030012S`     | -          |
| Administrator | `administrator` | `admin123` |
| Ketua RW      | `ketuarw03`     | `admin123` |
| Ketua RT      | `ketuart05`     | `admin123` |

**Ganti kata sandi akun contoh sebelum dipakai sungguhan** (lewat menu Kelola Akun, atau
isi `SEED_PASSWORD` sebelum seed).

## Catatan keamanan

- Kata sandi pengurus hanya disimpan sebagai hash bcrypt dan tidak pernah dikirim ke browser.
- PIN warga disimpan apa adanya di database. PIN pendek dan mudah ditebak, jadi
  percobaan masuk dibatasi (20 kali per 15 menit per IP). Batasi akses database dan
  gunakan HTTPS di produksi.
- Sesi memakai token JWT (12 jam); akun yang dihapus langsung kehilangan akses.

- Tanggal "hari ini" masih dikunci ke `2026-12-07` di `src/constants/config.js`.
