// Service OCR Riil Berbasis Tesseract.js (Client-Side In-Browser WebAssembly)
// 100% Gratis, Open-Source, Tanpa API Key & Tanpa Server Backend

const TESSERACT_CDN_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

let tesseractLoadingPromise = null;

/**
 * Memuat library Tesseract.js secara dinamis via CDN saat pertama kali dibutuhkan.
 */
export async function loadTesseractLibrary() {
  if (window.Tesseract) {
    return window.Tesseract;
  }

  if (tesseractLoadingPromise) {
    return tesseractLoadingPromise;
  }

  tesseractLoadingPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${TESSERACT_CDN_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Tesseract));
      existing.addEventListener('error', () => reject(new Error('Gagal memuat script Tesseract')));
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
 * Pra-pemrosesan gambar label untuk OCR:
 * - Upscale gambar kecil/thumbnail agar huruf cukup besar untuk Tesseract
 * - Downscale gambar terlalu besar (maks 1800px) agar ringan di HP
 * - Konversi grayscale + peningkatan kontras agar teks cokelat/hitam di latar krem lebih tajam
 * - Mendukung rotasi (angleDeg) untuk mengatasi foto kemasan yang miring
 */
export async function preprocessImage(imageSource, angleDeg = 0) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const minTarget = 1200;
      const maxDim = 1800;
      let width = img.width;
      let height = img.height;

      const longest = Math.max(width, height);
      if (longest < minTarget && longest > 0) {
        const scale = Math.min(3, minTarget / longest);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      } else if (longest > maxDim) {
        const scale = maxDim / longest;
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const rad = (angleDeg * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      const outW = Math.round(width * cos + height * sin);
      const outH = Math.round(width * sin + height * cos);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');

      // Isi latar putih agar area tepi hasil rotasi tidak hitam
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);

      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      if (angleDeg !== 0) ctx.rotate(rad);
      ctx.drawImage(img, -width / 2, -height / 2, width, height);
      ctx.restore();

      // Grayscale + peningkatan kontras untuk mempertegas teks kemasan
      try {
        const imgData = ctx.getImageData(0, 0, outW, outH);
        const d = imgData.data;
        const contrast = 1.35;
        const intercept = 128 * (1 - contrast);
        for (let i = 0; i < d.length; i += 4) {
          const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          let v = gray * contrast + intercept;
          if (v < 0) v = 0;
          if (v > 255) v = 255;
          d[i] = d[i + 1] = d[i + 2] = v;
        }
        ctx.putImageData(imgData, 0, 0);
      } catch {
        // Lewati jika canvas tainted oleh CORS
      }

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };

    img.onerror = () => resolve(imageSource);
    img.src = imageSource;
  });
}

function scoreOcrCandidate(text, confidence) {
  const clean = (text || '').trim();
  const hasKeywords = /(komposisi|gula|garam|tepung|minyak|pengemulsi|pengawet|perisa|pewarna|penguat|lesitin|susu|air)/i.test(clean);
  return (confidence || 0) + (hasKeywords ? 25 : 0) + Math.min(20, clean.length / 10);
}

/**
 * Menjalankan OCR nyata terhadap foto kemasan produk menggunakan Tesseract.js.
 * Dilengkapi auto-retry rotasi (+15° / -15°) jika foto miring dan hasil awal kurang terbaca.
 */
export async function performRealOcr(imageSource, onProgress = null) {
  if (!imageSource) {
    throw new Error('Foto tidak valid atau kosong');
  }

  if (onProgress) onProgress({ status: 'Memuat modul Tesseract OCR...', percent: 15 });
  const Tesseract = await loadTesseractLibrary();

  if (onProgress) onProgress({ status: 'Mempertajam kontras & resolusi foto label...', percent: 25 });
  const optimizedImage = await preprocessImage(imageSource, 0);

  if (onProgress) onProgress({ status: 'Membaca tulisan pada kemasan produk...', percent: 40 });

  let worker = null;
  try {
    worker = await Tesseract.createWorker(['ind', 'eng'], 1, {
      logger: (m) => {
        if (onProgress && m && typeof m.progress === 'number') {
          const pct = Math.min(82, Math.round(40 + m.progress * 42));
          const statusText = m.status === 'recognizing text'
            ? `Mengekstrak teks label: ${Math.round(m.progress * 100)}%`
            : (m.status || 'Memproses teks...');
          onProgress({ status: statusText, percent: pct });
        }
      }
    });
  } catch (error) {
    console.warn('OCR ind+eng gagal, menggunakan model cadangan eng:', error);
    worker = await Tesseract.createWorker('eng', 1);
  }

  try {
    const first = await worker.recognize(optimizedImage);
    let bestText = cleanOcrResult(first?.data?.text || '');
    let bestRaw = first?.data?.text || '';
    let bestConf = first?.data?.confidence || 0;
    let bestScore = scoreOcrCandidate(bestText, bestConf);

    // Jika hasil awal rendah/sedikit (sering terjadi pada foto kemasan miring), coba koreksi kemiringan +15° & -15°
    const needsDeskew = bestConf < 60 || bestText.length < 30 || !/(komposisi|gula|garam|tepung|minyak|air|pengemulsi|pengawet|perisa)/i.test(bestText);

    if (needsDeskew) {
      for (const angle of [15, -15]) {
        if (onProgress) {
          onProgress({ status: `Meluruskan foto miring (${angle > 0 ? '+' : ''}${angle}°)...`, percent: angle > 0 ? 86 : 93 });
        }
        const rotatedImg = await preprocessImage(imageSource, angle);
        const attempt = await worker.recognize(rotatedImg);
        const candText = cleanOcrResult(attempt?.data?.text || '');
        const candConf = attempt?.data?.confidence || 0;
        const candScore = scoreOcrCandidate(candText, candConf);

        if (candScore > bestScore) {
          bestScore = candScore;
          bestText = candText;
          bestRaw = attempt?.data?.text || '';
          bestConf = candConf;
        }
      }
    }

    await worker.terminate();

    return {
      text: bestText,
      rawText: bestRaw,
      confidence: bestConf
    };
  } catch (err) {
    try { await worker.terminate(); } catch {}
    throw err;
  }
}

function cleanOcrResult(text) {
  if (!text) return '';

  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[|~`_]/g, '')
    .trim();
}
