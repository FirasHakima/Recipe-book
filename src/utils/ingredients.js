// "200 g flour" -> { quantity: 200, unit: 'g', name: 'flour' }; "salt" -> { quantity: null, unit: '', name: 'salt' }
export function parseIngredients(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|ml|l|cl|tsp|tbsp|cup|cups|pinch)?\s+(.+)$/i)
      if (!match) return { quantity: null, unit: '', name: line }
      return { quantity: parseFloat(match[1].replace(',', '.')), unit: (match[2] ?? '').toLowerCase(), name: match[3] }
    })
}

export const parseSteps = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)

export function scaleQuantity(quantity, fromServings, toServings) {
  if (quantity == null) return null
  return Math.round(((quantity * toServings) / fromServings) * 100) / 100
}

export function formatIngredient(ingredient, quantity = ingredient.quantity) {
  return [quantity ?? '', ingredient.unit, ingredient.name].filter((part) => part !== '').join(' ')
}
