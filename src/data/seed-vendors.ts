/**
 * Seed vendors — 6 fictional Romanian and European specialty roasters.
 */

export interface SeedVendor {
  slug: string
  name: string
  tagline: string
  bio: string
  story: string
  logoEmoji: string
  heroEmoji: string
  country: string
  city: string
  website?: string
  founded: number
  signature: string[]
  status: 'APPROVED'
  commissionRate: number
}

export const seedVendors: SeedVendor[] = [
  {
    slug: 'brewhaus-origins',
    name: 'Brewhaus Origins',
    tagline: 'Curated single origins, sourced direct',
    bio: 'The house roaster of Brewhaus. Direct-trade single origins, roasted in small batches three times a week.',
    story: 'Brewhaus Origins is the in-house roastery operating from the Brewhaus warehouse in Cluj-Napoca. We travel to origin twice a year to build relationships with farmers in Ethiopia, Kenya, and Colombia. Every coffee is roasted to highlight terroir — never to hide it.',
    logoEmoji: '☕',
    heroEmoji: '❄️',
    country: 'Romania',
    city: 'Cluj-Napoca',
    website: 'brewhaus.icelegends.cloud',
    founded: 2024,
    signature: ['direct-trade', 'light roasts', 'single origin'],
    status: 'APPROVED',
    commissionRate: 0,
  },
  {
    slug: 'origo-roasters',
    name: 'Origo Roasters',
    tagline: 'Bucharest specialty since 2014',
    bio: 'A pioneer of the Romanian specialty scene. Bright, honest roasts focused on Latin American producers.',
    story: 'Founded in a small Bucharest workshop in 2014, Origo became the first Romanian roaster to compete at the World Coffee Championships. We work exclusively with cooperatives from Colombia, Costa Rica, and Honduras — many of them for over 8 years.',
    logoEmoji: '🌅',
    heroEmoji: '⛰️',
    country: 'Romania',
    city: 'Bucharest',
    website: 'origocoffee.ro',
    founded: 2014,
    signature: ['Latin America', 'medium-light', 'cooperatives'],
    status: 'APPROVED',
    commissionRate: 0.12,
  },
  {
    slug: 'meron-coffee',
    name: 'Meron Coffee',
    tagline: 'African origins, championship roasting',
    bio: 'Specialists in African coffees — Ethiopian, Kenyan, Rwandan. World Brewers Cup finalists 2023.',
    story: 'Meron started as a barista training school and grew into a roastery focused exclusively on African origins. Our co-founder Andrei Marin took third at the 2023 World Brewers Cup using our Yirgacheffe lot. We believe African coffees deserve a roaster who specializes.',
    logoEmoji: '🌍',
    heroEmoji: '🏆',
    country: 'Romania',
    city: 'Cluj-Napoca',
    website: 'meron.coffee',
    founded: 2018,
    signature: ['African origins', 'light roasts', 'competition lots'],
    status: 'APPROVED',
    commissionRate: 0.15,
  },
  {
    slug: 'lume-roasters',
    name: 'Lume Roasters',
    tagline: 'Honest coffee, no marketing fluff',
    bio: 'A two-person roastery in Sibiu. Slow-roasted, transparently priced, no pretentious copy.',
    story: 'We are two former engineers who quit our jobs to roast coffee. We don\'t do tasting notes longer than three words. We post our green coffee invoices publicly. We pay producers above Fair Trade. The coffee speaks for itself.',
    logoEmoji: '🔥',
    heroEmoji: '📜',
    country: 'Romania',
    city: 'Sibiu',
    founded: 2021,
    signature: ['transparent pricing', 'small batch', 'no nonsense'],
    status: 'APPROVED',
    commissionRate: 0.13,
  },
  {
    slug: 'koppi-roasters',
    name: 'Koppi Fine Coffee',
    tagline: 'Helsingborg, Sweden — competition roasting',
    bio: 'Three-time Nordic Roasting Champions. Geisha specialists. Extremely light roasts for the connoisseur.',
    story: 'Koppi has been roasting since 2007 from Helsingborg. We won the Nordic Roaster of the Year three times. We focus on rare lots — Geisha, Sidra, Pacamara — and roast them so light they push the boundary of what most consider drinkable. It\'s our style.',
    logoEmoji: '❄',
    heroEmoji: '🇸🇪',
    country: 'Sweden',
    city: 'Helsingborg',
    website: 'koppi.se',
    founded: 2007,
    signature: ['ultra-light', 'rare cultivars', 'auction lots'],
    status: 'APPROVED',
    commissionRate: 0.18,
  },
  {
    slug: 'qima-coffee',
    name: 'Qima Coffee',
    tagline: 'Yemen heritage, ancient terraced farms',
    bio: 'Direct importer and roaster of Yemeni coffees from the Haraz mountains. The world\'s oldest specialty coffees.',
    story: 'Qima works exclusively with Yemeni coffee — the original specialty origin. Our founder is a fourth-generation Yemeni coffee trader who built relationships with 150 farming families across Haraz, Bani Matar, and Bura\'a. Every bean has a 14th-century lineage.',
    logoEmoji: '🌋',
    heroEmoji: '🇾🇪',
    country: 'United Kingdom',
    city: 'London',
    website: 'qimacoffee.com',
    founded: 2016,
    signature: ['Yemen exclusive', 'ancient varietals', 'direct trade'],
    status: 'APPROVED',
    commissionRate: 0.20,
  },
]

/** Maps each existing product slug to a vendor slug. */
export const productVendorMap: Record<string, string> = {
  'yirgacheffe-misty-valley':   'meron-coffee',
  'nyeri-aa-karatina':          'meron-coffee',
  'huila-pink-bourbon':         'origo-roasters',
  'geisha-la-esmeralda':        'koppi-roasters',
  'cerrado-mineiro-reserve':    'origo-roasters',
  'antigua-volcan-de-agua':     'origo-roasters',
  'tarrazu-honey-black':        'origo-roasters',
  'aceh-mandheling':            'lume-roasters',
  'haraz-mocha-heritage':       'qima-coffee',
  'rwanda-bourbon-karongi':     'meron-coffee',
  'house-espresso-blend':       'brewhaus-origins',
  'decaf-honduras-sugar-cane':  'lume-roasters',
  'hario-v60-ceramic':          'brewhaus-origins',
  'aeropress-original':         'brewhaus-origins',
  'comandante-c40-mk4':         'brewhaus-origins',
  'brewista-smart-pour-kettle': 'brewhaus-origins',
  'brewhaus-mug-cyan':          'brewhaus-origins',
  'acaia-pearl-scale':          'brewhaus-origins',
}

/** Products that should be auctioned instead of fixed-price. */
export const auctionProducts: Array<{
  productSlug: string
  startPrice: number
  reservePrice?: number
  bidIncrement: number
  durationDays: number
}> = [
  {
    productSlug: 'geisha-la-esmeralda',
    startPrice: 320,
    reservePrice: 500,
    bidIncrement: 25,
    durationDays: 7,
  },
  {
    productSlug: 'haraz-mocha-heritage',
    startPrice: 145,
    reservePrice: 220,
    bidIncrement: 10,
    durationDays: 5,
  },
]
