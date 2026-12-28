import { listings } from '../src/pos/walletListings'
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
  void listings('')
    .then(list => {
      const items = document.getElementById('rankings')!
      for (const entry of list) {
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
