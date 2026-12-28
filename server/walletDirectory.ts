export const directory = 'https://bsvradar.com/apps?category=wallet'
type Listing = { slug: string; name: string; rating: number; reviews: number }

// Radar's search API truncates results at ten. Read the entire wallet category
// from the public page data. Never execute scripts or forward third-party HTML.
export function rankedWallets(html: string) {
  const entries = new Map<string, Listing>()
  let content = ''
  for (const [, chunk] of html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/gs)) {
    try {
      const part = JSON.parse(chunk)[1]
      if (typeof part === 'string') content += '\n' + part
    } catch {
      continue
    }
  }
  for (const line of content.split('\n')) {
    if (!line.includes('"initialApps":')) continue
    let tree
    try {
      tree = JSON.parse(line.slice(line.indexOf(':') + 1))
    } catch {
      continue
    }
    const visit = (value: unknown): void => {
      if (!value || typeof value !== 'object') return
      if ('initialApps' in value && Array.isArray(value.initialApps)) {
        for (const row of value.initialApps) {
          if (row?.category !== 'wallet' || row.status !== 'live') continue
          const { slug, name, ratingAvg: rating, ratingCount: reviews } = row
          if (
            typeof slug !== 'string' ||
            !/^[a-z0-9_-]{1,100}$/i.test(slug) ||
            typeof name !== 'string' ||
            !name.trim() ||
            name.length > 80 ||
            !Number.isFinite(rating) ||
            rating <= 0 ||
            rating > 5 ||
            !Number.isSafeInteger(reviews) ||
            reviews < 1
          )
            continue
          entries.set(slug, { slug, name, rating, reviews })
        }
      } else Object.values(value).forEach(visit)
    }
    visit(tree)
  }
  return [...entries.values()]
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews || a.name.localeCompare(b.name))
    .slice(0, 3)
}
let cached: Listing[] = [],
  refreshAt = 0,
  inflight: Promise<Listing[]> | undefined
export async function wallets() {
  if (Date.now() < refreshAt) return cached
  return (inflight ??= (async () => {
    try {
      const res = await fetch(directory, { redirect: 'error', signal: AbortSignal.timeout(4500) })
      if (!res.ok || !res.body) throw Error()
      const decoder = new TextDecoder()
      let html = ''
      for await (const part of res.body as unknown as AsyncIterable<Uint8Array>) {
        html += decoder.decode(part, { stream: true })
        if (html.length > 3_000_000) throw Error()
      }
      cached = rankedWallets(html + decoder.decode())
      refreshAt = Date.now() + (cached.length ? 3600000 : 60000)
    } catch {
      cached = []
      refreshAt = Date.now() + 60000
    } finally {
      inflight = undefined
    }
    return cached
  })())
}
