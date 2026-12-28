export type Listing = { slug: string; name: string; rating: number; reviews: number }
export const directory = 'https://bsvradar.com/apps?category=wallet'
export function isListing(value: unknown): value is Listing {
  if (!value || typeof value !== 'object') return false
  const { slug, name, rating, reviews } = value as Listing
  return (
    typeof slug === 'string' &&
    /^[a-z0-9_-]{1,100}$/i.test(slug) &&
    typeof name === 'string' &&
    !!name.trim() &&
    name.length <= 80 &&
    Number.isFinite(rating) &&
    rating > 0 &&
    rating <= 5 &&
    Number.isSafeInteger(reviews) &&
    reviews >= 1
  )
}
export async function listings(origin: string, signal?: AbortSignal): Promise<Listing[]> {
  const res = await fetch(origin + '/api/v1/wallets', { referrerPolicy: 'no-referrer', signal })
  if (!res.ok) return []
  const list = await res.json()
  return Array.isArray(list) ? list.filter(isListing).slice(0, 3) : []
}
