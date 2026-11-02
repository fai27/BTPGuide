// Service analisis teks komposisi & pencocokan istilah BTP
// Memisahkan bahan pangan umum dari Bahan Tambahan Pangan (BTP)
// Berdasarkan data referensi BPOM No. 11 Tahun 2019

import { BTP_ADDITIVES } from '../data/additives.js';

// Daftar bahan pangan biasa (non-BTP) untuk klasifikasi cerdas
const COMMON_FOOD_INGREDIENTS = [
  'air', 'air demineral', 'gula', 'gula pasir', 'fruktosa', 'glukosa', 'madu', 'madu alami',
  'garam', 'tepung terigu', 'minyak kelapa sawit', 'minyak nabati', 'minyak goreng',
  'minyak olein', 'kentang', 'singkong', 'jagung', 'pati jagung', 'tepung tapioka',
  'susu bubuk', 'susu sapi', 'susu skim', 'susu evaporasi', 'lemak kakao', 'massa kakao', 'kakao bubuk',
  'kacang tanah', 'kacang mete', 'bubuk bawang merah', 'bubuk bawang putih', 'lada',
  'cabai', 'cabai bubuk', 'ekstrak teh', 'daun teh', 'kelapa kering', 'mentega', 'keju bubuk',
  'kopi instan', 'krimer nabati', 'maltodekstrin', 'ragi', 'beras krispi', 'kedelai',
  'sirup glukosa', 'sirup jagung', 'telur', 'ekstrak daging'
];

/**
 * Ekstraksi bagian spesifik "Komposisi" dari teks OCR kamera yang panjang & bising.
 * Menghilangkan teks promosi, cara pemakaian, instruksi penyimpanan, tabel nilai gizi,
 * dan kode legal pabrik.
 */
