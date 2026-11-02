# ARSITEKTUR SISTEM & SPESIFIKASI DATABASE
## BTPGuide - Arsitektur Modular & Schema Supabase PostgreSQL
**Dokumen Teknis:** Backend, Data Layer, & Relational Architecture  
**Target Platform:** Supabase BaaS (PostgreSQL 15+) & Client-side Web  

---

## 1. RINGKASAN ARSITEKTUR

Aplikasi BTPGuide mengadopsi prinsip arsitektur **Clean Architecture & Client-first Decoupled Services**. Sistem dirancang agar dapat beroperasi penuh secara mandiri di sisi peramban (menggunakan basis data lokal terkompilasi dan LocalStorage), namun memiliki lapisan abstraksi API (`src/services/api/`) yang **100% kompatibel dan siap dihubungkan langsung ke Supabase PostgreSQL**.

### Diagram Tingkatan Arsitektur (Layered Architecture)
```
┌────────────────────────────────────────────────────────┐
│             PRESENTATION LAYER (UI Screens)            │
│   Home, Scanner, Composition, OCR Analysis, Product   │
│   Detail, Education/Encyclopedia, History, Profile     │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│              BUSINESS & CONTROLLER LAYER               │
│   - Router & App Controller (main.js)                  │
│   - OCR Preprocessing & Matcher (ocrMatcher.js)        │
│   - Barcode & SVG Generator (codeGenerator.js)         │
│   - Vision Scanner Engine (scanner.js)                 │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│               SERVICE & REPOSITORY LAYER               │
│   - ProductService (Query produk & barcode EAN-13)     │
│   - BtpService (Kamus BTP, kategori & regulasi)        │
│   - ScanLogService (Perekaman aktivitas pemindaian)    │
│   - StorageService (Penyimpanan lokal & caching)       │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                 DATA PERSISTENCE LAYER                 │
│   [Mode Lokal]                 [Mode Cloud Supabase]   │
│   src/data/*.js                 PostgreSQL Database    │
│   LocalStorage                  Row Level Security     │
└────────────────────────────────────────────────────────┘
```

---

## 2. SKEMA DATABASE RELASIONAL (POSTGRESQL DDL)

Berikut adalah rancangan skrip DDL (*Data Definition Language*) SQL yang siap dieksekusi pada Supabase SQL Editor:

```sql
-- ============================================================
-- 1. TABEL KATEGORI BTP (categories)
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    technical_function TEXT NOT NULL,
    description TEXT,
    icon VARCHAR(50) DEFAULT 'flask',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. TABEL BAHAN TAMBAHAN PANGAN (btp / additives)
-- ============================================================
CREATE TABLE IF NOT EXISTS btp (
    id VARCHAR(100) PRIMARY KEY,
    category_id VARCHAR(50) REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    alternative_names TEXT[] DEFAULT '{}',
    ins_code VARCHAR(50),
    chemical_name VARCHAR(150),
    function VARCHAR(150) NOT NULL,
    explanation TEXT NOT NULL,
    why_used TEXT NOT NULL,
    common_foods TEXT[] DEFAULT '{}',
    safety_context TEXT NOT NULL,
    reference_source VARCHAR(255) NOT NULL,
    search_keywords TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. TABEL PRODUK KEMASAN (products)
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(100) PRIMARY KEY,
    barcode VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url TEXT,
    net_weight VARCHAR(50),
    serving_size VARCHAR(50),
    raw_ingredients TEXT NOT NULL,
    verification_note TEXT,
    data_source VARCHAR(100) DEFAULT 'BPOM & Kemasan Aktual',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. TABEL RELASI PRODUK & BTP (product_btp - Many-to-Many)
-- ============================================================
CREATE TABLE IF NOT EXISTS product_btp (
    id BIGSERIAL PRIMARY KEY,
    product_id VARCHAR(100) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    btp_id VARCHAR(100) NOT NULL REFERENCES btp(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'terdeteksi',
    mapping_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(product_id, btp_id)
);

-- ============================================================
-- 5. TABEL PENGGUNA & SESI (users)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(100) PRIMARY KEY,
    user_agent TEXT,
    ip_hash VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. TABEL RIWAYAT & LOG PEMINDAIAN (scan_logs)
-- ============================================================
CREATE TABLE IF NOT EXISTS scan_logs (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(100) REFERENCES users(id) ON DELETE SET NULL,
    product_id VARCHAR(100) REFERENCES products(id) ON DELETE SET NULL,
    barcode VARCHAR(50),
    product_name VARCHAR(200),
    scan_method VARCHAR(30) CHECK (scan_method IN ('barcode', 'composition')),
    additives_count INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'tersedia',
    scanned_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEKS PERFORMA QUERY
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_btp_category ON btp(category_id);
CREATE INDEX IF NOT EXISTS idx_product_btp_prod ON product_btp(product_id);
CREATE INDEX IF NOT EXISTS idx_product_btp_btp ON product_btp(btp_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_scanned_at ON scan_logs(scanned_at DESC);
```

