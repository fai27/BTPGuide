// Layar I: Scan History Screen & Analisis Tren
import { getIcon } from '../components/icons.js';
import { StorageService } from '../services/storage.js';
import { ScanLogService } from '../services/api/scanLogService.js';
import { openConfirmModal, openServiceOrderModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export function renderHistoryScreen(navigateTo) {
  const container = document.createElement('div');
  container.className = 'history-screen';

  let currentFilter = 'all'; // 'all' | 'barcode' | 'composition'
  let searchQuery = '';
  let viewMode = 'personal'; // 'personal' | 'companion'

  function getFilteredHistory() {
    let items = StorageService.getHistory();
    if (currentFilter !== 'all') {
      items = items.filter(i => i.method === currentFilter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(i => {
        return (i.name && i.name.toLowerCase().includes(q)) ||
          (i.brand && i.brand.toLowerCase().includes(q)) ||
          (i.barcode && i.barcode.includes(q));
      });
    }
    return items;
  }

  async function renderTrendStats() {
    const statsContainer = container.querySelector('#history-trend-analytics');
    if (!statsContainer) return;

    try {
      const stats = await ScanLogService.getTrendStatistics();
      const allHistory = StorageService.getHistory();
      const totalCount = Math.max(stats.totalScans, allHistory.length);

      if (totalCount === 0) {
        statsContainer.innerHTML = '';
        return;
      }

      const labelCount = allHistory.filter(h => h.method !== 'barcode').length;
      const barcodeCount = allHistory.filter(h => h.method === 'barcode').length;

      statsContainer.innerHTML = `
        <div class="history-summary-grid">
          <div class="history-stat-box">
            <div class="history-stat-val">${totalCount}</div>
            <div class="history-stat-lbl">Total Pemeriksaan</div>
          </div>
          <div class="history-stat-box">
            <div class="history-stat-val">${labelCount}</div>
            <div class="history-stat-lbl">Audit Label UMKM</div>
          </div>
          <div class="history-stat-box">
            <div class="history-stat-val">${barcodeCount}</div>
            <div class="history-stat-lbl">Scan Barcode</div>
          </div>
        </div>
      `;
    } catch (e) {
      console.warn('Failed to render trend stats', e);
    }
  }

  function renderList() {
    const listContainer = container.querySelector('#history-items-list');
    const items = getFilteredHistory();

    if (items.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-state card p-8">
          <span class="empty-state-icon">${getIcon('history', 36)}</span>
          <h4 class="font-bold text-base mt-2">Belum Ada Riwayat Pemindaian</h4>
          <p class="text-xs text-secondary max-w-xs">
            ${searchQuery || currentFilter !== 'all' ? 'Tidak ada riwayat yang cocok dengan filter pencarian.' : 'Pindai barcode atau foto label kemasan untuk mulai mengenali BTP.'}
          </p>
          ${!searchQuery && currentFilter === 'all' ? `
            <button class="btn btn-primary btn-sm mt-3" id="history-start-scan-btn">
              ${getIcon('barcode', 16)} Mulai Scan Sekarang
            </button>
          ` : ''}
        </div>
      `;

      listContainer.querySelector('#history-start-scan-btn')?.addEventListener('click', () => {
        navigateTo('scanner');
      });
      return;
    }

    listContainer.innerHTML = items.map(item => {
      const timeFormatted = formatTimeAgo(item.timestamp);
      const isBarcode = item.method === 'barcode';
      const isNotFound = !item.productId && item.status === 'perlu-verifikasi';
      const hasTrafficStatus = ['hijau', 'kuning', 'merah'].includes(item.status);
      const statusLabelMap = { hijau: 'Status Hijau', kuning: 'Status Kuning', merah: 'Status Merah' };

      return `
        <div class="history-item-card" data-history-id="${item.id}" data-product-id="${item.productId || ''}" data-barcode="${item.barcode || ''}">
          ${item.image ? `
            <img src="${item.image}" alt="${item.name}" class="history-thumb" />
          ` : `
            <div class="history-thumb" style="${isNotFound ? 'background: #FFF3E0; color: #E65100;' : ''}">
              ${getIcon(isBarcode ? 'barcode' : 'file-text', 22)}
            </div>
          `}

          <div class="history-details">
            <h4 class="history-title">${item.name}</h4>
            <div class="history-meta">
              ${hasTrafficStatus
                ? `<span class="audit-pill audit-pill-${item.status}">${statusLabelMap[item.status]}</span>`
                : `<span class="badge ${isBarcode ? 'badge-primary' : 'badge-neutral'} text-xs">${isBarcode ? 'Barcode' : 'Audit Label'}</span>`
              }
              <span>${timeFormatted}</span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            ${item.additivesCount !== undefined && item.additivesCount > 0 ? `
              <span class="badge badge-primary text-xs font-bold">${item.additivesCount} BTP</span>
            ` : ''}
            <button class="btn-ghost delete-single-history-btn" data-history-id="${item.id}" title="Hapus" style="padding: 6px; border-radius: 50%;">
              ${getIcon('trash-2', 16, '', '#D9534F')}
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Click item to view cached result
    listContainer.querySelectorAll('.history-item-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.delete-single-history-btn')) return;
        const pid = card.dataset.productId;
        const barcode = card.dataset.barcode;

        if (pid) {
          navigateTo('product-detail', { productId: pid });
        } else if (barcode) {
          navigateTo('not-found', { scannedBarcode: barcode });
        } else {
          navigateTo('composition');
        }
      });
    });

    // Single item delete
    listContainer.querySelectorAll('.delete-single-history-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const hid = btn.dataset.historyId;
        StorageService.deleteHistory(hid);
        showToast('Item riwayat dihapus', 'info', 1500);
        renderList();
        renderTrendStats();
      });
    });
  }

  container.innerHTML = `
    <!-- Header -->
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <div>
        <h2 class="text-xl font-bold">Riwayat &amp; Dasbor Pendamping</h2>
        <p class="text-xs text-secondary">Pantau hasil audit label UMKM maupun rekap pembinaan (Inkubator/PLUT/Dinas)</p>
      </div>
      <div class="flex items-center gap-2">
        <div class="lc-preview-tabs" id="history-mode-tabs">
          <button type="button" class="lc-tab active" data-mode="personal">Riwayat Saya</button>
          <button type="button" class="lc-tab" data-mode="companion">Dasbor Pendamping</button>
        </div>
        <button class="header-action-btn" id="history-clear-all-btn" title="Hapus Semua Riwayat">
          ${getIcon('trash-2', 18)}
        </button>
      </div>
    </div>

    <!-- Companion Dashboard Panel (Hidden by default) -->
    <div id="companion-dashboard-panel" style="display: none;" class="flex flex-col gap-3"></div>

    <div id="personal-history-panel" class="flex flex-col gap-3">
      <!-- Summary Metrics -->
      <div id="history-trend-analytics"></div>

      <!-- Search in History -->
      <div class="search-container">
        <span class="search-icon-pos">${getIcon('search', 18)}</span>
        <input 
          type="text" 
          class="search-input" 
          id="history-search-input" 
          placeholder="Cari nama produk..." 
        />
      </div>

      <!-- Filter Tabs -->
      <div class="flex gap-2">
        <button class="filter-tab active" data-filter="all">Semua</button>
        <button class="filter-tab" data-filter="composition">Audit Label</button>
        <button class="filter-tab" data-filter="barcode">Barcode</button>
      </div>

      <!-- Items List -->
      <div class="flex flex-col gap-2" id="history-items-list"></div>
    </div>
  `;

  // Search input handler
  const searchInput = container.querySelector('#history-search-input');
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderList();
  });

  // Filter tabs handler
  container.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.dataset.filter;
      renderList();
    });
  });

  // Clear All History Confirmation
  container.querySelector('#history-clear-all-btn').addEventListener('click', () => {
    openConfirmModal({
      title: 'Hapus Semua Riwayat?',
      message: 'Seluruh daftar riwayat pemindaian barcode dan analisis foto komposisi akan dihapus dari penyimpanan perangkat Anda.',
      confirmText: 'Ya, Kosongkan',
      confirmVariant: 'danger',
      onConfirm: async () => {
        StorageService.clearAllHistory();
        await ScanLogService.clearAllLogs();
        showToast('Seluruh riwayat berhasil dikosongkan', 'success', 2000);
        renderList();
        renderTrendStats();
      }
    });
  });

  // Mode toggle (Riwayat Saya vs Dasbor Pendamping)
  function renderCompanionDashboard() {
    const panel = container.querySelector('#companion-dashboard-panel');
    if (!panel) return;

    const allAudits = StorageService.getHistory().filter(h => h.method !== 'barcode');
    const hijauCount = allAudits.filter(h => h.status === 'hijau').length;
    const kuningCount = allAudits.filter(h => h.status === 'kuning').length;
    const merahCount = allAudits.filter(h => h.status === 'merah').length;

    let orders = [];
    try {
      orders = JSON.parse(localStorage.getItem('labelcek_service_orders') || '[]');
    } catch { orders = []; }

    panel.innerHTML = `
      <div class="card p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 class="text-base font-bold">Rekap Pembinaan UMKM (Inkubator / PLUT / Dinas)</h3>
            <p class="text-xs text-secondary">Ringkasan kesiapan label produk binaan sebelum pengajuan SPP-IRT</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="companion-order-btn">
            ${getIcon('shield-check', 15)} Ajukan Lisensi Pendamping
          </button>
        </div>

        <div class="history-summary-grid">
          <div class="history-stat-box">
            <div class="history-stat-val" style="color: #176B45;">${hijauCount}</div>
            <div class="history-stat-lbl">Siap P-IRT (Hijau)</div>
          </div>
          <div class="history-stat-box">
            <div class="history-stat-val" style="color: #9A6700;">${kuningCount}</div>
            <div class="history-stat-lbl">Perlu Minor (Kuning)</div>
          </div>
          <div class="history-stat-box">
            <div class="history-stat-val" style="color: #B42318;">${merahCount}</div>
            <div class="history-stat-lbl">Wajib Revisi (Merah)</div>
          </div>
        </div>

        ${orders.length > 0 ? `
          <div class="pt-2" style="border-top: 1px solid var(--border);">
            <div class="text-xs font-bold text-secondary mb-2">Permintaan Layanan &amp; Review Ahli Tercatat (${orders.length})</div>
            <div class="flex flex-col gap-2">
              ${orders.slice(0, 5).map(o => `
                <div class="p-2 rounded border text-xs flex items-center justify-between gap-2" style="border-color: var(--border); background: var(--surface-alt);">
                  <div>
                    <strong>${o.umkm}</strong> — ${o.product}
                    <div class="text-muted">${o.packageLabel}</div>
                  </div>
                  <span class="badge badge-primary">${o.auditStatus || 'Baru'}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <div class="text-xs text-secondary p-3 rounded" style="background: var(--surface-alt);">
            Belum ada permintaan layanan tercatat. Klik <strong>Cek Label</strong> untuk mengaudit produk UMKM binaan atau ajukan lisensi pendamping di atas.
          </div>
        `}
      </div>
    `;

    panel.querySelector('#companion-order-btn')?.addEventListener('click', () => {
      openServiceOrderModal({ defaultPackage: 'companion-license' });
    });
  }

  container.querySelectorAll('#history-mode-tabs .lc-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('#history-mode-tabs .lc-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      viewMode = tab.dataset.mode;
      const personalPanel = container.querySelector('#personal-history-panel');
      const companionPanel = container.querySelector('#companion-dashboard-panel');
      if (viewMode === 'companion') {
        personalPanel.style.display = 'none';
        companionPanel.style.display = 'flex';
        renderCompanionDashboard();
      } else {
        companionPanel.style.display = 'none';
        personalPanel.style.display = 'flex';
      }
    });
  });

  // Initial render
  setTimeout(() => {
    renderList();
    renderTrendStats();
  }, 0);

  return container;
}

function formatTimeAgo(timestamp) {
  if (!timestamp) return 'Baru saja';
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 2) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  if (hours < 24) return `${hours} jam lalu`;
  if (days === 1) return 'Kemarin';
  return `${days} hari lalu`;
}
