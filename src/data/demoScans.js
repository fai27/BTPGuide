// Data contoh label kemasan UMKM untuk simulasi pemeriksaan LabelCek

export const DEMO_COMPOSITION_PRESETS = [
  {
    id: 'preset-roti-hijau',
    title: 'Roti Manis Cokelat UMKM (Contoh Lengkap)',
    category: 'Bakeri, Roti & Kue',
    foodCategoryId: 'bakeri-kue',
    rawOcrText: 'ROTI MANIS COKELAT SARI RASA\nKOMPOSISI: Tepung terigu, air, gula pasir, mentega, telur, ragi, garam, pengawet (kalsium propionat).\nMengandung alergen, lihat daftar bahan yang dicetak tebal.\nBerat Bersih: 120 g\nDiproduksi oleh: UMKM Sari Rasa, Kota Bandung 40115\nP-IRT No. 2063273010123-28\nKode Produksi: B260412\nBaik digunakan sebelum: 15 Desember 2026\nHalal Indonesia ID32110000123450123',
    imageBadge: 'Siap Cetak (Hijau)',
    estimatedConfidence: 97,
    imageUrl: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'preset-snack-kuning',
    title: 'Keripik Kentang Balado (Contoh Perlu Perbaikan Minor)',
    category: 'Makanan Ringan & Keripik',
    foodCategoryId: 'makanan-ringan',
    rawOcrText: 'KERIPIK KENTANG BALADO\nKOMPOSISI: Kentang 62%, minyak kelapa sawit (antioksidan TBHQ), bumbu balado (gula, garam, mononatrium glutamat, dinatrium inosinat, susu bubuk, pewarna).\nBerat Bersih: 85 g\nDiproduksi oleh: UMKM Berkah Jaya, Kab. Sleman\nP-IRT No. 2153404010889-27\nBaik digunakan sebelum: 20 November 2026',
    imageBadge: 'Perlu Perbaikan (Kuning)',
    estimatedConfidence: 95,
    imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'preset-minuman-merah',
    title: 'Bolu Kukus Pandan (Contoh BTP Salah Kategori & Label Kurang)',
    category: 'Bakeri, Roti & Kue',
    foodCategoryId: 'bakeri-kue',
    rawOcrText: 'BOLU KUKUS PANDAN\nKOMPOSISI: Tepung terigu, gula, telur, santan, pengawet natrium benzoat, tartrazin.',
    imageBadge: 'Revisi Penting (Merah)',
    estimatedConfidence: 93,
    imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'preset-jus-jeruk',
    title: 'Minuman Sari Jeruk Kemasan',
    category: 'Minuman Berperisa & Serbuk',
    foodCategoryId: 'minuman-berperisa',
    rawOcrText: 'SARI JERUK SEGAR\nKOMPOSISI: Air, gula pasir, konsentrat sari jeruk, pengatur keasaman (asam sitrat), pengawet (natrium benzoat), pewarna sintetik (kuning FCF CI 15985).\nIsi Bersih: 250 ml\nDiproduksi oleh: CV Segar Nusantara, Malang\nBPOM RI MD 266613001234\nBaik digunakan sebelum: 10 Oktober 2026',
    imageBadge: 'Label Minuman',
    estimatedConfidence: 94,
    imageUrl: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=400&q=80'
  }
];
