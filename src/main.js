// Aplikasi Utama KenaliBTP - State, Routing, dan Render Shell
import './styles/variables.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/screens.css';

import { createDesktopNavbar, createBottomNavigation, createWebFooter } from './components/navbar.js';
import { getIcon } from './components/icons.js';
import { StorageService } from './services/storage.js';
import { BarcodeScannerService } from './services/scanner.js';

// Screens
import { renderLandingScreen } from './screens/landing.js';
import { renderOnboardingScreen } from './screens/onboarding.js';
import { renderHomeScreen } from './screens/home.js';
import { renderScannerScreen } from './screens/scanner.js';
import { renderNotFoundScreen } from './screens/notFound.js';
import { renderCompositionScreen } from './screens/composition.js';
import { renderOcrAnalysisScreen } from './screens/ocrAnalysis.js';
import { renderProductDetailScreen } from './screens/productDetail.js';
import { renderAdditiveDetailScreen } from './screens/additiveDetail.js';
import { renderHistoryScreen } from './screens/history.js';
import { renderEducationScreen } from './screens/education.js';
import { renderProfileScreen } from './screens/profile.js';
import { renderQrGeneratorScreen } from './screens/qrGenerator.js';
import { renderCompositionBuilderScreen } from './screens/compositionBuilder.js';

class KenaliBTPApp {
  constructor() {
    this.currentScreen = 'landing';
    this.screenData = {};
    this.init();
  }

  init() {
    const hash = (window.location.hash || '').replace('#', '');
    const validScreens = [
      'landing', 'onboarding', 'home', 'scanner', 'not-found',
      'composition', 'ocr-analysis', 'builder', 'composition-builder',
      'product-detail', 'additive-detail', 'history', 'education',
      'qr-generator', 'generator', 'profile'
    ];

    // Ketika awal buka aplikasi: selalu tampilkan landing page terlebih dahulu
    // Kecuali jika ada deep link spesifik selain home/onboarding/landing
    if (hash && validScreens.includes(hash) && hash !== 'home' && hash !== 'onboarding' && hash !== 'landing') {
      this.currentScreen = hash;
    } else {
      this.currentScreen = 'landing';
      if (window.location.hash !== '#landing') {
        window.history.replaceState({ screen: 'landing' }, '', '#landing');
      }
    }

    this.renderShell();
    this.renderCurrentScreen();

    // Listen to browser popstate for back button
    window.addEventListener('popstate', (e) => {
      if (this.currentScreen === 'scanner') {
        try { BarcodeScannerService.stopCamera(); } catch (err) {}
      }
      if (e.state && e.state.screen) {
        this.navigateTo(e.state.screen, e.state.data, false);
      } else {
        const currentHash = (window.location.hash || '').replace('#', '');
        if (currentHash && validScreens.includes(currentHash)) {
          this.navigateTo(currentHash, {}, false);
        } else {
          this.navigateTo('landing', {}, false);
        }
      }
    });
  }

  navigateTo(screenName, data = {}, pushHistory = true) {
    // Teardown camera stream jika berpindah dari scanner ke layar lain
    if (this.currentScreen === 'scanner' && screenName !== 'scanner') {
      try {
        BarcodeScannerService.stopCamera();
      } catch (err) {
        console.warn('Gagal mematikan scanner saat navigasi:', err);
      }
    }

    this.currentScreen = screenName;
    this.screenData = data;

    if (pushHistory) {
      window.history.pushState({ screen: screenName, data }, '', `#${screenName}`);
    }

    this.renderShell();
    this.renderCurrentScreen();

    // Scroll to top of main content
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const content = document.getElementById('main-content-scroll');
    if (content) content.scrollTop = 0;
  }

