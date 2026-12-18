// Helper SVG icon generator.
// Data ikon disimpan statis di iconData.js (diekstrak dari Lucide) sehingga output build
// selalu identik antara `npm run dev` dan deploy Vercel, tanpa bergantung pada format internal library.
import { ICON_SVG } from './iconData.js';

// Official BTPGuide Logo Mark (perisai + centang = pangan aman terverifikasi)
// Murni string SVG statis: tidak bergantung pada library / iterasi data, sehingga tidak bisa memicu error runtime.
export function getBrandLogo(size = 24, className = '', color = '#FFFFFF') {
  const s = Number(size) || 24;
  const cls = typeof className === 'string' ? className : '';
  const fg = typeof color === 'string' && color ? color : '#FFFFFF';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}" class="btp-logo-mark ${cls}" role="img" aria-label="LabelCek Logo"><rect x="0" y="0" width="64" height="64" rx="16" fill="#176B45"/><path d="M32 11 L49 17.5 V31 C49 41.5 41.8 49.2 32 53 C22.2 49.2 15 41.5 15 31 V17.5 Z" fill="${fg}"/><path d="M23.5 32 L29.5 38 L41 25.5" fill="none" stroke="#176B45" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51" cy="13" r="5" fill="#8CE0A8" stroke="#FFFFFF" stroke-width="2"/></svg>`;
}

export function getIcon(name, size = 20, className = '', color = 'currentColor') {
  if (name === 'btp' || name === 'btp-logo' || name === 'brand-logo') {
    return getBrandLogo(size, className, color);
  }

  const key = typeof name === 'string' ? name : 'info';
  // Ambil markup ikon (string statis); fallback ke ikon "info" jika nama tidak dikenal
  const inner = ICON_SVG[key] || ICON_SVG.info || '';
  const cls = typeof className === 'string' ? className : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-${key} ${cls}">${inner}</svg>`;
}
