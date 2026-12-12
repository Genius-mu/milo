import type { Copy, DeepPartial, Lang, Market } from './types'

// A "country skin" overrides only what differs from the global copy.
// Arrays replace the global array as a whole.
// Sources: nestle-cwa.com/en/milo-faqs, milo.com.ng, ThisDay (5 Dec 2026).
type Skin = Record<Lang, DeepPartial<Copy>>

const ng: Skin = {
  en: {
    hero: {
      eyebrow: 'Nigeria · since the 1960s',
      title: 'Nourishment for active days',
      sub: 'Malt, milk and cocoa. Made in Nigeria since the 1980s.',
      fact: 'Made in Nigeria',
    },
    pour: {
      body: 'No extra sugar needed. Milo already has some.',
      steps: ['4 teaspoons of Milo', 'Add hot water and stir', 'Add 2 tsp powdered or 2 tbsp evaporated milk'],
    },
    inside: {
      body: 'Malt, milk and cocoa, with no added flavours or colours.',
      layers: [
        { title: 'Malt', text: 'Made with sorghum malt.' },
        { title: 'Milk', text: 'Protein and calcium for growing kids.' },
        { title: 'Cocoa', text: 'The chocolatey part.' },
      ],
    },
    activgo: {
      body: 'Activ-Go: a special malt extract with 6 vitamins and 3 minerals.',
      core: 'ACTIV-GO',
      items: ['B2', 'B3', 'B6', 'B12', 'Vitamin C', 'Vitamin D', 'Calcium', 'Iron', 'Phosphorus'],
      note: 'Made for children aged 6 and up, as part of a balanced diet.',
    },
    grain: {
      steps: [
        { title: 'Grain', text: 'Sorghum is malted.' },
        { title: 'Malt extract', text: 'The malt becomes a rich extract.' },
        { title: 'Powder', text: 'Mixed with milk and cocoa, then dried.' },
        { title: 'Tin', text: 'Sealed and sent across Nigeria.' },
      ],
    },
    quality: {
      body: 'Made at Nestlé factories in Nigeria since the 1980s.',
      fact: "New Milo line in Ogun State with Nestlé's largest vacuum band dryer worldwide (2026)",
      genuine: 'Buy from authorised sellers. Report suspected fakes to Nestlé consumer services.',
    },
    champions: {
      body: 'Building champions in Nigerian schools.',
      items: ['MILO Basketball Championship', 'MILO sports development programmes in schools', 'Success Through Sports'],
    },
    range: {
      packs: [
        { name: '20g sachet', note: 'One serve', shape: 'sachet' },
        { name: '400g soft pack', note: 'Everyday', shape: 'pouch' },
        { name: '800g soft pack', note: 'Family size', shape: 'pouch' },
        { name: '1.2kg', note: 'Bigger households', shape: 'tin' },
        { name: 'MILO 3 in 1', note: 'Malt, milk, cocoa in one', shape: 'sachet' },
        { name: 'MILO Drink', note: 'Ready to drink', shape: 'rtd' },
        { name: 'Energy Cubes', note: 'Snack cubes', shape: 'cube' },
      ],
      note: 'Range as listed on milo.com.ng.',
    },
    tomorrow: {
      tiles: [
        { title: 'Cocoa with care', text: 'Cocoa sourcing through the Nestlé Cocoa Plan.' },
        { title: 'Paper straws', text: 'Saving nearly 60 tonnes of plastic a year in Nigeria.' },
        { title: 'Next life', text: 'Recycle every pack where you can.' },
      ],
    },
  },
  es: {
    hero: {
      eyebrow: 'Nigeria · desde los años 60',
      title: 'Nutrición para días activos',
      sub: 'Malta, leche y cacao. Hecho en Nigeria desde los años 80.',
      fact: 'Hecho en Nigeria',
    },
    pour: {
      body: 'No necesita azúcar extra. Milo ya trae.',
      steps: ['4 cucharaditas de Milo', 'Agua caliente y revolver', '2 cdtas de leche en polvo o 2 cdas de leche evaporada'],
    },
    inside: {
      body: 'Malta, leche y cacao, sin sabores ni colores añadidos.',
      layers: [
        { title: 'Malta', text: 'Hecha con malta de sorgo.' },
        { title: 'Leche', text: 'Proteína y calcio para niños que crecen.' },
        { title: 'Cacao', text: 'La parte chocolatosa.' },
      ],
    },
    activgo: {
      body: 'Activ-Go: un extracto de malta especial con 6 vitaminas y 3 minerales.',
      core: 'ACTIV-GO',
      items: ['B2', 'B3', 'B6', 'B12', 'Vitamina C', 'Vitamina D', 'Calcio', 'Hierro', 'Fósforo'],
      note: 'Pensado para niños de 6 años en adelante, con una dieta equilibrada.',
    },
    grain: {
      steps: [
        { title: 'Grano', text: 'El sorgo se maltea.' },
        { title: 'Extracto de malta', text: 'La malta se convierte en un extracto.' },
        { title: 'Polvo', text: 'Se mezcla con leche y cacao, y se seca.' },
        { title: 'Lata', text: 'Se sella y viaja por toda Nigeria.' },
      ],
    },
    quality: {
      body: 'Hecho en fábricas de Nestlé en Nigeria desde los años 80.',
      fact: 'Nueva línea de Milo en Ogun con el mayor secador de banda al vacío de Nestlé en el mundo (2026)',
      genuine: 'Compra a vendedores autorizados. Reporta posibles falsificaciones a Nestlé.',
    },
    champions: {
      body: 'Formando campeones en las escuelas de Nigeria.',
      items: ['MILO Basketball Championship', 'Programas deportivos MILO en escuelas', 'Success Through Sports'],
    },
    range: {
      packs: [
        { name: 'Sobre de 20 g', note: 'Una porción', shape: 'sachet' },
        { name: 'Bolsa de 400 g', note: 'Para cada día', shape: 'pouch' },
        { name: 'Bolsa de 800 g', note: 'Tamaño familiar', shape: 'pouch' },
        { name: '1,2 kg', note: 'Hogares grandes', shape: 'tin' },
        { name: 'MILO 3 en 1', note: 'Malta, leche y cacao', shape: 'sachet' },
        { name: 'MILO Drink', note: 'Listo para beber', shape: 'rtd' },
        { name: 'Energy Cubes', note: 'Cubitos para picar', shape: 'cube' },
      ],
      note: 'Gama según milo.com.ng.',
    },
    tomorrow: {
      tiles: [
        { title: 'Cacao con cuidado', text: 'Cacao abastecido con el Nestlé Cocoa Plan.' },
        { title: 'Pajitas de papel', text: 'Casi 60 toneladas de plástico menos al año en Nigeria.' },
        { title: 'Otra vida', text: 'Recicla cada empaque cuando puedas.' },
      ],
    },
  },
  ms: {
    hero: {
      eyebrow: 'Nigeria · sejak 1960-an',
      title: 'Khasiat untuk hari yang aktif',
      sub: 'Malt, susu dan koko. Dibuat di Nigeria sejak 1980-an.',
      fact: 'Dibuat di Nigeria',
    },
    pour: {
      body: 'Tidak perlu gula tambahan. Milo sudah ada gula.',
      steps: ['4 sudu teh Milo', 'Tambah air panas dan kacau', 'Tambah 2 sudu teh susu tepung atau 2 sudu besar susu sejat'],
    },
    inside: {
      body: 'Malt, susu dan koko, tanpa perisa atau pewarna tambahan.',
      layers: [
        { title: 'Malt', text: 'Dibuat dengan malt sorghum.' },
        { title: 'Susu', text: 'Protein dan kalsium untuk kanak-kanak yang membesar.' },
        { title: 'Koko', text: 'Bahagian coklat.' },
      ],
    },
    activgo: {
      body: 'Activ-Go: ekstrak malt istimewa dengan 6 vitamin dan 3 mineral.',
      core: 'ACTIV-GO',
      items: ['B2', 'B3', 'B6', 'B12', 'Vitamin C', 'Vitamin D', 'Kalsium', 'Zat besi', 'Fosforus'],
      note: 'Untuk kanak-kanak berumur 6 tahun ke atas, sebagai sebahagian diet seimbang.',
    },
    grain: {
      steps: [
        { title: 'Bijirin', text: 'Sorghum dijadikan malt.' },
        { title: 'Ekstrak malt', text: 'Malt menjadi ekstrak yang kaya.' },
        { title: 'Serbuk', text: 'Dicampur dengan susu dan koko, kemudian dikeringkan.' },
        { title: 'Tin', text: 'Dimeterai dan dihantar ke seluruh Nigeria.' },
      ],
    },
    quality: {
      body: 'Dibuat di kilang Nestlé di Nigeria sejak 1980-an.',
      fact: 'Barisan Milo baharu di Ogun dengan pengering jalur vakum terbesar Nestlé di dunia (2026)',
      genuine: 'Beli daripada penjual sah. Laporkan produk yang disyaki palsu kepada Nestlé.',
    },
    champions: {
      body: 'Membina juara di sekolah-sekolah Nigeria.',
      items: ['MILO Basketball Championship', 'Program pembangunan sukan MILO di sekolah', 'Success Through Sports'],
    },
    range: {
      packs: [
        { name: 'Sachet 20g', note: 'Satu hidangan', shape: 'sachet' },
        { name: 'Pek lembut 400g', note: 'Harian', shape: 'pouch' },
        { name: 'Pek lembut 800g', note: 'Saiz keluarga', shape: 'pouch' },
        { name: '1.2kg', note: 'Keluarga besar', shape: 'tin' },
        { name: 'MILO 3 dalam 1', note: 'Malt, susu, koko', shape: 'sachet' },
        { name: 'MILO Drink', note: 'Sedia diminum', shape: 'rtd' },
        { name: 'Energy Cubes', note: 'Kiub snek', shape: 'cube' },
      ],
      note: 'Rangkaian seperti di milo.com.ng.',
    },
    tomorrow: {
      tiles: [
        { title: 'Koko dengan prihatin', text: 'Koko diperoleh melalui Nestlé Cocoa Plan.' },
        { title: 'Straw kertas', text: 'Menjimatkan hampir 60 tan plastik setahun di Nigeria.' },
        { title: 'Hidup baharu', text: 'Kitar semula setiap pek bila boleh.' },
      ],
    },
  },
}

export const SKINS: Partial<Record<Market, Skin>> = { ng }
