import { getIcon } from '../components/icons.js';
import { analyzeCompositionText, extractCompositionSection } from '../services/ocrMatcher.js';
import { showToast } from '../components/toast.js';
import { StorageService } from '../services/storage.js';
import { ScanLogService } from '../services/api/scanLogService.js';
import { performRealOcr } from '../services/ocrService.js';

export function renderOcrAnalysisScreen(navigateTo, data = {}) {
  const container = document.createElement('div');
  container.className = 'ocr-screen';

  const defaultSample = 'KOMPOSISI: Gula, garam, tepung terigu, pengatur keasaman asam sitrat, penguat rasa monosodium glutamat, perisa identik alami, antioksidan TBHQ.';
  const initialRawInput = data.rawOcrText || defaultSample;
  const previewImage = data.image || 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80';

  let currentFullRawText = initialRawInput;
  let currentCompositionText = initialRawInput;
  let isCompositionExtracted = false;
  let currentAnalysis = null;

  container.innerHTML = `
    <!-- Screen Header -->
    <div class="flex items-center gap-3">
      <button class="header-action-btn" id="ocr-back-btn" aria-label="Kembali">
        ${getIcon('arrow-left', 20)}
      </button>
      <div>
        <h2 class="text-lg font-bold">Proses Analisis Komposisi</h2>
        <p class="text-xs text-secondary">Pencocokan istilah BTP berbasis Peraturan BPOM No. 11/2019</p>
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
          <span>Membaca teks pada foto kemasan (OCR)</span>
        </div>
        <div class="progress-step-row" id="step-row-2">
          <div class="step-indicator-circle">2</div>
          <span>Mengisolasi bagian komposisi & memfilter teks bising</span>
        </div>
        <div class="progress-step-row" id="step-row-3">
          <div class="step-indicator-circle">3</div>
          <span>Mencocokkan istilah dengan basis data BPOM</span>
        </div>
        <div class="progress-step-row" id="step-row-4">
          <div class="step-indicator-circle">4</div>
          <span>Menyiapkan ringkasan edukasi & keamanan pangan</span>
        </div>
      </div>

      <div class="w-full bg-surface-alt rounded-full h-2 overflow-hidden" style="background-color: var(--border);">
        <div id="ocr-progress-bar-fill" style="width: 10%; height: 100%; background: var(--primary); transition: width 0.4s ease;"></div>
      </div>
    </div>

    <!-- Analysis Output (Revealed after progress completes) -->
    <div id="ocr-results-container" style="display: none;" class="flex-col gap-4">
      
      <!-- Smart Detection Banner for Nutrition Facts Mistake -->
      <div id="nutrition-facts-warning" class="notice-box" style="display: none; background-color: #FEF9E7; border: 1.5px solid #F9E79F; border-radius: var(--radius-md); padding: 12px 14px; gap: 10px;">
        <span class="notice-icon" style="color: #D4AC0D; flex-shrink: 0; margin-top: 2px;">${getIcon('alert-triangle', 22, '', '#D4AC0D')}</span>
        <div class="notice-content">
          <strong style="color: #7D6608; font-size: 0.9rem;">Terdeteksi Tabel Nilai Gizi, Bukan Komposisi:</strong>
          <p class="mt-1" style="color: #7D6608; font-size: 0.82rem; line-height: 1.5;">
            Foto yang kamu unggah adalah tabel <strong>Informasi Nilai Gizi (Nutrition Facts)</strong> yang berisi gramatur gizi (energi, lemak, vitamin). 
            Bahan Tambahan Pangan (BTP) seperti <em>penstabil, perisa, pewarna, pengawet</em> tercantum pada bagian <strong>"KOMPOSISI" (Ingredients)</strong> di samping kemasan.
          </p>
          <button type="button" class="btn btn-sm btn-outline mt-2.5" id="btn-rephoto-composition" style="border-color: #B7950B; color: #7D6608; background: #FFFFFF; font-weight: 700;">
            ${getIcon('camera', 16, '', '#7D6608')} Foto Ulang Bagian Komposisi
          </button>
        </div>
      </div>

      <!-- Smart Extraction Status Banner -->
      <div id="composition-isolated-banner" style="display: none; background: linear-gradient(135deg, rgba(18,84,54,0.06), rgba(30,130,76,0.12)); border: 1.5px solid rgba(18,84,54,0.22); border-radius: var(--radius-md); padding: 12px 14px; align-items: center; justify-content: space-between; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="color: var(--primary); display: flex; flex-shrink: 0;">${getIcon('check', 20)}</span>
          <div>
            <h4 style="font-size: 0.88rem; font-weight: 700; color: var(--primary); margin: 0;">Komposisi Berhasil Diisolasi Secara Cerdas</h4>
            <p style="font-size: 0.78rem; color: var(--text-secondary); margin: 2px 0 0 0;">Instruksi penyimpanan, aturan pakai, & tabel nilai gizi telah otomatis dipisahkan agar hasil lebih rapi dan presisi.</p>
          </div>
        </div>
        <span class="badge badge-primary text-xs" style="white-space: nowrap; flex-shrink: 0;">Fokus Komposisi</span>
      </div>

      <!-- Card 1: Focused Composition Preview & Edit -->
      <div class="card p-4">
        <div class="ocr-card-header">
          <div>
            <span class="ocr-section-title">
              ${getIcon('book-open', 16)} Komposisi Terbaca
            </span>
            <p class="text-xs text-secondary mt-0.5">Istilah Bahan Tambahan Pangan ditandai warna hijau</p>
          </div>
          <button type="button" class="btn btn-sm btn-outline" id="btn-toggle-edit-composition" style="font-size: 0.75rem; padding: 4px 10px;">
            ${getIcon('edit', 14)} Koreksi Teks
          </button>
        </div>

        <!-- Highlighted Render -->
        <div id="ocr-highlighted-box" class="ocr-highlight-box">
          <span class="text-muted">Memuat teks komposisi...</span>
        </div>

        <!-- Inline Editor (Hidden by default, toggled via button) -->
        <div id="composition-edit-drawer" style="display: none; margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--border);">
          <label for="ocr-composition-editor" class="text-xs font-bold text-secondary uppercase block mb-1">
            Koreksi Teks Komposisi:
          </label>
          <textarea id="ocr-composition-editor" class="raw-text-editor-box" rows="3" placeholder="Ketik atau perbaiki daftar komposisi..."></textarea>
          <div class="flex justify-end gap-2 mt-2">
            <button type="button" class="btn btn-sm btn-secondary" id="btn-cancel-edit-composition">Batal</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-save-edit-composition">Simpan & Analisis Ulang</button>
          </div>
        </div>
      </div>

      <!-- Card 2: Structured Detected Additives List -->
      <div class="card p-4">
        <div class="ocr-card-header">
          <div>
            <span class="ocr-section-title">
              ${getIcon('shield-check', 16)} Bahan Tambahan Pangan (BTP) Terdeteksi
            </span>
            <p class="text-xs text-secondary mt-0.5">Divalidasi dengan standar regulasi pangan BPOM</p>
          </div>
          <span class="badge badge-primary text-xs" id="detected-count-badge">0 BTP</span>
        </div>

        <div id="btp-cards-list" class="btp-cards-container">
          <!-- Dynamically populated -->
        </div>
      </div>

      <!-- Card 3: Classification & Base Food Ingredients -->
      <div class="card p-4">
        <span class="ocr-section-title mb-2">
          ${getIcon('bar-chart', 16)} Klasifikasi Komponen Bahan
        </span>
        <div class="grid grid-cols-2 gap-2 text-xs mb-3">
          <div class="p-2.5 bg-surface-alt rounded border" style="border-color: var(--border);">
            <div class="text-secondary font-medium">Bahan Tambahan (BTP):</div>
            <div class="font-bold text-base text-brand mt-0.5" id="stat-btp-count">0 Bahan</div>
          </div>
          <div class="p-2.5 bg-surface-alt rounded border" style="border-color: var(--border);">
            <div class="text-secondary font-medium">Bahan Pangan Alami / Dasar:</div>
            <div class="font-bold text-base text-secondary mt-0.5" id="stat-regular-count">0 Bahan</div>
          </div>
        </div>

        <div class="text-xs text-secondary font-medium">Bahan Alami Teridentifikasi:</div>
        <div id="regular-ingredients-list" class="regular-chips-container">
          <!-- Dynamically populated -->
        </div>
      </div>

      <!-- Card 4: Collapsible Full Raw Camera OCR Dump -->
      <details class="ocr-raw-accordion" id="ocr-raw-details">
        <summary class="ocr-raw-summary">
          <div class="flex items-center gap-2">
            ${getIcon('file-text', 16)}
            <span>Lihat Seluruh Teks Mentah Hasil Kamera (Raw OCR)</span>
          </div>
          <span class="badge badge-neutral text-xs" id="raw-text-chars-badge">Teks Lengkap</span>
        </summary>
        <div class="ocr-raw-body">
          <p class="text-xs text-secondary" style="line-height: 1.5;">
            Teks di bawah adalah seluruh tulisan yang ditangkap kamera (termasuk aturan pakai, petunjuk penyimpanan, dan tabel gizi). Kamu dapat mengedit atau menganalisis ulang teks mentah jika ada bagian yang belum terbaca.
          </p>
          <textarea id="ocr-raw-editor" class="raw-text-editor-box" rows="5"></textarea>
          <div class="flex justify-end">
            <button type="button" class="btn btn-sm btn-secondary" id="btn-reanalyze-raw">
              ${getIcon('refresh-cw', 14)} Ekstraksi Ulang Komposisi
            </button>
          </div>
        </div>
      </details>

      <!-- Bottom Sticky Action -->
      <div class="pt-2">
        <button class="btn btn-primary btn-block btn-lg" id="btn-view-final-detail" style="font-weight: 700;">
          ${getIcon('book-open', 20)} Lihat Hasil Analisis & Edukasi Lengkap
        </button>
      </div>

    </div>
  `;

  // Element Selectors
  const progressCard = container.querySelector('#ocr-progress-card');
  const resultsContainer = container.querySelector('#ocr-results-container');
  const progressBarFill = container.querySelector('#ocr-progress-bar-fill');
  const progressPercentage = container.querySelector('#progress-percentage-badge');
  const progressTitle = container.querySelector('#progress-status-title');

  const step1 = container.querySelector('#step-row-1');
  const step2 = container.querySelector('#step-row-2');
  const step3 = container.querySelector('#step-row-3');
  const step4 = container.querySelector('#step-row-4');

  const isolatedBanner = container.querySelector('#composition-isolated-banner');
  const highlightedBox = container.querySelector('#ocr-highlighted-box');
  const btpCardsList = container.querySelector('#btp-cards-list');
  const detectedCountBadge = container.querySelector('#detected-count-badge');
  const statBtpCount = container.querySelector('#stat-btp-count');
  const statRegularCount = container.querySelector('#stat-regular-count');
  const regularIngredientsList = container.querySelector('#regular-ingredients-list');
  const nutritionFactsWarning = container.querySelector('#nutrition-facts-warning');

  const btnToggleEdit = container.querySelector('#btn-toggle-edit-composition');
  const editDrawer = container.querySelector('#composition-edit-drawer');
  const compEditor = container.querySelector('#ocr-composition-editor');
  const btnSaveEdit = container.querySelector('#btn-save-edit-composition');
  const btnCancelEdit = container.querySelector('#btn-cancel-edit-composition');

  const rawEditor = container.querySelector('#ocr-raw-editor');
  const rawTextBadge = container.querySelector('#raw-text-chars-badge');
  const btnReanalyzeRaw = container.querySelector('#btn-reanalyze-raw');

  // Toggle inline composition editor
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
      updateAnalysisResult(currentCompositionText);
      editDrawer.style.display = 'none';
      showToast('Teks komposisi berhasil diperbarui!', 'success', 2000);
    }
  });

  // Re-extract from raw editor
  btnReanalyzeRaw.addEventListener('click', () => {
    const updatedRaw = rawEditor.value.trim();
    if (updatedRaw) {
      currentFullRawText = updatedRaw;
      const extraction = extractCompositionSection(currentFullRawText);
      currentCompositionText = extraction.compositionText;
      isCompositionExtracted = extraction.isExtracted;
      compEditor.value = currentCompositionText;
      updateAnalysisResult(currentCompositionText);
      showToast('Komposisi berhasil diekstraksi ulang dari teks mentah!', 'success', 2200);
    }
  });

  // Core update function
  function updateAnalysisResult(text) {
    currentAnalysis = analyzeCompositionText(text);

    // Cek apakah pengguna salah memotret Informasi Nilai Gizi alih-alih Komposisi Bahan
    const lower = (text || '').toLowerCase();
    const isNutritionFacts = (
      lower.includes('informasi nilai gizi') ||
      lower.includes('nutrition facts') ||
      (lower.includes('takaran saji') && (lower.includes('energi total') || lower.includes('lemak total'))) ||
      (lower.includes('serving size') && lower.includes('amount per serving'))
    );

    if (nutritionFactsWarning) {
      if (isNutritionFacts && currentAnalysis.summary.totalAdditives === 0) {
        nutritionFactsWarning.style.display = 'flex';
      } else {
        nutritionFactsWarning.style.display = 'none';
      }
    }

    if (isolatedBanner) {
      isolatedBanner.style.display = isCompositionExtracted ? 'flex' : 'none';
    }

    // Render highlighted text
    highlightedBox.innerHTML = currentAnalysis.highlightedHtml || '<span class="text-muted">Tidak ada teks komposisi.</span>';

    // Summary counts
    const totalBtp = currentAnalysis.summary.totalAdditives;
    const totalRegular = currentAnalysis.summary.totalRegular;
    detectedCountBadge.textContent = `${totalBtp} BTP Dikenali`;
    statBtpCount.textContent = `${totalBtp} Bahan`;
    statRegularCount.textContent = `${totalRegular} Bahan`;

    // Render Structured BTP Cards List
    if (currentAnalysis.detectedAdditives.length > 0) {
      btpCardsList.innerHTML = currentAnalysis.detectedAdditives.map(add => `
        <div class="btp-result-card">
          <div class="btp-result-card-top">
            <div>
              <div class="btp-result-title">${escapeHtml(add.name)}</div>
              <div class="btp-result-function mt-0.5">${escapeHtml(add.function)}</div>
            </div>
            <span class="badge badge-primary text-xs" style="white-space: nowrap;">
              ${escapeHtml(add.insOrECode)}
            </span>
          </div>
          <div class="btp-result-bottom">
            <span class="btp-matched-pill">Terbaca di label: "${escapeHtml(add.matchedTerm)}"</span>
            <span style="color: #1E824C; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
              ${getIcon('shield-check', 14, '', '#1E824C')} Regulasi Resmi BPOM
            </span>
          </div>
        </div>
      `).join('');
    } else {
      btpCardsList.innerHTML = `
        <div class="p-3 bg-surface-alt rounded text-center text-xs text-secondary border" style="border-color: var(--border);">
          ${getIcon('check', 18, 'mx-auto mb-1 text-primary')}
          <strong>Tidak Ditemukan BTP Berbahaya / Sintetik</strong>
          <p class="mt-0.5 text-muted">Komposisi yang terbaca bersih dari bahan tambahan pangan dengan batasan ketat.</p>
        </div>
      `;
    }

    // Unverified terms alert
    if (currentAnalysis.unverifiedTerms.length > 0) {
      btpCardsList.innerHTML += currentAnalysis.unverifiedTerms.map(term => `
        <div class="btp-result-card" style="border-left-color: #F39C12; background: #FEF9E7;">
          <div class="btp-result-card-top">
            <div>
              <div class="btp-result-title" style="color: #7D6608;">Istilah Umum: "${escapeHtml(term)}"</div>
              <div class="btp-result-function" style="color: #7D6608;">Perlu verifikasi jenis spesifik pada kemasan asli</div>
            </div>
            <span class="badge badge-warning text-xs">Perlu Verifikasi</span>
          </div>
        </div>
      `).join('');
    }

    // Regular ingredients pills
    if (currentAnalysis.regularIngredients.length > 0) {
      regularIngredientsList.innerHTML = currentAnalysis.regularIngredients.map(item => `
        <span class="regular-ingredient-chip">
          ${getIcon('check', 12)} ${escapeHtml(item)}
        </span>
      `).join('');
    } else {
      regularIngredientsList.innerHTML = `
        <span class="text-xs text-muted">Bahan dasar pangan alami (belum terpetakan secara terpisah).</span>
      `;
    }

    // Raw editor values
    rawEditor.value = currentFullRawText;
    rawTextBadge.textContent = `${currentFullRawText.length} Karakter`;
  }

  container.querySelector('#btn-rephoto-composition')?.addEventListener('click', () => {
    navigateTo('composition');
  });

  // Preset Animation Flow
  function runPresetAnimation(textToUse) {
    step1.classList.add('step-active');
    progressBarFill.style.width = '30%';
    progressPercentage.textContent = '30%';
    progressTitle.textContent = 'Membaca tulisan pada foto sampel label...';

    setTimeout(() => {
      step1.classList.remove('step-active');
      step1.classList.add('step-done');
      step2.classList.add('step-active');
      progressBarFill.style.width = '60%';
      progressPercentage.textContent = '60%';
      progressTitle.textContent = 'Mengisolasi daftar komposisi dari teks kemasan...';
    }, 400);

    setTimeout(() => {
      step2.classList.remove('step-active');
      step2.classList.add('step-done');
      step3.classList.add('step-active');
      progressBarFill.style.width = '85%';
      progressPercentage.textContent = '85%';
      progressTitle.textContent = 'Mencocokkan istilah dengan basis data BPOM No. 11/2019...';
    }, 800);

    setTimeout(() => {
      step3.classList.remove('step-active');
      step3.classList.add('step-done');
      step4.classList.add('step-active');
      progressBarFill.style.width = '100%';
      progressPercentage.textContent = '100%';
      progressTitle.textContent = 'Menyiapkan hasil edukasi...';
    }, 1200);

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
      updateAnalysisResult(currentCompositionText);
      showToast('Analisis sampel siap! Komposisi berhasil dipetakan.', 'success', 2200);
    }, 1500);
  }

  // Real OCR Flow
  async function runRealOcr(imageSource) {
    step1.classList.add('step-active');
    progressBarFill.style.width = '15%';
    progressPercentage.textContent = '15%';
    progressTitle.textContent = 'Memulai mesin OCR Tesseract AI...';

    try {
      const ocrResult = await performRealOcr(imageSource, ({ status, percent }) => {
        progressBarFill.style.width = `${percent}%`;
        progressPercentage.textContent = `${percent}%`;
        progressTitle.textContent = status;
      });

      const extractedRaw = (ocrResult.text || '').trim();

      // Step 2: Mengisolasi komposisi
      step1.classList.remove('step-active');
      step1.classList.add('step-done');
      step2.classList.add('step-active');
      progressBarFill.style.width = '75%';
      progressPercentage.textContent = '75%';
      progressTitle.textContent = 'Mengisolasi bagian komposisi & memfilter teks bising...';

      await new Promise(r => setTimeout(r, 350));

      // Step 3: Mencocokkan dengan BPOM
      step2.classList.remove('step-active');
      step2.classList.add('step-done');
      step3.classList.add('step-active');
      progressBarFill.style.width = '90%';
      progressPercentage.textContent = '90%';
      progressTitle.textContent = 'Mencocokkan istilah dengan basis regulasi BPOM No. 11/2019...';

      await new Promise(r => setTimeout(r, 350));

      // Step 4: Selesai
      step3.classList.remove('step-active');
      step3.classList.add('step-done');
      step4.classList.add('step-active');
      progressBarFill.style.width = '100%';
      progressPercentage.textContent = '100%';
      progressTitle.textContent = 'Selesai! Menampilkan hasil analisis rapi...';

      await new Promise(r => setTimeout(r, 300));

      step4.classList.remove('step-active');
      step4.classList.add('step-done');
      progressCard.style.display = 'none';
      resultsContainer.style.display = 'flex';

      if (extractedRaw.length >= 8) {
        currentFullRawText = extractedRaw;
        const extraction = extractCompositionSection(currentFullRawText);
        currentCompositionText = extraction.compositionText;
        isCompositionExtracted = extraction.isExtracted;

        compEditor.value = currentCompositionText;
        updateAnalysisResult(currentCompositionText);
        showToast('Komposisi kemasan berhasil dianalisis dengan rapi!', 'success', 2500);
      } else {
        // Teks minim (foto gelap / blur)
        const fallbackText = 'KOMPOSISI: ';
        currentFullRawText = fallbackText;
        currentCompositionText = fallbackText;
        isCompositionExtracted = false;
        compEditor.value = fallbackText;
        updateAnalysisResult(fallbackText);
        showToast('Foto kurang fokus/gelap. Silakan ketik komposisi di kolom koreksi.', 'warning', 3500);
      }
    } catch (err) {
      console.error('Real OCR error:', err);
      step1.classList.remove('step-active');
      step1.classList.add('step-done');
      step2.classList.add('step-done');
      step3.classList.add('step-done');
      step4.classList.add('step-done');
      progressCard.style.display = 'none';
      resultsContainer.style.display = 'flex';

      const fallbackPrompt = 'KOMPOSISI: ';
      currentFullRawText = fallbackPrompt;
      currentCompositionText = fallbackPrompt;
      isCompositionExtracted = false;
      compEditor.value = fallbackPrompt;
      updateAnalysisResult(fallbackPrompt);
      showToast('Koneksi model OCR belum stabil. Silakan gunakan kolom teks untuk menginput komposisi.', 'info', 3500);
    }
  }

  // Choose execution flow
  if (data.preset) {
    runPresetAnimation(data.rawOcrText || initialRawInput);
  } else if (data.image) {
    runRealOcr(data.image);
  } else {
    runPresetAnimation(initialRawInput);
  }

  // Action: View Final Detail (Save History & Navigate to ProductDetail)
  container.querySelector('#btn-view-final-detail').addEventListener('click', async () => {
    if (!currentAnalysis) {
      currentAnalysis = analyzeCompositionText(currentCompositionText);
    }

    const prodTitle = data.preset?.title || 'Produk Kemasan (Hasil Foto Komposisi)';
    const detectedCount = currentAnalysis.detectedAdditives?.length || 0;

    // Simpan ke riwayat scan
    await ScanLogService.logScan({
      productId: null,
      barcode: null,
      productName: prodTitle,
      method: 'composition',
      additivesCount: detectedCount,
      status: 'tersedia'
    });

    StorageService.addHistory({
      productId: null,
      barcode: null,
      name: prodTitle,
      brand: 'Hasil Analisis Foto Label',
      image: previewImage,
      method: 'composition',
      status: 'tersedia',
      additivesCount: detectedCount,
      category: 'Hasil Analisis Foto'
    });

    navigateTo('product-detail', {
      isFromOcr: true,
      customCompositionText: currentCompositionText,
      analysis: currentAnalysis,
      image: previewImage,
      productTitle: prodTitle
    });
  });

  // Back button
  container.querySelector('#ocr-back-btn').addEventListener('click', () => {
    navigateTo('composition');
  });

  return container;
}

function escapeHtml(text) {
  return (text || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}
