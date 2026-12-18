// Daftar Alergen Wajib Pangan Olahan
// Mengacu pada Peraturan BPOM No. 31 Tahun 2018 tentang Label Pangan Olahan

export const BPOM_ALLERGENS = [
  {
    id: 'gluten',
    name: 'Serealia Mengandung Gluten',
    labelExample: 'Terigu / Gandum',
    keywords: ['tepung terigu', 'terigu', 'gandum', 'wheat', 'gluten', 'barley', 'jelai', 'rye', 'oat', 'malt', 'semolina']
  },
  {
    id: 'susu',
    name: 'Susu (termasuk Laktosa)',
    labelExample: 'Susu / Susu Bubuk',
    keywords: ['susu', 'milk', 'laktosa', 'lactose', 'whey', 'kasein', 'casein', 'kaseinat', 'mentega', 'butter', 'keju', 'cheese', 'krim', 'cream']
  },
  {
    id: 'telur',
    name: 'Telur',
    labelExample: 'Telur',
    keywords: ['telur', 'egg', 'albumin', 'lisozim', 'mayones', 'mayonnaise']
  },
  {
    id: 'ikan',
    name: 'Ikan',
    labelExample: 'Ikan',
    keywords: ['ikan', 'fish', 'tuna', 'salmon', 'tenggiri', 'teri', 'tongkol', 'ekstrak ikan', 'kecap ikan']
  },
  {
    id: 'krustasea',
    name: 'Krustasea (Udang/Kepiting)',
    labelExample: 'Udang / Kepiting',
    keywords: ['udang', 'shrimp', 'prawn', 'kepiting', 'crab', 'lobster', 'ebi', 'terasi', 'krustasea']
  },
  {
    id: 'kacang-tanah',
    name: 'Kacang Tanah',
    labelExample: 'Kacang Tanah',
    keywords: ['kacang tanah', 'peanut', 'selai kacang', 'minyak kacang tanah']
  },
  {
    id: 'kacang-pohon',
    name: 'Kacang Pohon (Tree Nuts)',
    labelExample: 'Kacang Mete / Almond',
    keywords: ['kacang mete', 'mete', 'cashew', 'almond', 'kenari', 'walnut', 'hazelnut', 'pistachio', 'macadamia']
  },
  {
    id: 'kedelai',
    name: 'Kedelai',
    labelExample: 'Kedelai / Lesitin Kedelai',
    keywords: ['kedelai', 'soy', 'soya', 'lesitin kedelai', 'soy lecithin', 'kecap', 'tahu', 'tempe', 'protein kedelai', 'isolat kedelai']
  },
  {
    id: 'sulfit',
    name: 'Sulfit (>= 10 mg/kg)',
    labelExample: 'Sulfit / Metabisulfit',
    keywords: ['sulfit', 'sulfite', 'metabisulfit', 'natrium metabisulfit', 'kalium metabisulfit', 'belerang dioksida']
  }
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function detectAllergens(text) {
  if (!text || typeof text !== 'string') {
    return {
      detected: [],
      hasDeclarationText: false,
      declarationSnippet: ''
    };
  }

  const lower = text.toLowerCase();
  const detected = [];

  for (const allergen of BPOM_ALLERGENS) {
    const matchedTerms = [];
    for (const kw of allergen.keywords) {
      const regex = new RegExp(`(?:^|[^a-zA-Z0-9])(${escapeRegex(kw)})(?![a-zA-Z0-9])`, 'i');
      const m = lower.match(regex);
      if (m && m[1]) {
        matchedTerms.push(m[1]);
      }
    }
    if (matchedTerms.length > 0) {
      detected.push({
        id: allergen.id,
        name: allergen.name,
        labelExample: allergen.labelExample,
        matchedTerms: [...new Set(matchedTerms)]
      });
    }
  }

  // Cek apakah label sudah mencantumkan frasa deklarasi alergen
  const declMatch = text.match(/(?:mengandung\s+alergen|informasi\s+alergen|peringatan\s+alergen|allergen\s+info(?:rmation)?|contains\s+allergens?)[^\n\.]*/i);

  return {
    detected,
    hasDeclarationText: Boolean(declMatch),
    declarationSnippet: declMatch ? declMatch[0].trim() : ''
  };
}
