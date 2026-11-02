// Layar Menu Baru: Generator QR Code & Barcode Produk
// Digunakan untuk pengujian pemindaian, demonstrasi UTS, dan pencetakan kartu uji coba produk

import { getIcon } from '../components/icons.js';
import { SAMPLE_PRODUCTS, getProductById, getProductCategories, getProductsByCategory } from '../data/products.js';
import { generateQrCodeSvg, generateEan13Svg, downloadSvgAsPng, downloadRawSvg } from '../services/codeGenerator.js';
import { showToast } from '../components/toast.js';

export function renderQrGeneratorScreen(navigateTo, data = {}) {
  const container = document.createElement('div');
  container.className = 'qr-generator-screen';

  // Mode: 'single' atau 'batch'
  let currentMode = data.mode || 'single';
  let selectedProductId = data.productId || SAMPLE_PRODUCTS[0]?.id || 'indomie-mi-goreng';
  let activeCodeType = 'qr'; // 'qr' atau 'barcode'
  let customCodeValue = '';
  let isCustom = false;

  // Multi-select for batch mode
  let batchSelectedIds = new Set(SAMPLE_PRODUCTS.slice(0, 6).map(p => p.id));
  let batchCategoryFilter = 'Semua';

  const categories = getProductCategories();

  function renderView() {
    const selectedProduct = getProductById(selectedProductId) || SAMPLE_PRODUCTS[0];
    const codeValueToRender = isCustom ? (customCodeValue || '8998866200224') : selectedProduct.barcode;

    // Generate previews
    const qrSvg = generateQrCodeSvg(codeValueToRender, { moduleSize: 6, margin: 3, color: '#17231C' });
    const eanSvg = generateEan13Svg(codeValueToRender, { width: 260, height: 100, color: '#17231C' });

    container.innerHTML = `
      <!-- Header Screen -->
      <div class="screen-header mb-6">
        <div class="flex items-center gap-3">
          <button class="header-action-btn" id="gen-back-btn" aria-label="Kembali">
            ${getIcon('arrow-left', 20)}
          </button>
          <div>
            <div class="flex items-center gap-2">
              <span class="badge badge-primary text-xs">Menu Alat Pengujian</span>
              <span class="text-xs text-muted">Offline Ready</span>
            </div>
            <h1 class="text-2xl font-extrabold text-primary mt-1">Generator QR Code & Barcode</h1>
            <p class="text-xs text-secondary mt-0.5 max-w-xl">
              Buat dan unduh QR Code atau Barcode EAN-13 untuk 30 produk kemasan referensi Excel. Siap dipindai kamera atau dicetak untuk lembar uji coba.
            </p>
          </div>
        </div>

        <!-- Mode Toggle Tabs -->
        <div class="generator-mode-tabs mt-4">
          <button type="button" class="gen-mode-tab ${currentMode === 'single' ? 'active' : ''}" data-mode="single">
            ${getIcon('qr-code', 16)} Satu Produk
          </button>
          <button type="button" class="gen-mode-tab ${currentMode === 'batch' ? 'active' : ''}" data-mode="batch">
            ${getIcon('package', 16)} Lembar Uji Coba Multi-Produk (${batchSelectedIds.size} Dipilih)
          </button>
        </div>
      </div>

      <!-- Main Content Area -->
      ${currentMode === 'single' ? renderSingleModeHtml(selectedProduct, codeValueToRender, qrSvg, eanSvg) : renderBatchModeHtml()}
    `;

    bindEvents(selectedProduct, codeValueToRender, qrSvg, eanSvg);
  }

  function renderSingleModeHtml(selectedProduct, codeValue, qrSvg, eanSvg) {
    return `
      <div class="generator-grid-layout">
        <!-- Left Panel: Configuration Form -->
        <div class="card p-5 flex flex-col gap-4">
          <h3 class="font-bold text-base flex items-center gap-2 text-primary">
            ${getIcon('sliders', 18)} Pengaturan Kode Produk
          </h3>

          <!-- Mode Sumber Produk -->
          <div class="form-group">
            <label class="form-label">Pilih Produk Sampel (${SAMPLE_PRODUCTS.length} Produk Excel):</label>
            <select class="form-input" id="gen-product-select">
              ${SAMPLE_PRODUCTS.map(p => `
                <option value="${p.id}" ${p.id === selectedProductId && !isCustom ? 'selected' : ''}>
                  ${p.name} — [${p.barcode}] (${p.category})
                </option>
              `).join('')}
            </select>
          </div>

          <!-- Pilihan Kategori Cepat -->
          <div>
            <span class="text-xs text-secondary font-semibold">Pilih Cepat Kategori:</span>
            <div class="flex flex-wrap gap-1 mt-1.5">
              ${['Mi Instan', 'Makanan Ringan / Snack', 'Minuman Teh Siap Minum', 'Biskuit & Roti', 'Susu & Olahan Susu', 'Air Minum Dalam Kemasan (AMDK)'].map(cat => `
                <button type="button" class="btn btn-sm btn-outline text-xs gen-quick-cat-btn" data-cat="${cat}">
                  ${cat.split(' ')[0]}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="border-t border-border pt-4">
            <div class="flex items-center justify-between mb-2">
              <label class="text-xs font-bold text-primary">Input Barcode Kustom:</label>
              <button type="button" class="btn btn-xs btn-ghost text-xs" id="gen-toggle-custom-btn">
                ${isCustom ? 'Kembali ke Produk' : 'Ketik Manual'}
              </button>
            </div>
            ${isCustom ? `
              <div class="input-with-icon">
                <span class="input-icon">${getIcon('barcode', 16)}</span>
                <input 
                  type="text" 
                  id="gen-custom-input" 
                  class="form-input" 
                  placeholder="Ketik nomor barcode (misal: 8998866200224)..." 
                  value="${customCodeValue || selectedProduct.barcode}" 
                  maxlength="30"
                />
              </div>
              <p class="text-xs text-muted mt-1">Masukkan nomor barcode kemasan untuk digenerate.</p>
            ` : `
              <div class="text-xs text-secondary bg-surface-alt p-3 rounded flex items-center gap-2">
                ${getIcon('info', 16)}
                <span>Menggunakan nomor barcode resmi: <strong class="font-mono text-primary">${selectedProduct.barcode}</strong></span>
              </div>
            `}
          </div>

          <!-- Format Pilihan -->
          <div class="form-group border-t border-border pt-3">
            <label class="form-label">Tampilan Kode Utama:</label>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" class="btn ${activeCodeType === 'qr' ? 'btn-primary' : 'btn-secondary'} btn-sm" id="btn-show-qr">
                ${getIcon('qr-code', 16)} 2D QR Code
              </button>
              <button type="button" class="btn ${activeCodeType === 'barcode' ? 'btn-primary' : 'btn-secondary'} btn-sm" id="btn-show-barcode">
                ${getIcon('barcode', 16)} 1D Barcode EAN-13
              </button>
            </div>
          </div>

          <!-- Quick Test Button -->
          <div class="mt-2">
            <button type="button" class="btn btn-secondary btn-block text-xs" id="gen-open-product-detail-btn">
              ${getIcon('eye', 14)} Lihat Detail & BTP Produk Ini
            </button>
          </div>
        </div>

        <!-- Right Panel: Live Code Card & Preview -->
        <div class="flex flex-col gap-4">
          <div class="card p-6 flex flex-col items-center text-center generator-result-card" id="printable-single-card">
            <div class="w-full flex items-center justify-between pb-3 mb-4 border-b border-border">
              <div class="text-left">
                <span class="badge badge-primary text-xs">${selectedProduct.category}</span>
                <h4 class="font-bold text-sm text-primary mt-1">${selectedProduct.name}</h4>
                <p class="text-xs text-secondary">${selectedProduct.brand}</p>
              </div>
              <img src="${selectedProduct.image}" alt="${selectedProduct.name}" class="w-12 h-12 rounded object-cover border border-border flex-shrink-0" />
            </div>

            <!-- Code Display Area -->
            <div class="code-preview-display p-4 bg-white rounded-lg shadow-sm border border-border flex flex-col items-center">
              ${activeCodeType === 'qr' ? `
                <div class="qr-svg-wrapper">
                  ${qrSvg}
                </div>
                <div class="mt-3 text-center">
                  <span class="text-xs font-mono font-bold text-gray-800 tracking-wider">${codeValue}</span>
                  <div class="text-xs text-gray-500 font-sans mt-0.5">Scan dengan Kamera atau Scanner BTPGuide</div>
                </div>
              ` : `
                <div class="ean-svg-wrapper">
                  ${eanSvg}
                </div>
                <div class="mt-2 text-xs text-gray-500 font-sans">Barcode Standar Kemasan Ritel EAN-13</div>
              `}
            </div>

            <!-- Metadata info pill -->
            <div class="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-secondary">
              <span class="product-meta-badge">Berat: <strong>${selectedProduct.netWeight || '-'}</strong></span>
              <span class="product-meta-badge">Takaran Saji: <strong>${selectedProduct.servingSize || '-'}</strong></span>
              <span class="product-meta-badge">BTP Terkait: <strong>${selectedProduct.additives.length} Bahan</strong></span>
            </div>

            <!-- Download and Export Buttons -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full mt-6 pt-4 border-t border-border">
              <button type="button" class="btn btn-primary btn-sm flex items-center justify-center gap-1.5" id="btn-download-png">
                ${getIcon('download', 14)} Unduh PNG
              </button>
              <button type="button" class="btn btn-secondary btn-sm flex items-center justify-center gap-1.5" id="btn-download-svg">
                ${getIcon('download', 14)} Unduh SVG
              </button>
              <button type="button" class="btn btn-outline btn-sm flex items-center justify-center gap-1.5" id="btn-print-card">
                ${getIcon('printer', 14)} Cetak Kartu
              </button>
              <button type="button" class="btn btn-outline btn-sm flex items-center justify-center gap-1.5" id="btn-copy-code">
                ${getIcon('copy', 14)} Salin Kode
              </button>
            </div>
          </div>

          <!-- Petunjuk Uji Coba -->
          <div class="notice-box">
            <span class="notice-icon">${getIcon('info', 20)}</span>
            <div class="notice-content text-xs">
              <strong>Cara Menguji di Aplikasi:</strong>
              <p class="mt-0.5 text-secondary">
                Buka menu <strong>Scan Barcode</strong> di laptop atau HP kamu, lalu arahkan kamera ke layar ini atau kartu yang sudah dicetak. Aplikasi akan seketika membaca kode dan menampilkan rincian BTP produk!
              </p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderBatchModeHtml() {
    let displayedProducts = SAMPLE_PRODUCTS;
    if (batchCategoryFilter !== 'Semua') {
      displayedProducts = SAMPLE_PRODUCTS.filter(p => p.category.toLowerCase() === batchCategoryFilter.toLowerCase());
    }

    const selectedProductsList = SAMPLE_PRODUCTS.filter(p => batchSelectedIds.has(p.id));

    return `
      <div class="batch-generator-container">
        <!-- Control Bar -->
        <div class="card p-4 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 class="font-bold text-base text-primary flex items-center gap-2">
              ${getIcon('printer', 18)} Lembar Cetak Kartu Uji Produk (${selectedProductsList.length} Kartu)
            </h3>
            <p class="text-xs text-secondary mt-0.5">
              Pilih produk yang ingin dicetak sebagai kartu barcode untuk presentasi, demo lab, atau pengujian langsung.
            </p>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <button type="button" class="btn btn-sm btn-secondary" id="btn-batch-select-all">
              ${getIcon('check-square', 14)} Pilih Semua (30)
            </button>
            <button type="button" class="btn btn-sm btn-outline" id="btn-batch-clear-all">
              ${getIcon('square', 14)} Reset Pilihan
            </button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-batch-print-all" ${selectedProductsList.length === 0 ? 'disabled' : ''}>
              ${getIcon('printer', 16)} Cetak Lembar Kartu (Print/PDF)
            </button>
          </div>
        </div>

        <!-- Category Selector -->
        <div class="catalog-category-filter mb-4" id="batch-cat-tabs">
          <button type="button" class="catalog-category-btn ${batchCategoryFilter === 'Semua' ? 'active' : ''}" data-cat="Semua">
            Semua Produk (${SAMPLE_PRODUCTS.length})
          </button>
          ${categories.map(c => `
            <button type="button" class="catalog-category-btn ${batchCategoryFilter === c.name ? 'active' : ''}" data-cat="${c.name}">
              ${c.name} (${c.count})
            </button>
          `).join('')}
        </div>

        <!-- Product Selector Grid Checkboxes -->
        <div class="card p-4 mb-6">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold text-secondary">Centang produk untuk dimasukkan ke lembar cetak:</span>
            <span class="text-xs text-primary font-semibold">${selectedProductsList.length} dari ${SAMPLE_PRODUCTS.length} produk terpilih</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-1">
            ${displayedProducts.map(p => {
              const isChecked = batchSelectedIds.has(p.id);
              return `
                <label class="batch-product-checkbox-card ${isChecked ? 'checked' : ''}" data-product-id="${p.id}">
                  <input type="checkbox" class="batch-checkbox-input" data-id="${p.id}" ${isChecked ? 'checked' : ''} />
                  <div class="batch-check-content">
                    <span class="batch-check-title">${p.name}</span>
                    <span class="batch-check-sub font-mono">${p.barcode} • ${p.additives.length} BTP</span>
                  </div>
                </label>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Printable Batch Cards Grid -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h4 class="font-bold text-sm text-primary">Pratinjau Lembar Kartu Siap Cetak:</h4>
            <span class="text-xs text-muted">Layout otomatis disesuaikan untuk ukuran kertas A4</span>
          </div>

          ${selectedProductsList.length === 0 ? `
            <div class="card p-10 text-center text-secondary">
              <span class="empty-state-icon">${getIcon('alert-circle', 32, '', '#B26A00')}</span>
              <p class="font-bold text-sm mt-2">Belum ada produk yang dipilih</p>
              <p class="text-xs text-muted mt-1">Centang salah satu atau beberapa produk di atas untuk melihat kartu barcode.</p>
            </div>
          ` : `
            <div class="batch-cards-print-grid" id="printable-batch-sheet">
              ${selectedProductsList.map(p => {
                const cardQrSvg = generateQrCodeSvg(p.barcode, { moduleSize: 4, margin: 2, color: '#17231C' });
                return `
                  <div class="batch-print-card">
                    <div class="batch-card-header">
                      <div class="batch-card-brand">${p.brand.split('(')[0].trim()}</div>
                      <div class="batch-card-title">${p.name}</div>
                    </div>

                    <div class="batch-card-qr-wrap">
                      ${cardQrSvg}
                    </div>

                    <div class="batch-card-meta">
                      <span class="batch-card-barcode font-mono font-bold">${p.barcode}</span>
                      <div class="batch-card-subinfo">
                        <span>${p.category}</span> • <span>${p.netWeight || '-'}</span>
                      </div>
                      <span class="badge ${p.additives.length > 0 ? 'badge-primary' : 'badge-neutral'} text-xs mt-1">
                        ${p.additives.length} BTP Terkait
                      </span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }

  function bindEvents(selectedProduct, codeValue, qrSvg, eanSvg) {
    // Back navigation
    container.querySelector('#gen-back-btn')?.addEventListener('click', () => {
      navigateTo('home');
    });

    // Mode Toggle
    container.querySelectorAll('.gen-mode-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentMode = tab.dataset.mode;
        renderView();
      });
    });

    if (currentMode === 'single') {
      // Product Select
      const select = container.querySelector('#gen-product-select');
      select?.addEventListener('change', (e) => {
        selectedProductId = e.target.value;
        isCustom = false;
        renderView();
      });

      // Quick Category Buttons
      container.querySelectorAll('.gen-quick-cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const cat = btn.dataset.cat;
          const prods = getProductsByCategory(cat);
          if (prods.length > 0) {
            selectedProductId = prods[0].id;
            isCustom = false;
            renderView();
          }
        });
      });

      // Custom Input Toggle
      container.querySelector('#gen-toggle-custom-btn')?.addEventListener('click', () => {
        isCustom = !isCustom;
        if (isCustom && !customCodeValue) {
          customCodeValue = selectedProduct.barcode;
        }
        renderView();
      });

      const customInput = container.querySelector('#gen-custom-input');
      customInput?.addEventListener('input', (e) => {
        customCodeValue = e.target.value.trim();
        renderView();
      });

      // Switch Code Type (QR vs Barcode)
      container.querySelector('#btn-show-qr')?.addEventListener('click', () => {
        activeCodeType = 'qr';
        renderView();
      });

      container.querySelector('#btn-show-barcode')?.addEventListener('click', () => {
        activeCodeType = 'barcode';
        renderView();
      });

      // Open Product Detail
      container.querySelector('#gen-open-product-detail-btn')?.addEventListener('click', () => {
        navigateTo('product-detail', { productId: selectedProductId });
      });

      // Download PNG
      container.querySelector('#btn-download-png')?.addEventListener('click', () => {
        const svgContent = activeCodeType === 'qr' ? qrSvg : eanSvg;
        const fileName = `${selectedProduct.id}-${activeCodeType}.png`;
        downloadSvgAsPng(svgContent, fileName, 3);
        showToast(`Mengunduh ${fileName}`, 'success', 2000);
      });

      // Download SVG
      container.querySelector('#btn-download-svg')?.addEventListener('click', () => {
        const svgContent = activeCodeType === 'qr' ? qrSvg : eanSvg;
        const fileName = `${selectedProduct.id}-${activeCodeType}.svg`;
        downloadRawSvg(svgContent, fileName);
        showToast(`Mengunduh ${fileName}`, 'success', 2000);
      });

      // Print Single Card
      container.querySelector('#btn-print-card')?.addEventListener('click', () => {
        window.print();
      });

      // Copy Code
      container.querySelector('#btn-copy-code')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(codeValue);
          showToast(`Nomor barcode disalin: ${codeValue}`, 'success', 2000);
        } catch {
          showToast(`Nomor barcode: ${codeValue}`, 'info', 2000);
        }
      });
    } else {
      // Batch Mode Events
      container.querySelector('#btn-batch-select-all')?.addEventListener('click', () => {
        SAMPLE_PRODUCTS.forEach(p => batchSelectedIds.add(p.id));
        renderView();
      });

      container.querySelector('#btn-batch-clear-all')?.addEventListener('click', () => {
        batchSelectedIds.clear();
        renderView();
      });

      container.querySelector('#btn-batch-print-all')?.addEventListener('click', () => {
        window.print();
      });

      // Category filter
      container.querySelectorAll('#batch-cat-tabs .catalog-category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          batchCategoryFilter = btn.dataset.cat;
          renderView();
        });
      });

      // Checkbox click
      container.querySelectorAll('.batch-checkbox-input').forEach(chk => {
        chk.addEventListener('change', (e) => {
          const pid = chk.dataset.id;
          if (chk.checked) {
            batchSelectedIds.add(pid);
          } else {
            batchSelectedIds.delete(pid);
          }
          renderView();
        });
      });
    }
  }

  // Initial render
  renderView();
  return container;
}

