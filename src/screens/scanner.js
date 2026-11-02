// Layar C: Barcode Scanner Screen
import { getIcon } from '../components/icons.js';
import { SAMPLE_PRODUCTS, getProductByBarcode } from '../data/products.js';
import { BarcodeScannerService } from '../services/scanner.js';
import { openManualBarcodeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { StorageService } from '../services/storage.js';
import { ScanLogService } from '../services/api/scanLogService.js';

export function renderScannerScreen(navigateTo) {
  const container = document.createElement('div');
  container.className = 'scanner-screen';

  // Daftar kategori unik untuk filter demo panel
  const categoriesSet = new Set(SAMPLE_PRODUCTS.map(p => p.category));
  const categoryFilters = ['Semua', ...Array.from(categoriesSet)];

  container.innerHTML = `
    <!-- Scanner Header -->
    <div class="scanner-header">
      <button class="scanner-back-btn" id="scanner-back-btn" aria-label="Kembali">
        ${getIcon('arrow-left', 20)}
      </button>
      <h2 class="scanner-header-title">Pindai Barcode Produk</h2>
      <button class="scanner-back-btn" id="scanner-torch-btn" title="Nyalakan Lampu Flash">
        ${getIcon('flashlight', 18)}
      </button>
    </div>

    <!-- Hidden file input for uploading barcode image -->
    <input type="file" id="barcode-file-input" accept="image/*" style="display: none;" />
    <div id="temp-barcode-reader" style="display: none;"></div>

    <div class="scanner-desktop-split">
      <!-- Camera Viewport Area -->
      <div class="scanner-viewport-container">
        <div class="camera-preview-box">
          <div id="html5-scanner-element" style="width: 100%; height: 100%;"></div>

          <!-- Simulated camera feedback if webcam is not accessible -->
          <div id="camera-simulated-view" style="display: none; width: 100%; height: 100%; background: #132219; position: absolute; top:0; left:0; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px;">
            ${getIcon('camera', 44, '', '#2ECC71')}
            <span style="font-size: 0.8rem; font-weight: 700; color: #2ECC71; margin-top: 10px;">
              Kamera Simulasi Aktif
            </span>
            <p style="font-size: 0.74rem; color: #C8D8CC; margin-top: 4px; font-weight: 500;">
              Arahkan barcode ke bingkai atau pilih barcode sampel uji cepat di sebelah.
            </p>
          </div>

          <!-- Viewfinder reticle corners -->
          <div class="scanner-reticle-corner corner-tl"></div>
          <div class="scanner-reticle-corner corner-tr"></div>
          <div class="scanner-reticle-corner corner-bl"></div>
          <div class="scanner-reticle-corner corner-br"></div>

          <!-- Scanning laser line -->
          <div class="scanner-laser"></div>
        </div>

        <div class="scanner-hint-text">
          <p>Arahkan barcode produk ke dalam bingkai</p>
          <span class="badge badge-neutral text-xs mt-1" id="camera-status-badge">
            Menghubungkan kamera...
          </span>
        </div>

        <!-- Action buttons under scanner -->
        <div class="scanner-control-bar">
          <button class="scanner-icon-btn" id="scanner-upload-img-btn" title="Unggah Foto Barcode">
            ${getIcon('upload', 20)}
          </button>
          <button class="scanner-icon-btn" id="scanner-manual-input-btn" title="Ketik Barcode Manual">
            ${getIcon('barcode', 22)}
          </button>
        </div>
      </div>

      <!-- Demo Barcode Quick Testing Drawer / Panel (30 Produk Excel) -->
      <div class="scanner-demo-tray">
        <div class="demo-tray-header">
          <div>
            <span class="demo-tray-title">Panel Barcode Uji Cepat</span>
            <p class="text-xs mt-0.5" style="color: #C8D8CC; font-weight: 500;">30 Sampel Produk dari BTPGuide_Product_Data.xlsx:</p>
          </div>
          <span class="badge badge-primary text-xs" id="demo-chips-count">30+1 Sampel</span>
        </div>

        <!-- Mini Search in Demo Tray -->
        <div style="padding: 0 4px 8px 4px;">
          <input 
            type="text" 
            id="scanner-demo-search-input" 
            class="form-input" 
            placeholder="Cari sampel barcode atau nama..." 
            style="background: rgba(255, 255, 255, 0.06); border-color: rgba(255, 255, 255, 0.12); color: #FFFFFF; font-size: 0.78rem; padding: 6px 10px;"
          />
        </div>

        <!-- Category Filters in Demo Tray -->
        <div class="scanner-demo-filter-row" id="scanner-demo-categories">
          ${categoryFilters.map(cat => `
            <button type="button" class="scanner-filter-chip ${cat === 'Semua' ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `).join('')}
        </div>

        <!-- Scrollable Barcodes -->
        <div class="demo-barcodes-scroll" id="demo-barcodes-list">
          <!-- Rendered dynamically -->
        </div>
      </div>
    </div>
  `;

  // Concurrency & Race Condition Control States
  let isProcessingScan = false;
  let lastScannedBarcode = '';
  let lastScannedTime = 0;
  const SCAN_DEBOUNCE_MS = 2500;
  let startCameraTimeoutId = null;

  // Barcode Processing Logic dengan Mutex & Race Condition Guard
  async function handleDetectedBarcode(barcode) {
    if (!barcode) return;
    const cleanCode = barcode.toString().trim();
    const now = Date.now();

    // 1. RACE CONDITION GUARD:
    // Mencegah eksekusi ganda jika proses deteksi sebelumnya belum tuntas
    if (isProcessingScan) {
      console.warn('[Scan Mutex] Permintaan scan diabaikan: sedang memproses kode lain.');
      return;
    }

    // 2. DEBOUNCE GUARD:
    // Mencegah looping pembacaan barcode yang sama berturut-turut dalam jeda 2.5 detik
    if (cleanCode === lastScannedBarcode && (now - lastScannedTime) < SCAN_DEBOUNCE_MS) {
      console.warn('[Scan Debounce] Barcode sama terdeteksi dalam jeda cooldown:', cleanCode);
      return;
    }

    // Pasang lock seketika
    isProcessingScan = true;
    lastScannedBarcode = cleanCode;
    lastScannedTime = now;

    // Visual feedback seketika pada UI
    const statusBadge = container.querySelector('#camera-status-badge');
    if (statusBadge) {
      statusBadge.textContent = 'Kode Terbaca! Memproses...';
      statusBadge.className = 'badge badge-primary text-xs mt-1';
    }

    // Hentikan animasi laser scanner
    const laser = container.querySelector('.scanner-laser');
    if (laser) laser.style.display = 'none';

    showToast(`Membaca barcode: ${cleanCode}`, 'info', 1200);

    try {
      // 3. Matikan kamera secara tuntas sebelum navigasi berpindah
      await BarcodeScannerService.stopCamera();

      // Cari di basis data sampel produk
      const product = getProductByBarcode(cleanCode);

      if (product) {
        // Catat ke Supabase scan_logs (non-blocking jika ada delay jaringan)
        try {
          await ScanLogService.logScan({
            productId: product.id,
            barcode: product.barcode,
            productName: product.name,
            method: 'barcode',
            additivesCount: product.additives.length,
            status: 'tersedia'
          });
        } catch (logErr) {
          console.warn('Gagal mencatat log scan ke Supabase:', logErr);
        }

        // Catat ke riwayat lokal
        try {
          StorageService.addHistory({
            productId: product.id,
            barcode: product.barcode,
            name: product.name,
            brand: product.brand,
            image: product.image,
            method: 'barcode',
            status: 'tersedia',
            additivesCount: product.additives.length,
            category: product.category
          });
        } catch (histErr) {
          console.warn('Gagal mencatat ke riwayat lokal:', histErr);
        }

        showToast(`Produk ditemukan: ${product.name}`, 'success', 1800);
        navigateTo('product-detail', { productId: product.id });
      } else {
        // Fallback untuk barcode tidak terdaftar
        try {
          await ScanLogService.logScan({
            productId: null,
            barcode: cleanCode,
            productName: `Produk Belum Terdaftar (${cleanCode})`,
            method: 'barcode',
            additivesCount: 0,
            status: 'perlu-verifikasi'
          });
        } catch (logErr) {}

        try {
          StorageService.addHistory({
            productId: null,
            barcode: cleanCode,
            name: `Produk Belum Terdaftar (${cleanCode})`,
            brand: 'Tidak Dikenal',
            image: null,
            method: 'barcode',
            status: 'perlu-verifikasi',
            additivesCount: 0,
            category: 'Belum Terdaftar'
          });
        } catch (histErr) {}

        navigateTo('not-found', { scannedBarcode: cleanCode });
      }
    } catch (err) {
      console.error('Error saat memproses barcode:', err);
      showToast('Gagal memproses kode barcode, silakan coba lagi.', 'error', 3000);
      isProcessingScan = false;
      BarcodeScannerService.unlockScan();
      if (laser) laser.style.display = 'block';
    }
  }

  // Start Camera with graceful simulation fallback
  const statusBadge = container.querySelector('#camera-status-badge');
  const simulatedView = container.querySelector('#camera-simulated-view');

  startCameraTimeoutId = setTimeout(() => {
    BarcodeScannerService.startCamera(
      'html5-scanner-element',
      (decodedText) => handleDetectedBarcode(decodedText),
      (err) => {
        // Fallback to simulated view
        if (statusBadge) {
          statusBadge.textContent = 'Mode Simulasi Aktif (Gunakan Tombol Sampel)';
          statusBadge.className = 'badge badge-warning text-xs mt-1';
        }
        if (simulatedView) simulatedView.style.display = 'flex';
      }
    ).then(res => {
      if (res && res.isRealCamera) {
        if (statusBadge) {
          statusBadge.textContent = 'Kamera Aktif';
          statusBadge.className = 'badge badge-primary text-xs mt-1';
        }
      } else {
        if (simulatedView) simulatedView.style.display = 'flex';
        if (statusBadge) {
          statusBadge.textContent = 'Mode Simulasi (Klik Sampel Barcode)';
          statusBadge.className = 'badge badge-warning text-xs mt-1';
        }
      }
    });
  }, 100);

  // Event Listeners
  container.querySelector('#scanner-back-btn').addEventListener('click', async () => {
    if (startCameraTimeoutId) clearTimeout(startCameraTimeoutId);
    await BarcodeScannerService.stopCamera();
    navigateTo('home');
  });

  // Torch Toggle
  const torchBtn = container.querySelector('#scanner-torch-btn');
  torchBtn.addEventListener('click', async () => {
    const res = await BarcodeScannerService.toggleTorch();
    if (res.supported) {
      torchBtn.classList.toggle('active', res.state);
      showToast(res.state ? 'Flash dinyalakan' : 'Flash dimatikan', 'info', 1500);
    } else {
      showToast('Lampu flash tidak didukung di perangkat ini', 'warning', 2000);
    }
  });

  // Manual Barcode Input
  container.querySelector('#scanner-manual-input-btn').addEventListener('click', () => {
    openManualBarcodeModal((manualBarcode) => {
      handleDetectedBarcode(manualBarcode);
    });
  });

  // Image File Upload for Barcode
  const fileInput = container.querySelector('#barcode-file-input');
  container.querySelector('#scanner-upload-img-btn').addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      showToast('Menganalisis gambar barcode...', 'info', 2000);
      const decoded = await BarcodeScannerService.scanImageFile(file);
      if (decoded) {
        handleDetectedBarcode(decoded);
      }
    } catch (err) {
      showToast('Barcode pada gambar tidak terbaca. Coba gunakan foto yang lebih terang atau input manual.', 'error', 3500);
    }
  });

  // Quick Demo Barcode Chips Rendering & Filter
  const demoListContainer = container.querySelector('#demo-barcodes-list');
  const demoCountBadge = container.querySelector('#demo-chips-count');
  const demoSearchInput = container.querySelector('#scanner-demo-search-input');
  const demoCategoriesContainer = container.querySelector('#scanner-demo-categories');

  let activeDemoCat = 'Semua';
  let demoSearchQuery = '';

  function updateDemoChips() {
    let filtered = SAMPLE_PRODUCTS;
    if (activeDemoCat !== 'Semua') {
      filtered = filtered.filter(p => p.category.toLowerCase() === activeDemoCat.toLowerCase());
    }
    if (demoSearchQuery) {
      const q = demoSearchQuery.toLowerCase().trim();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    demoCountBadge.textContent = `${filtered.length} Sampel`;

    let html = filtered.map(p => `
      <button class="demo-barcode-chip" data-code="${p.barcode}" title="${p.name} - ${p.category}">
        <span style="font-weight: 600;">${p.name.split(' ')[0]} ${p.name.split(' ')[1] || ''}</span>
        <span class="demo-barcode-code">${p.barcode}</span>
      </button>
    `).join('');

    // Always include the "Uji: Belum Terdaftar" test chip at the end
    if (activeDemoCat === 'Semua' && !demoSearchQuery) {
      html += `
        <button class="demo-barcode-chip quick-chip-notfound" data-code="8991234567890" title="Simulasi produk belum terdaftar">
          <span>Uji: Belum Terdaftar</span>
          <span class="demo-barcode-code">8991234567890</span>
        </button>
      `;
    }

    demoListContainer.innerHTML = html;

    demoListContainer.querySelectorAll('.demo-barcode-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const code = chip.dataset.code;
        handleDetectedBarcode(code);
      });
    });
  }

  // Initial render
  updateDemoChips();

  // Search input event
  demoSearchInput.addEventListener('input', (e) => {
    demoSearchQuery = e.target.value;
    updateDemoChips();
  });

  // Category filter events
  demoCategoriesContainer.querySelectorAll('.scanner-filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      demoCategoriesContainer.querySelectorAll('.scanner-filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeDemoCat = chip.dataset.cat;
      updateDemoChips();
    });
  });

  return container;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}
