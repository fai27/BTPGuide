// Service integrasi scanner barcode menggunakan Html5Qrcode dengan Mutex & Concurrency Control
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';

let html5QrCodeInstance = null;
let isTorchOn = false;
let currentOperationPromise = null;
let scanLock = false;

export const BarcodeScannerService = {
  isScanning: false,

  async startCamera(elementId, onSuccess, onError) {
    // 1. Tunggu operasi stop/start sebelumnya jika sedang berjalan (Mutex)
    if (currentOperationPromise) {
      try { await currentOperationPromise; } catch (e) {}
    }

    // 2. Jika instance kamera lama masih ada, bersihkan terlebih dahulu
    if (this.isScanning || html5QrCodeInstance) {
      await this.stopCamera();
    }

    scanLock = false;

    currentOperationPromise = (async () => {
      try {
        const targetElement = document.getElementById(elementId);
        if (!targetElement) {
          throw new Error(`Elemen target #${elementId} tidak ditemukan di DOM`);
        }

        html5QrCodeInstance = new Html5Qrcode(elementId);

        const config = {
          fps: 10,
          qrbox: { width: 260, height: 160 },
          aspectRatio: 1.0,
          formatsToSupport: [
            0, // QR_CODE
            7, // EAN_13
            8, // EAN_8
            15, // UPC_A
            16, // UPC_E
            3  // CODE_128
          ]
        };

        await html5QrCodeInstance.start(
          { facingMode: "environment" },
          config,
          (decodedText, decodedResult) => {
            // ATOMIC RACE CONDITION GUARD:
            // Jika scanLock sudah aktif, buang frame ini seketika (mencegah loop frame 10-30 fps)
            if (scanLock) {
              return;
            }

            // Pasang lock seketika di level synchronous
            scanLock = true;
            this.isScanning = false;

            // Pause kamera agar video feed berhenti mengirim frame
            try {
              if (html5QrCodeInstance && html5QrCodeInstance.getState() === Html5QrcodeScannerState.SCANNING) {
                html5QrCodeInstance.pause(true);
              }
            } catch (e) {
              console.warn("Gagal pause scanner:", e);
            }

            if (onSuccess) {
              onSuccess(decodedText, decodedResult);
            }
          },
          (errorMessage) => {
            // Frame normal tanpa barcode, abaikan
          }
        );

        this.isScanning = true;
        return { success: true, isRealCamera: true };
      } catch (err) {
        console.warn("Gagal membuka kamera nyata (mungkin tidak ada webcam / izin ditolak):", err);
        this.isScanning = false;
        scanLock = false;
        if (onError) onError(err);
        return {
          success: false,
          isRealCamera: false,
          error: err.message || 'Kamera tidak dapat diakses'
        };
      } finally {
        currentOperationPromise = null;
      }
    })();

    return currentOperationPromise;
  },

  async stopCamera() {
    // Pasang lock agar frame yang sedang terbang tidak memicu callback baru
    scanLock = true;
    this.isScanning = false;

    if (currentOperationPromise) {
      try { await currentOperationPromise; } catch (e) {}
    }

    if (!html5QrCodeInstance) {
      scanLock = false;
      return Promise.resolve();
    }

    currentOperationPromise = (async () => {
      try {
        if (html5QrCodeInstance) {
          const state = html5QrCodeInstance.getState();
          if (state === Html5QrcodeScannerState.SCANNING || state === Html5QrcodeScannerState.PAUSED) {
            await html5QrCodeInstance.stop();
          }
          await html5QrCodeInstance.clear();
        }
      } catch (e) {
        console.warn("Peringatan saat mematikan scanner (sudah berhenti):", e);
      } finally {
        html5QrCodeInstance = null;
        isTorchOn = false;
        this.isScanning = false;
        scanLock = false;
        currentOperationPromise = null;
      }
    })();

    return currentOperationPromise;
  },

  unlockScan() {
    scanLock = false;
  },

  async toggleTorch() {
    if (!html5QrCodeInstance || !this.isScanning) {
      isTorchOn = !isTorchOn;
      return { supported: false, state: isTorchOn };
    }
    try {
      isTorchOn = !isTorchOn;
      await html5QrCodeInstance.applyVideoConstraints({
        advanced: [{ torch: isTorchOn }]
      });
      return { supported: true, state: isTorchOn };
    } catch (e) {
      console.warn("Lampu flash/torch tidak didukung:", e);
      return { supported: false, state: isTorchOn };
    }
  },

  async scanImageFile(file) {
    if (!file) return null;
    const scanner = new Html5Qrcode("temp-barcode-reader");
    try {
      const decoded = await scanner.scanFile(file, true);
      await scanner.clear();
      return decoded;
    } catch (err) {
      try { await scanner.clear(); } catch(e){}
      throw err;
    }
  }
};
