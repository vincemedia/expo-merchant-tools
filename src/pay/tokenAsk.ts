// A pay link can ask for a stablecoin (BRC-125's asset=). When this wallet
// doesn't hold it, Pay falls back to BSV, and says so: the payer must never
// pay a different money than the one asked for without a word (the existing
// app's "pay_asset_link_not_held").

/**
 * Whether the coin a link asks for is one this wallet doesn't hold.
 * `balances` null is "not known yet", never "holds nothing": nothing is said
 * until it is known, unless the wallet is built and has no stablecoins at all.
 */
export function tokenNotHeld(
  assetId: string | undefined,
  held: { balances: { asset: { assetId: string } }[] | null; available: boolean; walletBuilt: boolean }
): boolean {
  const id = assetId?.toLowerCase()
  if (!id) return false
  if (held.walletBuilt && !held.available) return true
  return held.balances !== null && !held.balances.some(b => b.asset.assetId.toLowerCase() === id)
}
