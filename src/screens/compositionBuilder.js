// Layar Penyusunan Komposisi (Fitur #6 LabelCek)
// Membantu UMKM menyusun teks komposisi sesuai aturan penamaan PerBPOM No. 31/2018 & No. 11/2019:
// - Urutan bahan dari berat terbesar ke terkecil
// - Format BTP: Nama Golongan (Nama Jenis BTP)
// - Penebalan & deklarasi alergen otomatis
// - Peringatan khusus BTP (misal pemanis buatan / fenilalanin)

import { getIcon } from '../components/icons.js';
import { BTP_ADDITIVES } from '../data/additives.js';
import { FOOD_CATEGORIES, getBtpRule, evaluateBtpForCategory } from '../data/foodCategories.js';
import { detectAllergens } from '../data/allergens.js';
import { showToast } from '../components/toast.js';

export function renderCompositionBuilderScreen(navigateTo, data = {}) {
  const container = document.createElement('div');
  container.className = 'builder-screen';

  let selectedCategory = data.foodCategoryId || 'bakeri-kue';

  // Daftar bahan awal (bisa diedit/dihapus UMKM)
  let baseIngredients = Array.isArray(data.initialIngredients) && data.initialIngredients.length > 0
    ? data.initialIngredients
    : [
        { name: 'Tepung terigu', weightGram: 500 },
        { name: 'Air', weightGram: 220 },
        { name: 'Gula pasir', weightGram: 90 },
        { name: 'Mentega', weightGram: 60 },
        { name: 'Telur', weightGram: 50 },
        { name: 'Ragi', weightGram: 8 },
        { name: 'Garam', weightGram: 6 }
      ];

  let selectedBtps = [
    { id: 'kalsium-propionat', dosageMgPerKg: 1000 }
  ];

  // Informasi wajib label UMKM (PerBPOM No. 31/2018)
  const labelInfo = {
    productName: data.productName || 'Roti Manis Cokelat Sari Rasa',
    netWeight: '120 g',
    producer: 'UMKM Sari Rasa, Kota Bandung 40115',
    permitNo: 'P-IRT No. 2063273010123-28',
    expiryDate: '15 Desember 2026',
    batchCode: 'B260412',
    halalNo: 'ID32110000123450123'
  };

  function escapeHtml(text) {
    return (text || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
  }

  function isIngredientAllergen(name) {
    const res = detectAllergens(name);
    return res.detected.length > 0;
  }

  function buildCompositionOutput() {
    // Urutkan bahan baku dari bobot terbesar ke terkecil
    const sortedBase = [...baseIngredients].sort((a, b) => (Number(b.weightGram) || 0) - (Number(a.weightGram) || 0));

    const plainParts = [];
    const htmlParts = [];
    const warnings = [];
    const categoryIssues = [];

    for (const item of sortedBase) {
      const cleanName = (item.name || '').trim();
      if (!cleanName) continue;
      const allergen = isIngredientAllergen(cleanName);
      plainParts.push(cleanName);
      htmlParts.push(allergen ? `<strong>${escapeHtml(cleanName)}</strong>` : escapeHtml(cleanName));
    }

    for (const btp of selectedBtps) {
      const rule = getBtpRule(btp.id);
      const evalRes = evaluateBtpForCategory(btp.id, selectedCategory, btp.dosageMgPerKg);
      if (evalRes.status === 'merah') {
        categoryIssues.push(`${rule.shortName}: ${evalRes.message}`);
      }
      const formatted = `${rule.groupLabel} (${rule.shortName})`;
      const allergen = isIngredientAllergen(formatted);
      plainParts.push(formatted);
      htmlParts.push(allergen ? `<strong>${escapeHtml(formatted)}</strong>` : escapeHtml(formatted));

      if (rule.mandatoryWarning && !warnings.includes(rule.mandatoryWarning)) {
        warnings.push(rule.mandatoryWarning);
      }
    }

    const joinedPlain = plainParts.join(', ');
    const allergenSummary = detectAllergens(joinedPlain);

    let compPlain = `KOMPOSISI: ${joinedPlain}.`;
    let compHtml = `<strong>KOMPOSISI:</strong> ${htmlParts.join(', ')}.`;

    if (allergenSummary.detected.length > 0) {
      const allergenNote = 'Mengandung alergen, lihat daftar bahan yang dicetak tebal.';
      compPlain += `\n${allergenNote}`;
      compHtml += `<br><span class="builder-allergen-note">${escapeHtml(allergenNote)}</span>`;
    }

    if (warnings.length > 0) {
      const warnText = warnings.join(' ');
      compPlain += `\n${warnText}`;
      compHtml += `<br><span class="builder-warning-note">${escapeHtml(warnText)}</span>`;
    }

    // Gabungkan dengan informasi wajib label jika diisi
    const labelPlainLines = [];
    const labelHtmlLines = [];
    if (labelInfo.productName.trim()) {
      labelPlainLines.push(labelInfo.productName.trim().toUpperCase());
      labelHtmlLines.push(`<div style="font-weight: 800; margin-bottom: 6px;">${escapeHtml(labelInfo.productName.trim().toUpperCase())}</div>`);
    }
    labelPlainLines.push(compPlain);
    labelHtmlLines.push(`<div>${compHtml}</div>`);

    const metaLines = [];
    if (labelInfo.netWeight.trim()) metaLines.push(`Berat Bersih: ${labelInfo.netWeight.trim()}`);
    if (labelInfo.producer.trim()) metaLines.push(`Diproduksi oleh: ${labelInfo.producer.trim()}`);
    if (labelInfo.permitNo.trim()) metaLines.push(labelInfo.permitNo.trim());
    if (labelInfo.expiryDate.trim()) metaLines.push(`Baik digunakan sebelum: ${labelInfo.expiryDate.trim()}`);
    if (labelInfo.batchCode.trim()) metaLines.push(`Kode Produksi: ${labelInfo.batchCode.trim()}`);
    if (labelInfo.halalNo.trim()) metaLines.push(`Halal Indonesia ${labelInfo.halalNo.trim()}`);

    if (metaLines.length > 0) {
      labelPlainLines.push(metaLines.join('\n'));
      labelHtmlLines.push(
        `<div style="margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--border); font-size: 0.8rem; color: var(--text-secondary); line-height: 1.55;">${metaLines.map(l => escapeHtml(l)).join('<br>')}</div>`
      );
    }

    return {
      sortedBase,
      compPlain,
      fullPlain: labelPlainLines.join('\n'),
      fullHtml: labelHtmlLines.join(''),
      allergenSummary,
      warnings,
      categoryIssues
    };
  }

  function render() {
    const out = buildCompositionOutput();

    container.innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div class="flex items-center gap-3">
          <button class="header-action-btn" id="builder-back-btn" aria-label="Kembali">
            ${getIcon('arrow-left', 20)}
          </button>
          <div>
            <h2 class="text-lg font-bold">Penyusunan Teks Komposisi</h2>
            <p class="text-xs text-secondary">Susun urutan bahan dan penamaan BTP sesuai PerBPOM No. 31/2018</p>
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="builder-goto-audit">
          ${getIcon('shield-check', 15)} Periksa Label Lengkap
        </button>
      </div>

      <div class="builder-layout">
        <!-- Kolom Kiri: Input Bahan & BTP -->
        <div class="builder-inputs-col">
          <!-- Kategori Pangan -->
          <div class="workbench-panel">
            <label for="builder-category-select" class="workbench-label">Kategori Pangan Produk</label>
            <select id="builder-category-select" class="workbench-select">
              ${FOOD_CATEGORIES.map(c => `
                <option value="${c.id}" ${c.id === selectedCategory ? 'selected' : ''}>${c.code} — ${c.name}</option>
              `).join('')}
            </select>
            <p class="text-xs text-muted mt-1">Digunakan untuk memvalidasi apakah BTP yang dipilih diizinkan pada jenis produk Anda.</p>
          </div>

          <!-- Input Bahan Baku -->
          <div class="workbench-panel">
            <div class="flex items-center justify-between mb-2">
              <h3 class="workbench-heading">1. Bahan Baku (Otomatis Urut Terbanyak)</h3>
              <span class="text-xs text-muted">${baseIngredients.length} bahan</span>
            </div>

            <div class="builder-add-row">
              <input type="text" id="input-base-name" class="workbench-input flex-1" placeholder="Nama bahan (misal: Tepung terigu, Gula)" />
              <input type="number" id="input-base-weight" class="workbench-input builder-weight-input" placeholder="Gram" min="0" step="0.1" />
              <button type="button" id="btn-add-base" class="btn btn-primary btn-sm">Tambah</button>
            </div>

            <div class="builder-items-list" id="base-ingredients-list">
              ${out.sortedBase.map((item, idx) => {
                const isAllergen = isIngredientAllergen(item.name);
                return `
                  <div class="builder-item-row">
                    <span class="builder-rank">${idx + 1}</span>
                    <span class="builder-item-name">
                      ${escapeHtml(item.name)}
                      ${isAllergen ? '<span class="audit-pill audit-pill-kuning">Alergen</span>' : ''}
                    </span>
                    <span class="builder-item-weight">${item.weightGram ? `${item.weightGram} g` : '-'}</span>
                    <button type="button" class="builder-del-btn" data-del-base="${escapeHtml(item.name)}" title="Hapus">${getIcon('x', 14)}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Input BTP -->
          <div class="workbench-panel">
            <div class="flex items-center justify-between mb-2">
              <h3 class="workbench-heading">2. Bahan Tambahan Pangan (BTP)</h3>
              <span class="text-xs text-muted">${selectedBtps.length} BTP</span>
            </div>

            <div class="builder-add-row">
              <select id="input-btp-select" class="workbench-select flex-1">
                ${BTP_ADDITIVES.map(b => {
                  const r = getBtpRule(b.id);
                  return `<option value="${b.id}">${r.groupLabel} — ${r.shortName} (${b.insOrECode})</option>`;
                }).join('')}
              </select>
              <input type="number" id="input-btp-dosage" class="workbench-input builder-weight-input" placeholder="mg/kg" min="0" />
              <button type="button" id="btn-add-btp" class="btn btn-primary btn-sm">Tambah</button>
            </div>

            <div class="builder-items-list" id="selected-btps-list">
              ${selectedBtps.length === 0 ? '<p class="text-xs text-muted py-2">Belum ada BTP ditambahkan.</p>' : selectedBtps.map((b, idx) => {
                const rule = getBtpRule(b.id);
                const ev = evaluateBtpForCategory(b.id, selectedCategory, b.dosageMgPerKg);
                return `
                  <div class="builder-item-row">
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-semibold">${escapeHtml(rule.groupLabel)} (${escapeHtml(rule.shortName)})</div>
                      <div class="text-xs ${ev.status === 'merah' ? 'text-danger' : 'text-secondary'}">${escapeHtml(ev.message)}</div>
                    </div>
                    <button type="button" class="builder-del-btn" data-del-btp="${idx}" title="Hapus">${getIcon('x', 14)}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Input Informasi Wajib Label UMKM -->
          <div class="workbench-panel">
            <div class="flex items-center justify-between mb-2">
              <h3 class="workbench-heading">3. Informasi Wajib Label UMKM</h3>
              <span class="text-xs text-muted">PerBPOM No. 31/2018</span>
            </div>
            <div class="workbench-two-col">
              <div>
                <label class="workbench-label" for="lbl-product-name">Nama Produk</label>
                <input type="text" id="lbl-product-name" class="workbench-input lbl-meta-input" data-key="productName" value="${escapeHtml(labelInfo.productName)}" placeholder="Misal: Roti Manis Cokelat" />
              </div>
              <div>
                <label class="workbench-label" for="lbl-net-weight">Berat Bersih / Netto</label>
                <input type="text" id="lbl-net-weight" class="workbench-input lbl-meta-input" data-key="netWeight" value="${escapeHtml(labelInfo.netWeight)}" placeholder="Misal: 120 g / 250 ml" />
              </div>
              <div>
                <label class="workbench-label" for="lbl-producer">Nama &amp; Alamat UMKM</label>
                <input type="text" id="lbl-producer" class="workbench-input lbl-meta-input" data-key="producer" value="${escapeHtml(labelInfo.producer)}" placeholder="Misal: UMKM Sari Rasa, Bandung" />
              </div>
              <div>
                <label class="workbench-label" for="lbl-permit">Nomor Izin Edar (P-IRT / MD)</label>
                <input type="text" id="lbl-permit" class="workbench-input lbl-meta-input" data-key="permitNo" value="${escapeHtml(labelInfo.permitNo)}" placeholder="Misal: P-IRT No. 2063273..." />
              </div>
              <div>
                <label class="workbench-label" for="lbl-expiry">Baik Digunakan Sebelum</label>
                <input type="text" id="lbl-expiry" class="workbench-input lbl-meta-input" data-key="expiryDate" value="${escapeHtml(labelInfo.expiryDate)}" placeholder="Misal: 15 Desember 2026" />
              </div>
              <div>
                <label class="workbench-label" for="lbl-batch">Kode Produksi (Opsional)</label>
                <input type="text" id="lbl-batch" class="workbench-input lbl-meta-input" data-key="batchCode" value="${escapeHtml(labelInfo.batchCode)}" placeholder="Misal: B260412" />
              </div>
            </div>
            <div class="mt-2">
              <label class="workbench-label" for="lbl-halal">Nomor Sertifikat Halal (Opsional)</label>
              <input type="text" id="lbl-halal" class="workbench-input lbl-meta-input" data-key="halalNo" value="${escapeHtml(labelInfo.halalNo)}" placeholder="Misal: ID32110000123450123" />
            </div>
          </div>
        </div>

        <!-- Kolom Kanan: Pratinjau Teks Siap Cetak -->
        <div class="builder-preview-col">
          <div class="workbench-panel builder-preview-sticky">
            <div class="flex items-center justify-between mb-3">
              <h3 class="workbench-heading">Pratinjau Teks Label Siap Cetak</h3>
              <span class="audit-pill ${out.categoryIssues.length > 0 ? 'audit-pill-merah' : 'audit-pill-hijau'}">
                ${out.categoryIssues.length > 0 ? 'Perlu Revisi BTP' : 'Format Sesuai BPOM'}
              </span>
            </div>

            ${out.categoryIssues.length > 0 ? `
              <div class="audit-alert-strip audit-alert-merah mb-3">
                ${getIcon('alert-triangle', 16)}
                <div>
                  <strong>BTP Tidak Sesuai Kategori:</strong>
                  <ul class="mt-1 pl-4 text-xs">
                    ${out.categoryIssues.map(msg => `<li>${escapeHtml(msg)}</li>`).join('')}
                  </ul>
                </div>
              </div>
            ` : ''}

            <div class="builder-label-mockup" id="builder-label-mockup">
              ${out.fullHtml}
            </div>

            <div class="flex gap-2 mt-3 flex-wrap">
              <button type="button" class="btn btn-primary flex-1" id="btn-copy-full-label">
                ${getIcon('copy', 16)} Salin Label Lengkap
              </button>
              <button type="button" class="btn btn-outline" id="btn-copy-composition">
                ${getIcon('copy', 15)} Salin Komposisi Saja
              </button>
            </div>
            <div class="flex gap-2 mt-2 flex-wrap">
              <button type="button" class="btn btn-secondary flex-1 btn-sm" id="btn-audit-built-label">
                ${getIcon('shield-check', 15)} Uji Label Ini di Pemeriksa Label
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-reset-builder">
                ${getIcon('refresh-cw', 14)} Reset
              </button>
            </div>

            <div class="builder-rules-note mt-4">
              <div class="text-xs font-bold mb-1">Aturan yang Diterapkan Otomatis:</div>
              <ul class="text-xs text-secondary space-y-1">
                <li>1. Bahan diurutkan dari jumlah/berat paling besar ke paling kecil.</li>
                <li>2. BTP ditulis lengkap dengan format <code>Golongan (Nama Jenis BTP)</code>.</li>
                <li>3. Bahan alergen otomatis dicetak tebal beserta kalimat deklarasi alergen.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents(out);
  }

  function bindEvents(out) {
    container.querySelector('#builder-back-btn')?.addEventListener('click', () => navigateTo('home'));
    container.querySelector('#builder-goto-audit')?.addEventListener('click', () => navigateTo('composition'));

    container.querySelector('#builder-category-select')?.addEventListener('change', (e) => {
      selectedCategory = e.target.value;
      render();
    });

    const addBase = () => {
      const nameInput = container.querySelector('#input-base-name');
      const weightInput = container.querySelector('#input-base-weight');
      const name = (nameInput?.value || '').trim();
      if (!name) {
        showToast('Isi nama bahan terlebih dahulu', 'warning', 1800);
        return;
      }
      const weightGram = parseFloat(weightInput?.value || '0') || 0;
      baseIngredients.push({ name, weightGram });
      render();
    };

    container.querySelector('#btn-add-base')?.addEventListener('click', addBase);
    container.querySelector('#input-base-name')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addBase();
    });

    container.querySelectorAll('[data-del-base]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetName = btn.dataset.delBase;
        const idx = baseIngredients.findIndex(i => i.name === targetName);
        if (idx !== -1) {
          baseIngredients.splice(idx, 1);
          render();
        }
      });
    });

    container.querySelector('#btn-add-btp')?.addEventListener('click', () => {
      const select = container.querySelector('#input-btp-select');
      const dosageInput = container.querySelector('#input-btp-dosage');
      const id = select?.value;
      if (!id) return;
      if (selectedBtps.some(b => b.id === id)) {
        showToast('BTP tersebut sudah ada di daftar', 'info', 1800);
        return;
      }
      const dosageVal = dosageInput?.value?.trim();
      selectedBtps.push({ id, dosageMgPerKg: dosageVal ? Number(dosageVal) : null });
      render();
    });

    container.querySelectorAll('[data-del-btp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.delBtp, 10);
        if (!Number.isNaN(idx)) {
          selectedBtps.splice(idx, 1);
          render();
        }
      });
    });

    // Live update pratinjau tanpa kehilangan fokus input saat mengetik info label
    container.querySelectorAll('.lbl-meta-input').forEach(inp => {
      inp.addEventListener('input', (e) => {
        labelInfo[inp.dataset.key] = e.target.value;
        const fresh = buildCompositionOutput();
        const mockup = container.querySelector('#builder-label-mockup');
        if (mockup) mockup.innerHTML = fresh.fullHtml;
      });
    });

    container.querySelector('#btn-copy-full-label')?.addEventListener('click', async () => {
      const fresh = buildCompositionOutput();
      try {
        await navigator.clipboard.writeText(fresh.fullPlain);
        showToast('Teks label lengkap disalin! Siap ditempel ke desain kemasan.', 'success', 2200);
      } catch {
        showToast('Gagal menyalin otomatis. Silakan blok teks di kotak pratinjau.', 'info', 2500);
      }
    });

    container.querySelector('#btn-copy-composition')?.addEventListener('click', async () => {
      const fresh = buildCompositionOutput();
      try {
        await navigator.clipboard.writeText(fresh.compPlain);
        showToast('Teks komposisi disalin!', 'success', 2000);
      } catch {
        showToast('Gagal menyalin otomatis. Silakan blok teks di kotak pratinjau.', 'info', 2500);
      }
    });

    container.querySelector('#btn-audit-built-label')?.addEventListener('click', () => {
      const fresh = buildCompositionOutput();
      navigateTo('ocr-analysis', {
        preset: { title: labelInfo.productName || 'Label Produk UMKM' },
        rawOcrText: fresh.fullPlain,
        foodCategoryId: selectedCategory,
        auditMode: 'full',
        productName: labelInfo.productName || 'Label Produk UMKM'
      });
    });

    container.querySelector('#btn-reset-builder')?.addEventListener('click', () => {
      baseIngredients = [];
      selectedBtps = [];
      Object.keys(labelInfo).forEach(k => { labelInfo[k] = ''; });
      render();
    });
  }

  render();
  return container;
}
