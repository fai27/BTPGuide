# PANDUAN PENGGUNA & PENGEMBANG (USER & DEVELOPER MANUAL)
## BTPGuide - Panduan Lengkap Pengoperasian, Pengujian & Deployment
**Versi:** v1.0.0  
**Lingkup:** Panduan Langkah demi Langkah untuk Dosen, Mahasiswa, Penguji, dan Pengembang  

---

## 1. PANDUAN PENGGUNAAN FITUR (USER GUIDE)

### 1.1 Panduan Awal (Onboarding)
- Saat pertama kali membuka BTPGuide, Anda akan disambut dengan 3 kartu geser (*carousel*) edukasi:
  1. *Kenali Isi Makananmu:* Pentingnya membaca label kemasan makanan.
  2. *Pindai Cerdas & Akurat:* Pemindaian barcode EAN-13 dan foto komposisi.
  3. *Objektif & Non-Chemophobia:* Memahami bahwa BTP resmi itu aman jika sesuai takaran BPOM.
- Ketuk **"Mulai Eksplorasi Sekarang"** untuk masuk ke Beranda Utama.

---

### 1.2 Cara Memindai Barcode Produk (EAN-13)
1. Di layar Beranda, ketuk tombol hijau **"Mulai Scan Barcode"** atau ketuk ikon Barcode pada bilah navigasi bawah.
2. Peramban akan meminta izin akses kamera. Pilih **"Izinkan" / "Allow"**.
3. Arahkan bingkai kotak bidik (*reticle guide*) ke nomor barcode kemasan makanan/minuman Anda.
4. Sistem otomatis mengunci barcode dan dalam hitungan detik akan mengarahkan Anda ke **Halaman Detail Produk**.
5. **Fitur Pengujian Cepat (Jika Tidak Membawa Produk Fisik):**
   - Pada halaman scanner, terdapat tombol **"Pilih Barcode Demo"**.
   - Pilih salah satu produk populer (misal: *Indomie Mi Goreng*, *Chitato*, *Tehbotol*) untuk langsung melihat hasilnya tanpa kamera.

---

### 1.3 Cara Memotret & Memindai Komposisi (OCR)
1. Di layar Beranda, ketuk tombol **"Foto Komposisi"**.
2. Pilih salah satu dari dua metode input:
   - **Buka Kamera:** Membuka jendela kamera *WebRTC* langsung di layar dengan panduan bidik. Arahkan ke bagian belakang kemasan yang memuat tulisan `KOMPOSISI : ...` lalu tekan tombol rana (*shutter*).
   - **Pilih dari Galeri:** Memilih file foto kemasan yang sudah tersimpan di HP atau komputer Anda.
   - **Preset Sampel Nyata:** Anda juga dapat mengetuk salah satu dari 5 preset foto kemasan nyata di bagian bawah untuk uji coba kilat.
3. Setelah foto terpilih, ketuk **"Analisis Komposisi"**.
4. **Halaman Hasil Analisis OCR:**
   - Sistem secara cerdas menyaring teks promosi dan tabel nilai gizi, lalu menampilkan hanya **Teks Komposisi Terpilih**.
   - Istilah BTP disorot dengan highlight hijau.
   - Kartu terstruktur menampilkan setiap BTP lengkap dengan fungsi, kode INS, dan status BPOM.
   - Jika ingin melihat atau mengoreksi teks mentah kamera, buka akordion **"Lihat Seluruh Teks Mentah Kamera"**.
5. Ketuk **"Lihat Hasil Analisis & Edukasi Lengkap"** untuk membuka profil edukasi produk.

---

### 1.4 Cara Menggunakan Generator QR Code & Barcode
Fitur ini sangat berguna untuk membuat lembar pengujian cetak saat presentasi atau praktikum:
1. Akses menu Generator dari tombol pintas di halaman detail produk atau scanner.
2. Pilih mode:
   - **Produk Katalog:** Pilih produk dari 30 sampel terdaftar.
   - **Kustom:** Masukkan nomor barcode (12-13 digit) dan nama produk sendiri.
   - **Mode Batch (Cetak Lembar A4):** Menghasilkan seluruh katalog barcode dalam satu lembar rapi siap cetak.
3. Ketuk **"Cetak Lembar Uji"** untuk mencetak di kertas, atau **"Unduh PNG / SVG"** untuk menyimpan gambar barcode.

---

### 1.5 Membaca Detail BTP & Memeriksa Mitos Pangan
1. Buka menu **Edukasi** melalui navigasi bawah.
2. Anda dapat:
   - Membaca modul **Mitos vs Fakta** seputar MSG, pewarna sintetis, pemanis buatan, dan kode E.
   - Menjelajahi 7 Kategori BTP resmi BPOM.
   - Mencari istilah bahan pangan tertentu pada kolom **Kamus BTP**.
3. Ketuk salah satu kartu BTP untuk membuka pop-up modal detail ilmiah yang memuat dasar hukum BPOM No. 11/2019 dan Codex Alimentarius.

---

## 2. PANDUAN PENGEMBANG & PENGUJIAN (DEVELOPER GUIDE)

