export interface BadgeDef {
  name: string
  description: string
  icon: string
  xpRequired: number
}

export const badgeDefs: BadgeDef[] = [
  { name: 'First Sip',         description: 'Joined Brewhaus',                            icon: '☕',  xpRequired: 0 },
  { name: 'Taste Mapper',      description: 'Completed the AI taste profile quiz',         icon: '🧭', xpRequired: 50 },
  { name: 'First Pour',        description: 'Read your first brew guide',                  icon: '📖', xpRequired: 65 },
  { name: 'Connoisseur',       description: 'Earned 300 XP — Silver tier unlocked',       icon: '🥈', xpRequired: 300 },
  { name: 'Reviewer',          description: 'Submitted 5 product reviews',                 icon: '⭐', xpRequired: 100 },
  { name: 'Origins Explorer',  description: 'Tried beans from 5 different countries',      icon: '🗺️', xpRequired: 250 },
  { name: 'Brew Master',       description: 'Read all 6 brew guides',                      icon: '👨‍🔬', xpRequired: 80 },
  { name: 'Gold Tier',         description: 'Earned 1000 XP — exclusive lots access',     icon: '🥇', xpRequired: 1000 },
  { name: 'Black Tier',        description: 'Earned 5000 XP — private auction invites',   icon: '⚫', xpRequired: 5000 },
]
