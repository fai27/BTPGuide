# Evaluasi UX End-to-End (Customer Journey) & Iterasi LabelCek

Dokumen ini disusun sebagai tindak lanjut arahan Dosen Pembimbing (Tri Aji Nugroho, S.T., M.T.) untuk memposisikan tim sebagai **calon pengguna/pembeli layanan LabelCek (pelaku UMKM pangan & pendamping)**, menguji pengalaman pengguna langkah demi langkah, mengidentifikasi friksi (*pain point*), dan melakukan iterasi pada aplikasi.

---

## 1. Simulasi Customer Journey & Evaluasi Kritis (Step-by-Step)

### Tahap 1: Masalah & Pencarian (*Discovery*)
- **Skenario Pengguna:** Pemilik UMKM camilan/bumbu/kue mau mengajukan **SPP-IRT** atau masuk minimarket, lalu ragu apakah label & pengawetnya sudah sesuai aturan atau takut ditolak Dinkes setelah terlanjur cetak kemasan.
- **Yang Dilakukan:** Mencari di Google (*"cara menulis komposisi label PIRT"*, *"cek pengawet makanan BPOM"*) atau melihat konten edukasi di Instagram/TikTok.
- **Friksi yang Ditemukan:**
  - Jika konten hanya membahas BTP untuk konsumen umum (konsep BTPGuide lama), UMKM tidak merasa produk ini dibuat untuk mereka.
- **Penyesuaian (*Adjustment*):**
  - Posisikan konten & kamus BTP gratis (`#education` / `#scanner`) sebagai *lead magnet* SEO/sosmed, dengan *hook* utama: **"Cek Label & BTP Sebelum Cetak Kemasan dan Daftar P-IRT"**.

### Tahap 2: Klik & Kesan Pertama (*Landing Page* `#landing`)
- **Yang Dilihat Pengguna:** Judul jelas *"Periksa Label dan Bahan Tambahan Pangan Sebelum Kemasan Dicetak"*, tombol utama **Unggah & Periksa Label**, **Susun Teks Komposisi**, dan pratinjau langsung status **Hijau / Kuning / Merah**.
- **Friksi yang Ditemukan:**
  - Sebelumnya belum ada informasi paket layanan & harga (Rp50rb–150rb) maupun tombol pemesanan, sehingga calon pembeli yang tertarik tidak tahu harus bayar ke mana atau apa bedanya layanan gratis vs berbayar.
- **Penyesuaian (*Adjustment*):**
  - Ditambahkan bagian **Pilih Layanan Sesuai Kebutuhan UMKM** pada `src/screens/landing.js` berisi 3 paket jelas: **Uji Coba Mandiri (Gratis)**, **Cek & Perbaikan Manual (Rp50rb–150rb/produk)**, dan **Paket Pendamping (Lisensi Binaan)** lengkap dengan modal pemesanan (`openServiceOrderModal`).

### Tahap 3: Pemakaian Fitur Inti (`#composition`, `#ocr-analysis`, `#builder`)
- **Yang Dilakukan:** Mengunggah foto desain label atau menempel teks komposisi -> melihat checklist 8 elemen wajib, alergen, dan status BTP.
- **Friksi yang Ditemukan:**
  - Input takaran BTP memakai satuan `mg/kg`, sedangkan UMKM rumahan terbiasa menimbang dalam **gram per kg adonan**.
  - Ketika hasil audit berstatus **Kuning** atau **Merah**, pengguna butuh jalur cepat untuk meminta bantuan manusia/ahli pangan, bukan hanya daftar error.
- **Penyesuaian (*Adjustment*):**
  - Ditambahkan panduan konversi langsung di input takaran BTP (`1 gram per 1 kg adonan = 1.000 mg/kg`) pada `src/screens/ocrAnalysis.js`.
  - Ditambahkan tombol **Minta Review Ahli / Cek Manual** langsung di halaman hasil audit yang otomatis membawa nama produk dan status audit ke form pemesanan.

