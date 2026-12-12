import type { Lang } from './types'

// The 8 globe pins. Facts come from the "globe" table in the plan doc.
// `site` is the local Milo site the footer links to.
// Verified: ng, au, ph, sg, gh, ke. CHECK my and co before launch.
export type Country = {
  id: string
  lat: number
  lon: number
  site: string
  text: Record<Lang, { name: string; ritual: string; fact: string }>
}

export const COUNTRIES: Country[] = [
  {
    id: 'ng',
    lat: 9.08,
    lon: 8.68,
    site: 'https://milo.com.ng',
    text: {
      en: { name: 'Nigeria', ritual: 'A hot breakfast cup, from sachet or tin', fact: 'Made with sorghum malt, in Nigeria since the 1980s.' },
      es: { name: 'Nigeria', ritual: 'Una taza caliente en el desayuno, de sobre o lata', fact: 'Hecho con malta de sorgo, en Nigeria desde los años 80.' },
      ms: { name: 'Nigeria', ritual: 'Secawan panas waktu sarapan, dari sachet atau tin', fact: 'Dibuat dengan malt sorghum, di Nigeria sejak 1980-an.' },
    },
  },
  {
    id: 'au',
    lat: -25.27,
    lon: 133.77,
    site: 'https://www.milo.com.au',
    text: {
      en: { name: 'Australia', ritual: 'Powder sprinkled on top, the crunchier the better', fact: 'Where it began: launched in Sydney in 1934.' },
      es: { name: 'Australia', ritual: 'Polvo espolvoreado encima, cuanto más crujiente mejor', fact: 'Donde todo empezó: lanzado en Sídney en 1934.' },
      ms: { name: 'Australia', ritual: 'Serbuk ditabur di atas, makin rangup makin sedap', fact: 'Tempat bermulanya: dilancarkan di Sydney pada 1934.' },
    },
  },
  {
    id: 'my',
    lat: 4.21,
    lon: 101.98,
    site: 'https://www.milo.com.my',
    text: {
      en: { name: 'Malaysia', ritual: 'Milo Dinosaur: iced Milo under a heap of powder', fact: "Highest Milo drinking per person, and home to the world's biggest Milo factory." },
      es: { name: 'Malasia', ritual: 'Milo Dinosaur: Milo helado bajo una montaña de polvo', fact: 'Donde más Milo se toma por persona, y sede de la mayor fábrica de Milo del mundo.' },
      ms: { name: 'Malaysia', ritual: 'Milo Dinosaur: Milo ais dengan timbunan serbuk', fact: 'Pengambilan Milo tertinggi per orang, dan rumah kilang Milo terbesar di dunia.' },
    },
  },
  {
    id: 'sg',
    lat: 1.35,
    lon: 103.82,
    site: 'https://www.nestle.com.sg/Brands/Beverages/MILO_regular',
    text: {
      en: { name: 'Singapore', ritual: 'Iced Milo from the green truck at school sports', fact: 'Second-highest Milo drinking per person, made locally in Jurong.' },
      es: { name: 'Singapur', ritual: 'Milo helado del camión verde en el deporte escolar', fact: 'Segundo país en consumo por persona, hecho localmente en Jurong.' },
      ms: { name: 'Singapura', ritual: 'Milo ais dari trak hijau di acara sukan sekolah', fact: 'Pengambilan per orang kedua tertinggi, dibuat di Jurong.' },
    },
  },
  {
    id: 'ph',
    lat: 12.88,
    lon: 121.77,
    site: 'https://www.milo.com.ph',
    text: {
      en: { name: 'Philippines', ritual: 'A cold cup after the finish line', fact: 'Here since 1964. Over 3.5 million runners have finished the National MILO Marathon.' },
      es: { name: 'Filipinas', ritual: 'Una taza fría tras la meta', fact: 'Presente desde 1964. Más de 3,5 millones de corredores han terminado la National MILO Marathon.' },
      ms: { name: 'Filipina', ritual: 'Secawan sejuk selepas garisan penamat', fact: 'Di sini sejak 1964. Lebih 3.5 juta pelari telah menamatkan National MILO Marathon.' },
    },
  },
  {
    id: 'gh',
    lat: 7.95,
    lon: -1.02,
    site: 'https://www.nestle-cwa.com/en/milo',
    text: {
      en: { name: 'Ghana', ritual: 'The morning cup before school', fact: "Made at Nestlé's Tema factory since the 1970s." },
      es: { name: 'Ghana', ritual: 'La taza de la mañana antes de la escuela', fact: 'Hecho en la fábrica de Nestlé en Tema desde los años 70.' },
      ms: { name: 'Ghana', ritual: 'Secawan pagi sebelum ke sekolah', fact: 'Dibuat di kilang Nestlé di Tema sejak 1970-an.' },
    },
  },
  {
    id: 'co',
    lat: 4.57,
    lon: -74.3,
    site: 'https://www.nestle.com.co',
    text: {
      en: { name: 'Colombia', ritual: 'Milo Nuggets, straight from the bag', fact: 'Milo also comes as nuggets and cereal balls here.' },
      es: { name: 'Colombia', ritual: 'Milo Nuggets, directo de la bolsa', fact: 'Aquí Milo también viene en nuggets y bolitas de cereal.' },
      ms: { name: 'Colombia', ritual: 'Milo Nuggets, terus dari beg', fact: 'Di sini Milo juga hadir sebagai nuggets dan bebola bijirin.' },
    },
  },
  {
    id: 'ke',
    lat: -0.02,
    lon: 37.91,
    site: 'https://www.nestle-esar.com',
    text: {
      en: { name: 'Kenya', ritual: 'A warm cup from the 400g tin', fact: 'Made in Kenya, for Kenya and its neighbours.' },
      es: { name: 'Kenia', ritual: 'Una taza tibia de la lata de 400 g', fact: 'Hecho en Kenia, para Kenia y sus vecinos.' },
      ms: { name: 'Kenya', ritual: 'Secawan suam dari tin 400g', fact: 'Dibuat di Kenya, untuk Kenya dan negara jirannya.' },
    },
  },
]
