// Petits outils de hasard, utilisés par la roue et par le guide.

export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function pickOne<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}
