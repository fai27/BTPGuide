// Matriks Kategori Pangan UMKM & Batas Maksimum BTP (BTM)
// Mengacu pada Peraturan BPOM No. 11 Tahun 2019 tentang Bahan Tambahan Pangan
// dan Peraturan BPOM No. 31 Tahun 2018 tentang Label Pangan Olahan.

export const FOOD_CATEGORIES = [
  {
    id: 'bakeri-kue',
    code: '07.0',
    name: 'Bakeri, Roti & Kue',
    examples: 'Roti manis, bolu, brownies, kue kering, biskuit, donat'
  },
  {
    id: 'makanan-ringan',
    code: '15.0',
    name: 'Makanan Ringan & Keripik',
    examples: 'Keripik singkong/kentang, makaroni, kacang goreng, snack ekstrudat'
  },
  {
    id: 'minuman-berperisa',
    code: '14.1.4',
    name: 'Minuman Berperisa & Serbuk',
    examples: 'Teh kemasan, minuman rasa buah, kopi botol, minuman serbuk instan'
  },
  {
    id: 'saus-bumbu',
    code: '12.0',
    name: 'Saus, Sambal & Bumbu',
    examples: 'Sambal botol, saus tomat/cabai, kecap, bumbu tabur, kaldu bubuk'
  },
  {
    id: 'olahan-susu',
    code: '01.0',
    name: 'Susu & Olahan Susu',
    examples: 'Susu pasteurisasi, yogurt, es krim, puding susu'
  },
  {
    id: 'olahan-daging-ikan',
    code: '08.0 / 09.0',
    name: 'Olahan Daging, Unggas & Ikan',
    examples: 'Bakso, sosis, nugget, abon, pempek, otak-otak'
  },
  {
    id: 'kembang-gula-cokelat',
    code: '05.0',
    name: 'Kembang Gula, Selai & Cokelat',
    examples: 'Permen, selai buah, cokelat batangan, jeli'
  }
];

const ALL_CATEGORIES = FOOD_CATEGORIES.map(c => c.id);

function allowAll(maxMgPerKg) {
  const map = {};
  for (const id of ALL_CATEGORIES) {
    map[id] = { allowed: true, maxMgPerKg };
  }
  return map;
}

function allowMap(entries) {
  const map = {};
  for (const id of ALL_CATEGORIES) {
    map[id] = entries[id] || { allowed: false, maxMgPerKg: 0, note: 'Tidak tercantum untuk kategori pangan ini pada acuan dasar UMKM.' };
  }
  return map;
}

