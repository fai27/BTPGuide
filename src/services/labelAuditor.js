// Mesin Pemeriksa Label Pangan UMKM (LabelCek)
// Menggabungkan 3 pilar audit:
// 1. Kelengkapan informasi wajib label (PerBPOM No. 31/2018)
// 2. Kesesuaian BTP terhadap kategori pangan & batas maksimum (PerBPOM No. 11/2019)
// 3. Pemeriksaan alergen & pernyataan peringatan khusus

import { analyzeCompositionText } from './ocrMatcher.js';
import { getBtpRule, evaluateBtpForCategory } from '../data/foodCategories.js';
import { detectAllergens } from '../data/allergens.js';

const PROHIBITED_SUBSTANCES = [
  { term: 'boraks', label: 'Boraks / Bleng (Natrium Tetraborat)', regex: /\b(?:boraks|borax|bleng|pijer)\b/i },
  { term: 'formalin', label: 'Formalin (Formaldehida)', regex: /\b(?:formalin|formaldehida|formaldehyde)\b/i },
  { term: 'rhodamin-b', label: 'Rhodamin B (Pewarna Tekstil)', regex: /\b(?:rhodamin\s*b?|rodamin)\b/i },
  { term: 'methanil-yellow', label: 'Methanil Yellow (Pewarna Tekstil)', regex: /\b(?:methanil\s*yellow|metanil\s*yellow|kuning\s*metanil)\b/i }
];

const MANDATORY_LABEL_FIELDS = [
  {
    id: 'nama_produk',
    label: 'Nama Produk Pangan',
    requiredLevel: 'wajib',
    detect: (ctx) => Boolean((ctx.productName && ctx.productName.trim().length >= 2) || (ctx.fullText && ctx.fullText.trim().length >= 8)),
    suggestion: 'Cantumkan nama jenis pangan (dan nama dagang jika ada) secara jelas di bagian depan label.'
  },
  {
    id: 'komposisi',
    label: 'Daftar Bahan / Komposisi',
    requiredLevel: 'wajib',
    detect: (ctx) => /(?:komposisi|bahan\s*-?\s*bahan|ingredients?)/i.test(ctx.fullText) || (ctx.compositionText && ctx.compositionText.trim().length >= 10),
    suggestion: 'Cantumkan kata "KOMPOSISI:" diikuti seluruh bahan dari jumlah terbanyak ke paling sedikit.'
  },
  {
    id: 'berat_bersih',
    label: 'Berat Bersih / Isi Bersih (Netto)',
    requiredLevel: 'wajib',
    detect: (ctx) => /(?:berat\s*bersih|isi\s*bersih|netto|net\s*weight|\b\d+\s*(?:g|gr|gram|kg|ml|l|liter)\b)/i.test(ctx.fullText),
    suggestion: 'Tambahkan keterangan berat/isi bersih, misalnya: "Berat Bersih: 100 g" atau "Isi Bersih: 250 ml".'
  },
  {
    id: 'produsen',
    label: 'Nama & Alamat Produsen / UMKM',
    requiredLevel: 'wajib',
    detect: (ctx) => /(?:diproduksi\s*oleh|produksi|produced\s*by|umkm|cv\.|pt\.|ud\.|jl\.|jalan|kota|kab\.)/i.test(ctx.fullText),
    suggestion: 'Cantumkan nama usaha UMKM dan alamat lengkap (minimal nama kota/kabupaten & kode pos).'
  },
  {
    id: 'izin_edar',
    label: 'Nomor Izin Edar (P-IRT / BPOM RI MD)',
    requiredLevel: 'wajib',
    detect: (ctx) => /(?:p-?irt|sp-?pirt|bpom\s*ri|md\s*\d|ml\s*\d|no\.\s*izin)/i.test(ctx.fullText),
    suggestion: 'Cantumkan nomor P-IRT atau BPOM RI MD yang masih berlaku pada label.'
  },
  {
    id: 'kedaluwarsa',
    label: 'Keterangan Kedaluwarsa',
    requiredLevel: 'wajib',
    detect: (ctx) => /(?:baik\s*digunakan\s*sebelum|kedaluwarsa|kadaluarsa|best\s*before|exp\.?\s*date|exp\s*:)/i.test(ctx.fullText),
    suggestion: 'Tambahkan frasa "Baik digunakan sebelum:" diikuti tanggal, bulan, dan tahun.'
  },
  {
    id: 'kode_produksi',
    label: 'Tanggal & Kode Produksi',
    requiredLevel: 'dianjurkan',
    detect: (ctx) => /(?:kode\s*produksi|batch|lot\s*no|tgl\.?\s*produksi)/i.test(ctx.fullText),
    suggestion: 'Sertakan kode atau tanggal produksi untuk memudahkan penelusuran batch produk.'
  },
  {
    id: 'halal',
    label: 'Logo / Keterangan Halal',
    requiredLevel: 'dianjurkan',
    detect: (ctx) => /(?:halal|id\d{10,}|mui|bpjph)/i.test(ctx.fullText),
    suggestion: 'Jika produk sudah bersertifikat halal, cantumkan logo Halal Indonesia dan nomor sertifikatnya.'
  }
];

