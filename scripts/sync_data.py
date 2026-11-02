"""
Script sinkronisasi otomatis dataset produk BTPGuide dari:
docs/data/BTPGuide_Product_Data.xlsx -> src/data/products.js

Menjaga sinkronisasi 100% antara file Excel referensi akademik/proyek
dengan source code aplikasi web KenaliBTP.
"""

import os
import re
import json
import zipfile
import subprocess
import xml.etree.ElementTree as ET

EXCEL_PATH = os.path.join('docs', 'data', 'BTPGuide_Product_Data.xlsx')
OUTPUT_JS_PATH = os.path.join('src', 'data', 'products.js')

def parse_sheet_rows(z, sheet_path, shared_strings):
    xml_data = z.read(sheet_path)
    root = ET.fromstring(xml_data)
    ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    all_rows = []
    for row in root.findall('.//main:row', ns):
        row_dict = {}
        for c in row.findall('main:c', ns):
            r = c.attrib.get('r')
            col_match = re.match(r'([A-Z]+)(\d+)', r)
            col_str, row_num = col_match.groups()
            t = c.attrib.get('t')
            val = c.find('main:v', ns)
            is_val = c.find('main:is/main:t', ns)
            val_text = ''
            if is_val is not None:
                val_text = is_val.text or ''
            elif val is not None:
                v = val.text or ''
                if t == 's':
                    val_text = shared_strings[int(v)]
                else:
                    val_text = v
            row_dict[col_str] = val_text
        all_rows.append(row_dict)
    return all_rows

def load_existing_images():
    """Membaca gambar dari docs/data/product_images.json atau HEAD src/data/products.js."""
    json_path = os.path.join('docs', 'data', 'product_images.json')
    if os.path.exists(json_path):
        with open(json_path, 'r', encoding='utf-8') as f:
            return json.load(f)
            
    images = {}
    try:
        p = subprocess.run(['git', 'show', 'HEAD:src/data/products.js'], capture_output=True, text=True, encoding='utf-8')
        content = p.stdout
        current_id = None
        for line in content.split('\n'):
            id_m = re.search(r"id:\s*['\"]([^'\"]+)['\"]", line)
            if id_m:
                current_id = id_m.group(1)
            img_m = re.search(r"image:\s*['\"]([^'\"]+)['\"]", line)
            if img_m and current_id:
                images[current_id] = img_m.group(1)
                current_id = None
    except Exception as e:
        print(f"Warning: Gagal membaca gambar dari git: {e}")
    return images

