export interface QuizQuestion {
  index: number
  question: string
  helper?: string
  options: { value: string; label: string; emoji?: string }[]
}

export const quizQuestions: QuizQuestion[] = [
  {
    index: 0,
    question: 'How would you describe your ideal cup of coffee?',
    helper: 'There are no wrong answers — pick what excites you most.',
    options: [
      { value: 'bright-fruity',  label: 'Bright and fruity, like a glass of wine',     emoji: '🍷' },
      { value: 'sweet-balanced', label: 'Sweet and balanced, like chocolate caramel',   emoji: '🍫' },
      { value: 'bold-rich',      label: 'Bold and rich, with deep dark notes',           emoji: '⚫' },
      { value: 'floral-tea',     label: 'Floral and delicate, almost like tea',          emoji: '🌸' },
    ],
  },
  {
    index: 1,
    question: 'How do you usually brew coffee at home?',
    options: [
      { value: 'espresso',     label: 'Espresso machine',     emoji: '☕' },
      { value: 'pour-over',    label: 'Pour-over (V60, Chemex)', emoji: '⏳' },
      { value: 'french-press', label: 'French press',         emoji: '🫖' },
      { value: 'aeropress',    label: 'AeroPress',            emoji: '💉' },
      { value: 'moka-pot',     label: 'Moka pot',             emoji: '🧉' },
      { value: 'experimenting', label: 'Still experimenting', emoji: '🧪' },
    ],
  },
  {
    index: 2,
    question: 'How do you take your coffee?',
    options: [
      { value: 'black',          label: 'Always black',                     emoji: '⚫' },
      { value: 'splash-milk',    label: 'A splash of milk',                 emoji: '🥛' },
      { value: 'flat-white',     label: 'Flat white / cappuccino style',    emoji: '☁️' },
      { value: 'sweet-extras',   label: 'With sugar or flavored syrups',    emoji: '🍯' },
    ],
  },
  {
    index: 3,
    question: 'Which flavor adventure tempts you most?',
    options: [
      { value: 'tropical',       label: 'Tropical — mango, passion fruit, papaya',    emoji: '🥭' },
      { value: 'stone-citrus',   label: 'Stone fruit & citrus — peach, orange, plum', emoji: '🍑' },
      { value: 'berry-jammy',    label: 'Berry & jammy — blueberry, raspberry, fig',  emoji: '🫐' },
      { value: 'choco-nutty',    label: 'Chocolate & nutty — cocoa, hazelnut, almond', emoji: '🍫' },
      { value: 'spice-earthy',   label: 'Spice & earthy — clove, tobacco, cedar',     emoji: '🍂' },
    ],
  },
  {
    index: 4,
    question: 'How adventurous do you want your beans to be?',
    helper: 'This shapes how rare or wild we recommend.',
    options: [
      { value: 'classic',     label: 'Classic & comforting — give me a reliable favorite' },
      { value: 'curious',     label: 'Curious — surprise me a bit, but keep it accessible' },
      { value: 'explorer',    label: 'Explorer — push me toward the unusual' },
      { value: 'collector',   label: 'Collector — I want rare lots, micro-roasters, the unknown' },
    ],
  },
]