function checkBtpGroupNaming(compositionText, additiveName, groupLabel) {
  const lower = (compositionText || '').toLowerCase();
  const groupWords = (groupLabel || '').toLowerCase().split(/\s+/);
  // Cek apakah kata golongan utama (misal "pengawet", "pewarna", "pemanis", "penguat rasa") muncul di teks
  const baseGroup = groupWords[0] || '';
  if (!baseGroup) return true;
  if (groupLabel.toLowerCase() === 'penguat rasa') {
    return lower.includes('penguat rasa');
  }
  if (groupLabel.toLowerCase() === 'pengatur keasaman') {
    return lower.includes('pengatur keasaman');
  }
  return lower.includes(baseGroup);
}

export function auditProductLabel({
  fullText = '',
  compositionText = '',
  productName = '',
  foodCategoryId = 'makanan-ringan',
  auditMode = 'full', // 'full' | 'composition-only'
  manualChecks = {},
  dosages = {}
}) {
  const textForComp = (compositionText || fullText || '').trim();
  const fullRaw = (fullText || compositionText || '').trim();

  // 1. Pemeriksaan Kelengkapan Label
  const labelChecklist = MANDATORY_LABEL_FIELDS.map(field => {
    const autoDetected = field.detect({ fullText: fullRaw, compositionText: textForComp, productName });
    const manualOverride = manualChecks[field.id];
    const present = typeof manualOverride === 'boolean' ? manualOverride : autoDetected;

    return {
      id: field.id,
      label: field.label,
      requiredLevel: field.requiredLevel,
      autoDetected,
      present,
      suggestion: field.suggestion
    };
  });

  // Deteksi apakah foto kemungkinan hanya potongan komposisi saja
  const missingPackagingMeta = ['berat_bersih', 'produsen', 'izin_edar', 'kedaluwarsa'].every(
    id => !labelChecklist.find(f => f.id === id)?.present
  );
  const looksLikeCompositionOnly = auditMode === 'full' && missingPackagingMeta;

  // 2. Pemeriksaan BTP & Bahan Terlarang
  const compAnalysis = analyzeCompositionText(textForComp);
  const prohibitedFindings = PROHIBITED_SUBSTANCES.filter(p => p.regex.test(fullRaw));

  const btpFindings = compAnalysis.detectedAdditives.map(add => {
    const rule = getBtpRule(add.id);
    const dosageVal = dosages[add.id] ?? null;
    const evalResult = evaluateBtpForCategory(add.id, foodCategoryId, dosageVal);
    const hasGroupNaming = checkBtpGroupNaming(textForComp, add.name, rule.groupLabel);

    let hasMandatoryWarning = true;
    if (rule.mandatoryWarning) {
      if (add.id === 'aspartam') {
        hasMandatoryWarning = /fenilalanin|fenilketonuria/i.test(fullRaw);
      } else if (add.id === 'sorbitol') {
        hasMandatoryWarning = /laksatif/i.test(fullRaw);
      } else {
        hasMandatoryWarning = /pemanis\s*buatan/i.test(fullRaw);
      }
    }

    return {
      ...add,
      groupLabel: rule.groupLabel,
      shortName: rule.shortName,
      formattedName: `${rule.groupLabel} (${rule.shortName})`,
      evaluation: evalResult,
      hasGroupNaming,
      hasMandatoryWarning,
      mandatoryWarningText: rule.mandatoryWarning || null
    };
  });

  // 3. Pemeriksaan Alergen
  const allergenResult = detectAllergens(`${fullRaw}\n${textForComp}`);

  // 4. Susun Saran Perbaikan & Status Akhir (Hijau / Kuning / Merah)
  const recommendations = [];

  for (const p of prohibitedFindings) {
    recommendations.push({
      severity: 'merah',
      area: 'Bahan Terlarang',
      title: `Terdeteksi bahan non-pangan terlarang: ${p.label}`,
      action: 'Hentikan penggunaan bahan ini segera. Bahan tersebut dilarang keras pada pangan berdasarkan peraturan BPOM.'
    });
  }

  if (auditMode !== 'composition-only') {
    for (const item of labelChecklist) {
      if (!item.present) {
        recommendations.push({
          severity: item.requiredLevel === 'wajib' ? 'merah' : 'kuning',
          area: 'Kelengkapan Label',
          fieldId: item.id,
          title: `Informasi belum ditemukan: ${item.label}`,
          action: item.suggestion
        });
      }
    }
  }

  for (const btp of btpFindings) {
    if (btp.evaluation.status === 'merah') {
      recommendations.push({
        severity: 'merah',
        area: 'Kesesuaian BTP',
        title: `${btp.shortName} tidak sesuai untuk kategori pangan ini`,
        action: btp.evaluation.message
      });
    } else if (btp.evaluation.status === 'kuning') {
      recommendations.push({
        severity: 'kuning',
        area: 'Batas Maksimum BTP',
        title: `${btp.shortName} mendekati batas maksimum`,
        action: btp.evaluation.message
      });
    }

    if (!btp.hasGroupNaming) {
      recommendations.push({
        severity: 'kuning',
        area: 'Penulisan BTP',
        title: `Penulisan "${btp.shortName}" belum mencantumkan nama golongan`,
        action: `Sesuai aturan label, tuliskan golongan fungsinya: "${btp.formattedName}".`,
        copyableText: btp.formattedName
      });
    }

    if (btp.mandatoryWarningText && !btp.hasMandatoryWarning) {
      recommendations.push({
        severity: 'kuning',
        area: 'Peringatan Khusus BTP',
        title: `Label belum mencantumkan peringatan wajib untuk ${btp.shortName}`,
        action: `Tambahkan teks peringatan di dekat komposisi: "${btp.mandatoryWarningText}"`,
        copyableText: btp.mandatoryWarningText
      });
    }
  }

  for (const genericTerm of compAnalysis.unverifiedTerms) {
    recommendations.push({
      severity: 'kuning',
      area: 'Penulisan BTP',
      title: `Istilah BTP "${genericTerm}" masih terlalu umum`,
      action: `Sebutkan nama jenis BTP spesifik setelah golongannya, misalnya "${genericTerm} (...)" kecuali untuk perisa/pati termodifikasi sesuai ketentuan.`
    });
  }

  if (allergenResult.detected.length > 0 && !allergenResult.hasDeclarationText) {
    const names = allergenResult.detected.map(a => a.labelExample).join(', ');
    recommendations.push({
      severity: 'kuning',
      area: 'Alergen',
      title: `Terdeteksi bahan berpotensi alergen (${names})`,
      action: 'Cetak tebal nama bahan alergen pada daftar komposisi dan tambahkan catatan deklarasi alergen di bawahnya.',
      copyableText: 'Mengandung alergen, lihat daftar bahan yang dicetak tebal.'
    });
  }

  const hasRed = recommendations.some(r => r.severity === 'merah');
  const hasYellow = recommendations.some(r => r.severity === 'kuning');

  let overallStatus = 'hijau';
  let statusTitle = 'Memenuhi Ketentuan';
  let statusSummary = auditMode === 'composition-only'
    ? 'BTP sesuai kategori pangan, penulisan golongan rapi, dan tidak ada temuan alergen yang belum dideklarasikan.'
    : 'Informasi wajib label lengkap, BTP sesuai kategori pangan, dan tidak ada temuan yang perlu direvisi.';

  if (hasRed) {
    overallStatus = 'merah';
    statusTitle = 'Perlu Revisi Penting';
    statusSummary = auditMode === 'composition-only'
      ? 'Ada BTP yang tidak sesuai dengan kategori pangan / melebihi batas maksimum, atau terdeteksi bahan terlarang.'
      : 'Ada elemen wajib label yang belum lengkap atau BTP yang tidak sesuai dengan kategori pangan / melebihi batas maksimum.';
  } else if (hasYellow) {
    overallStatus = 'kuning';
    statusTitle = 'Perlu Perbaikan Minor';
    statusSummary = 'Komponen utama sudah ada, tetapi penulisan golongan BTP, deklarasi alergen, atau kelengkapan pendukung masih perlu dirapikan sebelum cetak.';
  }

  return {
    auditMode,
    looksLikeCompositionOnly,
    overallStatus,
    statusTitle,
    statusSummary,
    labelChecklist,
    compAnalysis,
    prohibitedFindings,
    btpFindings,
    allergenResult,
    recommendations,
    counts: {
      merah: recommendations.filter(r => r.severity === 'merah').length,
      kuning: recommendations.filter(r => r.severity === 'kuning').length,
      checklistPresent: labelChecklist.filter(c => c.present).length,
      checklistTotal: labelChecklist.length
    }
  };
}
