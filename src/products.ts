import { tx, type Text } from './lang'

export type Size = {
  id: string
  label: Text
  dims?: string
  note: Text
  /** Sisi kabin dalam meter, dipakai untuk denah berskala. */
  side?: number
  power?: string
  fits?: Text
  /** Pendingin yang sudah termasuk, sehingga chiller tidak ditawarkan lagi sebagai fitur tambahan. */
  includedCooling?: Text
}

export type Product = {
  slug: string
  kind: 'sauna' | 'ice'
  name: Text
  summary: Text
  temperature: string
  capacity: Text
  gallery: { image: string; alt: Text }[]
  /** Foto yang dipakai di dalam lingkaran logo. */
  orb: string
  sizeTitle: Text
  sizes: Size[]
  addons: Text[]
  specs: [Text, Text][]
  strengths: Text[]
  details?: { image: string; label: Text }[]
}

const custom = (note: Text): Size => ({ id: 'custom', label: tx('Custom', 'Custom'), note })

const iceDetails = (wood: 'sungkai' | 'jati') => [
  { image: `ice-${wood}-sambungan`, label: tx('Celah 3 mm tiap sambungan', '3 mm gap at every joint') },
  { image: `ice-${wood}-tepi`, label: tx('Tepi dihaluskan', 'Smoothed edges') },
  { image: `ice-${wood}-antislip`, label: tx('Strip anti-slip di setiap anak tangga', 'Anti-slip strips on every step') },
  { image: `ice-${wood}-ventilasi`, label: tx('Lubang ventilasi sirkulasi udara', 'Ventilation holes for airflow') },
  { image: `ice-${wood}-atas`, label: tx('Tampak atas dengan penutup', 'Seen from above, lid on') },
  { image: `ice-${wood}-katup`, label: tx('Katup pembuangan air', 'Drain valve') },
]

export const chillerAddon = tx('Water chiller digital', 'Digital water chiller')

const iceAddons = [
  chillerAddon,
  tx('Filter air', 'Water filter'),
  tx('Lampu LED ambient', 'Ambient LED lighting'),
  tx('Penutup kayu', 'Wooden cover'),
  tx('Roda stainless', 'Stainless wheels'),
  tx('Termometer digital', 'Digital thermometer'),
  tx('Kontrol suhu lewat aplikasi', 'App temperature control'),
]

