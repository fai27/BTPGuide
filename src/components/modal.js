// Komponen Modal untuk Input Barcode Manual & Konfirmasi Aksi
import { getIcon } from './icons.js';
import { SAMPLE_PRODUCTS } from '../data/products.js';

export function openManualBarcodeModal(onSubmit) {
  let modalOverlay = document.getElementById('manual-barcode-modal');
  if (modalOverlay) {
    modalOverlay.remove();
  }

  modalOverlay = document.createElement('div');
  modalOverlay.id = 'manual-barcode-modal';
  modalOverlay.className = 'modal-overlay';

  // 4 contoh barcode cepat
  const quickBarcodes = SAMPLE_PRODUCTS.slice(0, 4);

  modalOverlay.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-header-icon">${getIcon('barcode', 22, '', '#176B45')}</span>
          <div>
            <h3 class="modal-title">Input Barcode Manual</h3>
            <p class="modal-subtitle">Ketikkan 12-13 digit nomor barcode pada kemasan</p>
          </div>
        </div>
        <button class="modal-close-btn" id="modal-close-btn" aria-label="Tutup">
          ${getIcon('x', 20)}
        </button>
      </div>

      <div class="modal-body">
        <form id="manual-barcode-form">
          <div class="form-group">
            <label for="barcode-input-field" class="form-label">Nomor Barcode (EAN-13 / UPC)</label>
            <div class="input-with-icon">
              <span class="input-icon">${getIcon('barcode', 18)}</span>
              <input 
                type="text" 
                id="barcode-input-field" 
                class="form-input" 
                placeholder="Contoh: 8998866200224"
                pattern="[0-9]*" 
                inputmode="numeric" 
                maxlength="16"
                autofocus
                required
              />
            </div>
            <p class="input-hint">Biasanya tertera di sudut bawah belakang kemasan produk.</p>
          </div>

          <div class="quick-pick-section">
            <p class="quick-pick-title">Atau pilih sampel uji cepat:</p>
            <div class="quick-pick-chips">
              ${quickBarcodes.map(p => `
                <button type="button" class="quick-chip" data-barcode="${p.barcode}">
                  ${p.name.split(' ')[0]} ${p.name.split(' ')[1] || ''}
                </button>
              `).join('')}
              <button type="button" class="quick-chip quick-chip-notfound" data-barcode="8991234567890">
                Uji: Tidak Terdaftar
              </button>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="modal-cancel-btn">Batal</button>
            <button type="submit" class="btn btn-primary" id="modal-submit-btn">
              ${getIcon('search', 18)} Cari Produk
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.body.appendChild(modalOverlay);

  // Focus input
  const input = modalOverlay.querySelector('#barcode-input-field');
  setTimeout(() => input?.focus(), 100);

  // Close handlers
  const closeModal = () => {
    modalOverlay.classList.remove('modal-active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  modalOverlay.querySelector('#modal-close-btn').addEventListener('click', closeModal);
  modalOverlay.querySelector('#modal-cancel-btn').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Quick chips click
  modalOverlay.querySelectorAll('.quick-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const barcode = chip.dataset.barcode;
      input.value = barcode;
      input.focus();
    });
  });

  // Form submit
  modalOverlay.querySelector('#manual-barcode-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const barcode = input.value.trim();
    if (barcode) {
      closeModal();
      if (onSubmit) onSubmit(barcode);
    }
  });

  // Animate in
  requestAnimationFrame(() => {
    modalOverlay.classList.add('modal-active');
  });
}