### 2.1 Perintah Terminal (NPM Scripts)
| Perintah | Fungsi |
|:---|:---|
| `npm run dev` | Menjalankan server pengembangan Vite pada `http://localhost:5173/`. |
| `npm run dev -- --host` | Membuka server dev ke jaringan WiFi lokal (agar bisa dibuka dari browser HP). |
| `npm run build` | Melakukan kompilasi dan minifikasi seluruh aset proyek ke direktori `dist/`. |
| `npm run preview` | Menjalankan preview lokal dari hasil build `dist/`. |
| `npm run sync:data` | Menjalankan skrip Python untuk menyinkronkan data Excel ke file JavaScript. |

---

### 2.2 Panduan Pengujian Fitur OCR & Pembersih Noise
Untuk memverifikasi algoritma isolasi teks komposisi pada [`src/services/ocrMatcher.js`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/src/services/ocrMatcher.js):

1. **Kasus Uji: Teks Kemasan Panjang dengan Instruksi Penyimpanan & Tabel Gizi:**
   - Input teks:
     ```
     CARA PEMAKAIAN: Langsung diminum. KOMPOSISI : Fruktosa, Glukosa, Madu (2.305%), Air Demineral, Perisa Sintetik, Perisa alami karamel !!! Simpan di tempat sejuk dan kering. INFORMASI NILAI GIZI Takaran Saji: 200ml Energi Total: 70 kkal.
     ```
   - **Hasil yang Diharapkan:**
     - `extractCompositionSection()` memotong hanya bagian:  
       `KOMPOSISI : Fruktosa, Glukosa, Madu (2.305%), Air Demineral, Perisa Sintetik, Perisa alami karamel`
     - Kata `"Simpan"` **tidak boleh** memicu deteksi palsu untuk BTP `Dinatrium Inosinat (IMP)`.
     - BTP yang terdeteksi murni: `Perisa Sintetik`, `Karamel IV`, dan `Dekstrosa (Glukosa)`.
     - Bahan alami yang terdeteksi: `air`, `fruktosa`, `glukosa`, `madu`.

2. **Kasus Uji: Foto Tabel Informasi Nilai Gizi (Bukan Komposisi):**
   - Jika pengguna salah memotret tabel gizi yang hanya berisi: *"Lemak Total 0g, Protein 1g, Karbohidrat 15g"*.
   - **Hasil yang Diharapkan:**
     - Banner peringatan warna kuning otomatis muncul:  
       *"Terdeteksi Tabel Nilai Gizi, Bukan Komposisi. Silakan foto ulang bagian KOMPOSISI di samping kemasan."*

---

### 2.3 Solusi Masalah Umum (Troubleshooting)

#### 1. Kamera Tidak Bisa Dibuka pada Browser Laptop / HP
- **Penyebab:** Peramban modern mewajibkan protokol aman (`https://` atau `localhost`) untuk mengakses API kamera WebRTC (`getUserMedia`).
- **Solusi:**
  - Jika mengakses di laptop sendiri: Gunakan `http://localhost:5173/` (Localhost diperlakukan aman oleh browser).
  - Jika mengakses dari HP melalui IP lokal (misal: `http://192.168.1.5:5173/`):
    - Pada Google Chrome di HP: Buka `chrome://flags/#unsafely-treat-insecure-origin-as-secure`.
    - Tambahkan URL IP tersebut lalu pilih *Enabled* dan restart Chrome.
    - Atau gunakan deployment **Vercel** resmi (Sangat Disarankan, Gratis & Permanen HTTPS):
      ```bash
      npx vercel --prod
      ```
      Vercel menyediakan tautan HTTPS permanen gratis (cth: `https://btpguide.vercel.app`) sehingga kamera HP dapat langsung digunakan tanpa kendala izin keamanan atau batas waktu sesi.

#### 2. Tulisan Berwarna Abu Terlalu Samar
- Seluruh variabel warna teks telah diatur di [`src/styles/variables.css`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/src/styles/variables.css).
- Warna teks sekunder menggunakan rasio kontras WCAG AA (`#506055` / `#17231C`) untuk menjamin keterbacaan tinggi di luar ruangan.

---

## 3. PANDUAN DEPLOYMENT KE CLOUD

Aplikasi BTPGuide adalah aplikasi web statis modern (*Client-Side Rendering*) tanpa dependensi server Node.js khusus pada saat runtime. Oleh karena itu, aplikasi dapat di-deploy secara gratis dan instan di berbagai platform:

### 3.1 Deploy ke Vercel
1. Pastikan repositori sudah di-push ke GitHub.
2. Buka dashboard [Vercel](https://vercel.com) dan pilih **"New Project"**.
3. Hubungkan repositori GitHub `BTPGuide`.
4. Vercel akan otomatis mendeteksi konfigurasi:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Klik **"Deploy"**. Dalam ~30 detik, aplikasi langsung aktif dengan sertifikat SSL HTTPS otomatis.

### 3.2 Deploy ke Netlify
1. Buka [Netlify](https://www.netlify.com/) dan pilih **"Import from Git"**.
2. Masukkan build settings:
   - **Build Command:** `npm run build`
   - **Publish directory:** `dist`
3. Klik **"Deploy site"**.

