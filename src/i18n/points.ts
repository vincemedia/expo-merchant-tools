// Shared by the till and customer wallet, including signed changes in history.
export function pointCount(value: number, more = false) {
  return value + (more ? ' more' : '') + (Math.abs(value) === 1 ? ' point' : ' points')
}
