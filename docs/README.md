# PUSAT DOKUMENTASI PROYEK BTPGUIDE
## Repository Documentation Hub

Selamat datang di pusat dokumentasi resmi proyek **BTPGuide** (Panduan Cerdas Bahan Tambahan Pangan Berbasis Web). Folder ini memuat seluruh dokumen spesifikasi teknis, arsitektur data, panduan pengoperasian, serta dataset akademik.

---

## 📚 DAFTAR DOKUMEN & STRUKTUR FOLDER

| File / Folder | Deskripsi & Target Pembaca |
|:---|:---|
| **[`DOKUMENTASI_PROYEK.md`](./DOKUMENTASI_PROYEK.md)** | **Master Dokumentasi Proyek:** Laporan lengkap dan komprehensif mencakup latar belakang, landasan hukum BPOM RI No. 11/2019, alur sistem, algoritma OCR, katalog 30 produk, dan prinsip etika *non-chemophobia*. Sangat cocok untuk laporan akademik / tugas besar Semester 5. |
| **[`ARSITEKTUR_DAN_DATABASE.md`](./ARSITEKTUR_DAN_DATABASE.md)** | **Arsitektur Teknis & Database:** Penjelasan mendalam tentang *Clean Layered Architecture*, skrip DDL SQL Supabase PostgreSQL, ERD, abstraksi API service, dan pipeline sinkronisasi Python. |
| **[`PANDUAN_PENGGUNA.md`](./PANDUAN_PENGGUNA.md)** | **Manual Pengguna & Pengembang:** Panduan langkah demi langkah cara mengoperasikan barcode scanner, foto komposisi (OCR), generator barcode, skrip pengujian terminal, panduan troubleshooting, dan langkah deployment cloud (Vercel/Netlify). |
| **[`data/BTPGuide_Product_Data.xlsx`](./data/BTPGuide_Product_Data.xlsx)** | **Dataset Resmi Excel:** Spreadsheet berisi 3 sheet (30 Produk Populer Indonesia, 103 Pemetaan Relasi Produk-BTP, dan Petunjuk Validasi). |
| **[`data/product_images.json`](./data/product_images.json)** | **Katalog Gambar Produk:** Pemetaan URL foto resolusi tinggi untuk seluruh produk sampel. |

---

## ⚡ PANDUAN CEPAT MEMULAI (QUICK START)

```bash
# 1. Masuk ke direktori proyek
cd "d:\Kuliah\Semester 5\Tekno\Project\BTPGuide"

# 2. Instal seluruh dependensi
npm install

# 3. Jalankan server lokal
npm run dev

# 4. Buka di peramban
http://localhost:5173/
```

Untuk petunjuk lebih detail mengenai pengujian kamera di HP atau sinkronisasi Excel, silakan baca **[PANDUAN_PENGGUNA.md](./PANDUAN_PENGGUNA.md)**.

---

## 🚀 DEPLOYMENT KE CLOUD (VERCEL)

Proyek BTPGuide telah dilengkapi file konfigurasi [`vercel.json`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/vercel.json) untuk routing Single-Page Application (SPA) dan HTTPS otomatis:

```bash
# Cara 1: Deploy instan via Terminal
npx vercel --prod

# Cara 2: Hubungkan ke dashboard Vercel (https://vercel.com)
# Import repositori GitHub BTPGuide -> Vercel akan otomatis mengenali Vite (npm run build -> dist).
```
Deployment via Vercel memberikan URL HTTPS permanen gratis (misal: `https://btpguide.vercel.app`) sehingga kamera HP dan WebRTC dapat diakses tanpa tunneling sementara seperti ngrok.
