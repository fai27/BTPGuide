import { getIcon } from '../components/icons.js';
import { extractCompositionSection } from '../services/ocrMatcher.js';
import { auditProductLabel } from '../services/labelAuditor.js';
import { FOOD_CATEGORIES } from '../data/foodCategories.js';
import { showToast } from '../components/toast.js';
import { StorageService } from '../services/storage.js';
import { ScanLogService } from '../services/api/scanLogService.js';
import { performRealOcr } from '../services/ocrService.js';
import { openServiceOrderModal } from '../components/modal.js';

export function renderOcrAnalysisScreen(navigateTo, data = {}) {
  const container = document.createElement('div');
  container.className = 'ocr-screen';

  const defaultSample = 'ROTI MANIS COKELAT\nKOMPOSISI: Tepung terigu, air, gula, pengawet (kalsium propionat).\nBerat Bersih: 120 g\nDiproduksi oleh: UMKM Sari Rasa, Bandung\nP-IRT No. 2063273010123-28\nBaik digunakan sebelum: 15 Desember 2026';
  const initialRawInput = data.rawOcrText || defaultSample;
  const previewImage = data.image || 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=400&q=80';

  let currentFullRawText = initialRawInput;
  let currentCompositionText = initialRawInput;
  let isCompositionExtracted = false;
  let foodCategoryId = data.foodCategoryId || 'bakeri-kue';
  let auditMode = data.auditMode || 'full';
  let productName = data.productName || data.preset?.title || '';
  const manualChecks = {};
  const dosages = {};
  let currentAudit = null;

  container.innerHTML = `
    <!-- Screen Header -->
    <div class="flex items-center justify-between flex-wrap gap-2">
      <div class="flex items-center gap-3">
        <button class="header-action-btn" id="ocr-back-btn" aria-label="Kembali">
          ${getIcon('arrow-left', 20)}
        </button>
        <div>
          <h2 class="text-lg font-bold">Hasil Pemeriksaan Label</h2>
          <p class="text-xs text-secondary">Audit kelengkapan label, kesesuaian BTP, dan alergen (BPOM No. 31/2018 & 11/2019)</p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <label for="audit-mode-select" class="text-xs font-semibold text-secondary">Mode:</label>
        <select id="audit-mode-select" class="workbench-select text-xs" style="width: auto; max-width: 170px;">
          <option value="full" ${auditMode === 'full' ? 'selected' : ''}>Label Utuh</option>
          <option value="composition-only" ${auditMode === 'composition-only' ? 'selected' : ''}>Komposisi Saja</option>
        </select>
        <label for="audit-category-select" class="text-xs font-semibold text-secondary">Kategori:</label>
        <select id="audit-category-select" class="workbench-select text-xs" style="width: auto; max-width: 220px;">
          ${FOOD_CATEGORIES.map(c => `
            <option value="${c.id}" ${c.id === foodCategoryId ? 'selected' : ''}>${c.code} — ${c.name}</option>
          `).join('')}
        </select>
      </div>
    </div>

    <!-- Multi-Step Progress Card -->
    <div class="ocr-progress-card" id="ocr-progress-card">
      <div class="flex items-center justify-between">
        <h4 class="font-bold text-sm" id="progress-status-title">Memproses Label Gambar...</h4>
        <span class="badge badge-primary text-xs" id="progress-percentage-badge">0%</span>
      </div>

      <div class="progress-steps-list">
        <div class="progress-step-row" id="step-row-1">
          <div class="step-indicator-circle">1</div>
          <span>Membaca teks pada desain / foto label (OCR)</span>
        </div>
        <div class="progress-step-row" id="step-row-2">
          <div class="step-indicator-circle">2</div>
          <span>Memeriksa kelengkapan informasi wajib label</span>
        </div>
        <div class="progress-step-row" id="step-row-3">
          <div class="step-indicator-circle">3</div>
          <span>Memeriksa BTP terhadap kategori pangan & batas maksimum</span>
        </div>
        <div class="progress-step-row" id="step-row-4">
          <div class="step-indicator-circle">4</div>
          <span>Memeriksa informasi alergen & menyusun saran perbaikan</span>
        </div>
      </div>

      <div class="w-full bg-surface-alt rounded-full h-2 overflow-hidden" style="background-color: var(--border);">
        <div id="ocr-progress-bar-fill" style="width: 10%; height: 100%; background: var(--primary); transition: width 0.4s ease;"></div>
      </div>
    </div>

    <!-- Analysis Output -->
    <div id="ocr-results-container" style="display: none;" class="flex-col gap-4">

      <!-- Warning jika salah foto Tabel Nilai Gizi -->
      <div id="nutrition-facts-warning" class="notice-box" style="display: none; background-color: #FEF9E7; border: 1.5px solid #F9E79F; border-radius: var(--radius-md); padding: 12px 14px; gap: 10px;">
        <span class="notice-icon" style="color: #D4AC0D; flex-shrink: 0; margin-top: 2px;">${getIcon('alert-triangle', 22, '', '#D4AC0D')}</span>
        <div class="notice-content">
          <strong style="color: #7D6608; font-size: 0.9rem;">Terdeteksi Tabel Nilai Gizi, Bukan Komposisi:</strong>
          <p class="mt-1" style="color: #7D6608; font-size: 0.82rem; line-height: 1.5;">
            Gambar yang diunggah berisi tabel <strong>Informasi Nilai Gizi</strong>. Pastikan bagian <strong>"KOMPOSISI"</strong> dan informasi wajib lainnya juga masuk ke dalam bingkai label.
          </p>
          <button type="button" class="btn btn-sm btn-outline mt-2.5" id="btn-rephoto-composition" style="border-color: #B7950B; color: #7D6608; background: #FFFFFF; font-weight: 700;">
            ${getIcon('camera', 16, '', '#7D6608')} Unggah Ulang Label
          </button>
        </div>
      </div>

      <!-- Hint jika foto hanya potongan komposisi -->
      <div id="comp-only-hint-banner" class="notice-box" style="display: none; background-color: #EDF7F0; border: 1.5px solid #9BD0AE; border-radius: var(--radius-md); padding: 12px 14px; gap: 10px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 220px;">
          <strong style="color: #125436; font-size: 0.86rem;">Foto terlihat hanya memuat bagian Komposisi saja</strong>
          <p class="mt-0.5" style="color: #2B4C3B; font-size: 0.78rem; line-height: 1.45;">
            Informasi Netto, Produsen, P-IRT, dan Kedaluwarsa tidak ikut terfoto sehingga muncul tanda merah. Jika hanya ingin memeriksa <strong>BTP &amp; Alergen</strong>, ganti ke Mode Komposisi Saja.
          </p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-switch-comp-only">
          Ganti ke Mode Komposisi Saja
        </button>
      </div>

      <!-- STATUS UTAMA: HIJAU / KUNING / MERAH -->
      <div id="audit-status-banner" class="audit-status-banner audit-status-hijau">
        <div class="audit-status-head">
          <div class="flex items-center gap-3">
            <span id="audit-status-dot" class="audit-status-dot"></span>
            <div>
              <div class="text-xs font-bold uppercase tracking-wide opacity-80" id="audit-status-kicker">Status Pemeriksaan Label</div>
              <h3 class="text-lg font-extrabold" id="audit-status-title">Memenuhi Ketentuan</h3>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-wrap" id="audit-status-counters"></div>
        </div>
        <p class="text-sm mt-2" id="audit-status-summary"></p>
      </div>

      <!-- SARAN PERBAIKAN -->
      <div class="workbench-panel" id="audit-recommendations-panel">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div>
            <h3 class="workbench-heading">Saran Perbaikan</h3>
            <p class="text-xs text-secondary">Daftar hal yang perlu disesuaikan sebelum label dicetak</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-builder-from-audit">
            ${getIcon('file-text', 15)} Susun Ulang Komposisi
          </button>
        </div>
        <div id="audit-recommendations-list" class="flex flex-col gap-2"></div>
      </div>

      <!-- 3 PILAR AUDIT: LABEL, BTP, ALERGEN -->
      <div class="audit-pillars-grid">
        <!-- Pilar 1: Pemeriksaan Kelengkapan Label -->
        <div class="workbench-panel">
          <div class="flex items-center justify-between mb-2">
            <h3 class="workbench-heading">1. Kelengkapan Informasi Label</h3>
            <span class="text-xs font-bold text-primary" id="label-checklist-score">0/8</span>
          </div>
          <p class="text-xs text-muted mb-3">Centang secara manual jika informasi sudah ada di desain namun tidak terbaca OCR (misal logo Halal).</p>
          <div id="label-checklist-container" class="audit-checklist-list"></div>
        </div>

        <!-- Pilar 2: Pemeriksaan Alergen -->
        <div class="workbench-panel">
          <div class="flex items-center justify-between mb-2">
            <h3 class="workbench-heading">2. Pemeriksaan Alergen</h3>
            <span id="allergen-status-pill" class="audit-pill audit-pill-hijau">Aman</span>
          </div>
          <div id="allergen-results-body" class="text-xs text-secondary"></div>
        </div>
      </div>

      <!-- Pilar 3: Pemeriksaan BTP & Batas Maksimum -->
      <div class="workbench-panel">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div>
            <h3 class="workbench-heading">3. Pemeriksaan BTP & Batas Maksimum (BTM)</h3>
            <p class="text-xs text-secondary">Validasi terhadap kategori pangan yang dipilih. Masukkan takaran (mg/kg) bila ada untuk cek BTM.</p>
          </div>
          <span class="badge badge-primary text-xs" id="detected-count-badge">0 BTP</span>
        </div>

        <div id="btp-cards-list" class="btp-cards-container"></div>
      </div>

      <!-- Teks Komposisi Terbaca & Koreksi -->
      <div class="workbench-panel">
        <div class="ocr-card-header">
          <div>
            <span class="ocr-section-title">${getIcon('book-open', 16)} Teks Komposisi Terdeteksi</span>
            <p class="text-xs text-secondary mt-0.5">Istilah BTP ditandai warna hijau</p>
          </div>
          <button type="button" class="btn btn-sm btn-outline" id="btn-toggle-edit-composition" style="font-size: 0.75rem; padding: 4px 10px;">
            Koreksi Komposisi
          </button>
        </div>

        <div id="ocr-highlighted-box" class="ocr-highlight-box"></div>

        <div id="composition-edit-drawer" style="display: none; margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--border);">
          <label for="ocr-composition-editor" class="workbench-label">Koreksi Teks Komposisi:</label>
          <textarea id="ocr-composition-editor" class="raw-text-editor-box" rows="3"></textarea>
          <div class="flex justify-end gap-2 mt-2">
            <button type="button" class="btn btn-sm btn-secondary" id="btn-cancel-edit-composition">Batal</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-save-edit-composition">Simpan & Periksa Ulang</button>
          </div>
        </div>
      </div>

      <!-- Raw OCR Lengkap -->
      <details class="ocr-raw-accordion" id="ocr-raw-details">
        <summary class="ocr-raw-summary">
          <div class="flex items-center gap-2">
            ${getIcon('file-text', 16)}
            <span>Teks Label Lengkap Hasil OCR (Edit jika ada kata terpotong)</span>
          </div>
          <span class="badge badge-neutral text-xs" id="raw-text-chars-badge">Teks Lengkap</span>
        </summary>
        <div class="ocr-raw-body">
          <textarea id="ocr-raw-editor" class="raw-text-editor-box" rows="5"></textarea>
          <div class="flex justify-end">
            <button type="button" class="btn btn-sm btn-secondary" id="btn-reanalyze-raw">
              ${getIcon('refresh-cw', 14)} Periksa Ulang dari Teks Lengkap
            </button>
          </div>
        </div>
      </details>

      <!-- Disclaimer Hukum & Versi Aturan -->
      <div class="audit-disclaimer-box">
        <strong>Disclaimer &amp; Versi Aturan (v2026.1):</strong> Hasil pemeriksaan <strong>LabelCek</strong> merupakan alat bantu pra-verifikasi berbasis PerBPOM RI No. 31/2018 dan No. 11/2019 sebelum cetak kemasan. Laporan ini <strong>bukan</strong> pengganti verifikasi resmi Dinas Kesehatan (SPP-IRT) maupun BPOM RI.
      </div>

      <!-- Simpan ke Riwayat, Cetak Laporan PDF, & Review Ahli -->
      <div class="flex gap-2 flex-wrap pt-1 no-print">
        <button class="btn btn-primary btn-sm" id="btn-view-final-detail">
          ${getIcon('check', 15)} Simpan ke Riwayat Audit
        </button>
        <button type="button" class="btn btn-outline btn-sm" id="btn-print-audit-report">
          ${getIcon('printer', 15)} Unduh / Cetak Laporan PDF
        </button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-order-expert-review">
          ${getIcon('shield-check', 15)} Minta Review Ahli / Cek Manual
        </button>
      </div>
    </div>
  `;

  // Selectors
  const progressCard = container.querySelector('#ocr-progress-card');
  const resultsContainer = container.querySelector('#ocr-results-container');
  const progressBarFill = container.querySelector('#ocr-progress-bar-fill');
  const progressPercentage = container.querySelector('#progress-percentage-badge');
  const progressTitle = container.querySelector('#progress-status-title');

  const step1 = container.querySelector('#step-row-1');
  const step2 = container.querySelector('#step-row-2');
  const step3 = container.querySelector('#step-row-3');
  const step4 = container.querySelector('#step-row-4');

  const categorySelect = container.querySelector('#audit-category-select');
  const modeSelect = container.querySelector('#audit-mode-select');
  const compOnlyHintBanner = container.querySelector('#comp-only-hint-banner');
  const statusBanner = container.querySelector('#audit-status-banner');
  const statusTitle = container.querySelector('#audit-status-title');
  const statusSummary = container.querySelector('#audit-status-summary');
  const statusCounters = container.querySelector('#audit-status-counters');

  const recList = container.querySelector('#audit-recommendations-list');
  const checklistContainer = container.querySelector('#label-checklist-container');
  const checklistScore = container.querySelector('#label-checklist-score');
  const allergenPill = container.querySelector('#allergen-status-pill');
  const allergenBody = container.querySelector('#allergen-results-body');

  const highlightedBox = container.querySelector('#ocr-highlighted-box');
  const btpCardsList = container.querySelector('#btp-cards-list');
  const detectedCountBadge = container.querySelector('#detected-count-badge');
  const nutritionFactsWarning = container.querySelector('#nutrition-facts-warning');

  const btnToggleEdit = container.querySelector('#btn-toggle-edit-composition');
  const editDrawer = container.querySelector('#composition-edit-drawer');
  const compEditor = container.querySelector('#ocr-composition-editor');
  const btnSaveEdit = container.querySelector('#btn-save-edit-composition');
  const btnCancelEdit = container.querySelector('#btn-cancel-edit-composition');

  const rawEditor = container.querySelector('#ocr-raw-editor');
  const rawTextBadge = container.querySelector('#raw-text-chars-badge');
  const btnReanalyzeRaw = container.querySelector('#btn-reanalyze-raw');

  function runAuditAndRender() {
    currentAudit = auditProductLabel({
      fullText: currentFullRawText,
      compositionText: currentCompositionText,
      productName,
      foodCategoryId,
      auditMode,
      manualChecks,
      dosages
    });

    if (compOnlyHintBanner) {
      compOnlyHintBanner.style.display = currentAudit.looksLikeCompositionOnly ? 'flex' : 'none';
    }

    // Warning salah foto Tabel Nilai Gizi
    const lower = (currentFullRawText || '').toLowerCase();
    const isNutritionFacts = (
      lower.includes('informasi nilai gizi') ||
      lower.includes('nutrition facts') ||
      (lower.includes('takaran saji') && (lower.includes('energi total') || lower.includes('lemak total')))
    );
    if (nutritionFactsWarning) {
      nutritionFactsWarning.style.display = (isNutritionFacts && currentAudit.btpFindings.length === 0) ? 'flex' : 'none';
    }

    // 1. Status Banner (Hijau / Kuning / Merah)
    statusBanner.className = `audit-status-banner audit-status-${currentAudit.overallStatus}`;
    statusTitle.textContent = `Status ${currentAudit.overallStatus.toUpperCase()}: ${currentAudit.statusTitle}`;
    statusSummary.textContent = currentAudit.statusSummary;
    statusCounters.innerHTML = `
      <span class="audit-pill audit-pill-merah">${currentAudit.counts.merah} Revisi Penting</span>
      <span class="audit-pill audit-pill-kuning">${currentAudit.counts.kuning} Perbaikan Minor</span>
      ${auditMode === 'composition-only'
        ? '<span class="audit-pill audit-pill-hijau">Mode Komposisi Saja</span>'
        : `<span class="audit-pill audit-pill-hijau">${currentAudit.counts.checklistPresent}/${currentAudit.counts.checklistTotal} Info Label</span>`
      }
    `;

    // 2. Saran Perbaikan
    if (currentAudit.recommendations.length === 0) {
      recList.innerHTML = `
        <div class="audit-rec-empty">
          ${getIcon('shield-check', 18, '', '#176B45')}
          <span>Tidak ada catatan perbaikan. Desain label Anda sudah memenuhi pemeriksaan dasar.</span>
        </div>
      `;
    } else {
      recList.innerHTML = currentAudit.recommendations.map((rec, idx) => `
        <div class="audit-rec-item audit-rec-${rec.severity}">
          <div class="audit-rec-layout">
            <div class="audit-rec-text">
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="audit-pill audit-pill-${rec.severity}">${rec.severity === 'merah' ? 'Wajib Diperbaiki' : 'Perbaikan Minor'}</span>
                <span class="text-xs font-bold text-secondary">${escapeHtml(rec.area)}</span>
              </div>
              <div class="text-sm font-bold">${escapeHtml(rec.title)}</div>
              <p class="text-xs text-secondary mt-1">${escapeHtml(rec.action)}</p>
            </div>
            ${(rec.fieldId || rec.copyableText) ? `
              <div class="audit-rec-actions">
                ${rec.fieldId ? `
                  <button type="button" class="btn btn-xs btn-outline mark-present-btn" data-mark-field="${rec.fieldId}" title="Tandai informasi ini sudah ada di sisi lain kemasan">
                    ${getIcon('check', 12)} Sudah Ada di Kemasan
                  </button>
                ` : ''}
                ${rec.copyableText ? `
                  <button type="button" class="btn btn-xs btn-outline copy-fix-btn" data-copy-idx="${idx}" title="Salin teks perbaikan">
                    ${getIcon('copy', 12)} Salin
                  </button>
                ` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      `).join('');

      recList.querySelectorAll('.mark-present-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          manualChecks[btn.dataset.markField] = true;
          runAuditAndRender();
          showToast('Ditandai sudah ada di kemasan.', 'success', 1600);
        });
      });

      recList.querySelectorAll('.copy-fix-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const r = currentAudit.recommendations[parseInt(btn.dataset.copyIdx, 10)];
          if (!r?.copyableText) return;
          try {
            await navigator.clipboard.writeText(r.copyableText);
            showToast(`Disalin: "${r.copyableText}"`, 'success', 2000);
          } catch {
            showToast('Gagal menyalin otomatis', 'info', 1800);
          }
        });
      });
    }

    // 3. Checklist Kelengkapan Label
    checklistScore.textContent = `${currentAudit.counts.checklistPresent}/${currentAudit.counts.checklistTotal} Lengkap`;
    checklistContainer.innerHTML = currentAudit.labelChecklist.map(item => `
      <label class="audit-check-row">
        <input type="checkbox" class="audit-check-input" data-field-id="${item.id}" ${item.present ? 'checked' : ''} />
        <div class="flex-1 min-w-0">
          <div class="text-xs font-semibold ${item.present ? 'text-primary' : 'text-danger'}">
            ${escapeHtml(item.label)}
            <span class="text-muted font-normal">(${item.requiredLevel === 'wajib' ? 'Wajib' : 'Dianjurkan'})</span>
          </div>
          ${!item.present ? `<div class="text-xs text-muted mt-0.5">${escapeHtml(item.suggestion)}</div>` : ''}
        </div>
      </label>
    `).join('');

    checklistContainer.querySelectorAll('.audit-check-input').forEach(chk => {
      chk.addEventListener('change', (e) => {
        manualChecks[chk.dataset.fieldId] = e.target.checked;
        runAuditAndRender();
      });
    });

    // 4. Pemeriksaan Alergen
    const alg = currentAudit.allergenResult;
    if (alg.detected.length === 0) {
      allergenPill.className = 'audit-pill audit-pill-hijau';
      allergenPill.textContent = 'Tidak Terdeteksi';
      allergenBody.innerHTML = '<p>Tidak ditemukan bahan pemicu alergen wajib BPOM pada teks yang diperiksa.</p>';
    } else if (alg.hasDeclarationText) {
      allergenPill.className = 'audit-pill audit-pill-hijau';
      allergenPill.textContent = 'Terdeklarasi';
      allergenBody.innerHTML = `
        <p class="mb-2">Alergen terdeteksi dan kalimat deklarasi sudah ada di label:</p>
        <div class="flex flex-wrap gap-1 mb-2">
          ${alg.detected.map(a => `<span class="audit-pill audit-pill-kuning">${escapeHtml(a.labelExample)}</span>`).join('')}
        </div>
        <div class="text-xs text-primary font-semibold">"${escapeHtml(alg.declarationSnippet)}"</div>
      `;
    } else {
      allergenPill.className = 'audit-pill audit-pill-kuning';
      allergenPill.textContent = 'Belum Ada Deklarasi';
      allergenBody.innerHTML = `
        <p class="mb-2">Bahan berikut berpotensi memicu alergi, namun belum ditemukan kalimat deklarasi alergen:</p>
        <div class="flex flex-wrap gap-1 mb-2">
          ${alg.detected.map(a => `<span class="audit-pill audit-pill-kuning">${escapeHtml(a.labelExample)} (${escapeHtml(a.matchedTerms.join(', '))})</span>`).join('')}
        </div>
        <p class="text-xs font-semibold text-primary">Saran: Cetak tebal bahan tersebut dan tambahkan "Mengandung alergen, lihat daftar bahan yang dicetak tebal."</p>
      `;
    }

    // 5. Pemeriksaan BTP & BTM
    const btpCount = currentAudit.btpFindings.length;
    detectedCountBadge.textContent = `${btpCount} BTP Terdeteksi`;

    if (btpCount === 0 && currentAudit.compAnalysis.unverifiedTerms.length === 0) {
      btpCardsList.innerHTML = `
        <div class="p-3 bg-surface-alt rounded text-center text-xs text-secondary border" style="border-color: var(--border);">
          Tidak terdeteksi penggunaan BTP pada teks komposisi yang diperiksa.
        </div>
      `;
    } else {
      btpCardsList.innerHTML = currentAudit.btpFindings.map(btp => {
        const ev = btp.evaluation;
        const limitText = ev.maxMgPerKg === 'CPPOB' ? 'CPPOB (Secukupnya)' : `Maks ${ev.maxMgPerKg} mg/kg`;
        const currentDose = dosages[btp.id] ?? '';

        return `
          <div class="btp-result-card">
            <div class="btp-result-card-top">
              <div>
                <div class="btp-result-title">${escapeHtml(btp.formattedName)}</div>
                <div class="btp-result-function mt-0.5">${escapeHtml(btp.insOrECode)} • Batas kategori ini: <strong>${limitText}</strong></div>
              </div>
              <span class="audit-pill audit-pill-${ev.status}">
                ${ev.status === 'hijau' ? 'Sesuai' : ev.status === 'kuning' ? 'Peringatan' : 'Tidak Sesuai'}
              </span>
            </div>
            <p class="text-xs text-secondary mt-1.5">${escapeHtml(ev.message)}</p>
            ${!btp.hasGroupNaming ? `<p class="text-xs mt-1" style="color: #9A6700;">Penulisan label disarankan: <strong>${escapeHtml(btp.formattedName)}</strong></p>` : ''}
            ${ev.maxMgPerKg !== 'CPPOB' && ev.allowed ? `
              <div class="mt-2 pt-2" style="border-top: 1px dashed var(--border);">
                <div class="flex items-center gap-2 flex-wrap">
                  <label class="text-xs text-secondary">Cek takaran pakai (mg/kg):</label>
                  <input type="number" class="workbench-input btp-dosage-input" data-btp-id="${btp.id}" value="${currentDose}" placeholder="Contoh: 200" style="width: 120px; padding: 4px 8px;" />
                </div>
                <div class="text-xs text-muted mt-1">Panduan UMKM: 1 gram per 1 kg adonan = 1.000 mg/kg.</div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      btpCardsList.querySelectorAll('.btp-dosage-input').forEach(inp => {
        inp.addEventListener('change', (e) => {
          dosages[inp.dataset.btpId] = e.target.value;
          runAuditAndRender();
        });
      });

      if (currentAudit.compAnalysis.unverifiedTerms.length > 0) {
        btpCardsList.innerHTML += currentAudit.compAnalysis.unverifiedTerms.map(term => `
          <div class="btp-result-card" style="border-left-color: #D4AC0D; background: #FEF9E7;">
            <div class="btp-result-card-top">
              <div>
                <div class="btp-result-title" style="color: #7D6608;">Istilah Umum: "${escapeHtml(term)}"</div>
                <div class="btp-result-function" style="color: #7D6608;">Belum mencantumkan nama jenis BTP spesifik</div>
              </div>
              <span class="audit-pill audit-pill-kuning">Perlu Spesifikasi</span>
            </div>
          </div>
        `).join('');
      }
    }

    // 6. Highlighted text & raw editor
    highlightedBox.innerHTML = currentAudit.compAnalysis.highlightedHtml || '<span class="text-muted">Tidak ada teks komposisi.</span>';
    rawEditor.value = currentFullRawText;
    rawTextBadge.textContent = `${currentFullRawText.length} Karakter`;
  }

  // Event Handlers
  categorySelect.addEventListener('change', (e) => {
    foodCategoryId = e.target.value;
    runAuditAndRender();
  });

  modeSelect.addEventListener('change', (e) => {
    auditMode = e.target.value;
    runAuditAndRender();
  });

  container.querySelector('#btn-switch-comp-only')?.addEventListener('click', () => {
    auditMode = 'composition-only';
    if (modeSelect) modeSelect.value = 'composition-only';
    runAuditAndRender();
    showToast('Beralih ke Mode Komposisi Saja (fokus BTP & Alergen).', 'success', 2000);
  });

  btnToggleEdit.addEventListener('click', () => {
    const isHidden = editDrawer.style.display === 'none';
    editDrawer.style.display = isHidden ? 'block' : 'none';
    if (isHidden) {
      compEditor.value = currentCompositionText;
      compEditor.focus();
    }
  });

  btnCancelEdit.addEventListener('click', () => {
    editDrawer.style.display = 'none';
  });

  btnSaveEdit.addEventListener('click', () => {
    const updatedComp = compEditor.value.trim();
    if (updatedComp) {
      currentCompositionText = updatedComp;
      runAuditAndRender();
      editDrawer.style.display = 'none';
      showToast('Teks komposisi diperbarui & diperiksa ulang.', 'success', 2000);
    }
  });

  btnReanalyzeRaw.addEventListener('click', () => {
    const updatedRaw = rawEditor.value.trim();
    if (updatedRaw) {
      currentFullRawText = updatedRaw;
      const extraction = extractCompositionSection(currentFullRawText);
      currentCompositionText = extraction.compositionText;
      isCompositionExtracted = extraction.isExtracted;
      compEditor.value = currentCompositionText;
      runAuditAndRender();
      showToast('Label diperiksa ulang dari teks lengkap!', 'success', 2200);
    }
  });

  container.querySelector('#btn-rephoto-composition')?.addEventListener('click', () => navigateTo('composition'));
  container.querySelector('#btn-open-builder-from-audit')?.addEventListener('click', () => {
    navigateTo('builder', { foodCategoryId });
  });

  function runPresetAnimation(textToUse) {
    step1.classList.add('step-active');
    progressBarFill.style.width = '30%';
    progressPercentage.textContent = '30%';
    progressTitle.textContent = 'Membaca teks pada label...';

    setTimeout(() => {
      step1.classList.remove('step-active');
      step1.classList.add('step-done');
      step2.classList.add('step-active');
      progressBarFill.style.width = '60%';
      progressPercentage.textContent = '60%';
      progressTitle.textContent = 'Memeriksa kelengkapan informasi wajib label...';
    }, 300);

    setTimeout(() => {
      step2.classList.remove('step-active');
      step2.classList.add('step-done');
      step3.classList.add('step-active');
      progressBarFill.style.width = '85%';
      progressPercentage.textContent = '85%';
      progressTitle.textContent = 'Memeriksa kesesuaian BTP & kategori pangan...';
    }, 600);

    setTimeout(() => {
      step3.classList.remove('step-active');
      step3.classList.add('step-done');
      step4.classList.add('step-active');
      progressBarFill.style.width = '100%';
      progressPercentage.textContent = '100%';
      progressTitle.textContent = 'Memeriksa alergen & menyusun saran...';
    }, 900);

    setTimeout(() => {
      step4.classList.remove('step-active');
      step4.classList.add('step-done');
      progressCard.style.display = 'none';
      resultsContainer.style.display = 'flex';

      currentFullRawText = textToUse;
      const extraction = extractCompositionSection(currentFullRawText);
      currentCompositionText = extraction.compositionText;
      isCompositionExtracted = extraction.isExtracted;

      compEditor.value = currentCompositionText;
      runAuditAndRender();
    }, 1150);
  }

  async function runRealOcr(imageSource) {
    step1.classList.add('step-active');
    progressBarFill.style.width = '15%';
    progressPercentage.textContent = '15%';
    progressTitle.textContent = 'Memulai mesin OCR...';

    try {
      const ocrResult = await performRealOcr(imageSource, ({ status, percent }) => {
        progressBarFill.style.width = `${percent}%`;
        progressPercentage.textContent = `${percent}%`;
        progressTitle.textContent = status;
      });

      const extractedRaw = (ocrResult.text || '').trim();
      step1.classList.remove('step-active');
      step1.classList.add('step-done');
      step2.classList.add('step-done');
      step3.classList.add('step-done');
      step4.classList.add('step-done');
      progressCard.style.display = 'none';
      resultsContainer.style.display = 'flex';

      if (extractedRaw.length >= 8) {
        currentFullRawText = extractedRaw;
        const extraction = extractCompositionSection(currentFullRawText);
        currentCompositionText = extraction.compositionText;
        isCompositionExtracted = extraction.isExtracted;
        compEditor.value = currentCompositionText;
        runAuditAndRender();
        showToast('Pemeriksaan label selesai.', 'success', 2200);
      } else {
        currentFullRawText = 'KOMPOSISI: ';
        currentCompositionText = 'KOMPOSISI: ';
        compEditor.value = currentCompositionText;
        runAuditAndRender();
        showToast('Teks pada gambar kurang terbaca. Silakan lengkapi di kolom Teks Label Lengkap.', 'warning', 3500);
      }
    } catch (err) {
      console.error('Real OCR error:', err);
      progressCard.style.display = 'none';
      resultsContainer.style.display = 'flex';
      currentFullRawText = 'KOMPOSISI: ';
      currentCompositionText = 'KOMPOSISI: ';
      compEditor.value = currentCompositionText;
      runAuditAndRender();
      showToast('Gagal memuat OCR. Anda tetap bisa memeriksa dengan menempel teks label.', 'info', 3500);
    }
  }

  if (data.preset) {
    runPresetAnimation(data.rawOcrText || initialRawInput);
  } else if (data.image) {
    runRealOcr(data.image);
  } else {
    runPresetAnimation(initialRawInput);
  }

  container.querySelector('#btn-view-final-detail').addEventListener('click', async () => {
    if (!currentAudit) runAuditAndRender();

    const prodTitle = productName || 'Label Produk UMKM';
    const detectedCount = currentAudit.btpFindings?.length || 0;
    const statusMap = { hijau: 'Hijau (Sesuai)', kuning: 'Kuning (Perbaikan Minor)', merah: 'Merah (Revisi Penting)' };

    await ScanLogService.logScan({
      productId: null,
      barcode: null,
      productName: prodTitle,
      method: 'label-audit',
      additivesCount: detectedCount,
      status: statusMap[currentAudit.overallStatus] || 'tersedia'
    });

    StorageService.addHistory({
      productId: null,
      barcode: null,
      name: prodTitle,
      brand: statusMap[currentAudit.overallStatus] || 'Audit Label UMKM',
      image: previewImage,
      method: 'composition',
      status: currentAudit.overallStatus,
      additivesCount: detectedCount,
      category: FOOD_CATEGORIES.find(c => c.id === foodCategoryId)?.name || 'Label UMKM'
    });

    showToast('Hasil pemeriksaan disimpan ke Riwayat.', 'success', 2000);
    navigateTo('history');
  });

  container.querySelector('#btn-print-audit-report')?.addEventListener('click', () => {
    window.print();
  });

  container.querySelector('#btn-order-expert-review')?.addEventListener('click', () => {
    openServiceOrderModal({
      defaultPackage: currentAudit?.overallStatus === 'hijau' ? 'expert-review' : 'manual-check',
      productName: productName || 'Label Produk UMKM',
      auditStatus: currentAudit?.overallStatus || ''
    });
  });

  container.querySelector('#ocr-back-btn').addEventListener('click', () => {
    navigateTo('composition');
  });

  return container;
}

function escapeHtml(text) {
  return (text || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}
