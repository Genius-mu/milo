import type { Copy } from './types'

// Global copy. Every fact comes from the fact bank in the plan doc.
// Country-specific facts live in skins.ts and countries.ts, never here.
export const en: Copy = {
  nav: {
    concept: 'Unofficial concept',
    language: 'Language',
    market: 'Market',
    global: 'Global',
    nigeria: 'Nigeria',
    skip: 'Skip to content',
  },
  intro: { loading: 'Opening the tin' },
  hero: {
    eyebrow: 'Since 1934',
    title: 'Energy to go further',
    sub: 'Malt, milk and cocoa in one green tin. Loved in more than 40 countries.',
    fact: '40+ countries',
    scroll: 'Scroll to open',
    drag: 'Drag to spin',
  },
  pour: {
    eyebrow: 'The pour',
    title: 'Every great day starts here',
    body: 'Hot or cold, with milk or water. Mix it your way.',
    steps: ['Spoon in MILO', 'Add milk or water', 'Stir, or keep the crunchy top'],
    stir: 'Move your cursor or finger over the cup to stir',
  },
  inside: {
    eyebrow: 'What’s inside',
    title: 'Three things at the heart',
    body: 'Dive in. The same three heroes, in every cup in the world.',
    layers: [
      { title: 'Malt', text: 'The rich, toasty heart of every cup.' },
      { title: 'Milk', text: 'The creamy part.' },
      { title: 'Cocoa', text: 'The chocolatey part.' },
    ],
  },
  activgo: {
    eyebrow: 'Activ-Go',
    title: 'Energy, unlocked',
    body: 'Activ-Go is PROTOMALT, a malt extract from barley, plus vitamins and minerals.',
    core: 'PROTOMALT',
    items: ['B2', 'B3', 'B6', 'B12', 'Vitamin D', 'Calcium'],
    note: 'The exact recipe differs from country to country.',
  },
  grain: {
    eyebrow: 'Grain to cup',
    title: 'From the grain up',
    body: 'Every tin starts in a field.',
    steps: [
      { title: 'Grain', text: 'Barley is malted.' },
      { title: 'PROTOMALT', text: 'The malt becomes a rich extract.' },
      { title: 'Powder', text: 'Mixed with milk and cocoa, then dried.' },
      { title: 'Tin', text: 'Sealed in the green tin.' },
    ],
  },
  quality: {
    eyebrow: 'Quality',
    title: 'One standard, everywhere',
    body: 'Made in Nestlé factories around the world.',
    gates: ['Ingredients', 'Making', 'Sealing'],
    fact: 'Made by Nestlé on several continents',
    genuine: 'Buy from trusted shops, and report anything that looks fake.',
  },
  since: {
    eyebrow: 'Our story',
    title: 'Since 1934',
    items: [
      { year: '1934', text: 'Thomas Mayne launches MILO at the Sydney Royal Easter Show.' },
      { year: '1930s', text: 'Made to help children get the nutrients they were missing.' },
      { year: '1960s', text: 'MILO reaches Nigeria and the Philippines.' },
      { year: '1974', text: 'The first National MILO Marathon runs in the Philippines.' },
      { year: 'Today', text: 'Loved in more than 40 countries.' },
    ],
  },
  world: {
    eyebrow: 'Around the world',
    title: 'One drink. Every way.',
    body: 'Same green tin, a different ritual in every country.',
    hint: 'Scroll or tap a pin',
    drinks: 'How they drink it',
  },
  champions: {
    eyebrow: 'Champions',
    title: 'Fuel for champions',
    body: 'Wherever kids play, MILO is there.',
    items: ['“Malaysia Boleh!” — a sports cry MILO helped make famous', 'The National MILO Marathon, running since 1974', 'School sport on every continent'],
  },
  range: {
    eyebrow: 'The range',
    title: 'MILO, every format',
    body: 'Spin the shelf. Tap a pack.',
    packs: [
      { name: 'Powder tin', note: 'The classic', shape: 'tin' },
      { name: 'Sachet', note: 'One cup, anywhere', shape: 'sachet' },
      { name: 'Ready to drink', note: 'Grab and go', shape: 'rtd' },
      { name: 'Cereal', note: 'MILO for breakfast', shape: 'box' },
      { name: 'Nuggets', note: 'Crunchy bites', shape: 'bag' },
      { name: 'Bars', note: 'Snack time', shape: 'bar' },
    ],
    note: 'Formats vary by country.',
  },
  yourway: {
    eyebrow: 'Your way',
    title: 'Hot, cold or crunchy',
    body: 'Three ways the world loves it.',
    modes: [
      { title: 'Hot', text: 'Hot water or warm milk, stirred smooth.' },
      { title: 'Cold', text: 'Over ice, stirred well.' },
      { title: 'Crunchy', text: 'Extra powder on top. Eat it first.' },
    ],
  },
  tomorrow: {
    eyebrow: 'Tomorrow',
    title: 'Good for tomorrow too',
    tiles: [
      { title: 'Cocoa with care', text: 'Cocoa sourcing through the Nestlé Cocoa Plan.' },
      { title: 'Less plastic', text: 'Paper straws on ready-to-drink packs in some countries.' },
      { title: 'Next life', text: 'Recycle every pack where you can.' },
    ],
  },
  footer: {
    title: 'Find your MILO',
    body: 'Pick your country to visit its local MILO site.',
    pick: 'Pick a country',
    credit: 'Unofficial concept by Mustapha Adegbite. Not affiliated with Nestlé.',
    trademark: 'MILO is a registered trademark of Société des Produits Nestlé S.A.',
    sources: 'Facts from Nestlé and MILO country websites.',
    top: 'Back to the top',
  },
}
