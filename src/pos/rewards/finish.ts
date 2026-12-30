export const finishNames = ['Black', 'Forest', 'Plum', 'Oxblood', 'Bronze'] as const
export type FinishName = (typeof finishNames)[number]
export const loyaltyColors: Record<FinishName, string> = {
  Black: '#101012',
  Forest: '#104B39',
  Plum: '#542C57',
  Oxblood: '#692837',
  Bronze: '#68452C'
}

// Stored snapshots predate the picker. Never feed their old Blue key into a new card.
export const finishName = (value: string): FinishName => finishNames.find(name => name === value) ?? 'Black'

// Also used for the inscribed SVG. Freeze these stops for metal-v1.
export const metalV1 = [
  [0, 0.09],
  [0.19, 0.01],
  [0.36, 0.05],
  [0.46, 0.16],
  [0.58, 0.04],
  [0.72, 0],
  [1, 0.09]
] as const
