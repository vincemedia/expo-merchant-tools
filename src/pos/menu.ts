// Measure the trigger in window coordinates, including when a sheet hosts it.
export type Anchor = { x: number; y: number; w: number; h: number }
export function menuBounds(
  anchor: Anchor,
  window: { width: number; height: number },
  safe: { top: number; left: number; right: number; bottom: number },
  desired: number
) {
  const x = safe.left + 12,
    y = safe.top + 12
  const right = window.width - safe.right - 12,
    bottom = window.height - safe.bottom - 12
  const width = Math.max(0, Math.min(right - x, Math.max(anchor.w, 220)))
  const left = Math.max(x, Math.min(anchor.x, right - width))
  const start = Math.min(bottom, Math.max(y, anchor.y + anchor.h + 6))
  const end = Math.max(y, Math.min(bottom, anchor.y - 6))
  const above = end - y,
    below = bottom - start
  if (Math.max(above, below) < 64) return { width, left, top: y, maxHeight: Math.max(0, bottom - y) }
  if (below < desired && above > below) return { width, left, bottom: window.height - end, maxHeight: above }
  return { width, left, top: start, maxHeight: below }
}

export function optionIndex(values: string[], disabled: string[], current: number, key: string) {
  const delta = key === 'End' || key === 'ArrowUp' ? -1 : 1
  let i = key === 'Home' ? -1 : key === 'End' ? 0 : current
  for (let n = 0; n < values.length; n++) {
    i = (i + delta + values.length) % values.length
    if (!disabled.includes(values[i])) return i
  }
  return -1
}
