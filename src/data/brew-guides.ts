export interface BrewGuide {
  slug: string
  title: string
  method: string
  summary: string
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
  time: string
  xpReward: number
  hero: string
  ratio: string
  grindSize: string
  waterTemp: string
  steps: { step: number; title: string; detail: string; time?: string }[]
  proTip: string
  bestFor: string[]
}

export const brewGuides: BrewGuide[] = [
  {
    slug: 'pour-over-v60',
    title: 'The Perfect V60 Pour-Over',
    method: 'V60',
    summary: 'Crystal-clear cup that highlights origin character. Our default for single-origin beans.',
    difficulty: 'INTERMEDIATE',
    time: '4 min',
    xpReward: 15,
    hero: '⏳',
    ratio: '1 : 16  ·  18g coffee : 290g water',
    grindSize: 'Medium-fine — like coarse sea salt',
    waterTemp: '94°C',
    steps: [
      { step: 1, title: 'Rinse the filter', detail: 'Place a Hario V60 paper filter in the dripper. Rinse with hot water to remove paper taste and preheat the carafe. Discard.', time: '0:00' },
      { step: 2, title: 'Add coffee', detail: 'Add 18g of medium-fine ground coffee to the filter. Make a small well in the center.', time: '0:30' },
      { step: 3, title: 'Bloom', detail: 'Pour 50g of water in slow circles. Wait 30 seconds — you should see CO₂ bubbling.', time: '0:45 → 1:15' },
      { step: 4, title: 'First main pour', detail: 'Pour to 150g total in slow concentric circles, never touching the filter walls.', time: '1:15 → 1:45' },
      { step: 5, title: 'Second pour', detail: 'Pour to 290g total, finishing slowly to avoid agitation.', time: '1:45 → 2:30' },
      { step: 6, title: 'Drawdown', detail: 'Let the bed drain. Total brew time should land between 3:00 and 3:30.', time: '2:30 → 3:30' },
      { step: 7, title: 'Swirl & serve', detail: 'Swirl the carafe to mix, pour into a preheated cup, and let it cool for 30 seconds — flavors open up dramatically.' },
    ],
    proTip: 'A flat bed at the end of drawdown is the sign of a good pour. Mounds = uneven extraction.',
    bestFor: ['light roasts', 'Ethiopian', 'Kenyan', 'Colombian washed'],
  },
  {
    slug: 'espresso-fundamentals',
    title: 'Espresso Fundamentals',
    method: 'Espresso',
    summary: 'Dial-in your espresso with the 1:2 ratio in 25-30 seconds — the foundation of every drink.',
    difficulty: 'ADVANCED',
    time: '30 sec extraction',
    xpReward: 20,
    hero: '☕',
    ratio: '1 : 2  ·  18g in : 36g out',
    grindSize: 'Fine — like powdered sugar',
    waterTemp: '93°C',
    steps: [
      { step: 1, title: 'Dose', detail: 'Weigh 18g of beans (for a double basket). Grind directly into the portafilter.' },
      { step: 2, title: 'Distribute', detail: 'Use a needle distributor or WDT tool to break up clumps and create an even bed.' },
      { step: 3, title: 'Tamp', detail: 'Apply level downward pressure (~15 kg) until the puck feels firm. Polish with a small twist.' },
      { step: 4, title: 'Pull', detail: 'Lock the portafilter, place a cup on the scale, and start the shot. Aim for 36g out in 25–30 seconds.' },
      { step: 5, title: 'Read the shot', detail: 'Sour & fast = grind finer. Bitter & slow = grind coarser. Adjust one variable at a time.' },
    ],
    proTip: 'Always pre-infuse for 5 seconds at low pressure if your machine supports it. Massive impact on sweetness.',
    bestFor: ['medium-dark roasts', 'Brazilian', 'Italian blends', 'Sumatran'],
  },
  {
    slug: 'french-press',
    title: 'Classic French Press',
    method: 'French Press',
    summary: 'Full-bodied, no-fuss brewing. Perfect for sharing and for beans with chocolate or nut notes.',
    difficulty: 'BEGINNER',
    time: '5 min',
    xpReward: 10,
    hero: '🫖',
    ratio: '1 : 15  ·  60g coffee : 900g water',
    grindSize: 'Coarse — like rough breadcrumbs',
    waterTemp: '96°C',
    steps: [
      { step: 1, title: 'Preheat', detail: 'Pour hot water into the empty press to warm the glass. Discard.' },
      { step: 2, title: 'Add coffee', detail: 'Add 60g of coarse-ground coffee.' },
      { step: 3, title: 'First pour', detail: 'Pour 200g of water to saturate. Stir gently with a chopstick. Wait 30 seconds.' },
      { step: 4, title: 'Top up', detail: 'Pour the remaining 700g of water. Place the lid on without pressing.' },
      { step: 5, title: 'Brew', detail: 'Wait exactly 4 minutes from the second pour.' },
      { step: 6, title: 'Skim & press', detail: 'Skim the floating crust off the top with a spoon (key step!). Slowly press the plunger down — should take 15 seconds.' },
      { step: 7, title: 'Pour immediately', detail: 'Decant all the coffee out of the press right away to avoid over-extraction.' },
    ],
    proTip: 'Skimming the crust before pressing reduces sediment by 80%. Most home users skip this step.',
    bestFor: ['medium roasts', 'chocolate-forward beans', 'morning routines', 'sharing'],
  },
  {
    slug: 'aeropress',
    title: 'The AeroPress Inverted',
    method: 'AeroPress',
    summary: 'The travel champion. Bright, clean, and forgiving — gets a great cup from almost any bean.',
    difficulty: 'BEGINNER',
    time: '2 min',
    xpReward: 10,
    hero: '💉',
    ratio: '1 : 15  ·  17g coffee : 250g water',
    grindSize: 'Medium — like table salt',
    waterTemp: '85°C',
    steps: [
      { step: 1, title: 'Invert', detail: 'Assemble the AeroPress with the plunger 1cm into the chamber, upside down.' },
      { step: 2, title: 'Add coffee', detail: 'Add 17g of medium-ground coffee.' },
      { step: 3, title: 'Pour', detail: 'Pour 250g of 85°C water. Stir 5 times with a paddle.' },
      { step: 4, title: 'Steep', detail: 'Wait 90 seconds. Place the rinsed paper filter in the cap and screw on.' },
      { step: 5, title: 'Flip & press', detail: 'Carefully flip onto your cup. Press down slowly over 30 seconds. Stop when you hear a hiss.' },
    ],
    proTip: 'Lower temp (85°C instead of 95°C) brings out sweetness without bitterness. Counterintuitive but transformative.',
    bestFor: ['travel', 'single-origin lighter roasts', 'beginners'],
  },
  {
    slug: 'cold-brew',
    title: 'Smooth Cold Brew',
    method: 'Cold Brew',
    summary: '12 hours of patience for the smoothest, most chocolate-forward coffee you can make at home.',
    difficulty: 'BEGINNER',
    time: '12 hours',
    xpReward: 15,
    hero: '🧊',
    ratio: '1 : 8  ·  100g coffee : 800g cold water (concentrate)',
    grindSize: 'Coarse — like sea salt',
    waterTemp: 'Room temp / cold',
    steps: [
      { step: 1, title: 'Combine', detail: 'In a French press or large jar, combine 100g of coarse-ground coffee with 800g of room-temp filtered water.' },
      { step: 2, title: 'Stir & rest', detail: 'Stir thoroughly to wet all grounds. Cover.' },
      { step: 3, title: 'Steep', detail: 'Let it sit at room temperature for 12 hours (or 16 in the fridge for less acidity).' },
      { step: 4, title: 'Filter', detail: 'Strain through a paper filter into a clean jar. Don\'t squeeze — let gravity do the work.' },
      { step: 5, title: 'Dilute & serve', detail: 'Cut concentrate 1:1 with water, milk, or oat milk over ice.' },
    ],
    proTip: 'Add a pinch of cinnamon or cardamom to the grounds before steeping. Game-changing.',
    bestFor: ['summer mornings', 'medium-dark roasts', 'meal prep'],
  },
  {
    slug: 'moka-pot',
    title: 'The Italian Moka Pot',
    method: 'Moka Pot',
    summary: 'Stovetop espresso-style. Bold and concentrated — Italy in a cup.',
    difficulty: 'INTERMEDIATE',
    time: '5 min',
    xpReward: 12,
    hero: '🧉',
    ratio: 'Fill basket level (no tamp)',
    grindSize: 'Fine-medium — between V60 and espresso',
    waterTemp: 'Pre-heated',
    steps: [
      { step: 1, title: 'Pre-heat water', detail: 'Boil water separately in a kettle. Pre-heating prevents the pot from over-cooking the coffee.' },
      { step: 2, title: 'Fill the base', detail: 'Pour the just-boiled water into the bottom chamber up to the safety valve.' },
      { step: 3, title: 'Fill the basket', detail: 'Add ground coffee to the basket. Level off — do not tamp.' },
      { step: 4, title: 'Assemble carefully', detail: 'Use a towel — the base is hot. Screw the top on firmly.' },
      { step: 5, title: 'Low heat', detail: 'Place on the smallest burner at low-medium heat. Lid open.' },
      { step: 6, title: 'Listen', detail: 'When you hear a steady gurgle and see honey-colored coffee, remove from heat immediately.' },
      { step: 7, title: 'Cool the base', detail: 'Run cold water over the bottom chamber to stop the extraction. Pour and serve.' },
    ],
    proTip: 'The "first pour" trick: when the spout starts hissing, that\'s burnt steam. Cool the base before this happens.',
    bestFor: ['Italian roasts', 'milk drinks', 'morning ritual'],
  },
]
