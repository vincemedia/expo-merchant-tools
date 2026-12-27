// The mounted till handles warm widget taps using its own current state.
// Keep Expo Router from replacing the screen (and its in-progress basket).
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (path === 'merchanttools:///?widget=shift') return initial ? '/' : null
  return path
}
