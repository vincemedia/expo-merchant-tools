// Populate only after a funded rehearsal using the named build. Community
// ratings are not payment evidence. Keep private receipts out of this list.
type Trial = {
  wallet: string
  version: string
  network: 'mainnet' | 'testnet'
  route: 'Payment link' | 'Two-way QR'
  date: string
}
const trials: Trial[] = []

export function showGuide(network: string | null) {
  document.getElementById('guide')!.hidden = false
  if (network === 'testnet') {
    document.getElementById('buy')!.hidden = true
    document.getElementById('network')!.textContent = 'Testnet · test coins only'
  }
  const tested = trials.filter(t => !network || network === t.network)
  if (tested.length)
    document.getElementById('trials')!.textContent = tested
      .map(t => [t.wallet, t.version, t.route, t.network, t.date].join(' · '))
      .join('\n')
  void fetch('/api/v1/wallets', { referrerPolicy: 'no-referrer' })
    .then(async res => {
      if (!res.ok) return
      const list = await res.json()
      if (!Array.isArray(list)) return
      const items = document.getElementById('rankings')!
      for (const entry of list.slice(0, 3)) {
        if (
          !/^[a-z0-9_-]+$/i.test(entry.slug) ||
          !Number.isFinite(entry.rating) ||
          !Number.isSafeInteger(entry.reviews)
        )
          continue
        const link = document.createElement('a'),
          item = document.createElement('li')
        link.href = 'https://bsvradar.com/apps/' + entry.slug
        link.rel = 'noopener noreferrer'
        link.target = '_blank'
        link.textContent = entry.name
        item.append(
          link,
          ' · ' + entry.rating.toFixed(2) + ' / 5 · ' + entry.reviews + (entry.reviews === 1 ? ' review' : ' reviews')
        )
        items.append(item)
      }
      if (items.childElementCount) document.getElementById('no-rankings')!.hidden = true
    })
    .catch(() => {})
}