// Aturan penamaan (Golongan + Nama Jenis), peringatan wajib, dan BTM (mg/kg)
export const BTP_RULES = {
  'mononatrium-glutamat': {
    groupLabel: 'Penguat Rasa',
    shortName: 'Mononatrium L-Glutamat',
    limits: allowAll('CPPOB')
  },
  'dinatrium-inosinat': {
    groupLabel: 'Penguat Rasa',
    shortName: 'Dinatrium 5\'-Inosinat',
    limits: allowAll('CPPOB')
  },
  'dinatrium-guanilat': {
    groupLabel: 'Penguat Rasa',
    shortName: 'Dinatrium 5\'-Guanilat',
    limits: allowAll('CPPOB')
  },
  'asam-sitrat': {
    groupLabel: 'Pengatur Keasaman',
    shortName: 'Asam Sitrat',
    limits: allowAll('CPPOB')
  },
  'natrium-sitrat': {
    groupLabel: 'Pengatur Keasaman',
    shortName: 'Natrium Sitrat',
    limits: allowAll('CPPOB')
  },
  'asam-malat': {
    groupLabel: 'Pengatur Keasaman',
    shortName: 'Asam Malat',
    limits: allowAll('CPPOB')
  },
  'natrium-bikarbonat': {
    groupLabel: 'Pengembang',
    shortName: 'Natrium Hidrogen Karbonat',
    limits: allowAll('CPPOB')
  },
  'natrium-benzoat': {
    groupLabel: 'Pengawet',
    shortName: 'Natrium Benzoat',
    limits: allowMap({
      'minuman-berperisa': { allowed: true, maxMgPerKg: 600 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 1000 },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 1000, note: 'Berlaku untuk selai/jeli buah tertentu.' },
      'bakeri-kue': { allowed: false, maxMgPerKg: 0, note: 'Untuk roti/kue, BPOM umumnya mengizinkan Kalsium Propionat atau Kalium Sorbat, bukan Natrium Benzoat.' },
      'makanan-ringan': { allowed: false, maxMgPerKg: 0, note: 'Produk kering seperti keripik umumnya tidak memerlukan benzoat.' },
      'olahan-susu': { allowed: false, maxMgPerKg: 0, note: 'Tidak diizinkan pada susu cair/pasteurisasi.' },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Tidak diizinkan pada bakso/sosis/nugget.' }
    })
  },
  'kalium-sorbat': {
    groupLabel: 'Pengawet',
    shortName: 'Kalium Sorbat',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 1000 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 300 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 1000 },
      'olahan-susu': { allowed: true, maxMgPerKg: 1000, note: 'Khusus produk olahan susu terfermentasi/keju.' },
      'olahan-daging-ikan': { allowed: true, maxMgPerKg: 1000, note: 'Khusus permukaan produk olahan/ikan kering.' },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 1000 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 1000 }
    })
  },
  'kalsium-propionat': {
    groupLabel: 'Pengawet',
    shortName: 'Kalsium Propionat',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 2000 },
      'makanan-ringan': { allowed: false, maxMgPerKg: 0, note: 'Kalsium propionat khusus produk bakeri.' },
      'minuman-berperisa': { allowed: false, maxMgPerKg: 0, note: 'Tidak diperuntukkan bagi minuman.' },
      'saus-bumbu': { allowed: false, maxMgPerKg: 0, note: 'Tidak diperuntukkan bagi saus/bumbu.' },
      'olahan-susu': { allowed: false, maxMgPerKg: 0, note: 'Tidak diperuntukkan bagi olahan susu.' },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Tidak diperuntukkan bagi daging/ikan.' },
      'kembang-gula-cokelat': { allowed: false, maxMgPerKg: 0, note: 'Tidak diperuntukkan bagi kembang gula.' }
    })
  },
  'tartrazin': {
    groupLabel: 'Pewarna Sintetik',
    shortName: 'Tartrazin CI 19140',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 200 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 200 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 100 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 300 },
      'olahan-susu': { allowed: true, maxMgPerKg: 150, note: 'Untuk es krim/yogurt berperisa, bukan susu murni.' },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Daging/bakso/sosis segar umumnya dibatasi untuk pewarna sintetik.' },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 300 }
    })
  },
  'kuning-fcf': {
    groupLabel: 'Pewarna Sintetik',
    shortName: 'Kuning FCF CI 15985',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 200 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 200 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 100 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 300 },
      'olahan-susu': { allowed: true, maxMgPerKg: 150 },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Tidak dianjurkan/dibatasi pada olahan daging segar.' },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 300 }
    })
  },
  'karamel-iv': {
    groupLabel: 'Pewarna Alami',
    shortName: 'Karamel IV Amonia Sulfit',
    limits: allowAll('CPPOB')
  },
  'kurkumin': {
    groupLabel: 'Pewarna Alami',
    shortName: 'Kurkumin CI 75300',
    limits: allowAll('CPPOB')
  },
  'sukralosa': {
    groupLabel: 'Pemanis Buatan',
    shortName: 'Sukralosa',
    mandatoryWarning: 'Mengandung pemanis buatan, disarankan tidak dikonsumsi oleh anak di bawah 5 tahun, ibu hamil, dan ibu menyusui.',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 400 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 400 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 300 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 450 },
      'olahan-susu': { allowed: true, maxMgPerKg: 250 },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Pemanis buatan tidak lazim/tidak diizinkan untuk produk daging/ikan.' },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 1000 }
    })
  },
  'aspartam': {
    groupLabel: 'Pemanis Buatan',
    shortName: 'Aspartam',
    mandatoryWarning: 'Mengandung fenilalanin, tidak cocok untuk penderita fenilketonuria. Mengandung pemanis buatan, disarankan tidak dikonsumsi oleh anak di bawah 5 tahun, ibu hamil, dan ibu menyusui.',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 1700 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 500 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 600 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 350 },
      'olahan-susu': { allowed: true, maxMgPerKg: 1000 },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Tidak diizinkan untuk kategori olahan daging/ikan.' },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 3000 }
    })
  },
  'asesulfam-k': {
    groupLabel: 'Pemanis Buatan',
    shortName: 'Asesulfam-K',
    mandatoryWarning: 'Mengandung pemanis buatan, disarankan tidak dikonsumsi oleh anak di bawah 5 tahun, ibu hamil, dan ibu menyusui.',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 1000 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 350 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 600 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 500 },
      'olahan-susu': { allowed: true, maxMgPerKg: 350 },
      'olahan-daging-ikan': { allowed: false, maxMgPerKg: 0, note: 'Tidak diizinkan untuk kategori olahan daging/ikan.' },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 2000 }
    })
  },
  'sorbitol': {
    groupLabel: 'Pemanis Alami',
    shortName: 'Sorbitol',
    mandatoryWarning: 'Konsumsi berlebihan mempunyai efek laksatif.',
    limits: allowAll('CPPOB')
  },
  'lesitin-kedelai': {
    groupLabel: 'Pengemulsi',
    shortName: 'Lesitin Kedelai',
    limits: allowAll('CPPOB')
  },
  'mono-digliserida': {
    groupLabel: 'Pengemulsi',
    shortName: 'Mono dan Digliserida Asam Lemak',
    limits: allowAll('CPPOB')
  },
  'karagenan': {
    groupLabel: 'Penstabil',
    shortName: 'Karagenan',
    limits: allowAll('CPPOB')
  },
  'tbhq': {
    groupLabel: 'Antioksidan',
    shortName: 'TBHQ',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 200 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 200 },
      'minuman-berperisa': { allowed: false, maxMgPerKg: 0, note: 'TBHQ larut minyak, tidak diperuntukkan bagi minuman berbasis air.' },
      'saus-bumbu': { allowed: true, maxMgPerKg: 200, note: 'Berlaku untuk saus berbasis emulsi/minyak.' },
      'olahan-susu': { allowed: false, maxMgPerKg: 0, note: 'Tidak diizinkan pada susu cair/olahan susu segar.' },
      'olahan-daging-ikan': { allowed: true, maxMgPerKg: 100 },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 200 }
    })
  },
  'bht': {
    groupLabel: 'Antioksidan',
    shortName: 'Butil Hidroksitoluen (BHT)',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 200 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 200 },
      'minuman-berperisa': { allowed: false, maxMgPerKg: 0, note: 'BHT larut minyak, tidak digunakan untuk minuman air.' },
      'saus-bumbu': { allowed: true, maxMgPerKg: 100 },
      'olahan-susu': { allowed: false, maxMgPerKg: 0, note: 'Tidak diizinkan pada olahan susu cair.' },
      'olahan-daging-ikan': { allowed: true, maxMgPerKg: 100 },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 200 }
    })
  },
  'asam-askorbat': {
    groupLabel: 'Antioksidan',
    shortName: 'Asam Askorbat',
    limits: allowAll('CPPOB')
  },
  'tokoferol': {
    groupLabel: 'Antioksidan',
    shortName: 'Tokoferol',
    limits: allowAll('CPPOB')
  },
  'perisa-sintetik': {
    groupLabel: 'Perisa',
    shortName: 'Perisa Sintetik',
    limits: allowAll('CPPOB')
  },
  'dinatrium-difosfat': {
    groupLabel: 'Pengembang',
    shortName: 'Dinatrium Difosfat',
    limits: allowMap({
      'bakeri-kue': { allowed: true, maxMgPerKg: 5000 },
      'makanan-ringan': { allowed: true, maxMgPerKg: 2000 },
      'minuman-berperisa': { allowed: true, maxMgPerKg: 1000 },
      'saus-bumbu': { allowed: true, maxMgPerKg: 2200 },
      'olahan-susu': { allowed: true, maxMgPerKg: 2000 },
      'olahan-daging-ikan': { allowed: true, maxMgPerKg: 5000 },
      'kembang-gula-cokelat': { allowed: true, maxMgPerKg: 2500 }
    })
  },
  'kalsium-karbonat': {
    groupLabel: 'Pengatur Keasaman',
    shortName: 'Kalsium Karbonat',
    limits: allowAll('CPPOB')
  },
  'dekstrosa': {
    groupLabel: 'Pemanis Alami',
    shortName: 'Dekstrosa',
    limits: allowAll('CPPOB')
  }
};

