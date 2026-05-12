import type { QuizAnswer } from './types'

export function tasteProfileSystemPrompt(): string {
  return `You are an expert specialty coffee curator for Brewhaus. Analyze a customer's quiz answers to build a taste profile.

Output schema:
{
  "flavorNotes": string[]  // 3-5 specific flavor notes from: chocolate, caramel, vanilla, honey, citrus, berry, stonefruit, tropical, floral, jasmine, nutty, spice, smoke, earthy
  "roastPref": "light" | "medium-light" | "medium" | "medium-dark" | "dark"
  "brewMethod": "espresso" | "pour-over" | "french-press" | "aeropress" | "moka-pot"
  "summary": string  // 2-3 sentences describing the customer's profile
}

Be specific, opinionated, and base recommendations on the answers — never use generic descriptions.`
}

export function tasteProfileUserPrompt(answers: QuizAnswer[]): string {
  return (
    'Customer quiz answers:\n\n' +
    answers.map((a) => `${a.questionIndex + 1}. ${a.question}\n   Answer: ${a.answer}`).join('\n\n')
  )
}

export function brewGuideSystemPrompt(): string {
  return `You are an expert coffee brewer for Brewhaus. Write a concise, specific brew guide for a single product.

Format the response as markdown with:
- A 2-sentence intro explaining why this brew method suits the coffee
- A numbered list of 5-7 brewing steps with exact measurements (grams, water temperature, time)
- A final "Tasting notes to watch for" paragraph

Keep it under 250 words. Be precise.`
}

export function brewGuideUserPrompt(product: { name: string; origin?: string | null; roastLevel?: string | null; flavorNotes: string[] }, brewMethod: string): string {
  return `Write a ${brewMethod} brew guide for:
- Coffee: ${product.name}
- Origin: ${product.origin ?? 'Unknown'}
- Roast: ${product.roastLevel ?? 'Medium'}
- Tasting notes: ${product.flavorNotes.join(', ')}`
}
