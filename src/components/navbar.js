// Komponen Desktop Navbar, Mobile Bottom Nav, dan Web Footer
import { getIcon, getBrandLogo } from './icons.js';

export function createDesktopNavbar(currentScreen, navigateTo) {
  const nav = document.createElement('header');
  nav.className = 'desktop-navbar';

  const navLinks = [
    { id: 'landing', label: 'Beranda Awal', icon: 'info' },
    { id: 'home', label: 'Dashboard', icon: 'home' },
    { id: 'composition', label: 'Periksa Label', icon: 'camera' },
    { id: 'builder', label: 'Susun Komposisi', icon: 'file-text' },
    { id: 'education', label: 'Referensi BTP', icon: 'book-open' },
    { id: 'history', label: 'Riwayat', icon: 'history' },
    { id: 'profile', label: 'Regulasi', icon: 'shield-check' }
  ];

  nav.innerHTML = `
    <div class="web-container">
      <div class="desktop-navbar-inner">
        <!-- Brand / Logo -->
        <div class="brand-link" id="nav-brand-click">
          <div class="brand-logo-badge" title="LabelCek Logo">
            ${getBrandLogo(40)}
          </div>
          <div class="brand-text-col">
            <span class="brand-title">LabelCek</span>
            <span class="brand-slogan">Pemeriksa Label & BTP UMKM Pangan</span>
          </div>
        </div>

        <!-- Desktop Navigation Links -->
        <nav class="desktop-nav-links">
          ${navLinks.map(link => `
            <button 
              type="button" 
              class="desktop-nav-link ${currentScreen === link.id ? 'active' : ''}" 
              data-target="${link.id}"
            >
              ${getIcon(link.icon, 16)}
              <span>${link.label}</span>
            </button>
          `).join('')}

          <button type="button" class="desktop-nav-link desktop-nav-cta" data-target="composition">
            ${getIcon('upload', 16, '', '#FFFFFF')}
            <span>Periksa Label</span>
          </button>
        </nav>

        <!-- Right Side Shortcut (Mobile & Quick Action) -->
        <div class="navbar-right-actions">
          <button class="header-action-btn" id="navbar-quick-scan-btn" title="Scan Barcode">
            ${getIcon('barcode', 18)}
          </button>
          <button class="header-action-btn" id="navbar-quick-profile-btn" title="Profil & Info">
            ${getIcon('user', 18)}
          </button>
        </div>
      </div>
    </div>
  `;

  // Brand click (klik logo BTPGuide kembali ke Landing Page utama)
  nav.querySelector('#nav-brand-click').addEventListener('click', () => navigateTo('landing'));

  // Nav links click
  nav.querySelectorAll('.desktop-nav-link').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      navigateTo(target);
    });
  });

  // Mobile quick actions
  nav.querySelector('#navbar-quick-scan-btn').addEventListener('click', () => navigateTo('scanner'));
  nav.querySelector('#navbar-quick-profile-btn').addEventListener('click', () => navigateTo('profile'));

  return nav;
}

export function createBottomNavigation(currentScreen, navigateTo) {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';

  const items = [
    { id: 'home', label: 'Dashboard', icon: 'home' },
    { id: 'builder', label: 'Komposisi', icon: 'file-text' },
    { id: 'composition', label: 'Periksa', icon: 'upload', isCenter: true },
    { id: 'education', label: 'BTP', icon: 'book-open' },
    { id: 'history', label: 'Riwayat', icon: 'history' }
  ];

  nav.innerHTML = items.map(item => {
    if (item.isCenter) {
      return `
        <button class="nav-item nav-item-scan ${currentScreen === 'composition' ? 'active' : ''}" data-nav="composition" aria-label="Periksa Label">
          <div class="scan-button-bubble">
            ${getIcon('upload', 24, '', '#FFFFFF')}
          </div>
          <span>Periksa</span>
        </button>
      `;
    }

    const isActive = currentScreen === item.id;
    return `
      <button class="nav-item ${isActive ? 'active' : ''}" data-nav="${item.id}" aria-label="${item.label}">
        <span class="nav-icon">${getIcon(item.icon, 20)}</span>
        <span>${item.label}</span>
      </button>
    `;
  }).join('');

  nav.querySelectorAll('.nav-item').forEach(button => {
    button.addEventListener('click', () => {
      const target = button.dataset.nav;
      navigateTo(target);
    });
  });

  return nav;
}

export function createWebFooter(navigateTo) {
  const footer = document.createElement('footer');
  footer.className = 'web-footer';

  footer.innerHTML = `
    <div class="web-container">
      <div class="footer-grid">
        <div class="footer-col-brand">
          <div class="flex items-center gap-2 mb-3">
            <span class="brand-logo-badge" style="width: 34px; height: 34px;" title="LabelCek Logo">
              ${getBrandLogo(34)}
            </span>
            <span class="text-lg font-extrabold text-white">LabelCek</span>
          </div>
          <p>
            Sistem Pemeriksa Label dan Bahan Tambahan Pangan (BTP) untuk membantu UMKM pangan memeriksa kelengkapan informasi wajib, kesesuaian BTP, alergen, dan penyusunan teks komposisi sebelum kemasan dicetak.
          </p>
          <p class="text-xs text-muted mt-3">
            Acuan Regulasi: PerBPOM RI No. 31 Tahun 2018 & PerBPOM RI No. 11 Tahun 2019.
          </p>
        </div>

        <div>
          <h4 class="footer-col-title">Fitur Utama LabelCek</h4>
          <ul class="footer-links">
            <li><button class="footer-link-btn" data-target="composition">Upload & Periksa Label</button></li>
            <li><button class="footer-link-btn" data-target="builder">Penyusunan Teks Komposisi</button></li>
            <li><button class="footer-link-btn" data-target="education">Referensi & Batas BTP</button></li>
            <li><button class="footer-link-btn" data-target="history">Riwayat Pemeriksaan</button></li>
            <li><button class="footer-link-btn" data-target="scanner">Scan Barcode Produk (Pendamping)</button></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-col-title">Regulasi & Referensi</h4>
          <ul class="footer-links">
            <li><button class="footer-link-btn" data-target="profile">Ringkasan Aturan BPOM</button></li>
            <li><button class="footer-link-btn" data-target="landing">Halaman Awal LabelCek</button></li>
            <li><a href="https://pom.go.id" target="_blank" rel="noopener" class="footer-link-btn" style="display: flex; align-items: center; gap: 4px;">Portal Resmi BPOM RI ${getIcon('external-link', 12)}</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom-row">
        <span>© 2026 LabelCek • Sistem Pemeriksa Label & BTP UMKM Pangan</span>
        <span>Referensi berbasis PerBPOM RI No. 31/2018 dan No. 11/2019.</span>
      </div>
    </div>
  `;

  footer.querySelectorAll('.footer-link-btn[data-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      navigateTo(target);
    });
  });

  return footer;
}