### Tahap 4: Pendampingan Banyak UMKM (`#history` -> Dasbor Pendamping)
- **Yang Dilakukan:** Inkubator/PLUT/Dinas memantau kesiapan label beberapa UMKM binaan.
- **Adjustment:** Ditambahkan tab **Dasbor Pendamping** pada `src/screens/history.js` untuk melihat rekap jumlah produk status Hijau, Kuning, dan Merah serta daftar permintaan layanan yang tercatat.

---

## 2. Evaluasi Iterasi: Apakah Pelanggan Akan Puas & Membeli Berulang (*Repeat Purchase*)?

### Mengapa IYA (*Potensi Repeat Order*)
1. **Multi-Varian & Produk Baru:** Satu UMKM pangan jarang hanya punya 1 SKU; tiap rasa/varian baru (misal sambal teri, sambal bawang, sambal cumi) membutuhkan pengecekan komposisi, alergen, dan BTP tersendiri.
2. **Kebutuhan Naik Kelas:** UMKM yang awalnya hanya butuh P-IRT akan kembali saat ingin masuk ritel modern/minimarket atau mengubah desain kemasan.
3. **Pembeli Institusi (B2B/Pendamping):** Inkubator, PLUT, Dinas, dan program CSR membina puluhan hingga ratusan UMKM baru setiap angkatan (*recurring license*).

### Mengapa TIDAK (*Risiko Churn / Sekali Pakai*)
1. **Produk Tunggal:** UMKM mikro dengan 1 produk saja yang sudah lolos P-IRT tidak punya alasan mendesak untuk kembali dalam waktu dekat.
2. **Alternatif Gratis:** Jika hasil cek otomatis terasa terlalu teknis atau kaku, UMKM bisa kembali bertanya gratis di grup WhatsApp komunitas, ChatGPT/Gemini, atau langsung ke penyuluhan Dinkes.
3. **Sensitivitas Harga:** Untuk UMKM skala sangat kecil, tarif Rp50–150 ribu tetap terasa berat jika dibayar pribadi—solusinya sesuai dokumen adalah mengalihkan pembayar ke **pendamping (Inkubator/Dinas/CSR)** apabila konversi UMKM langsung < 5 dari 20.

---

## 3. Bahan Jawaban 7 Poin Diskusi Kelompok (Bagian 7 Dokumen)

1. **Pembeli sebenarnya adalah UMKM, bukan pembelanja?**
   Setuju. Pembelanja tidak punya urgensi membayar karena ada BPOM Mobile, Open Food Facts, dan AI gratis. UMKM menghadapi risiko nyata (cetak ulang kemasan & penolakan SPP-IRT).
2. **Segmen UMKM mana yang dipilih dulu?**
   **Bumbu/sambal dan camilan/kue kering** di sekitar kampus UAI & komunitas UMKM lokal, karena paling sering memakai pengawet/pewarna dan banyak yang sedang mengurus P-IRT.
3. **Siapa pembayar paling realistis?**
   Uji putaran pertama ke **UMKM langsung** (layanan manual Rp50–150 rb); jika kurang dari 5/20 yang membayar, fokus dialihkan ke **Inkubator/PLUT/Dinas/CSR** melalui Paket Pendamping.
4. **Siapa mitra ahli pangan/gizi?**
   Dosen/praktisi **Teknologi Pangan atau Ilmu Gizi** (termasuk jejaring akademisi internal kampus/FST) untuk memvalidasi basis aturan terhadap minimal 10 label nyata (target kesesuaian >= 80%).
5. **Verifikasi Dinkes gratis, apa yang membuat LabelCek tetap layak dibayar?**
   Kecepatan (**< 15 menit** vs menunggu jadwal penyuluhan/antrean verifikasi), pencegahan biaya **cetak ulang kemasan**, dan output **teks komposisi siap tempel** + laporan pra-verifikasi.
6. **Untuk UTS: tetap versi konsumen atau langsung pindah ke versi baru?**
   Langsung tampilkan **LabelCek (versi baru)** sebagai produk utama, dengan kamus BTP & barcode scanner **BTPGuide** diposisikan sebagai fitur edukasi/pemasaran gratis.
7. **Nama produk: BTPGuide, LabelCek, atau nama lain?**
   **LabelCek** (dengan sub-brand *"by BTPGuide"*) karena langsung menjelaskan fungsi produk bagi UMKM tanpa menghilangkan identitas awal proyek.