export const products: Product[] = [
  {
    slug: 'sauna-sungkai',
    orb: 'sauna-crop',
    kind: 'sauna',
    name: tx('Sauna Kayu Sungkai', 'Sungkai Wood Sauna'),
    summary: tx(
      'Sauna kering tradisional dengan pemanas batu, kaca tempered, bangku bertingkat, dan lampu hangat.',
      'A traditional dry sauna with a stone heater, tempered glass, tiered benches and warm lighting.',
    ),
    temperature: '60–90 °C',
    capacity: tx('1–5 orang', '1–5 people'),
    gallery: [
      { image: 'sauna-sungkai', alt: tx('Sauna kayu Sungkai dengan dinding kaca dan pemanas batu', 'Sungkai wood sauna with a glass front and stone heater') },
      { image: 'sauna-sungkai-depan', alt: tx('Tampak depan sauna', 'Front view of the sauna') },
      { image: 'sauna-sungkai-interior', alt: tx('Interior sauna dengan bangku tiga tingkat', 'Sauna interior with three-tier benches') },
      { image: 'sauna-sungkai-samping', alt: tx('Tampak samping dinding papan Sungkai', 'Side view of the Sungkai plank wall') },
      { image: 'papan-sungkai', alt: tx('Papan kayu Sungkai', 'A Sungkai wood plank') },
    ],
    sizeTitle: tx('Ukuran kabin', 'Cabin size'),
    sizes: [
      { id: '1x1', label: tx('1 × 1 m', '1 × 1 m'), dims: '100 × 100 × 210 cm', side: 1, power: '4,5 kW', note: tx('1–2 orang', '1–2 people'), fits: tx('Apartemen dan rumah minimalis', 'Apartments and compact homes') },
      { id: '1,5x1,5', label: tx('1,5 × 1,5 m', '1.5 × 1.5 m'), dims: '150 × 150 × 210 cm', side: 1.5, power: '6 kW', note: tx('2–3 orang', '2–3 people'), fits: tx('Rumah, villa, dan spa kecil', 'Homes, villas and small spas') },
      { id: '2x2', label: tx('2 × 2 m', '2 × 2 m'), dims: '200 × 200 × 210 cm', side: 2, power: '9 kW', note: tx('4–5 orang', '4–5 people'), fits: tx('Villa, hotel, dan pusat kebugaran', 'Villas, hotels and fitness centres') },
      custom(tx('Sesuai ruang Anda', 'Made to fit your room')),
    ],
    addons: [
      tx('Kaca full tempered', 'Full tempered glass'),
      tx('Speaker Bluetooth', 'Bluetooth speaker'),
      tx('Lampu LED ambient', 'Ambient LED lighting'),
      tx('Layout bangku khusus', 'Custom bench layout'),
    ],
    specs: [
      [tx('Material', 'Material'), tx('Kayu Sungkai oven grade A', 'Kiln-dried grade A Sungkai')],
      [tx('Dinding', 'Walls'), tx('Papan Sungkai tebal ±18–20 mm', 'Sungkai planks, ±18–20 mm thick')],
      [tx('Mesin sauna', 'Heater'), tx('4,5–9 kW, sesuai ukuran ruangan', '4.5–9 kW, matched to the room size')],
      [tx('Suhu', 'Temperature'), tx('60–90 °C', '60–90 °C')],
      [tx('Tegangan (kabin 6 kW)', 'Voltage (6 kW cabin)'), tx('220 V, 1 phase', '220 V, single phase')],
      [tx('Panel kontrol', 'Control panel'), tx('Digital, untuk suhu dan waktu', 'Digital, for temperature and time')],
      [tx('Pintu', 'Door'), tx('Kaca tempered 8 mm', '8 mm tempered glass')],
      [tx('Bangku', 'Benches'), tx('Kayu Sungkai bertingkat, untuk duduk dan berbaring', 'Tiered Sungkai, for sitting or lying down')],
      [tx('Lampu', 'Lighting'), tx('LED warm white tahan panas', 'Heat-resistant warm white LED')],
      [tx('Finishing', 'Finish'), tx('Natural coating tahan panas, water based', 'Heat-resistant natural coating, water based')],
    ],
    strengths: [
      tx('Kayu dikeringkan dengan oven supaya kadar airnya stabil dan tidak mudah melengkung.', 'Timber is kiln dried so its moisture stays stable and it resists warping.'),
      tx('Tahan suhu tinggi dan kelembapan khas ruang sauna.', 'Handles the high heat and humidity of a sauna room.'),
      tx('Serat halus dan aroma kayu Sungkai terasa begitu pintu dibuka.', 'Fine grain, with the scent of Sungkai as soon as you open the door.'),
    ],
  },
  {
    slug: 'sauna-custom',
    orb: 'sauna-custom',
    kind: 'sauna',
    name: tx('Sauna Custom', 'Custom Sauna'),
    summary: tx(
      'Kabin indoor atau outdoor yang ukurannya, modelnya, dan bangkunya mengikuti ruang Anda.',
      'An indoor or outdoor cabin with its size, style and benches planned around your space.',
    ),
    temperature: '80–100 °C',
    capacity: tx('Sesuai desain', 'By design'),
    gallery: [
      { image: 'sauna-custom', alt: tx('Sauna outdoor dengan kisi kayu di halaman', 'Outdoor sauna with timber slats in a garden') },
      { image: 'model-taman', alt: tx('Kabin sauna di taman', 'Sauna cabin in a garden') },
      { image: 'model-atap-miring', alt: tx('Kabin outdoor beratap miring', 'Outdoor cabin with a sloped roof') },
      { image: 'model-dua-pintu', alt: tx('Kabin indoor dengan pintu kaca', 'Indoor cabin with a glass door') },
      { image: 'model-kamar-mandi', alt: tx('Kabin ringkas di kamar mandi', 'Compact cabin in a bathroom') },
      { image: 'model-sudut', alt: tx('Kabin dengan dinding kaca dan bangku sudut', 'Glass-walled cabin with corner benches') },
    ],
    sizeTitle: tx('Lokasi kabin', 'Cabin location'),
    sizes: [
      { id: 'indoor', label: tx('Indoor', 'Indoor'), note: tx('Rumah atau villa', 'Home or villa') },
      { id: 'outdoor', label: tx('Outdoor', 'Outdoor'), note: tx('Material untuk luar ruang', 'Materials for outdoor use') },
      { id: 'komersial', label: tx('Komersial', 'Commercial'), note: tx('Daya sesuai volume ruang', 'Power matched to volume') },
    ],
    addons: [
      tx('Kaca full tempered', 'Full tempered glass'),
      tx('Speaker Bluetooth', 'Bluetooth speaker'),
      tx('Lampu LED ambient', 'Ambient LED lighting'),
      tx('Layout bangku khusus', 'Custom bench layout'),
      tx('Integrasi ice bath', 'Ice bath integration'),
      tx('Integrasi jacuzzi', 'Jacuzzi integration'),
    ],
    specs: [
      [tx('Sistem panas', 'Heating'), tx('Pemanas listrik dan batu sauna', 'Electric heater with sauna stones')],
      [tx('Daya referensi', 'Reference power'), tx('3–9 kW rumah, 10–30 kW komersial', '3–9 kW home, 10–30 kW commercial')],
      [tx('Suhu udara', 'Air temperature'), tx('80–100 °C', '80–100 °C')],
      [tx('Kelembapan', 'Humidity'), tx('10–20%', '10–20%')],
      [tx('Pilihan kayu', 'Timber options'), tx('Hemlock, cedar, aspen, kayu termo', 'Hemlock, cedar, aspen, thermowood')],
      [tx('Model', 'Style'), tx('Modern, minimalis, atau klasik', 'Modern, minimalist or classic')],
      [tx('Finishing', 'Finish'), tx('Mengikuti konsep interior', 'Matched to your interior')],
    ],
    strengths: [
      tx('Ukuran, layout bangku, kaca, dan pencahayaan dapat disesuaikan.', 'Size, bench layout, glass and lighting can all be adjusted.'),
      tx('Daya mesin dihitung dari kapasitas ruangan.', 'Heater power is worked out from the room volume.'),
      tx('Bisa digabung dengan jacuzzi dan ice bath dalam satu area.', 'Can share one area with a jacuzzi and an ice bath.'),
    ],
  },
  {
    slug: 'ice-bath-sungkai',
    orb: 'ice-sungkai',
    kind: 'ice',
    name: tx('Ice Bath Kayu Sungkai', 'Sungkai Wood Ice Bath'),
    summary: tx(
      'Bak rendam berbentuk barrel yang lebih ringan dan lebih ekonomis, dengan serat kayu terang.',
      'A barrel-shaped plunge tub that is lighter and more economical, with a pale grain.',
    ),
    temperature: '3–15 °C',
    capacity: tx('1 orang', '1 person'),
    gallery: [
      { image: 'ice-sungkai', alt: tx('Ice bath kayu Sungkai dengan tangga dan chiller', 'Sungkai ice bath with steps and chiller') },
      { image: 'ice-tinggi', alt: tx('Ice bath Sungkai dari sisi tangga', 'Sungkai ice bath seen from the steps') },
    ],
    sizeTitle: tx('Ukuran bak (P × L × T)', 'Tub size (L × W × H)'),
    sizes: [
      { id: '90x70', label: tx('90 × 70 × 90 cm', '90 × 70 × 90 cm'), note: tx('1 orang, chiller 1 HP termasuk', '1 person, 1 HP chiller included'), includedCooling: tx('Water chiller 1 HP, termasuk', '1 HP water chiller, included') },
      { id: '100x80', label: tx('100 × 80 × 90 cm', '100 × 80 × 90 cm'), note: tx('1 orang, penggunaan pribadi', '1 person, private use') },
      { id: '120x90', label: tx('120 × 90 × 90 cm', '120 × 90 × 90 cm'), note: tx('1 orang, lebih lega', '1 person, roomier') },
      custom(tx('Sesuai kebutuhan Anda', 'Made to your needs')),
    ],
    addons: iceAddons,
    specs: [
      [tx('Material', 'Material'), tx('Kayu Sungkai oven grade A', 'Kiln-dried grade A Sungkai')],
      [tx('Ketebalan kayu', 'Timber thickness'), tx('20 mm', '20 mm')],
      [tx('Lapisan dalam', 'Inner lining'), tx('Liner PVC food grade', 'Food-grade PVC liner')],
      [tx('Insulasi', 'Insulation'), tx('High-density foam', 'High-density foam')],
      [tx('Suhu air', 'Water temperature'), tx('3–15 °C', '3–15 °C')],
      [tx('Pendingin', 'Cooling'), tx('Water chiller 1 HP termasuk pada ukuran 90 × 70 cm; 1–2 HP opsional pada ukuran lain', '1 HP water chiller included with the 90 × 70 cm size; 1–2 HP optional on other sizes')],
      [tx('Pembuangan air', 'Drainage'), tx('Ball valve 1,5 inci', '1.5 inch ball valve')],
      [tx('Finishing', 'Finish'), tx('Natural coating, water based', 'Natural coating, water based')],
    ],
    strengths: [
      tx('Bobotnya lebih ringan daripada versi Jati.', 'Lighter than the teak version.'),
      tx('Harganya lebih ekonomis.', 'More economical.'),
      tx('Insulasi menjaga air dingin lebih lama.', 'Insulation keeps the water cold for longer.'),
    ],
    details: iceDetails('sungkai'),
  },
  {
    slug: 'ice-bath-jati',
    orb: 'ice-jati',
    kind: 'ice',
    name: tx('Ice Bath Kayu Jati', 'Teak Wood Ice Bath'),
    summary: tx(
      'Bak rendam kayu Jati yang kuat dan tahan lembap, untuk pemakaian jangka panjang.',
      'A teak plunge tub, strong and moisture resistant, built for long-term use.',
    ),
    temperature: '3–15 °C',
    capacity: tx('1–2 orang', '1–2 people'),
    gallery: [
      { image: 'ice-jati', alt: tx('Ice bath kayu Jati dengan tangga dan chiller', 'Teak ice bath with steps and chiller') },
    ],
    sizeTitle: tx('Ukuran bak (P × L × T)', 'Tub size (L × W × H)'),
    sizes: [
      { id: '90x70', label: tx('90 × 70 × 90 cm', '90 × 70 × 90 cm'), note: tx('1 orang, chiller 1 HP termasuk', '1 person, 1 HP chiller included'), includedCooling: tx('Water chiller 1 HP, termasuk', '1 HP water chiller, included') },
      { id: '100x80', label: tx('100 × 80 × 90 cm', '100 × 80 × 90 cm'), note: tx('1 orang', '1 person') },
      { id: '120x90', label: tx('120 × 90 × 90 cm', '120 × 90 × 90 cm'), note: tx('1 orang dewasa', '1 adult') },
      { id: '150x100', label: tx('150 × 100 × 90 cm', '150 × 100 × 90 cm'), note: tx('1–2 orang', '1–2 people') },
      custom(tx('Sesuai desain Anda', 'Made to your design')),
    ],
    addons: iceAddons,
    specs: [
      [tx('Material', 'Material'), tx('Kayu Jati pilihan', 'Selected teak')],
      [tx('Ketebalan kayu', 'Timber thickness'), tx('±20 mm', '±20 mm')],
      [tx('Lapisan dalam', 'Inner lining'), tx('Liner PVC food grade', 'Food-grade PVC liner')],
      [tx('Insulasi', 'Insulation'), tx('High-density foam', 'High-density foam')],
      [tx('Suhu air', 'Water temperature'), tx('3–15 °C', '3–15 °C')],
      [tx('Pendingin', 'Cooling'), tx('Water chiller 1 HP termasuk pada ukuran 90 × 70 cm; 1–2 HP opsional pada ukuran lain', '1 HP water chiller included with the 90 × 70 cm size; 1–2 HP optional on other sizes')],
      [tx('Pembuangan air', 'Drainage'), tx('Ball valve stainless steel, 1,5 inci', '1.5 inch stainless steel ball valve')],
      [tx('Finishing', 'Finish'), tx('Natural teak oil', 'Natural teak oil')],
    ],
    strengths: [
      tx('Sangat kuat dan tahan terhadap kelembapan.', 'Very strong, and resistant to moisture.'),
      tx('Serat Jati gelap yang cocok untuk hotel dan resort.', 'Dark teak grain that suits hotels and resorts.'),
      tx('Insulasi menjaga air dingin lebih lama.', 'Insulation keeps the water cold for longer.'),
    ],
    details: iceDetails('jati'),
  },
]

export const findProduct = (slug?: string) => products.find((p) => p.slug === slug)
