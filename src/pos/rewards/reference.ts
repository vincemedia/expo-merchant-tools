export function cardReference(value: string) {
  const match = /^mt-card:(main|test):([a-f0-9]{32}):([a-f0-9]{64})\.(0|[1-9]\d{0,7})$/.exec(value.trim())
  if (!match) throw Error('Use the complete card code from your wallet.')
  const [, network, serial, id, n] = match
  return { network: network === 'main' ? ('main' as const) : ('test' as const), serial, id, index: Number(n) }
}