---

## 3. INTEGRASI SUPABASE & SERVICE ABSTRACTION

Aplikasi telah dilengkapi service client abstraction pada [`src/services/supabase.js`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/src/services/supabase.js):

### 3.1 Pola Kerja Hybrid (Dual Mode)
```javascript
// Konfigurasi Supabase Client
const SUPABASE_CONFIG = {
  url: 'https://xyzcompany.supabase.co', // Ganti dengan URL Supabase aktif
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', // Ganti dengan Anon Key aktif
  isConfigured: false // Set true jika ingin beralih ke live database Supabase
};
```
1. **Saat `isConfigured: false` (Default Development / Offline):**
   - Service secara elegan menggunakan database lokal yang tersimpan di `src/data/*.js`.
   - Tidak ada error jaringan, latensi nol, dan aplikasi siap dipresentasikan tanpa koneksi internet.
2. **Saat `isConfigured: true` (Production Supabase):**
   - Service otomatis mengirimkan permintaan REST / RPC ke instance Supabase.
   - Perekaman scan log masuk ke tabel PostgreSQL terpusat untuk analitik tren produk nasional.

### 3.2 Lapisan API Service (`src/services/api/`)
- **`productService.js`:**
  - `getByBarcode(barcode)`: Mencari produk berdasarkan 13-digit EAN.
  - `getById(id)`: Mengambil detail lengkap produk beserta BTP terpetakan.
  - `getAll()`: Mengambil daftar 30 produk populer.
  - `search(query)`: Pencarian teks bebas nama produk atau barcode.
- **`btpService.js`:**
  - `getAll()`: Mengambil 29 data BTP resmi.
  - `getByCategory(categoryId)`: Memfilter BTP berdasarkan 7 fungsi BPOM.
  - `search(query)`: Mencari nama BTP atau kode INS.
- **`scanLogService.js`:**
  - `logScan(scanData)`: Mencatat aktivitas pemindaian.
  - `getRecentLogs(limit)`: Mengambil riwayat log terbaru untuk dashboard analitik.

---

## 4. PIPELINE SINKRONISASI DATASET OTOMATIS (EXCEL KE JS)

Untuk menjaga integritas dan transparansi data akademik, seluruh basis data produk disusun di Microsoft Excel [`docs/data/BTPGuide_Product_Data.xlsx`](file:///d:/Kuliah/Semester%205/Tekno/Project/BTPGuide/docs/data/BTPGuide_Product_Data.xlsx).

### Alur Pipeline (`scripts/sync_data.py`)
```
[ docs/data/BTPGuide_Product_Data.xlsx ]
  Sheet 1: Product Data (30 Produk)
  Sheet 2: Product-BTP Mapping (103 Relasi)
                 │
                 ▼ (Dijalankan via: npm run sync:data)
       [ scripts/sync_data.py ]
  - Parse file ZIP & XML internal Excel murni (tanpa dependensi openpyxl)
  - Ekstraksi Shared Strings & Cell Coordinates
  - Resolusi nama BTP ke ID relasi unik
  - Penggabungan katalog foto dari docs/data/product_images.json
                 │
                 ▼
       [ src/data/products.js ]
  File ES6 Module JavaScript siap saji dengan struktur relasi lengkap.
```

Keuntungan pipeline ini:
1. Dosen atau reviewer dapat mengedit atau memeriksa dataset secara nyaman di Excel.
2. Cukup jalankan satu baris perintah `npm run sync:data`, seluruh kode aplikasi langsung terbarui dalam hitungan detik.

