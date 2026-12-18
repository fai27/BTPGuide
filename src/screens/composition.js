// Layar E: Composition Capture / Upload Screen
import { getIcon } from '../components/icons.js';
import { DEMO_COMPOSITION_PRESETS } from '../data/demoScans.js';
import { FOOD_CATEGORIES } from '../data/foodCategories.js';
import { showToast } from '../components/toast.js';
import { loadTesseractLibrary } from '../services/ocrService.js';

export function renderCompositionScreen(navigateTo, data = {}) {
  const container = document.createElement('div');
  container.className = 'composition-screen';

  let selectedImage = null;
  let selectedPreset = null;
  let selectedFoodCategory = data.foodCategoryId || 'bakeri-kue';
  let selectedAuditMode = data.auditMode || 'full';
  let productNameInput = data.productName || '';

  container.innerHTML = `
    <!-- Screen Header -->
    <div class="flex items-center gap-3">
      <button class="header-action-btn" id="comp-back-btn" aria-label="Kembali">
        ${getIcon('arrow-left', 20)}
      </button>
      <div>
        <h2 class="text-lg font-bold">Upload & Periksa Label Produk</h2>
        <p class="text-xs text-secondary">Unggah foto kemasan atau desain label untuk audit kelengkapan, BTP, dan alergen</p>
      </div>
    </div>

    <!-- Hidden inputs for Camera and Gallery -->
    <input type="file" id="comp-camera-input" accept="image/*" capture="environment" style="display: none;" />
    <input type="file" id="comp-gallery-input" accept="image/*" style="display: none;" />

    <div class="composition-desktop-layout">
      <!-- Left Column: Konteks Produk + Upload / Preview -->
      <div class="flex flex-col gap-4">
        <!-- Konteks Produk UMKM -->
        <div class="workbench-panel">
          <div class="workbench-two-col">
            <div>
              <label for="comp-product-name" class="workbench-label">Nama Produk (Opsional)</label>
              <input type="text" id="comp-product-name" class="workbench-input" placeholder="Misal: Roti Manis Cokelat" value="${productNameInput}" />
            </div>
            <div>
              <label for="comp-food-category" class="workbench-label">Kategori Pangan</label>
              <select id="comp-food-category" class="workbench-select">
                ${FOOD_CATEGORIES.map(c => `
                  <option value="${c.id}" ${c.id === selectedFoodCategory ? 'selected' : ''}>${c.code} — ${c.name}</option>
                `).join('')}
              </select>
            </div>
          </div>
          <div class="mt-3">
            <label for="comp-audit-mode" class="workbench-label">Mode Pemeriksaan</label>
            <select id="comp-audit-mode" class="workbench-select">
              <option value="full" ${selectedAuditMode === 'full' ? 'selected' : ''}>Label Utuh (8 Info Wajib Label + BTP + Alergen)</option>
              <option value="composition-only" ${selectedAuditMode === 'composition-only' ? 'selected' : ''}>Komposisi Saja (Khusus Foto Bagian Komposisi — BTP & Alergen)</option>
            </select>
          </div>
          <p class="text-xs text-muted mt-2">Pilih <strong>Komposisi Saja</strong> jika foto yang diunggah hanya potongan daftar komposisi (tidak memuat Netto, Produsen, &amp; P-IRT).</p>
        </div>

        <!-- Upload / Preview Box -->
        <div id="comp-dropzone-view" class="upload-dropzone">
          <div class="upload-icon-circle">
            ${getIcon('upload', 28)}
          </div>
          <div>
            <h4 class="font-bold text-sm">Unggah Desain atau Foto Label Produk</h4>
            <p class="text-xs text-muted mt-1">Format JPG, PNG, atau WebP (maks 10 MB)</p>
          </div>
          <div class="flex gap-2 mt-2 flex-wrap justify-center">
            <button type="button" class="btn btn-primary btn-sm" id="btn-open-gallery">
              ${getIcon('upload', 16)} Pilih File Desain / Galeri
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-open-camera">
              ${getIcon('camera', 16)} Foto dengan Kamera
            </button>
          </div>
        </div>

        <!-- Image Preview Area (Hidden initially) -->
        <div id="comp-preview-view" style="display: none;" class="flex-col gap-3">
          <div class="preview-container">
            <img id="comp-preview-img" src="" alt="Preview Label" class="preview-image" />
            <span class="badge badge-primary text-xs" style="position: absolute; top: 12px; left: 12px;" id="comp-preview-badge">
              Label Siap Diperiksa
            </span>
          </div>

          <div class="flex gap-2">
            <button class="btn btn-primary flex-1 btn-lg" id="btn-proceed-analysis">
              ${getIcon('shield-check', 20)} Mulai Pemeriksaan Label
            </button>
            <button class="btn btn-outline" id="btn-retake-photo" title="Ganti Gambar">
              ${getIcon('refresh-cw', 18)} Ganti
            </button>
          </div>
        </div>

        <!-- Input Teks Langsung (Alternatif jika belum ada gambar) -->
        <details class="workbench-panel">
          <summary class="text-xs font-bold text-primary cursor-pointer">Atau tempel teks label langsung tanpa foto</summary>
          <div class="mt-2 flex flex-col gap-2">
            <textarea id="comp-direct-text" class="raw-text-editor-box" rows="4" placeholder="Tempel seluruh teks pada label Anda (Nama produk, KOMPOSISI: ..., Berat Bersih: ..., Diproduksi oleh: ..., P-IRT: ..., Baik digunakan sebelum: ...)"></textarea>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-audit-direct-text" style="align-self: flex-end;">
              Periksa Teks Ini
            </button>
          </div>
        </details>
      </div>

      <!-- Right Column: Sampel Uji Cepat -->
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-bold text-base">Contoh Label UMKM untuk Uji Cepat</h3>
            <p class="text-xs text-secondary mt-0.5">Pilih salah satu contoh untuk melihat hasil status Hijau, Kuning, dan Merah:</p>
          </div>
          <span class="badge badge-primary text-xs">${DEMO_COMPOSITION_PRESETS.length} Contoh</span>
        </div>

        <div class="presets-grid">
          ${DEMO_COMPOSITION_PRESETS.map((preset, idx) => `
            <div class="preset-card-item" data-preset-idx="${idx}">
              <div class="flex items-center gap-3">
                <span class="brand-logo-badge" style="width: 36px; height: 36px; font-size: 0.8rem;">
                  ${getIcon('file-text', 18, '', '#FFF')}
                </span>
                <div>
                  <div class="text-sm font-semibold">${preset.title}</div>
                  <div class="text-xs text-secondary">${preset.category} • ${preset.imageBadge}</div>
                </div>
              </div>
              <span class="btn btn-sm btn-secondary">Uji Contoh</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  const dropzoneView = container.querySelector('#comp-dropzone-view');
  const previewView = container.querySelector('#comp-preview-view');
  const previewImg = container.querySelector('#comp-preview-img');
  const cameraInput = container.querySelector('#comp-camera-input');
  const galleryInput = container.querySelector('#comp-gallery-input');
  const previewBadge = container.querySelector('#comp-preview-badge');

  function showPreview(imageSrc, presetData = null) {
    selectedImage = imageSrc;
    selectedPreset = presetData;
    previewImg.src = imageSrc;
    dropzoneView.style.display = 'none';
    previewView.style.display = 'flex';
    if (presetData && previewBadge) {
      previewBadge.textContent = presetData.imageBadge || 'Label Sampel';
    }
  }

  function resetPreview() {
    selectedImage = null;
    selectedPreset = null;
    previewImg.src = '';
    dropzoneView.style.display = 'flex';
    previewView.style.display = 'none';
  }

  let activeStream = null;
  let currentFacingMode = 'environment';

  // Live in-app camera modal
  async function openLiveCameraModal() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraInput.click();
      return;
    }

    const modal = document.createElement('div');
    modal.id = 'live-camera-modal';
    modal.className = 'modal-overlay modal-active';
    modal.style.zIndex = '9999';

    modal.innerHTML = `
      <div class="camera-modal-content" style="position: relative; width: 95%; max-width: 520px; background: #000; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 16px 40px rgba(0,0,0,0.6); animation: modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);">
        <!-- Top Header -->
        <div style="position: absolute; top: 0; left: 0; right: 0; z-index: 10; padding: 16px 18px; display: flex; align-items: center; justify-content: space-between; background: linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 100%);">
          <div style="display: flex; align-items: center; gap: 8px; color: #FFFFFF;">
            ${getIcon('camera', 20, '', '#2ECC71')}
            <span style="font-weight: 700; font-size: 0.95rem;">Foto Komposisi Produk</span>
          </div>
          <button type="button" id="camera-modal-close-btn" style="background: rgba(255,255,255,0.2); border: none; color: #fff; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px);">
            ${getIcon('x', 20)}
          </button>
        </div>

        <!-- Video Viewport -->
        <div style="position: relative; width: 100%; height: 60vh; min-height: 380px; max-height: 520px; background: #000; display: flex; align-items: center; justify-content: center; overflow: hidden;">
          <video id="live-camera-video" autoplay playsinline muted style="width: 100%; height: 100%; object-fit: cover;"></video>
          
          <!-- Guide Box (Reticle) -->
          <div style="position: absolute; width: 85%; height: 65%; border: 2.5px dashed rgba(46, 204, 113, 0.9); border-radius: 14px; pointer-events: none; box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.38); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 14px;">
            <span style="color: #FFFFFF; font-size: 0.76rem; background: rgba(0,0,0,0.7); padding: 5px 12px; border-radius: 999px; font-weight: 600; letter-spacing: 0.02em;">
              Arahkan ke teks 'KOMPOSISI' kemasan
            </span>
          </div>
        </div>

        <!-- Bottom Controls -->
        <div style="padding: 20px 24px; background: #131714; display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.08);">
          <button type="button" id="camera-modal-switch-btn" style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); color: #fff; width: 44px; height: 44px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;" title="Ganti Kamera">
            ${getIcon('refresh-cw', 18)}
          </button>

          <button type="button" id="camera-modal-shutter-btn" style="width: 72px; height: 72px; border-radius: 50%; background: #FFFFFF; border: 4px solid var(--primary); display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 18px rgba(23, 107, 69, 0.5); user-select: none;" title="Jepret Foto">
            <div style="width: 54px; height: 54px; border-radius: 50%; background: var(--primary);"></div>
          </button>

          <button type="button" id="camera-modal-gallery-btn" style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2); color: #fff; width: 44px; height: 44px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center;" title="Pilih dari Galeri">
            ${getIcon('upload', 18)}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const videoEl = modal.querySelector('#live-camera-video');

    const startStream = async (facingMode) => {
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop());
        activeStream = null;
      }
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
        videoEl.srcObject = activeStream;
        await videoEl.play();
      } catch (err) {
        console.warn('getUserMedia error, fallback to file picker:', err);
        closeCameraModal();
        cameraInput.click();
      }
    };

    const closeCameraModal = () => {
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop());
        activeStream = null;
      }
      modal.remove();
    };

    modal.querySelector('#camera-modal-close-btn').addEventListener('click', closeCameraModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCameraModal();
    });

    modal.querySelector('#camera-modal-gallery-btn').addEventListener('click', () => {
      closeCameraModal();
      galleryInput.click();
    });

    modal.querySelector('#camera-modal-switch-btn').addEventListener('click', () => {
      currentFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
      startStream(currentFacingMode);
    });

    modal.querySelector('#camera-modal-shutter-btn').addEventListener('click', () => {
      if (!videoEl || !videoEl.videoWidth) return;

      const canvas = document.createElement('canvas');
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

      const capturedDataUrl = canvas.toDataURL('image/jpeg', 0.95);
      closeCameraModal();
      showPreview(capturedDataUrl, null);
      showToast('Foto kemasan berhasil diambil!', 'success', 2200);

      loadTesseractLibrary().catch(() => {});
    });

    await startStream(currentFacingMode);
  }

  // Camera & Gallery triggers
  container.querySelector('#btn-open-camera').addEventListener('click', () => openLiveCameraModal());
  container.querySelector('#btn-open-gallery').addEventListener('click', () => galleryInput.click());

  const handleFileChosen = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      showPreview(e.target.result, null);
      showToast('Foto label berhasil dimuat', 'success', 2000);
      // Pre-load library Tesseract di latar belakang agar saat tombol analisis ditekan, prosesnya instan
      loadTesseractLibrary().catch(err => console.debug('Preload Tesseract notice:', err));
    };
    reader.readAsDataURL(file);
  };

  cameraInput.addEventListener('change', (e) => handleFileChosen(e.target.files?.[0]));
  galleryInput.addEventListener('change', (e) => handleFileChosen(e.target.files?.[0]));

  // Drag and drop support
  dropzoneView.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzoneView.style.borderColor = '#176B45';
  });

  dropzoneView.addEventListener('dragleave', () => {
    dropzoneView.style.borderColor = '#CBD6CD';
  });

  dropzoneView.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzoneView.style.borderColor = '#CBD6CD';
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileChosen(file);
  });

  // Retake photo
  container.querySelector('#btn-retake-photo').addEventListener('click', resetPreview);

  const nameInputEl = container.querySelector('#comp-product-name');
  const categorySelectEl = container.querySelector('#comp-food-category');
  const auditModeSelectEl = container.querySelector('#comp-audit-mode');
  const directTextEl = container.querySelector('#comp-direct-text');

  // Quick Preset Sample click
  container.querySelectorAll('.preset-card-item').forEach(item => {
    item.addEventListener('click', () => {
      const idx = parseInt(item.dataset.presetIdx, 10);
      const preset = DEMO_COMPOSITION_PRESETS[idx];
      if (preset.foodCategoryId && categorySelectEl) {
        categorySelectEl.value = preset.foodCategoryId;
      }
      if (auditModeSelectEl) {
        auditModeSelectEl.value = 'full';
      }
      if (nameInputEl) {
        nameInputEl.value = preset.title.replace(/\s*\(Contoh.*?\)/i, '');
      }
      showPreview(preset.imageUrl, preset);
      showToast(`Memuat contoh: ${preset.title}`, 'info', 1800);
    });
  });

  // Audit langsung dari teks yang ditempel
  container.querySelector('#btn-audit-direct-text')?.addEventListener('click', () => {
    const rawText = (directTextEl?.value || '').trim();
    if (rawText.length < 5) {
      showToast('Tempel teks label minimal 5 karakter', 'warning', 2000);
      return;
    }
    navigateTo('ocr-analysis', {
      preset: { title: (nameInputEl?.value || '').trim() || 'Label Produk UMKM' },
      rawOcrText: rawText,
      foodCategoryId: categorySelectEl?.value || selectedFoodCategory,
      auditMode: auditModeSelectEl?.value || selectedAuditMode,
      productName: (nameInputEl?.value || '').trim()
    });
  });

  // Proceed to OCR Analysis
  container.querySelector('#btn-proceed-analysis').addEventListener('click', () => {
    navigateTo('ocr-analysis', {
      image: selectedImage,
      preset: selectedPreset,
      rawOcrText: selectedPreset ? selectedPreset.rawOcrText : null,
      isCustomPhoto: !selectedPreset,
      foodCategoryId: categorySelectEl?.value || selectedFoodCategory,
      auditMode: auditModeSelectEl?.value || selectedAuditMode,
      productName: (nameInputEl?.value || '').trim() || selectedPreset?.title || ''
    });
  });

  // Back button
  container.querySelector('#comp-back-btn').addEventListener('click', () => {
    if (activeStream) {
      activeStream.getTracks().forEach(t => t.stop());
      activeStream = null;
    }
    navigateTo('home');
  });

  return container;
}