def main():
    if not os.path.exists(EXCEL_PATH):
        print(f"Error: File {EXCEL_PATH} tidak ditemukan.")
        return

    with zipfile.ZipFile(EXCEL_PATH, 'r') as z:
        # Baca shared strings
        shared_strings = []
        if 'xl/sharedStrings.xml' in z.namelist():
            ss_tree = ET.fromstring(z.read('xl/sharedStrings.xml'))
            ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            for si in ss_tree.findall('.//main:si', ns):
                t = si.find('main:t', ns)
                if t is not None:
                    shared_strings.append(t.text or '')
                else:
                    parts = [elem.text for elem in si.findall('.//main:t', ns) if elem.text]
                    shared_strings.append(''.join(parts))

        # Cari sheet relasi
        wb_tree = ET.fromstring(z.read('xl/workbook.xml'))
        ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}

        prod_sheet_file = 'xl/worksheets/sheet1.xml'
        map_sheet_file = 'xl/worksheets/sheet2.xml'

        prod_rows = parse_sheet_rows(z, prod_sheet_file, shared_strings)
        map_rows = parse_sheet_rows(z, map_sheet_file, shared_strings)

    # Parse Mappings per id_produk
    mappings_by_prod = {}
    for r in map_rows[1:]:
        pid = r.get('A', '').strip()
        btp_id = r.get('D', '').strip()
        status = r.get('E', '').strip() or 'terdeteksi'
        catatan = r.get('F', '').strip() or 'Mapping pada source code; verifikasi terhadap komposisi kemasan aktual.'
        if pid and btp_id:
            if pid not in mappings_by_prod:
                mappings_by_prod[pid] = []
            mappings_by_prod[pid].append({
                'id': btp_id,
                'status': status,
                'note': catatan
            })

    existing_images = load_existing_images()

    # Parse Products
    products = []
    for r in prod_rows[1:]:
        pid = r.get('A', '').strip()
        if not pid:
            continue
        barcode = r.get('B', '').strip()
        name = r.get('C', '').strip()
        brand = r.get('D', '').strip()
        category = r.get('E', '').strip()
        net_weight = r.get('F', '').strip()
        serving_size = r.get('G', '').strip()
        ingredients = r.get('H', '').strip()
        source = r.get('K', '').strip() or 'Database sampel terverifikasi label kemasan'
        last_updated = r.get('L', '').strip() or '15 Oktober 2024'
        verification_note = r.get('M', '').strip() or 'Perlu verifikasi terhadap kemasan produk aktual; data diambil dari source code proyek.'

        # Additives
        additives = mappings_by_prod.get(pid, [])
        if not additives:
            btp_str = r.get('I', '').strip()
            if btp_str:
                for b_id in [x.strip() for x in btp_str.split(',') if x.strip()]:
                    additives.append({
                        'id': b_id,
                        'status': 'terdeteksi',
                        'note': 'Mapping pada source code; verifikasi terhadap komposisi kemasan aktual.'
                    })

        # Image URL
        image_url = existing_images.get(pid, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80')

        products.append({
            'id': pid,
            'barcode': barcode,
            'name': name,
            'brand': brand,
            'category': category,
            'image': image_url,
            'netWeight': net_weight,
            'servingSize': serving_size,
            'source': source,
            'lastUpdated': last_updated,
            'verificationNote': verification_note,
            'ingredients': ingredients,
            'additives': additives
        })

    print(f"Berhasil memuat {len(products)} produk dan {sum(len(p['additives']) for p in products)} relasi BTP dari {EXCEL_PATH}")

    # Generate JavaScript file
    js_lines = [
        "// Basis data produk sampel makanan & minuman populer di Indonesia",
        "// Diselaraskan secara otomatis dengan docs/data/BTPGuide_Product_Data.xlsx",
        "// Proyek Mata Kuliah Teknologi (Semester 5) - KenaliBTP / BTPGuide",
        "",
        "export const SAMPLE_PRODUCTS = ["
    ]

    for p in products:
        js_lines.append("  {")
        js_lines.append(f"    id: '{p['id']}',")
        js_lines.append(f"    barcode: '{p['barcode']}',")
        js_lines.append(f"    name: {json.dumps(p['name'], ensure_ascii=False)},")
        js_lines.append(f"    brand: {json.dumps(p['brand'], ensure_ascii=False)},")
        js_lines.append(f"    category: {json.dumps(p['category'], ensure_ascii=False)},")
        js_lines.append(f"    image: '{p['image']}',")
        js_lines.append(f"    netWeight: '{p['netWeight']}',")
        js_lines.append(f"    servingSize: '{p['servingSize']}',")
        js_lines.append(f"    source: {json.dumps(p['source'], ensure_ascii=False)},")
        js_lines.append(f"    lastUpdated: '{p['lastUpdated']}',")
        js_lines.append(f"    verificationNote: {json.dumps(p['verificationNote'], ensure_ascii=False)},")
        js_lines.append(f"    ingredients: {json.dumps(p['ingredients'], ensure_ascii=False)},")
        js_lines.append("    additives: [")
        for a in p['additives']:
            js_lines.append(f"      {{ id: '{a['id']}', status: '{a['status']}', note: {json.dumps(a['note'], ensure_ascii=False)} }},")
        if p['additives'] and js_lines[-1].endswith(','):
            js_lines[-1] = js_lines[-1][:-1]
        js_lines.append("    ]")
        js_lines.append("  },")

    if js_lines[-1].endswith(','):
        js_lines[-1] = js_lines[-1][:-1]
    js_lines.append("];")
    js_lines.append("")

    # Helper functions
    js_lines.extend([
        "// Fungsi pencarian produk berdasarkan nomor barcode",
        "export function getProductByBarcode(barcode) {",
        "  if (!barcode) return null;",
        "  const clean = barcode.toString().trim();",
        "  return SAMPLE_PRODUCTS.find(p => p.barcode === clean) || null;",
        "}",
        "",
        "// Fungsi pencarian produk berdasarkan id unik",
        "export function getProductById(id) {",
        "  if (!id) return null;",
        "  return SAMPLE_PRODUCTS.find(p => p.id === id) || null;",
        "}",
        "",
        "// Fungsi pencarian fleksibel untuk nama, barcode, produsen, atau kategori",
        "export function searchProducts(query) {",
        "  if (!query) return SAMPLE_PRODUCTS.slice(0, 10);",
        "  const clean = query.toLowerCase().trim();",
        "  return SAMPLE_PRODUCTS.filter(p => {",
        "    return (",
        "      p.name.toLowerCase().includes(clean) ||",
        "      p.brand.toLowerCase().includes(clean) ||",
        "      p.barcode.includes(clean) ||",
        "      p.category.toLowerCase().includes(clean)",
        "    );",
        "  });",
        "}",
        "",
        "// Fungsi untuk mengambil semua daftar kategori produk unik beserta jumlahnya",
        "export function getProductCategories() {",
        "  const map = new Map();",
        "  SAMPLE_PRODUCTS.forEach(p => {",
        "    map.set(p.category, (map.get(p.category) || 0) + 1);",
        "  });",
        "  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));",
        "}",
        "",
        "// Fungsi untuk memfilter produk berdasarkan kategori",
        "export function getProductsByCategory(category) {",
        "  if (!category || category === 'Semua') return SAMPLE_PRODUCTS;",
        "  return SAMPLE_PRODUCTS.filter(p => p.category.toLowerCase() === category.toLowerCase());",
        "}",
        ""
    ])

    with open(OUTPUT_JS_PATH, 'w', encoding='utf-8') as f:
        f.write('\n'.join(js_lines))

    print(f"File {OUTPUT_JS_PATH} berhasil diperbarui dari Excel dengan gambar asli!")

if __name__ == '__main__':
    main()