export function getBtpRule(additiveId) {
  return BTP_RULES[additiveId] || {
    groupLabel: 'BTP',
    shortName: additiveId,
    limits: allowAll('CPPOB')
  };
}

export function evaluateBtpForCategory(additiveId, categoryId, dosageMgPerKg = null) {
  const rule = getBtpRule(additiveId);
  const catRule = (categoryId && rule.limits[categoryId]) ? rule.limits[categoryId] : { allowed: true, maxMgPerKg: 'CPPOB' };

  if (!catRule.allowed) {
    return {
      status: 'merah',
      allowed: false,
      maxMgPerKg: 0,
      message: catRule.note || 'BTP ini tidak diizinkan untuk kategori pangan yang dipilih.',
      mandatoryWarning: rule.mandatoryWarning || null
    };
  }

  if (catRule.maxMgPerKg === 'CPPOB') {
    return {
      status: 'hijau',
      allowed: true,
      maxMgPerKg: 'CPPOB',
      message: 'Diizinkan sesuai Cara Produksi Pangan Olahan yang Baik (CPPOB / secukupnya).',
      mandatoryWarning: rule.mandatoryWarning || null
    };
  }

  const max = catRule.maxMgPerKg;
  if (dosageMgPerKg !== null && dosageMgPerKg !== '' && !Number.isNaN(Number(dosageMgPerKg))) {
    const num = Number(dosageMgPerKg);
    if (num > max) {
      return {
        status: 'merah',
        allowed: true,
        maxMgPerKg: max,
        dosage: num,
        message: `Melebihi batas maksimum BPOM (${num} mg/kg > maks ${max} mg/kg). Kurangi takaran.`,
        mandatoryWarning: rule.mandatoryWarning || null
      };
    }
    if (num >= max * 0.85) {
      return {
        status: 'kuning',
        allowed: true,
        maxMgPerKg: max,
        dosage: num,
        message: `Mendekati batas maksimum (${num} mg/kg dari maks ${max} mg/kg). Pastikan penimbangan konsisten.`,
        mandatoryWarning: rule.mandatoryWarning || null
      };
    }
    return {
      status: 'hijau',
      allowed: true,
      maxMgPerKg: max,
      dosage: num,
      message: `Sesuai batas maksimum (${num} mg/kg <= maks ${max} mg/kg).`,
      mandatoryWarning: rule.mandatoryWarning || null
    };
  }

  return {
    status: 'hijau',
    allowed: true,
    maxMgPerKg: max,
    message: `Diizinkan hingga maks ${max} mg/kg.${catRule.note ? ' ' + catRule.note : ''}`,
    mandatoryWarning: rule.mandatoryWarning || null
  };
}
