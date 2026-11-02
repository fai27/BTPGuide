# DOKUMENTASI LENGKAP PROYEK BTPGUIDE
## Panduan Cerdas & Edukasi Bahan Tambahan Pangan (BTP) Berbasis Web
**Mata Kuliah / Bidang:** Teknologi & Rekayasa Perangkat Lunak (Semester 5)  
**Versi Aplikasi:** v1.0.0 (Production Ready)  
**Slogan:** *"Kenali isi makananmu, pilih dengan lebih bijak."*  

---

## DAFTAR ISI
1. [Ringkasan Eksekutif & Latar Belakang](#1-ringkasan-eksekutif--latar-belakang)
2. [Tujuan & Sasaran Proyek](#2-tujuan--sasaran-proyek)
3. [Landasan Regulasi & Keamanan Pangan](#3-landasan-regulasi--keamanan-pangan)
4. [Arsitektur Sistem & Alur Pengguna (User Flow)](#4-arsitektur-sistem--alur-pengguna-user-flow)
5. [Arsitektur Data & Model Database (Supabase PostgreSQL)](#5-arsitektur-data--model-database-supabase-postgresql)
6. [Fitur-Fitur Utama Aplikasi](#6-fitur-fitur-utama-aplikasi)
7. [Inovasi Mesin OCR & Pemrosesan Bahasa Alami](#7-inovasi-mesin-ocr--pemrosesan-bahasa-alami)
8. [Struktur Direktori & Teknologi yang Digunakan](#8-struktur-direktori--teknologi-yang-digunakan)
9. [Katalog Dataset Produk & BTP](#9-katalog-dataset-produk--btp)
10. [Panduan Instalasi & Pengoperasian](#10-panduan-instalasi--pengoperasian)
11. [Prinsip Etika & Pendekatan Non-Chemophobia](#11-prinsip-etika--pendekatan-non-chemophobia)
12. [Kesimpulan & Rencana Pengembangan Masa Depan](#12-kesimpulan--rencana-pengembangan-masa-depan)

---

## 1. RINGKASAN EKSEKUTIF & LATAR BELAKANG

### 1.1 Latar Belakang Masalah
Di era modern, konsumsi makanan dan minuman kemasan olahan (*ultra-processed foods*) telah menjadi bagian tak terpisahkan dari gaya hidup masyarakat Indonesia. Namun, terdapat kesenjangan literasi yang signifikan terkait pembacaan label komposisi pangan:
1. **Istilah Kimia yang Sulit Dipahami:** Mayoritas konsumen awam kesulitan memahami istilah Bahan Tambahan Pangan (BTP) seperti *INS 621*, *INS 330*, *Kalium Sorbat*, *Karamel IV*, atau *TBHQ*.
2. **Fenomena Chemophobia:** Beredar banyak mitos dan ketakutan tidak berdasar di media sosial bahwa semua bahan kimia sintetik pada makanan berbahaya atau beracun, padahal BTP legal memiliki fungsi teknologi penting (pengawet untuk mencegah bakteri, antioksidan untuk mencegah ketengikan) dan aman selama dikonsumsi dalam batas *Acceptable Daily Intake* (ADI).
3. **Keterbatasan Alat Bantu Praktis:** Belum tersedia aplikasi berbasis web di Indonesia yang mampu memindai barcode EAN-13 sekaligus memproses foto daftar komposisi (OCR) secara instan, transparan, dan terhubung langsung ke basis regulasi resmi BPOM RI tanpa mewajibkan pengguna mengunduh aplikasi berukuran besar di toko aplikasi.

### 1.2 Solusi: BTPGuide
**BTPGuide** adalah platform aplikasi web pintar (*Progressive Web App-ready*) yang memungkinkan konsumen, pelajar, mahasiswa, dan peneliti pangan memeriksa kandungan BTP produk secara instan melalui:
- **Pemindaian Barcode 1D (EAN-13)** menggunakan kamera peramban secara *real-time*.
- **Pemindaian Foto Komposisi (OCR In-Browser)** menggunakan pemrosesan gambar dan kecerdasan buatan berbasis *Tesseract AI* client-side tanpa dependensi server luar.
- **Generator Kode QR & Barcode** untuk mempermudah pengujian sampel laboratorium atau pameran produk.
- **Ensiklopedia Interaktif & Kamus BTP** yang menyajikan fungsi teknologi, alasan pemakaian oleh industri, dan evaluasi keamanan ilmiah berbasis standar **BPOM RI No. 11 Tahun 2019** dan **Codex Alimentarius CXS 192-1995**.

---

## 2. TUJUAN & SASARAN PROYEK

### 2.1 Tujuan Utama
1. Meningkatkan literasi keamanan pangan masyarakat Indonesia melalui interpretasi label komposisi makanan olahan secara cepat, tepat, dan mudah dipahami.
2. Mengikis fenomena *chemophobia* dengan menghadirkan edukasi ilmiah yang objektif dan transparan.
3. Mengembangkan purwarupa aplikasi web modern responsif (*mobile-first* dan *desktop workstation*) yang cepat, ringan, dan mandiri (*zero external backend failure*).

### 2.2 Target Pengguna (User Persona)
- **Masyarakat Umum & Ibu Rumah Tangga:** Ingin mengetahui apakah jajanan anak atau makanan keluarga aman dari pengawet dan pewarna berlebih.
- **Individu dengan Sensitivitas Tertentu:** Penderita asam urat, alergi natrium benzoat, atau individu yang membatasi asupan pemanis buatan/purin.
- **Mahasiswa & Akademisi:** Memerlukan data referensi cepat terkait nomor INS/E, nama ilmiah bahan, dan dasar hukum BPOM saat praktikum atau penelitian teknologi pangan.

---

## 3. LANDASAN REGULASI & KEAMANAN PANGAN

Aplikasi BTPGuide dibangun di atas fondasi hukum dan standar ilmiah resmi:

### 3.1 Peraturan Dalam Negeri (Indonesia)
1. **Peraturan BPOM RI No. 11 Tahun 2019 tentang Bahan Tambahan Pangan:**
   - Mengatur 27 golongan fungsi BTP yang diizinkan beredar di Indonesia.
   - Menetapkan Batas Maksimum Penggunaan (BTM) per kategori pangan (numerik numerik mg/kg atau CPPOB / *Good Manufacturing Practice*).
2. **Peraturan BPOM RI No. 31 Tahun 2018 tentang Label Pangan Olahan:**
   - Menetapkan kewajiban pencantuman nama golongan BTP dan nama jenis/nomor indeks internasional (INS) pada kemasan.

### 3.2 Standar Internasional
1. **Codex Alimentarius Commission (FAO/WHO) CXS 192-1995:** *General Standard for Food Additives* (GSFA).
2. **JECFA (Joint FAO/WHO Expert Committee on Food Additives):** Penetapan nilai evaluasi toksikologi dan *Acceptable Daily Intake* (ADI).
3. **FEMA (Flavor and Extract Manufacturers Association):** Daftar GRAS (*Generally Recognized As Safe*) untuk senyawa perisa alami dan sintetik.

### 3.3 7 Kategori Utama BTP yang Ditampilkan di BTPGuide
| No | Kategori BTP | Fungsi Teknologi Pangan | Contoh Bahan Terdaftar |
|:--:|:---|:---|:---|
| 1 | **Pengawet** | Menghambat pertumbuhan mikroba, jamur, dan ragi agar makanan tahan lama. | Natrium Benzoat (INS 211), Kalium Sorbat (INS 202). |
| 2 | **Pewarna Pangan** | Memperbaiki atau memperkuat warna alami yang memudar saat pemanasan. | Karamel IV (INS 150d), Tartrazin (INS 102), Sunset Yellow (INS 110). |
| 3 | **Pemanis (Alami & Buatan)** | Memberikan rasa manis dengan kalori rendah atau terkontrol. | Sukralosa (INS 955), Aspartam (INS 951), Sorbitol (INS 420). |
| 4 | **Penguat Rasa (Flavour Enhancer)** | Memperkuat cita rasa gurih (*umami*) alami pada masakan. | Mononatrium Glutamat (MSG / INS 621), Dinatrium Inosinat (IMP / INS 631), Dinatrium Guanilat (GMP / INS 627). |
| 5 | **Pengatur Keasaman** | Mempertahankan pH agar produk stabil dan mencegah patogen. | Asam Sitrat (INS 330), Natrium Sitrat (INS 331), Asam Malat (INS 296). |
| 6 | **Pengemulsi & Penstabil** | Menyatukan fase minyak dan air serta menjaga kekentalan tekstur. | Karagenan (INS 407), Lesitin Kedelai (INS 322), Mono & Digliserida (INS 471). |
| 7 | **Antioksidan Pangan** | Mencegah oksidasi lemak (ketengikan) pada makanan berlemak. | TBHQ (INS 319), BHT (INS 321), Tokoferol (Vitamin E / INS 307). |

---

## 4. ARSITEKTUR SISTEM & ALUR PENGGUNA (USER FLOW)

Aplikasi BTPGuide mengadopsi pola arsitektur **Single Page Application (SPA)** berbasis routing vanilla reaktif tanpa reload halaman.

### 4.1 Diagram Alur Aplikasi (Mermaid Flowchart)

```mermaid
flowchart TD
    %% Start
    Start(["Mulai: Buka BTPGuide"]) --> CheckOnboarding{"Pengguna Pertama Kali?"}
    CheckOnboarding -->|"Ya"| OnboardingScreen["Layar Onboarding: Edukasi Literasi Pangan"]
    OnboardingScreen -->|"Klik Mulai"| HomeScreen["Layar Beranda (Home Dashboard)"]
    CheckOnboarding -->|"Tidak"| HomeScreen

    %% Home Choices
    HomeScreen --> ActionChoice{"Pilih Tindakan"}
    ActionChoice -->|"Scan Barcode 1D"| ScannerScreen["Layar Scanner Kamera (html5-qrcode)"]
    ActionChoice -->|"Foto / Unggah Label"| CompositionScreen["Layar Foto Komposisi (WebRTC & Galeri)"]
    ActionChoice -->|"Generator QR & Barcode"| GeneratorScreen["Layar Generator Kode Uji"]
    ActionChoice -->|"Kamus & Ensiklopedia"| EduScreen["Layar Ensiklopedia BTP"]
    ActionChoice -->|"Riwayat Pemeriksaan"| HistoryScreen["Layar Riwayat Scan"]
    ActionChoice -->|"Profil & Regulasi"| ProfileScreen["Layar Profil & Regulasi BPOM"]

    %% Barcode Scanner Flow
    ScannerScreen --> ScanBarcodeAction[/"Arahkan Kamera / Pilih Barcode Demo"/]
    ScanBarcodeAction --> SearchDB["Cari Barcode di Basis Data Produk"]
    SearchDB --> FoundBarcode{"Barcode Terdaftar?"}
    FoundBarcode -->|"Ya"| ProductDetail["Layar Detail Produk & Hasil BTP"]
    FoundBarcode -->|"Tidak"| NotFoundScreen["Layar Produk Belum Terdaftar"]
    NotFoundScreen -->|"Tawarkan Solusi"| CompositionScreen

    %% OCR Composition Flow
    CompositionScreen --> CaptureAction[/"Potret Label / Unggah Gambar / Pilih Sampel"/]
    CaptureAction --> PreviewPhoto["Tampilkan Pratinjau Foto & Validasi Kualitas"]
    PreviewPhoto -->|"Klik Analisis"| OCRProcess["Layar Proses OCR: Tesseract.js AI"]
    
    OCRProcess --> SmartExtract["Algoritma Ekstraksi Cerdas: Isolasi Komposisi"]
    SmartExtract --> RegexMatch["Pencocokan Istilah BTP BPOM (Boundary Regex)"]
    RegexMatch --> OCRResultView["Tampilan Hasil Analisis Rapi & Terstruktur"]
    OCRResultView -->|"Klik Lihat Lengkap"| ProductDetail

    %% Product Detail Interactions
    ProductDetail --> DetailAction{"Aksi Detail"}
    DetailAction -->|"Buka Pop-up BTP"| BTPModal["Modal Detail Ilmiah BTP"]
    DetailAction -->|"Cetak QR Code"| GeneratorScreen
    DetailAction -->|"Simpan Riwayat"| HistoryScreen
    DetailAction -->|"Kembali"| HomeScreen
```

---

## 5. ARSITEKTUR DATA & MODEL DATABASE (SUPABASE POSTGRESQL)

Model data BTPGuide dirancang sesuai kaidah Normalisasi Database Relasional (3NF) dan siap dihubungkan langsung ke **Supabase (PostgreSQL BaaS)** melalui service client abstraction (`src/services/supabase.js`).

### 5.1 Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    CATEGORIES ||--o{ ADDITIVES : "mengelompokkan"
    PRODUCTS ||--o{ PRODUCT_ADDITIVES : "mengandung"
    ADDITIVES ||--o{ PRODUCT_ADDITIVES : "teridentifikasi_pada"
    USERS ||--o{ SCAN_HISTORIES : "melakukan"
    PRODUCTS ||--o{ SCAN_HISTORIES : "menghasilkan"

    CATEGORIES {
        string id PK "Slug kategori (cth: penguat-rasa)"
        string name "Nama resmi kategori BPOM"
        string technical_function "Deskripsi fungsi teknologi"
        string icon "Nama identifier ikon"
    }

    ADDITIVES {
        string id PK "Slug unik BTP (cth: mononatrium-glutamat)"
        string category_id FK "Referensi ke CATEGORIES.id"
        string name "Nama resmi BTP"
        string ins_code "Kode INS / E-Number (cth: INS 621)"
        string chemical_name "Nama kimiawi bahan"
        text explanation "Penjelasan ramah awam"
        text why_used "Alasan industri menggunakannya"
        text safety_context "Batas ADI dan evaluasi keamanan BPOM"
        string reference_source "Dasar hukum / rujukan regulasi"
        string[] search_keywords "Daftar kata kunci pencarian OCR"
    }

    PRODUCTS {
        string id PK "Slug produk (cth: indomie-mi-goreng)"
        string barcode UK "Nomor barcode EAN-13 (13 digit)"
        string name "Nama dagang produk"
        string brand "Merek / Produsen"
        string category "Kategori makanan/minuman"
        string image_url "URL foto produk"
        string net_weight "Berat bersih (cth: 85 g)"
        string serving_size "Takaran saji (cth: 1 bungkus)"
        text raw_ingredients "Teks asli komposisi pada kemasan"
        text verification_note "Catatan transparansi verifikasi kemasan"
        string data_source "Sumber data label"
        timestamp updated_at "Waktu pembaruan data"
    }

    PRODUCT_ADDITIVES {
        string id PK "UUID relasi Many-to-Many"
        string product_id FK "Referensi ke PRODUCTS.id"
        string additive_id FK "Referensi ke ADDITIVES.id"
        string status "Status: terdeteksi / perlu-verifikasi"
        text mapping_note "Catatan verifikasi mapping"
    }

    USERS {
        string id PK "ID sesi pengguna (anon-user / authenticated)"
        string user_agent "Informasi peramban pengguna"
        timestamp created_at "Waktu pembuatan sesi"
    }

    SCAN_HISTORIES {
        string id PK "UUID log pemindaian"
        string user_id FK "Referensi ke USERS.id"
        string product_id FK "Referensi ke PRODUCTS.id (nullable)"
        string barcode "Barcode yang dipindai (nullable)"
        string product_name "Nama produk atau label"
        string scan_method "Metode: barcode atau composition"
        int additives_count "Jumlah BTP yang terdeteksi"
        timestamp scanned_at "Waktu pemindaian"
    }
```

### 5.2 Spesifikasi Kolom Data Utama

#### Tabel `products` (30 Produk Sampel Terverifikasi)
Menyimpan informasi produk kemasan ritel Indonesia. Dilengkapi kolom `verification_note` untuk menjamin transparansi antara data kemasan fisik aktual dan mapping BTP.

#### Tabel `btp` / `additives` (29 Bahan Tambahan Pangan Resmi)
Menyimpan metadata lengkap setiap BTP: kode INS, nama kimiawi, fungsi pangan, penjelasan awam, alasan pemakaian industri, konteks keamanan (*ADI, CPPOB, JECFA*), dan sumber hukum regulasi BPOM.

#### Tabel `product_btp` (Junction Table 103 Pemetaan)
Memetakan hubungan relasional *Many-to-Many* antara produk dan bahan tambahan pangan yang terkandung di dalamnya.

---

## 6. FITUR-FITUR UTAMA APLIKASI

### 6.1 Beranda Cerdas (Home Dashboard)
- **Ringkasan Metrik Cepat:** Menampilkan jumlah BTP terdaftar (29 bahan) dan standar regulasi aktif (BPOM No. 11/2019).
- **Hero Card Tindakan Cepat:** Akses satu ketukan ke *Scan Barcode* atau *Foto Komposisi*.
- **Pencarian Cepat Real-time:** Pengguna dapat mengetikkan nama produk (*Indomie, Chitato, Teh Botol*) atau barcode untuk pencarian instan tanpa kamera.
- **Katalog Produk Populer:** Menampilkan kartu produk lengkap dengan jumlah BTP yang terkandung di dalamnya.

### 6.2 Pemindai Barcode Kamera (Barcode Scanner)
- **Engine:** Menggunakan pustaka teruji `html5-qrcode` yang mengakses kamera peramban secara langsung.
- **Fitur Canggih:**
  - *Reticle Guide Scanner:* Kotak bidik dengan garis laser pemindai animatif.
  - *Dukungan Format:* Barcode 1D (EAN-13, EAN-8, Code 128) dan QR Code 2D.
  - *Anti-Looping & Race Condition Guard:* Menghentikan pemrosesan ganda saat barcode terbaca berkali-kali dalam hitungan milidetik.
  - *Preset Barcode Demo Cepat:* Opsi pengujian langsung tanpa perlu membawa kemasan fisik.

### 6.3 Generator Barcode & QR Code (Generator Screen)
- **Kegunaan:** Membantu pengguna, pengembang, dosen, dan mahasiswa menguji fungsionalitas scanner.
- **Kemampuan:**
  - Menghasilkan **Barcode 1D (EAN-13)** dan **QR Code 2D** resolusi tinggi menggunakan SVG murni tanpa dependensi eksternal.
  - Cetak Lembar Pengujian (*Print A4 Testing Sheet*) berisi katalog barcode siap dipindai.
  - Unduh format gambar PNG atau SVG.

### 6.4 Pemotretan Komposisi Kemasan (Composition Capture)
- **WebRTC In-App Camera Viewfinder:** Membuka kamera depan/belakang langsung di dalam aplikasi (bukan sekadar memilih file dari galeri Windows/HP).
- **Panduan Foto Optimal:** Checklist petunjuk pencahayaan, ketajaman teks, dan bingkai komposisi.
- **Preset Foto Nyata:** Disediakan 5 foto kemasan sampel nyata untuk pengujian cepat.

### 6.5 Detail Produk & Edukasi BTP (Halaman Terpenting)
- **Hero Card Produk:** Foto kemasan, merek, kategori, takaran saji, dan catatan transparansi data.
- **Pemberitahuan Wajib Non-Chemophobia:**
  > *"Keberadaan BTP tidak otomatis berarti produk berbahaya. Penilaian harus mempertimbangkan jenis bahan, jumlah penggunaan, dan kepatuhan terhadap batas BPOM RI."*
- **Kartu Akordion Interaktif BTP:** Setiap BTP dapat dibuka untuk melihat:
  - Golongan fungsi teknologi pangan.
  - Penjelasan bahasa awam.
  - Alasan pemakaian oleh industri makanan.
  - Evaluasi keamanan, nilai ADI (*Acceptable Daily Intake*), dan batas BPOM.
  - Contoh makanan lain yang lazim menggunakannya.
  - Sumber regulasi resmi.
- **Modal Pop-Up Detail Ilmiah:** Penjelasan mendalam dengan tombol aksi cepat.

### 6.6 Ensiklopedia BTP & Mitos vs Fakta
- **Pusat Edukasi 7 Kategori BTP BPOM.**
- **Mitos atau Fakta Pangan Interaktif:**
  - *Mitos:* "MSG menyebabkan kerusakan otak dan sindrom restoran Cina." -> *Fakta Ilmiah:* Glutamat adalah asam amino alami yang ada pada tomat dan keju, dinyatakan aman oleh WHO & FDA (*GRAS*).
  - *Mitos:* "Semua pewarna sintetis menyebabkan kanker." -> *Fakta Ilmiah:* Pewarna terdaftar BPOM telah melalui uji toksikologi ketat dengan batas ADI yang aman.
  - *Mitos:* "Kode E pada makanan menandakan lemak babi." -> *Fakta Ilmiah:* Kode E (*Europe Code*) hanyalah sistem penomoran internasional untuk standardisasi BTP.
- **Kamus BTP Lengkap:** Pencarian istilah atau kode INS dengan *live filtering*.

### 6.7 Riwayat Pemindaian (Scan History)
- Tersimpan aman di penyimpanan lokal peramban (*LocalStorage*).
- Filter berdasarkan metode: *Semua*, *Barcode*, *Foto Komposisi*.
- Opsi simpan, salin teks analisis, atau bersihkan riwayat.

---

## 7. INOVASI MESIN OCR & PEMROSESAN BAHASA ALAMI

Salah satu pencapaian teknis terbesar dalam proyek ini adalah sistem pemrosesan teks kamera pada [`src/services/ocrMatcher.js`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/src/services/ocrMatcher.js) dan [`src/screens/ocrAnalysis.js`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/src/screens/ocrAnalysis.js).

### 7.1 Masalah Klasik OCR Kemasan Pangan
Saat pengguna memotret bagian belakang kemasan makanan, kamera menangkap seluruh teks kemasan yang sangat berantakan:
- Teks promosi (*marketing slogans*) di bagian atas.
- Petunjuk penyajian (*CARA PEMAKAIAN / CARA PENYAJIAN*).
- Petunjuk penyimpanan (*Simpan di tempat sejuk dan kering...*).
- Tabel Informasi Nilai Gizi (*NUTRITION FACTS*).
- Nomor registrasi pabrik, kode batch, tanggal kedaluwarsa, dan nomor izin BPOM.

Jika seluruh teks mentah tersebut langsung diolah, antarmuka menjadi berantakan (*text-dump*) dan timbul **False Positive** berbahaya.  
*Contoh kasus nyata:* Pada kemasan Madurasa, kalimat *"Simpan di tempat sejuk"* terbaca OCR menjadi *"S imp an di tempat sejuk"*. Sistem pencocokan sederhana akan mendeteksi kata `"imp"` sebagai **Dinatrium 5'-Inosinat (IMP)**, sehingga memunculkan kesimpulan salah bahwa madu mengandung penguat rasa kimiawi!

### 7.2 Solusi 1: Algoritma Isolasi Komposisi (`extractCompositionSection`)
BTPGuide menerapkan fungsi pemotongan pintar:
1. **Pendeteksian Header:** Mendeteksi awal blok bahan menggunakan pola regex:
   `/(?:KOMPOSISI|BAHAN\s*-\s*BAHAN|INGREDIENTS?|DAFTAR\s+BAHAN)\s*[:\.]?/i`
2. **Pendeteksian Stop Markers:** Menghentikan pemotongan teks secara otomatis ketika menemukan batas akhir alami kemasan Indonesia, seperti:
   - `SIMPAN DI / S IMP AN / PETUNJUK PENYIMPANAN / KEEP IN A COOL PLACE`
   - `INFORMASI NILAI GIZI / NUTRITION FACTS / TAKARAN SAJI`
   - `DIPRODUKSI OLEH / PRODUCED BY / BPOM RI / MD / ML`
   - `BAIK DIGUNAKAN SEBELUM / BEST BEFORE / KODE PRODUKSI`
   - `CARA PENYAJIAN / CARA PEMAKAIAN`
3. **Hasil:** Pengguna disajikan dengan teks komposisi yang bersih dan murni tanpa teks promosi atau tabel gizi yang mengganggu.

### 7.3 Solusi 2: Pencocokan Istilah Berbasis Boundary Regex
- Setiap kata kunci BTP dicocokkan menggunakan regex non-alphanumeric boundaries:
  `pattern = /(?:^|[^a-zA-Z0-9])(KEYWORD)(?![a-zA-Z0-9])/gi`
- Istilah singkatan pendek (seperti *IMP, GMP*) dieliminasi dari pencarian substring bebas dan hanya dicocokkan jika berada di dalam tanda kurung eksplisit `(IMP)` atau didahului oleh kata `inosinat`.
- Istilah diurutkan berdasarkan panjang karakter menurun (*longest-term first*), sehingga pencocokan spesifik (*"Perisa Sintetik"*) menang atas pencocokan umum (*"Perisa"*).
- Kata-kata bahan dasar pangan alami (*air, madu, fruktosa, tepung, susu, garam*) dipisahkan secara otomatis dari bahan tambahan pangan sintetik.

---

## 8. STRUKTUR DIREKTORI & TEKNOLOGI YANG DIGUNAKAN

### 8.1 Pohon Direktori Proyek
```
d:\Kuliah\Semester 5\Tekno\Project\BTPGuide/
├── index.html                     # HTML5 Single Page Application shell
├── package.json                   # Konfigurasi dependensi & npm scripts
├── vite.config.js                 # Konfigurasi Vite bundler
├── README.md                      # Dokumentasi ringkas repositori
├── docs/                          # DOKUMENTASI PROYEK & DATASET AKADEMIK
│   ├── DOKUMENTASI_PROYEK.md      # Master dokumentasi komprehensif
│   ├── ARSITEKTUR_DAN_DATABASE.md # Spesifikasi arsitektur & schema Supabase
│   ├── PANDUAN_PENGGUNA.md        # Manual operasional pengguna & pengembang
│   └── data/
│       ├── BTPGuide_Product_Data.xlsx # Dataset Excel resmi (3 sheets)
│       └── product_images.json        # Katalog URL gambar produk resmi
├── scripts/
│   └── sync_data.py               # Skrip sinkronisasi otomatis Excel ke JS
├── src/
│   ├── main.js                    # Controller router navigasi aplikasi
│   ├── flow.md                    # Alur logika Mermaid
│   ├── table.md                   # Spesifikasi ERD Mermaid
│   ├── components/                # Komponen UI modular
│   │   ├── btpModal.js            # Modal pop-up detail ilmiah BTP
│   │   ├── icons.js               # Library ikon Lucide (SVG render)
│   │   ├── modal.js               # Modal dialog konfirmasi
│   │   ├── navbar.js              # Navigasi header & mobile bottom bar
│   │   └── toast.js               # Notifikasi toast interaktif
│   ├── data/                      # Basis data lokal aplikasi
│   │   ├── additives.js           # 29 data BTP resmi BPOM No. 11/2019
│   │   ├── categories.js          # 7 kategori fungsi teknologi pangan
│   │   ├── demoScans.js           # Preset foto label kemasan
│   │   ├── myths.js               # Konten edukasi Mitos vs Fakta
│   │   └── products.js            # 30 sampel produk kemasan Indonesia
│   ├── screens/                   # Modul halaman aplikasi
│   │   ├── additiveDetail.js      # Layar ensiklopedia BTP
│   │   ├── composition.js         # Layar upload & live camera WebRTC
│   │   ├── education.js           # Layar edukasi & mitos pangan
│   │   ├── history.js             # Layar riwayat pemindaian
│   │   ├── home.js                # Layar beranda (dashboard utama)
│   │   ├── notFound.js            # Layar penanganan produk belum terdaftar
│   │   ├── ocrAnalysis.js         # Layar analisis teks OCR & isolasi bahan
│   │   ├── onboarding.js          # Layar panduan awal pengguna baru
│   │   ├── productDetail.js       # Layar detail produk & hasil BTP
│   │   ├── profile.js             # Layar profil, sistem & regulasi
│   │   ├── qrGenerator.js         # Layar generator barcode 1D & QR Code 2D
│   │   └── scanner.js             # Layar pemindai barcode kamera (html5-qrcode)
│   ├── services/                  # Layanan logika bisnis & API
│   │   ├── codeGenerator.js       # Engine pembentuk barcode & QR Code SVG
│   │   ├── ocrMatcher.js          # Algoritma ekstraksi komposisi & regex matcher
│   │   ├── ocrService.js          # Integrasi Tesseract AI client-side
│   │   ├── scanner.js             # Handler kamera & scanner EAN-13
│   │   ├── storage.js             # Abstraksi LocalStorage helper
│   │   ├── supabase.js            # Layer koneksi database Supabase PostgreSQL
│   │   └── api/                   # REST / RPC API service wrapper
│   │       ├── btpService.js      # Endpoint BTP & kategori
│   │       ├── productService.js  # Endpoint query produk & barcode
│   │       └── scanLogService.js  # Endpoint perekaman log aktivitas
│   └── styles/                    # Sistem desain CSS modular
│       ├── variables.css          # Token desain (warna, font, elevasi)
│       ├── base.css               # Reset elemen & tipografi dasar
│       ├── components.css         # Styling tombol, badge, card, modal
│       ├── layout.css             # Shell responsif (mobile-first & desktop)
│       └── screens.css            # Styling khusus tiap halaman
```

### 8.2 Rincian Teknologi (Tech Stack)
- **Frontend Core:** HTML5, Modern ES6 Modules (Vanilla JavaScript murni), CSS3 Modular.
- **Build Tooling:** Vite v8 (kompilasi kilat ~1 detik, *Zero Runtime Bloat*).
- **Barcode & Vision:**
  - `html5-qrcode`: Pemindaian barcode 1D / 2D melalui peramban webcam/kamera HP.
  - `tesseract.js`: Optical Character Recognition (OCR) bilingual (*ind+eng*) berbasis WebAssembly di sisi client.
  - WebRTC (`navigator.mediaDevices.getUserMedia`): Viewfinder kamera langsung dalam aplikasi.
- **Data & Sinkronisasi:**
  - Python 3 (`scripts/sync_data.py`): Membaca lembar kerja Excel `BTPGuide_Product_Data.xlsx` dan mengonversinya secara otomatis menjadi `src/data/products.js`.
  - Supabase PostgreSQL Client (`src/services/supabase.js`): Abstraksi query SQL relasional.
- **Iconography:** Lucide Icons (Inline SVG injection untuk kecepatan render maksimal).

---

## 9. KATALOG DATASET PRODUK & BTP

Dataset produk disusun secara empiris berdasarkan produk kemasan nyata yang beredar luas di minimarket Indonesia:

### 9.1 Ringkasan 30 Produk Sampel Terverifikasi
| No | Nama Produk | Merek | Kategori | Barcode EAN-13 | Jumlah BTP |
|:--:|:---|:---|:---|:---|:--:|
| 1 | Indomie Mi Goreng | Indomie | Mi Instan | 089686010023 | 8 BTP |
| 2 | Chitato Sapi Panggang | Chitato | Keripik Kentang | 8996001301019 | 6 BTP |
| 3 | Tehbotol Sosro Kotak | Tehbotol Sosro | Minuman Teh | 8998866100118 | 2 BTP |
| 4 | Coca-Cola Rasa Asli | Coca-Cola | Minuman Berkarbonasi | 8992761111018 | 4 BTP |
| 5 | Pocari Sweat | Pocari Sweat | Minuman Isotonik | 8992775111112 | 3 BTP |
| 6 | Taro Net Seaweed | Taro | Makanan Ringan | 8992741951016 | 5 BTP |
| 7 | Oreo Vanila | Oreo | Biskuit & Wafer | 7622210742115 | 4 BTP |
| 8 | Sari Roti Tawar Kupas | Sari Roti | Roti & Bakery | 8993077110116 | 4 BTP |
| 9 | Susu Ultra Milk Cokelat | Ultra Milk | Susu UHT | 8992696404410 | 3 BTP |
| 10 | Bango Kecap Manis | Bango | Bumbu Dapur | 8999999014216 | 2 BTP |
| 11 | Buavita Jus Jambu | Buavita | Minuman Sari Buah | 8999999042110 | 4 BTP |
| 12 | SilverQueen Cashew | SilverQueen | Cokelat & Permen | 8991001101114 | 3 BTP |
| 13 | ABC Sambal Asli | ABC | Saus & Sambal | 071117111011 | 4 BTP |
| 14 | Sedaap Mi Goreng | Wings Food | Mi Instan | 8998866200214 | 8 BTP |
| 15 | Lays Rumput Laut | Lays | Keripik Kentang | 8996001302214 | 5 BTP |
| 16 | Frestea Apel | Coca-Cola | Minuman Teh | 8992761211114 | 4 BTP |
| 17 | Fanta Strawberry | Coca-Cola | Minuman Berkarbonasi | 8992761311111 | 5 BTP |
| 18 | Mizone Lychee Lemon | Danone | Minuman Isotonik | 8992751111118 | 4 BTP |
| 19 | Kusuka Keripik Singkong | Kusuka | Keripik Singkong | 8993175111114 | 4 BTP |
| 20 | Roma Kelapa | Mayora | Biskuit & Wafer | 8996001410117 | 3 BTP |
| 21 | Indomilk Susu Kental Manis | Indomilk | Susu Kental Manis | 8992696111110 | 3 BTP |
| 22 | Saori Saus Tiram | Ajinomoto | Bumbu Masak | 8992771111116 | 5 BTP |
| 23 | Minute Maid Pulpy Orange | Coca-Cola | Minuman Sari Buah | 8992761411118 | 4 BTP |
| 24 | Cha-Cha Milk Chocolate | Delfi | Cokelat & Permen | 8991001211110 | 4 BTP |
| 25 | Dua Belibis Saus Tomat | Anggana Catur Prima | Saus & Sambal | 8992731111112 | 4 BTP |
| 26 | Lemonilo Mie Goreng | Lemonilo | Mi Sehat | 8997207430018 | 3 BTP |
| 27 | Pringles Original | Kellogg's | Keripik Kentang | 8886467100010 | 2 BTP |
| 28 | Nescafe Classic | Nestle | Kopi Instan | 8992695111111 | 1 BTP |
| 29 | Sprite Lemon | Coca-Cola | Minuman Berkarbonasi | 8992761511115 | 3 BTP |
| 30 | Madurasa Original | Combiphar | Madu & Minuman | 8992781111110 | 3 BTP |

---

## 10. PANDUAN INSTALASI & PENGOPERASIAN

### 10.1 Prasyarat Sistem
- **Sistem Operasi:** Windows 10/11, macOS, atau Linux.
- **Node.js:** Versi 18.x atau yang lebih baru.
- **Peramban Web:** Google Chrome, Microsoft Edge, Safari, atau Firefox versi modern dengan dukungan WebRTC camera dan WebAssembly.
- **Python (Opsional, untuk sinkronisasi dataset):** Versi 3.8 ke atas.

### 10.2 Langkah Instalasi Lokal
1. Buka terminal pada folder proyek:
   ```bash
   cd "d:\Kuliah\Semester 5\Tekno\Project\BTPGuide"
   ```
2. Instal dependensi Node.js:
   ```bash
   npm install
   ```

### 10.3 Menjalankan Server Pengembangan (Dev Server)
Jalankan perintah:
```bash
npm run dev
```
Buka peramban pada alamat lokal yang tertera:
```
http://localhost:5173/
```

### 10.4 Menguji di Ponsel / Perangkat Eksternal
Untuk menguji kamera pemindai langsung di smartphone melalui jaringan WiFi lokal yang sama:
```bash
npm run dev -- --host
```
Akses URL IP jaringan lokal yang tampil di terminal (misal: `http://192.168.1.5:5173/`) dari browser ponsel Anda. Pastikan memberikan izin akses kamera (*Camera Permission: Allow*).

### 10.5 Menjalankan Sinkronisasi Dataset Excel
Jika Anda memperbarui data produk pada file Excel `docs/data/BTPGuide_Product_Data.xlsx`:
```bash
npm run sync:data
```
Skrip Python `scripts/sync_data.py` akan otomatis membaca file Excel dan meregenerasi file `src/data/products.js` secara otomatis.

### 10.6 Build Produksi (Deploy Ready)
Untuk mengompilasi bundel produksi yang telah diminifikasi:
```bash
npm run build
```
File hasil build akan berada di direktori `dist/` dan siap diunggah ke platform hosting statis seperti **Vercel, Netlify, Cloudflare Pages, atau GitHub Pages**.

---

## 11. PRINSIP ETIKA & PENDEKATAN NON-CHEMOPHOBIA

Dalam pengembangan aplikasi BTPGuide, tim menjunjung tinggi tiga prinsip etika utama:

1. **Anti-Sensasionalisme (Objektivitas Ilmiah):**
   Aplikasi **tidak pernah** memberikan label *"Bahaya"*, *"Racun"*, atau *"Jauhi"* pada produk kemasan berizin edar BPOM tanpa dasar ilmiah. Setiap informasi disajikan secara netral dengan penjelasan fungsi teknologi dan rujukan batas keamanan resmi.
2. **Edukasi Berimbang:**
   Pengguna diberi pemahaman bahwa tanpa BTP seperti pengawet atau antioksidan, makanan kemasan akan cepat berjamur, membusuk, dan berisiko tinggi menyebabkan keracunan makanan oleh bakteri *Clostridium botulinum* atau *Salmonella*.
3. **Pemberdayaan Konsumen:**
   Tujuan akhir BTPGuide adalah memberdayakan konsumen agar dapat membuat keputusan belanja yang bijak (*informed choice*), khususnya bagi kelompok rentan seperti balita, lansia, atau individu hipersensitif.

---

## 12. KESIMPULAN & RENCANA PENGEMBANGAN MASA DEPAN

### 12.1 Kesimpulan
Proyek **BTPGuide** berhasil membuktikan bahwa teknologi web modern (*Single Page Application*, *Vanilla JS*, *html5-qrcode*, dan *Tesseract AI OCR*) mampu dikombinasikan dengan basis data pangan resmi BPOM RI untuk menciptakan alat bantu literasi kesehatan masyarakat yang cepat, akurat, ringan, dan tidak memerlukan server mahal. Algoritma isolasi komposisi cerdas dan pencocokan berbasis regex terbukti mampu menekan kesalahan pembacaan label hingga tingkat minimal.

### 12.2 Rencana Pengembangan Selanjutnya (Roadmap)
1. **Integrasi Live Supabase PostgreSQL:** Mengaktifkan sinkronisasi cloud real-time untuk penambahan produk crowdsourcing oleh komunitas (*community-contributed products*).
2. **PWA Offline Service Worker:** Menyediakan instalasi aplikasi ke homescreen ponsel (*Add to Home Screen*) dengan kemampuan pencarian barcode saat offline total.
3. **Kalkulator Akumulasi ADI Harian:** Memungkinkan pengguna menghitung estimasi asupan harian BTP tertentu (misal: natrium benzoat) berdasarkan jumlah porsi makanan yang dikonsumsi dalam sehari.
4. **Dukungan Multi-Bahasa:** Penambahan opsi bahasa Inggris penuh untuk turis mancanegara yang berbelanja produk lokal di Indonesia.

---
**BTPGuide Development Team**  
*Teknologi & Rekayasa Perangkat Lunak - Semester 5*  
Dokumentasi ini disusun dan diperbarui pada November 2026.

