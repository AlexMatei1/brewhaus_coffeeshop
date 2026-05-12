export interface Origin {
  country: string
  region: string
  flag: string
  // Approximate position on a 1000x500 viewBox world map (Mercator-ish)
  x: number
  y: number
  altitudeRange: string
  harvestSeason: string
  signatureFlavors: string[]
  story: string
}

export const origins: Origin[] = [
  {
    country: 'Ethiopia',
    region: 'Yirgacheffe & Sidamo',
    flag: '🇪🇹',
    x: 590, y: 250,
    altitudeRange: '1,800 – 2,200m',
    harvestSeason: 'Oct – Dec',
    signatureFlavors: ['jasmine', 'bergamot', 'blueberry', 'lemon'],
    story: 'The birthplace of coffee. Indigenous heirloom varietals grown at altitude produce some of the most floral, tea-like cups in existence.',
  },
  {
    country: 'Kenya',
    region: 'Nyeri & Kiambu',
    flag: '🇰🇪',
    x: 600, y: 280,
    altitudeRange: '1,600 – 2,100m',
    harvestSeason: 'Oct – Feb',
    signatureFlavors: ['blackcurrant', 'tomato', 'grapefruit', 'wine'],
    story: 'SL28 and SL34 cultivars grown on volcanic soil with double washing. Famously bright, juicy, and structured — the cabernet of coffee.',
  },
  {
    country: 'Colombia',
    region: 'Huila & Nariño',
    flag: '🇨🇴',
    x: 280, y: 290,
    altitudeRange: '1,500 – 2,000m',
    harvestSeason: 'Year-round',
    signatureFlavors: ['caramel', 'red apple', 'almond', 'milk chocolate'],
    story: 'The world\'s most reliable specialty origin. Two harvests per year, smallholder farms, washed processing — the perfect introduction to single origins.',
  },
  {
    country: 'Brazil',
    region: 'Cerrado Mineiro',
    flag: '🇧🇷',
    x: 340, y: 360,
    altitudeRange: '900 – 1,200m',
    harvestSeason: 'May – Sep',
    signatureFlavors: ['hazelnut', 'cocoa', 'brown sugar', 'peanut'],
    story: 'The volume king with hidden gems. Natural and pulped-natural processing creates the nutty, low-acid backbone of most espresso blends.',
  },
  {
    country: 'Guatemala',
    region: 'Huehuetenango & Antigua',
    flag: '🇬🇹',
    x: 240, y: 250,
    altitudeRange: '1,500 – 2,000m',
    harvestSeason: 'Dec – Mar',
    signatureFlavors: ['cocoa', 'cherry', 'orange', 'spice'],
    story: 'Volcanic minerality meets Bourbon and Caturra varietals. Antigua\'s smoky chocolate notes are unmatched anywhere.',
  },
  {
    country: 'Costa Rica',
    region: 'Tarrazú',
    flag: '🇨🇷',
    x: 250, y: 290,
    altitudeRange: '1,400 – 1,900m',
    harvestSeason: 'Nov – Mar',
    signatureFlavors: ['honey', 'apricot', 'almond', 'cane sugar'],
    story: 'A nation that banned all non-Arabica varietals. Honey processing — pioneered here — leaves residual mucilage on the bean for incredible sweetness.',
  },
  {
    country: 'Panama',
    region: 'Boquete',
    flag: '🇵🇦',
    x: 270, y: 310,
    altitudeRange: '1,400 – 1,900m',
    harvestSeason: 'Dec – Mar',
    signatureFlavors: ['jasmine', 'bergamot', 'peach', 'tropical'],
    story: 'Home of Geisha — the world\'s most expensive coffee variety. Auctions of Boquete Geisha lots routinely break $1,000/lb.',
  },
  {
    country: 'Sumatra',
    region: 'Aceh & Lintong',
    flag: '🇮🇩',
    x: 760, y: 350,
    altitudeRange: '1,100 – 1,500m',
    harvestSeason: 'Oct – Mar',
    signatureFlavors: ['earth', 'cedar', 'tobacco', 'dark chocolate'],
    story: 'Wet-hulled (giling basah) processing creates the unmistakable earthy, herbal cup. Polarizing — you either love it or you don\'t.',
  },
  {
    country: 'Yemen',
    region: 'Haraz Mountains',
    flag: '🇾🇪',
    x: 600, y: 240,
    altitudeRange: '1,500 – 2,400m',
    harvestSeason: 'Oct – Dec',
    signatureFlavors: ['fig', 'date', 'cardamom', 'red wine'],
    story: 'The original commercial coffee. Ancient terraced farms, indigenous varietals, traditional sun-drying — flavors found nowhere else on earth.',
  },
  {
    country: 'Rwanda',
    region: 'Western Province',
    flag: '🇷🇼',
    x: 580, y: 290,
    altitudeRange: '1,600 – 2,000m',
    harvestSeason: 'Mar – Jul',
    signatureFlavors: ['red apple', 'caramel', 'orange peel', 'tea'],
    story: 'Rebuilt from genocide as a coffee origin powerhouse. Bourbon varietal grown by women\'s cooperatives — clean, sweet, and ethical.',
  },
]