export function extractCompositionSection(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return {
      compositionText: '',
      fullText: '',
      isExtracted: false
    };
  }

  const clean = rawText.trim();

  // Pola awal komposisi
  const startRegex = /(?:KOMPOSISI|BAHAN\s*-\s*BAHAN|INGREDIENTS?|DAFTAR\s+BAHAN)\s*[:\.]?/i;
  const matchStart = clean.match(startRegex);

  let textToSlice = clean;
  let isExtracted = false;

  if (matchStart && matchStart.index !== undefined) {
    textToSlice = clean.slice(matchStart.index);
    isExtracted = true;
  }

  // Pola batas akhir komposisi yang umum tercetak di kemasan produk Indonesia
  const stopMarkers = [
    /S\s*I\s*M\s*P\s*A\s*N\s+DI/i,
    /SIMPAN\s+(?:DI|PADA|DALAM)/i,
    /PETUNJUK\s+PENYIMPANAN/i,
    /CARA\s+PENYIMPANAN/i,
    /KEEP\s+IN\s+A?\s*(?:COOL|DRY)/i,
    /STORE\s+IN/i,
    /HINDARKAN\s+DARI/i,
    /AVOID\s+(?:DIRECT|FROM)/i,
    /INFORMASI\s+NILAI\s+GIZI/i,
    /NUTRITION\s+FACTS/i,
    /JUMLAH\s+PER\s+SAJIAN/i,
    /TAKARAN\s+SAJI/i,
    /DIPRODUKSI\s+OLEH/i,
    /PRODUCED\s+BY/i,
    /DIPRODUKSI\s+UNTUK/i,
    /DIIMPOR\s+OLEH/i,
    /BPOM\s+RI/i,
    /BAIK\s+DIGUNAKAN\s+SEBELUM/i,
    /BEST\s+BEFORE/i,
    /KODE\s+PRODUKSI/i,
    /BATCH\s+NO/i,
    /CARA\s+PENYAJIAN/i,
    /CARA\s+PEMAKAIAN/i,
    /PETUNJUK\s+PENGGUNAAN/i,
    /CONSUMER\s+CARE/i,
    /LAYANAN\s+KONSUMEN/i,
    /BERAT\s+BERSIH/i,
    /NETTO/i
  ];

  let earliestStopIdx = textToSlice.length;
  // Offset minimal agar tidak langsung berhenti di kata pertama
  const minContentOffset = matchStart ? matchStart[0].length + 4 : 8;

  for (const marker of stopMarkers) {
    const searchSlice = textToSlice.slice(minContentOffset);
    const m = searchSlice.match(marker);
    if (m && m.index !== undefined) {
      const actualIdx = minContentOffset + m.index;
      if (actualIdx < earliestStopIdx) {
        earliestStopIdx = actualIdx;
      }
    }
  }

  let isolated = textToSlice.slice(0, earliestStopIdx).trim();
  // Bersihkan karakter penutup yang bukan bagian bahan (misal !!!, titik dua di akhir)
  isolated = isolated.replace(/[!\s\.,;:]+$/, '');

  return {
    compositionText: isolated,
    fullText: clean,
    isExtracted: isExtracted || earliestStopIdx < textToSlice.length
  };
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function analyzeCompositionText(text) {
  if (!text || typeof text !== 'string') {
    return {
      rawText: '',
      detectedAdditives: [],
      regularIngredients: [],
      unverifiedTerms: [],
      highlightedHtml: '',
      summary: { totalAdditives: 0, totalRegular: 0, hasUnverified: false }
    };
  }

  const cleanText = text.trim();
  const lowerText = cleanText.toLowerCase();

  const detectedAdditives = [];
  const foundAdditiveIds = new Set();
  const matchedSpans = []; // { start, end, additiveId, matchedTerm, additiveName }

  // 1. Pencarian kecocokan BTP dalam teks
  for (const additive of BTP_ADDITIVES) {
    let searchTerms = [additive.name, ...additive.alternativeNames, ...additive.searchKeywords];

    // Kode INS atau E
    if (additive.insOrECode) {
      searchTerms.push(additive.insOrECode);
      const eMatch = additive.insOrECode.match(/E\d+/i);
      if (eMatch) searchTerms.push(eMatch[0]);
      const insMatch = additive.insOrECode.match(/INS\s*\d+/i);
      if (insMatch) searchTerms.push(insMatch[0]);
    }

    // Filter istilah: hindari istilah terlalu pendek (<=2 huruf)
    searchTerms = [...new Set(searchTerms)].filter(t => t && t.length > 2);
    // Urutkan kata terpanjang terlebih dahulu agar pencocokan spesifik menang
    searchTerms.sort((a, b) => b.length - a.length);

    for (const term of searchTerms) {
      const termLower = term.toLowerCase().trim();
      if (!termLower) continue;

      // Gunakan boundary regex agar tidak mencocokkan substring di dalam kata yang salah
      // (Contoh: "imp" tidak boleh cocok dengan "simpan")
      const escaped = escapeRegExp(termLower);
      const pattern = `(?:^|[^a-zA-Z0-9])(${escaped})(?![a-zA-Z0-9])`;
      const regex = new RegExp(pattern, 'gi');

      let match;
      while ((match = regex.exec(cleanText)) !== null) {
        // match[1] adalah kata yang cocok sesungguhnya
        const matchedWord = match[1];
        const matchStart = match.index + (match[0].length - matchedWord.length);
        const matchEnd = matchStart + matchedWord.length;

        // Cek overlap dengan span yang sudah ditemukan sebelumnya
        const overlaps = matchedSpans.some(span => (matchStart < span.end && matchEnd > span.start));
        if (!overlaps) {
          matchedSpans.push({
            start: matchStart,
            end: matchEnd,
            additiveId: additive.id,
            matchedTerm: cleanText.substring(matchStart, matchEnd),
            additiveName: additive.name
          });

          if (!foundAdditiveIds.has(additive.id)) {
            foundAdditiveIds.add(additive.id);
            detectedAdditives.push({
              ...additive,
              matchedTerm: cleanText.substring(matchStart, matchEnd),
              status: 'terdeteksi'
            });
          }
        }
      }
    }
  }

  // 2. Pencarian bahan pangan biasa (non-BTP)
  const regularIngredients = [];
  for (const food of COMMON_FOOD_INGREDIENTS) {
    const escaped = escapeRegExp(food);
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9])(${escaped})(?![a-zA-Z0-9])`, 'i');
    if (regex.test(lowerText)) {
      regularIngredients.push(food);
    }
  }

  // 3. Deteksi istilah umum BTP yang perlu verifikasi
  // (misal "perisa", "pewarna", "penstabil" tanpa ada nama spesifik)
  const genericKeywords = ['perisa', 'pewarna', 'penstabil', 'pengemulsi', 'pengatur keasaman', 'anti kempal', 'pengembang'];
  const unverifiedTerms = [];
  for (const generic of genericKeywords) {
    const escaped = escapeRegExp(generic);
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9])(${escaped})(?![a-zA-Z0-9])`, 'gi');
    let m;
    while ((m = regex.exec(cleanText)) !== null) {
      const idx = m.index + (m[0].length - m[1].length);
      const isAlreadyCovered = matchedSpans.some(span => idx >= span.start && idx < span.end);
      if (!isAlreadyCovered && !unverifiedTerms.includes(generic)) {
        unverifiedTerms.push(generic);
      }
    }
  }

  // 4. Buat HTML bertanda highlight
  matchedSpans.sort((a, b) => a.start - b.start);
  let highlightedHtml = '';
  let lastIndex = 0;

  for (const span of matchedSpans) {
    // Teks sebelum highlight
    if (span.start > lastIndex) {
      highlightedHtml += escapeHtml(cleanText.substring(lastIndex, span.start));
    }
    // Tag highlight BTP
    const matchedSubstring = escapeHtml(cleanText.substring(span.start, span.end));
    highlightedHtml += `<mark class="btp-highlight" data-additive-id="${span.additiveId}" title="BTP: ${escapeHtml(span.additiveName)}">${matchedSubstring}</mark>`;
    lastIndex = span.end;
  }
  // Sisa teks
  if (lastIndex < cleanText.length) {
    highlightedHtml += escapeHtml(cleanText.substring(lastIndex));
  }

  return {
    rawText: cleanText,
    detectedAdditives,
    regularIngredients: [...new Set(regularIngredients)],
    unverifiedTerms,
    highlightedHtml,
    summary: {
      totalAdditives: detectedAdditives.length,
      totalRegular: regularIngredients.length,
      hasUnverified: unverifiedTerms.length > 0
    }
  };
}

export function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
