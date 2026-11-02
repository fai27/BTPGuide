// Service OCR Riil Berbasis Tesseract.js (Client-Side In-Browser WebAssembly)
// 100% Gratis, Open-Source, Tanpa API Key & Tanpa Server Backend

const TESSERACT_CDN_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

let tesseractLoadingPromise = null;

/**
 * Memuat library Tesseract.js secara dinamis via CDN saat pertama kali dibutuhkan.
 * Menghemat waktu muat awal aplikasi jika pengguna tidak membuka fitur OCR.
 */
export async function loadTesseractLibrary() {
  if (window.Tesseract) {
    return window.Tesseract;
  }

  if (tesseractLoadingPromise) {
    return tesseractLoadingPromise;
  }

  tesseractLoadingPromise = new Promise((resolve, reject) => {
    // Cek apakah script tag sudah ada
    const existing = document.querySelector(`script[src="${TESSERACT_CDN_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Tesseract));
      existing.addEventListener('error', (e) => reject(new Error('Gagal memuat script Tesseract')));
      return;
    }

    const script = document.createElement('script');
    script.src = TESSERACT_CDN_URL;
    script.async = true;
    script.onload = () => {
      if (window.Tesseract) {
        resolve(window.Tesseract);
      } else {
        reject(new Error('Objek Tesseract tidak ditemukan setelah script dimuat'));
      }
    };
    script.onerror = () => {
      reject(new Error('Gagal terhubung ke CDN Tesseract. Pastikan koneksi internet aktif.'));
    };
    document.head.appendChild(script);
  });

  return tesseractLoadingPromise;
}

/**
 * Optimasi pra-pemrosesan gambar untuk HP:
 * Membatasi ukuran maksimal (maks 1600px) agar performa OCR cepat dan tidak membebani RAM browser mobile.
 */
export async function preprocessImage(imageSource) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const maxDim = 1600;
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      // Gambar ulang ke canvas
      ctx.drawImage(img, 0, 0, width, height);

      // Tingkatkan kontras sedikit agar teks kemasan lebih tegas terbaca
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };

    img.onerror = () => {
      // Jika gagal memuat image canvas, kembalikan source aslinya
      resolve(imageSource);
    };

    img.src = imageSource;
  });
}

/**
 * Menjalankan OCR nyata terhadap foto kemasan produk menggunakan Tesseract.js
 * @param {string} imageSource - URL gambar atau Base64 Data URL
 * @param {function} onProgress - Callback progress: ({ status, progress, percent }) => void
 * @returns {Promise<{ text: string, confidence: number }>}
 */
export async function performRealOcr(imageSource, onProgress = null) {
  if (!imageSource) {
    throw new Error('Foto tidak valid atau kosong');
  }

  // 1. Muat engine Tesseract
  if (onProgress) onProgress({ status: 'Memuat modul AI Tesseract OCR...', percent: 15 });
  const Tesseract = await loadTesseractLibrary();

  // 2. Optimasi resolusi foto
  if (onProgress) onProgress({ status: 'Mengoptimalkan kualitas foto label...', percent: 25 });
  const optimizedImage = await preprocessImage(imageSource);

  // 3. Jalankan pengenalan karakter (Bahasa Indonesia + Inggris untuk istilah BTP)
  if (onProgress) onProgress({ status: 'Membaca tulisan pada kemasan produk...', percent: 40 });

  try {
    // Model 'ind+eng' optimal untuk membaca komposisi kemasan berlabel BPOM
    const worker = await Tesseract.createWorker(['ind', 'eng'], 1, {
      logger: (m) => {
        if (onProgress && m && typeof m.progress === 'number') {
          // Normalisasi progress 40% - 95%
          const pct = Math.min(95, Math.round(40 + m.progress * 55));
          const statusText = m.status === 'recognizing text'
            ? `Mengekstrak karakter: ${Math.round(m.progress * 100)}%`
            : (m.status || 'Memproses teks...');
          onProgress({ status: statusText, percent: pct });
        }
      }
    });

    const result = await worker.recognize(optimizedImage);
    await worker.terminate();

    const rawText = result?.data?.text || '';
    const cleanText = cleanOcrResult(rawText);

    return {
      text: cleanText,
      rawText: rawText,
      confidence: result?.data?.confidence || 0
    };
  } catch (error) {
    console.warn('OCR ind+eng gagal, mencoba model cadangan eng:', error);

    // Cadangan darurat jika data bahasa 'ind' gagal diunduh: gunakan model default 'eng'
    const workerEng = await Tesseract.createWorker('eng', 1, {
      logger: (m) => {
        if (onProgress && m && typeof m.progress === 'number') {
          const pct = Math.min(95, Math.round(40 + m.progress * 55));
          onProgress({ status: `Mengekstrak teks (cadangan): ${Math.round(m.progress * 100)}%`, percent: pct });
        }
      }
    });

    const resultEng = await workerEng.recognize(optimizedImage);
    await workerEng.terminate();

    const rawText = resultEng?.data?.text || '';
    return {
      text: cleanOcrResult(rawText),
      rawText: rawText,
      confidence: resultEng?.data?.confidence || 0
    };
  }
}

/**
 * Membersihkan noise umum dari output OCR kemasan makanan
 */
function cleanOcrResult(text) {
  if (!text) return '';

  return text
    // Ganti newline ganda berlebih
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    // Rapikan spasi ganda
    .replace(/[ \t]{2,}/g, ' ')
    // Hapus karakter aneh di tepi kata
    .replace(/[|~`_]/g, '')
    .trim();
}

