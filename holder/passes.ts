// A pass issuer receives only the public reference after a customer opts in.
// Signing keys and device registrations belong in that provider's deployment.
export function passLinks(reference: string) {
  const links: HTMLAnchorElement[] = []
  for (const name of ['Apple Wallet', 'Google Wallet']) {
    const endpoint = document.querySelector<HTMLMetaElement>(
      'meta[name="' + (name === 'Apple Wallet' ? 'mt-apple' : 'mt-google') + '"]'
    )?.content
    if (!endpoint) continue
    try {
      const url = new URL(endpoint)
      if (url.protocol !== 'https:' || url.username || url.password) continue
      url.searchParams.set('card', reference)
      const link = document.createElement('a')
      link.href = url.href
      link.rel = 'noopener noreferrer'
      link.textContent = 'Add to ' + name
      links.push(link)
    } catch {
      /* Hide unconfigured providers. */
    }
  }
  return links
}