  renderShell() {
    const app = document.getElementById('app');
    app.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'app-wrapper';

    const navigate = (s, d) => this.navigateTo(s, d);

    // Desktop & Tablet Navigation Bar
    const navbar = createDesktopNavbar(this.currentScreen, navigate);
    wrapper.appendChild(navbar);

    // Main Web Container
    const main = document.createElement('main');
    main.className = 'main-content';

    const container = document.createElement('div');
    container.id = 'main-content-scroll';
    container.className = 'web-container';
    main.appendChild(container);

    wrapper.appendChild(main);

    // Mobile Bottom Navigation (shown only on mobile screens via CSS)
    if (this.currentScreen !== 'onboarding' && this.currentScreen !== 'landing') {
      const bottomNav = createBottomNavigation(this.currentScreen, navigate);
      wrapper.appendChild(bottomNav);
    }

    // Professional Web Footer (shown on all pages except fullscreen scanner)
    if (this.currentScreen !== 'scanner') {
      const footer = createWebFooter(navigate);
      wrapper.appendChild(footer);
    }

    app.appendChild(wrapper);
  }

  renderCurrentScreen() {
    const mainContent = document.getElementById('main-content-scroll');
    if (!mainContent) return;

    mainContent.innerHTML = '';
    let screenElement = null;

    const navigate = (s, d) => this.navigateTo(s, d);

    switch (this.currentScreen) {
      case 'landing':
      case 'onboarding':
        screenElement = renderLandingScreen(navigate);
        break;
      case 'home':
        screenElement = renderHomeScreen(navigate);
        break;
      case 'scanner':
        screenElement = renderScannerScreen(navigate);
        break;
      case 'not-found':
        screenElement = renderNotFoundScreen(navigate, this.screenData);
        break;
      case 'composition':
        screenElement = renderCompositionScreen(navigate, this.screenData);
        break;
      case 'ocr-analysis':
        screenElement = renderOcrAnalysisScreen(navigate, this.screenData);
        break;
      case 'builder':
      case 'composition-builder':
        screenElement = renderCompositionBuilderScreen(navigate, this.screenData);
        break;
      case 'product-detail':
        screenElement = renderProductDetailScreen(navigate, this.screenData);
        break;
      case 'additive-detail':
        screenElement = renderAdditiveDetailScreen(navigate, this.screenData);
        break;
      case 'history':
        screenElement = renderHistoryScreen(navigate);
        break;
      case 'education':
        screenElement = renderEducationScreen(navigate, this.screenData);
        break;
      case 'qr-generator':
      case 'generator':
        screenElement = renderQrGeneratorScreen(navigate, this.screenData);
        break;
      case 'profile':
        screenElement = renderProfileScreen(navigate);
        break;
      default:
        screenElement = renderHomeScreen(navigate);
    }

    if (screenElement) {
      mainContent.appendChild(screenElement);
    }
  }
}

// Inisialisasi Aplikasi
function initKenaliApp() {
  if (!window.kenaliApp) {
    try {
      window.kenaliApp = new KenaliBTPApp();
    } catch (err) {
      console.error('Gagal menginisialisasi KenaliBTP:', err);
      const app = document.getElementById('app');
      if (app) {
        app.innerHTML = `
          <div style="padding: 32px 20px; text-align: center; font-family: system-ui, sans-serif;">
            <h2 style="color: #D9534F; font-size: 1.25rem; font-weight: 700;">Terjadi Kendala Memuat Aplikasi</h2>
            <p style="color: #66736A; margin: 12px 0; font-size: 0.9rem;">${err.message || 'Silakan muat ulang halaman.'}</p>
            <button onclick="location.reload()" style="background: #176B45; color: #fff; padding: 10px 20px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
              Muat Ulang Halaman
            </button>
            <details style="margin-top: 16px; text-align: left; font-size: 0.75rem; color: #8C9E93; max-width: 600px; margin-left: auto; margin-right: auto;">
              <summary style="cursor: pointer;">Lihat Detail Teknis</summary>
              <pre style="white-space: pre-wrap; word-break: break-all; margin-top: 8px; background: #f3f6f3; padding: 10px; border-radius: 6px;">${err.stack || err.message}</pre>
            </details>
          </div>
        `;
      }
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initKenaliApp);
} else {
  initKenaliApp();
}

