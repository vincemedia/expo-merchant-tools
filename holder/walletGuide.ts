import { listings } from '../src/pos/walletListings'
import { instructions, trialLabel, type Trial } from '../src/pos/compatibility'
export function showGuide(network: string | null) {
  document.getElementById('guide')!.hidden = false
  if (network === 'testnet') {
    document.getElementById('buy')!.hidden = true
    document.getElementById('network')!.textContent = 'Testnet · test coins only'
  }
  void fetch('/api/v1/wallet-tests', { referrerPolicy: 'no-referrer' })
    .then(async res => {
      if (!res.ok) return
      const trials: Omit<Trial, 'sale'>[] = await res.json()
      const tested = trials.filter(t => !network || network === (t.network === 'main' ? 'mainnet' : 'testnet'))
      if (tested.length) {
        document.getElementById('trials')!.textContent = tested
          .map(t => 'Checkout verified here · ' + trialLabel(t) + '\n' + instructions(t.wallet, t.route))
          .join('\n\n')
        document.getElementById('trials')!.parentElement!.setAttribute('open', '')
      }
    })
    .catch(() => {})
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
