export type CounterLayout = {
  mode?: 'Standalone POS' | 'Payment terminal' | 'Integrated checkout'
  widget?: 'Shortcut only' | 'Payment count' | 'Count and total'
  location?: string
  left?: boolean
  roomy?: boolean
  autoReturn?: boolean
  rail?: boolean
  favourites?: boolean
}
export function basketWidth(width: number, layout?: CounterLayout) {
  return Math.round(Math.min(layout?.roomy ? 480 : 390, width * (layout?.roomy ? 0.48 : 0.41)))
}
