// Landing Page LabelCek: Sistem Pemeriksa Label dan BTP untuk UMKM Pangan
// Desain langsung ke inti fungsi (tanpa dekorasi berlebih atau teks klise).
import { getIcon, getBrandLogo } from '../components/icons.js';
import { DEMO_COMPOSITION_PRESETS } from '../data/demoScans.js';
import { auditProductLabel } from '../services/labelAuditor.js';
import { StorageService } from '../services/storage.js';
import { openServiceOrderModal } from '../components/modal.js';

export function renderLandingScreen(navigateTo) {
  const container = document.createElement('div');
  container.className = 'landing-cek';

  const previewPresets = DEMO_COMPOSITION_PRESETS.slice(0, 3);
  let activePresetIdx = 0;

  container.innerHTML = `
    <!-- 1. HERO WORKBENCH -->
    <section class="lc-hero">
      <div class="lc-hero-grid">
        <div class="lc-hero-copy">
          <div class="lc-brand-row">
            <span class="brand-logo-badge lc-brand-logo" title="LabelCek">${getBrandLogo(48)}</span>
            <div>
              <div class="lc-brand-name">LabelCek</div>
              <div class="lc-brand-sub">Sistem Pemeriksa Label & BTP untuk UMKM Pangan</div>
            </div>
          </div>

          <h1 class="lc-headline">
            Periksa Label dan Bahan Tambahan Pangan Sebelum Kemasan Dicetak.
          </h1>

          <p class="lc-subtitle">
            Unggah foto atau desain label produk Anda. LabelCek memeriksa kelengkapan informasi wajib, kesesuaian BTP per kategori pangan, deklarasi alergen, hingga membantu menyusun teks komposisi sesuai aturan BPOM.
          </p>

          <div class="lc-hero-actions">
            <button type="button" class="btn btn-primary btn-lg" id="lc-cta-upload">
              ${getIcon('upload', 18, '', '#FFFFFF')}
              <span>Unggah & Periksa Label</span>
            </button>
            <button type="button" class="btn btn-outline btn-lg" id="lc-cta-builder">
              ${getIcon('file-text', 18, '', '#176B45')}
              <span>Susun Teks Komposisi</span>
            </button>
            <button type="button" class="btn btn-ghost btn-lg" id="lc-cta-home">
              <span>Buka Dashboard</span>
              ${getIcon('chevron-right', 16)}
            </button>
          </div>

          <div class="lc-meta-line">
            ${getIcon('shield-check', 15, '', '#176B45')}
            <span>Mengacu pada PerBPOM No. 31/2018 (Label Pangan) & PerBPOM No. 11/2019 (BTP).</span>
          </div>
        </div>

        <!-- Live Audit Preview (Hijau / Kuning / Merah) -->
        <div class="lc-preview-panel">
          <div class="lc-preview-top">
            <span class="text-xs font-bold text-secondary uppercase tracking-wide">Contoh Hasil Pemeriksaan</span>
            <div class="lc-preview-tabs" id="lc-preview-tabs">
              <button type="button" class="lc-tab active" data-idx="0">Hijau</button>
              <button type="button" class="lc-tab" data-idx="1">Kuning</button>
              <button type="button" class="lc-tab" data-idx="2">Merah</button>
            </div>
          </div>

          <div id="lc-preview-body" class="lc-preview-body"></div>

          <div class="lc-preview-foot">
            <button type="button" class="btn btn-primary btn-sm w-full" id="lc-preview-open-btn">
              Buka Pemeriksaan Lengkap Contoh Ini
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. ENAM FITUR UTAMA (TANPA BOX-ITIS) -->
    <section class="lc-features-section">
      <div class="lc-section-head">
        <h2 class="lc-section-title">Enam Fitur Pemeriksaan Label UMKM</h2>
        <p class="lc-section-desc">Alur kerja terstruktur dari unggah desain kemasan sampai teks komposisi siap cetak.</p>
      </div>

      <div class="lc-spec-grid">
        <div class="lc-spec-item">
          <span class="lc-spec-num">01</span>
          <div>
            <h3 class="lc-spec-title">Upload Label Produk</h3>
            <p class="lc-spec-text">Unggah foto kemasan atau file desain label (JPG/PNG/WebP), pilih kategori pangan UMKM, dan baca teksnya langsung di browser.</p>
          </div>
        </div>

        <div class="lc-spec-item">
          <span class="lc-spec-num">02</span>
          <div>
            <h3 class="lc-spec-title">Pemeriksaan Kelengkapan Label</h3>
            <p class="lc-spec-text">Mengecek 8 informasi wajib kemasan: nama produk, komposisi, berat bersih, nama & alamat produsen, izin edar (P-IRT/MD), kedaluwarsa, kode produksi, dan halal.</p>
          </div>
        </div>

        <div class="lc-spec-item">
          <span class="lc-spec-num">03</span>
          <div>
            <h3 class="lc-spec-title">Pemeriksaan BTP & Batas Maksimum</h3>
            <p class="lc-spec-text">Memeriksa apakah BTP diizinkan pada kategori pangan produk Anda dan membandingkan takaran pakai (mg/kg) dengan batas maksimum BPOM.</p>
          </div>
        </div>

        <div class="lc-spec-item">
          <span class="lc-spec-num">04</span>
          <div>
            <h3 class="lc-spec-title">Pemeriksaan Alergen</h3>
            <p class="lc-spec-text">Mendeteksi bahan pemicu alergi wajib (terigu/gluten, susu, telur, kedelai, kacang, ikan, krustasea, sulfit) dan mengecek ada tidaknya deklarasi alergen.</p>
          </div>
        </div>

        <div class="lc-spec-item">
          <span class="lc-spec-num">05</span>
          <div>
            <h3 class="lc-spec-title">Hasil Hijau, Kuning, atau Merah</h3>
            <p class="lc-spec-text">Menampilkan status kesiapan label beserta daftar perbaikan konkret yang dapat langsung disalin ke desain kemasan.</p>
          </div>
        </div>

        <div class="lc-spec-item">
          <span class="lc-spec-num">06</span>
          <div>
            <h3 class="lc-spec-title">Penyusunan Teks Komposisi</h3>
            <p class="lc-spec-text">Mengurutkan bahan dari berat terbesar ke terkecil, memformat BTP menjadi Golongan (Nama Jenis), dan menebalkan alergen otomatis.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. PAKET LAYANAN & MODEL KOMERSIALISASI -->
    <section class="lc-pricing-section" id="lc-pricing-section">
      <div class="lc-section-head">
        <h2 class="lc-section-title">Pilih Layanan Sesuai Kebutuhan UMKM</h2>
        <p class="lc-section-desc">Mulai dari pemeriksaan mandiri gratis di browser hingga pendampingan penuh sebelum cetak kemasan dan pengajuan SPP-IRT.</p>
      </div>

      <div class="lc-pricing-grid">
        <div class="lc-pricing-card">
          <div class="lc-pricing-tier">Uji Coba Mandiri</div>
          <div class="lc-pricing-price">Gratis</div>
          <p class="lc-pricing-desc">Untuk UMKM yang ingin cek cepat kelengkapan label, BTP, dan alergen langsung di browser.</p>
          <ul class="lc-pricing-list">
            <li>Cek 8 elemen wajib label pangan</li>
            <li>Deteksi BTP &amp; batas maksimum kategori</li>
            <li>Penyusun teks komposisi otomatis</li>
            <li>Laporan siap cetak PDF</li>
          </ul>
          <button type="button" class="btn btn-outline btn-sm w-full" id="lc-plan-free">Coba Cek Mandiri</button>
        </div>

        <div class="lc-pricing-card featured">
          <div class="lc-pricing-badge">Paling Diminati UMKM</div>
          <div class="lc-pricing-tier">Cek &amp; Perbaikan Manual</div>
          <div class="lc-pricing-price">Rp50rb – 150rb <span>/ produk</span></div>
          <p class="lc-pricing-desc">Dibantu langsung oleh tim LabelCek agar rancangan label siap lolos verifikasi pertama SPP-IRT atau ritel.</p>
          <ul class="lc-pricing-list">
            <li>Pemeriksaan menyeluruh foto/desain kemasan</li>
            <li>Perbaikan teks komposisi &amp; penamaan BTP</li>
            <li>Laporan PDF Hijau/Kuning/Merah tervalidasi</li>
            <li>Konsultasi revisi sebelum cetak kemasan</li>
          </ul>
          <button type="button" class="btn btn-primary btn-sm w-full" id="lc-plan-manual">Pesan Cek Manual</button>
        </div>

        <div class="lc-pricing-card">
          <div class="lc-pricing-tier">Paket Pendamping</div>
          <div class="lc-pricing-price">Lisensi Binaan</div>
          <p class="lc-pricing-desc">Untuk Inkubator, PLUT, Dinas Koperasi/UMKM, maupun program CSR yang membina banyak UMKM.</p>
          <ul class="lc-pricing-list">
            <li>Dasbor pantau status banyak UMKM binaan</li>
            <li>Rekap kesiapan Hijau/Kuning/Merah</li>
            <li>Opsi tambahan review ahli pangan &amp; desain ulang</li>
          </ul>
          <button type="button" class="btn btn-outline btn-sm w-full" id="lc-plan-companion">Ajukan Paket Pendamping</button>
        </div>
      </div>
    </section>

    <!-- 4. ACUAN REGULASI -->
    <section class="lc-reg-strip">
      <div class="lc-reg-item">
        <strong>PerBPOM RI No. 31 Tahun 2018</strong>
        <span>Kelengkapan label pangan olahan, aturan penamaan BTP, dan deklarasi alergen wajib.</span>
      </div>
      <div class="lc-reg-item">
        <strong>PerBPOM RI No. 11 Tahun 2019</strong>
        <span>Kategori pangan, jenis BTP yang diizinkan, serta Batas Maksimum Penggunaan (BTM).</span>
      </div>
      <div class="lc-reg-item">
        <strong>Pemrosesan Lokal di Browser</strong>
        <span>Foto desain label UMKM diproses langsung di perangkat tanpa diunggah ke server luar.</span>
      </div>
    </section>
  `;

  function escapeHtml(text) {
    return (text || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
  }

  function renderPreview(idx) {
    activePresetIdx = idx;
    const preset = previewPresets[idx];
    const audit = auditProductLabel({
      fullText: preset.rawOcrText,
      compositionText: preset.rawOcrText,
      productName: preset.title,
      foodCategoryId: preset.foodCategoryId
    });

    const bodyEl = container.querySelector('#lc-preview-body');
    if (!bodyEl) return;

    const firstRecs = audit.recommendations.slice(0, 2);

    bodyEl.innerHTML = `
      <div class="lc-preview-prod">
        <div class="font-bold text-sm text-primary">${escapeHtml(preset.title.replace(/\s*\(Contoh.*?\)/i, ''))}</div>
        <div class="text-xs text-muted">${escapeHtml(preset.category)}</div>
      </div>

      <div class="audit-status-banner audit-status-${audit.overallStatus}" style="padding: 12px 14px;">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="audit-status-dot"></span>
            <strong class="text-sm">Status ${audit.overallStatus.toUpperCase()}: ${escapeHtml(audit.statusTitle)}</strong>
          </div>
          <span class="text-xs font-semibold">${audit.counts.checklistPresent}/${audit.counts.checklistTotal} Info Label</span>
        </div>
      </div>

      <div class="lc-preview-findings">
        ${firstRecs.length === 0 ? `
          <div class="text-xs text-primary font-semibold">
            Semua elemen wajib terpenuhi, BTP sesuai kategori bakeri, dan alergen terdeklarasi.
          </div>
        ` : firstRecs.map(r => `
          <div class="lc-preview-rec">
            <span class="audit-pill audit-pill-${r.severity}">${r.severity === 'merah' ? 'Revisi' : 'Minor'}</span>
            <span class="text-xs text-secondary">${escapeHtml(r.title)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderPreview(0);

  container.querySelectorAll('.lc-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.lc-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderPreview(parseInt(btn.dataset.idx, 10));
    });
  });

  container.querySelector('#lc-preview-open-btn')?.addEventListener('click', () => {
    const preset = previewPresets[activePresetIdx];
    StorageService.setOnboardingSeen(true);
    navigateTo('ocr-analysis', {
      image: preset.imageUrl,
      preset,
      rawOcrText: preset.rawOcrText,
      foodCategoryId: preset.foodCategoryId,
      productName: preset.title
    });
  });

  container.querySelector('#lc-cta-upload')?.addEventListener('click', () => {
    StorageService.setOnboardingSeen(true);
    navigateTo('composition');
  });

  container.querySelector('#lc-cta-builder')?.addEventListener('click', () => {
    StorageService.setOnboardingSeen(true);
    navigateTo('builder');
  });

  container.querySelector('#lc-cta-home')?.addEventListener('click', () => {
    StorageService.setOnboardingSeen(true);
    navigateTo('home');
  });

  container.querySelector('#lc-plan-free')?.addEventListener('click', () => {
    StorageService.setOnboardingSeen(true);
    navigateTo('composition');
  });

  container.querySelector('#lc-plan-manual')?.addEventListener('click', () => {
    openServiceOrderModal({ defaultPackage: 'manual-check' });
  });

  container.querySelector('#lc-plan-companion')?.addEventListener('click', () => {
    openServiceOrderModal({ defaultPackage: 'companion-license' });
  });

  return container;
}
