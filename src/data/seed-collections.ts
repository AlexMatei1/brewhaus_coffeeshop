/**
 * Curated themed collections — featured groupings of existing products.
 */

export interface SeedCollection {
  slug: string
  title: string
  description: string
  heroEmoji: string
  productSlugs: string[]
  featured?: boolean
}

export const seedCollections: SeedCollection[] = [
  {
    slug: 'african-journey',
    title: 'African Journey',
    description: 'A guided tour through the most iconic African origins — Ethiopia, Kenya, Rwanda. Bright, complex, unmistakable.',
    heroEmoji: '🌍',
    productSlugs: ['yirgacheffe-misty-valley', 'nyeri-aa-karatina', 'rwanda-bourbon-karongi'],
    featured: true,
  },
  {
    slug: 'best-for-espresso',
    title: 'Best for Espresso',
    description: 'Roasts engineered for the 1:2 ratio. Sweetness, body, balance — pulls beautifully on any machine.',
    heroEmoji: '☕',
    productSlugs: ['cerrado-mineiro-reserve', 'house-espresso-blend', 'aceh-mandheling'],
    featured: true,
  },
  {
    slug: 'rare-and-exceptional',
    title: 'Rare & Exceptional',
    description: 'Auction lots, micro-batches, and competition coffees. For collectors and special occasions.',
    heroEmoji: '✦',
    productSlugs: ['geisha-la-esmeralda', 'haraz-mocha-heritage', 'tarrazu-honey-black'],
    featured: true,
  },
  {
    slug: 'pour-over-paradise',
    title: 'Pour-Over Paradise',
    description: 'Bright, structured single origins built to shine through a V60. Tea-like clarity guaranteed.',
    heroEmoji: '⏳',
    productSlugs: ['yirgacheffe-misty-valley', 'huila-pink-bourbon', 'rwanda-bourbon-karongi', 'antigua-volcan-de-agua'],
  },
  {
    slug: 'home-barista-starter',
    title: 'Home Barista Starter Pack',
    description: 'Everything you need to begin: grinder, brewer, scale, and a versatile bean. Two months of joy.',
    heroEmoji: '🎁',
    productSlugs: ['comandante-c40-mk4', 'aeropress-original', 'acaia-pearl-scale', 'house-espresso-blend'],
  },
]