export function openConfirmModal({ title, message, confirmText = 'Ya, Lanjutkan', confirmVariant = 'danger', onConfirm }) {
  let modalOverlay = document.getElementById('confirm-modal');
  if (modalOverlay) modalOverlay.remove();

  modalOverlay = document.createElement('div');
  modalOverlay.id = 'confirm-modal';
  modalOverlay.className = 'modal-overlay';

  modalOverlay.innerHTML = `
    <div class="modal-card modal-card-sm">
      <div class="modal-body text-center p-6">
        <div class="confirm-icon-wrapper ${confirmVariant}">
          ${getIcon(confirmVariant === 'danger' ? 'trash-2' : 'alert-circle', 28)}
        </div>
        <h3 class="modal-title mt-4 mb-2">${escapeHtml(title)}</h3>
        <p class="text-secondary text-sm mb-6">${escapeHtml(message)}</p>
        <div class="modal-actions-horizontal">
          <button type="button" class="btn btn-secondary flex-1" id="confirm-cancel-btn">Batal</button>
          <button type="button" class="btn btn-${confirmVariant} flex-1" id="confirm-proceed-btn">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalOverlay);

  const closeModal = () => {
    modalOverlay.classList.remove('modal-active');
    setTimeout(() => modalOverlay.remove(), 200);
  };

  modalOverlay.querySelector('#confirm-cancel-btn').addEventListener('click', closeModal);
  modalOverlay.querySelector('#confirm-proceed-btn').addEventListener('click', () => {
    closeModal();
    if (onConfirm) onConfirm();
  });

  requestAnimationFrame(() => modalOverlay.classList.add('modal-active'));
}

export function openProductCatalogModal(navigateTo) {
  let modalOverlay = document.getElementById('product-catalog-modal');
  if (modalOverlay) modalOverlay.remove();

  modalOverlay = document.createElement('div');
  modalOverlay.id = 'product-catalog-modal';
  modalOverlay.className = 'modal-overlay';

  // Extract categories
  const categoriesMap = new Map();
  SAMPLE_PRODUCTS.forEach(p => {
    categoriesMap.set(p.category, (categoriesMap.get(p.category) || 0) + 1);
  });
  const categoriesList = ['Semua', ...Array.from(categoriesMap.keys())];

  let currentCategory = 'Semua';
  let searchQuery = '';

  modalOverlay.innerHTML = `
    <div class="modal-catalog-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-header-icon">${getIcon('package', 22, '', '#176B45')}</span>
          <div>
            <h3 class="modal-title">Katalog Basis Data Produk</h3>
            <p class="modal-subtitle">Total ${SAMPLE_PRODUCTS.length} sampel makanan & minuman (BTPGuide_Product_Data.xlsx)</p>
          </div>
        </div>
        <button class="modal-close-btn" id="catalog-close-btn" aria-label="Tutup">
          ${getIcon('x', 20)}
        </button>
      </div>

      <div class="catalog-search-bar">
        <div class="input-with-icon" style="width: 100%;">
          <span class="input-icon">${getIcon('search', 18)}</span>
          <input 
            type="text" 
            id="catalog-search-input" 
            class="form-input" 
            placeholder="Cari produk berdasarkan nama, produsen, atau barcode..."
          />
        </div>

        <div class="catalog-category-filter" id="catalog-category-tabs">
          ${categoriesList.map(cat => {
            const count = cat === 'Semua' ? SAMPLE_PRODUCTS.length : (categoriesMap.get(cat) || 0);
            return `
              <button type="button" class="catalog-category-btn ${cat === 'Semua' ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
                ${escapeHtml(cat)} (${count})
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="catalog-body-grid" id="catalog-products-container">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  document.body.appendChild(modalOverlay);

  const container = modalOverlay.querySelector('#catalog-products-container');
  const searchInput = modalOverlay.querySelector('#catalog-search-input');
  const categoryTabs = modalOverlay.querySelector('#catalog-category-tabs');

  function renderList() {
    let filtered = SAMPLE_PRODUCTS;

    if (currentCategory !== 'Semua') {
      filtered = filtered.filter(p => p.category.toLowerCase() === currentCategory.toLowerCase());
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="search-item-empty" style="grid-column: 1 / -1; padding: 40px 20px;">
          <p class="text-secondary font-medium">Tidak ada produk yang cocok dengan pencarian.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(p => `
      <div class="catalog-product-item" data-product-id="${p.id}">
        <img src="${p.image}" alt="${p.name}" class="catalog-product-img" loading="lazy" />
        <div class="catalog-product-details">
          <div>
            <div class="catalog-product-name" title="${p.name}">${p.name}</div>
            <div class="catalog-product-brand">${p.brand.split('(')[0].trim()}</div>
          </div>
          <div class="catalog-product-meta">
            <span class="text-xs font-mono text-muted">${p.barcode}</span>
            <span class="badge ${p.additives.length > 0 ? 'badge-primary' : 'badge-neutral'} text-xs">
              ${p.additives.length} BTP
            </span>
          </div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.catalog-product-item').forEach(item => {
      item.addEventListener('click', () => {
        const pid = item.dataset.productId;
        closeModal();
        if (navigateTo) navigateTo('product-detail', { productId: pid });
      });
    });
  }

  // Initial render
  renderList();

  // Search event
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderList();
  });

  // Category event
  categoryTabs.querySelectorAll('.catalog-category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      categoryTabs.querySelectorAll('.catalog-category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.cat;
      renderList();
    });
  });

  const closeModal = () => {
    modalOverlay.classList.remove('modal-active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  modalOverlay.querySelector('#catalog-close-btn').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  requestAnimationFrame(() => modalOverlay.classList.add('modal-active'));
  setTimeout(() => searchInput?.focus(), 150);
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
