export const sats = (cents: number, rate: number) =>
  Number((BigInt(cents) * 100000000n + BigInt(rate) - 1n) / BigInt(rate))
