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

/**
 * Modal Pemesanan Layanan LabelCek (Layanan Manual, Review Ahli, Paket Pendamping)
 */
export function openServiceOrderModal({
  defaultPackage = 'manual-check',
  productName = '',
  auditStatus = ''
} = {}) {
  let modalOverlay = document.getElementById('service-order-modal');
  if (modalOverlay) modalOverlay.remove();

  modalOverlay = document.createElement('div');
  modalOverlay.id = 'service-order-modal';
  modalOverlay.className = 'modal-overlay';

  const statusNote = auditStatus
    ? `Status audit saat ini: ${auditStatus.toUpperCase()}`
    : 'Pra-verifikasi sebelum cetak kemasan / pengajuan P-IRT';

  modalOverlay.innerHTML = `
    <div class="modal-card" style="max-width: 500px;">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-header-icon">${getIcon('shield-check', 22, '', '#176B45')}</span>
          <div>
            <h3 class="modal-title">Pesan Layanan LabelCek</h3>
            <p class="modal-subtitle">${escapeHtml(statusNote)}</p>
          </div>
        </div>
        <button class="modal-close-btn" id="order-modal-close-btn" aria-label="Tutup">
          ${getIcon('x', 20)}
        </button>
      </div>

      <div class="modal-body">
        <form id="service-order-form" class="flex flex-col gap-3">
          <div class="form-group">
            <label for="order-package-select" class="form-label">Pilih Paket Layanan</label>
            <select id="order-package-select" class="form-input">
              <option value="manual-check" ${defaultPackage === 'manual-check' ? 'selected' : ''}>Cek &amp; Perbaikan Manual (Rp50.000 - Rp150.000 / produk)</option>
              <option value="expert-review" ${defaultPackage === 'expert-review' ? 'selected' : ''}>Review Ahli Pangan + Desain Ulang Label (Layanan Tambahan)</option>
              <option value="companion-license" ${defaultPackage === 'companion-license' ? 'selected' : ''}>Paket Pendamping Inkubator / PLUT / Dinas (Lisensi Binaan)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="order-umkm-name" class="form-label">Nama Usaha / Instansi Pendamping</label>
            <input type="text" id="order-umkm-name" class="form-input" placeholder="Contoh: Keripik Tempe Bu Sari / PLUT KUMKM" required />
          </div>

          <div class="form-group">
            <label for="order-product-name" class="form-label">Nama Produk / Jumlah UMKM Binaan</label>
            <input type="text" id="order-product-name" class="form-input" value="${escapeHtml(productName)}" placeholder="Contoh: Sambal Bawang 150g (atau 15 UMKM binaan)" required />
          </div>

          <div class="form-group">
            <label for="order-whatsapp" class="form-label">Nomor WhatsApp Aktif</label>
            <input type="tel" id="order-whatsapp" class="form-input" placeholder="Contoh: 081234567890" required />
          </div>

          <div class="form-group">
            <label for="order-notes" class="form-label">Catatan Tambahan (Opsional)</label>
            <textarea id="order-notes" class="form-input" rows="2" placeholder="Misal: Mau ajukan SPP-IRT minggu depan, butuh cek ulang pengawet &amp; format komposisi."></textarea>
          </div>

          <div id="order-success-box" style="display:none; background:#EBF7F0; border:1px solid #B7E4C7; border-radius:8px; padding:12px; font-size:0.82rem; color:#1B4332;"></div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="order-cancel-btn">Tutup</button>
            <button type="submit" class="btn btn-primary" id="order-submit-btn">
              ${getIcon('check', 16)} Kirim Permintaan Layanan
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.body.appendChild(modalOverlay);

  const closeModal = () => {
    modalOverlay.classList.remove('modal-active');
    setTimeout(() => modalOverlay.remove(), 250);
  };

  modalOverlay.querySelector('#order-modal-close-btn').addEventListener('click', closeModal);
  modalOverlay.querySelector('#order-cancel-btn').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  modalOverlay.querySelector('#service-order-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pkg = modalOverlay.querySelector('#order-package-select').value;
    const umkm = modalOverlay.querySelector('#order-umkm-name').value.trim();
    const prod = modalOverlay.querySelector('#order-product-name').value.trim();
    const wa = modalOverlay.querySelector('#order-whatsapp').value.trim();
    const notes = modalOverlay.querySelector('#order-notes').value.trim();

    const pkgLabels = {
      'manual-check': 'Cek & Perbaikan Manual (Rp50rb-150rb/produk)',
      'expert-review': 'Review Ahli Pangan + Desain Ulang Label',
      'companion-license': 'Paket Pendamping Inkubator / PLUT / Dinas'
    };

    const orderRecord = {
      id: `ord_${Date.now()}`,
      package: pkg,
      packageLabel: pkgLabels[pkg] || pkg,
      umkm,
      product: prod,
      whatsapp: wa,
      notes,
      auditStatus: auditStatus || 'belum-audit',
      createdAt: new Date().toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem('labelcek_service_orders') || '[]');
      existing.unshift(orderRecord);
      localStorage.setItem('labelcek_service_orders', JSON.stringify(existing.slice(0, 30)));
    } catch { /* ignore storage quota */ }

    const summaryText = `Halo Tim LabelCek, saya ingin memesan *${orderRecord.packageLabel}*.\n- Usaha/Instansi: ${umkm}\n- Produk/Binaan: ${prod}\n- WA: ${wa}${auditStatus ? `\n- Status Audit Awal: ${auditStatus.toUpperCase()}` : ''}${notes ? `\n- Catatan: ${notes}` : ''}`;

    try {
      await navigator.clipboard.writeText(summaryText);
    } catch { /* ignore clipboard */ }

    const successBox = modalOverlay.querySelector('#order-success-box');
    const submitBtn = modalOverlay.querySelector('#order-submit-btn');
    if (successBox) {
      successBox.style.display = 'block';
      successBox.innerHTML = `
        <strong>Permintaan berhasil dicatat!</strong><br/>
        Ringkasan pesanan telah disalin ke clipboard agar bisa langsung Anda kirim ke tim LabelCek / pendamping.
      `;
    }
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Permintaan Tercatat';
    }
  });

  requestAnimationFrame(() => modalOverlay.classList.add('modal-active'));
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
