// What a payment that didn't go through says (src/pay/failureCopy.ts): the
// core hands over one sentence for the cause, and these are the words that
// replace it — short, and never claiming more about the money than the cause
// itself guarantees.
import { failureCause, failureCopy, nearbyCause } from '../src/pay/failureCopy'

/** @bsv/sdk's own WERR_INSUFFICIENT_FUNDS message, verbatim: the sentence that started this. */
const SDK_FUNDS =
  'Insufficient funds in the available inputs to cover the cost of the required outputs and the transaction fee (1420 more satoshis are needed, for a total of 102420), plus whatever would be required in order to pay the fee to unlock and spend the outputs used to provide the additional satoshis.'

describe('a short balance', () => {
  it('reads the shortfall out of the core’s sentence and says it in BSV', () => {
    const { title, body } = failureCopy(SDK_FUNDS)
    expect(title).toBe('Not enough BSV')
    expect(body).toContain('0.0000142 BSV')
    expect(body).toContain('Nothing left your wallet')
  })

  it('is still three words long when there is no figure in it', () => {
    const { title, body } = failureCopy('Insufficient funds in the available inputs.')
    expect(title).toBe('Not enough BSV')
    expect(body).toBe('Your BSV balance doesn’t cover this payment and its fee. Nothing left your wallet.')
  })

  it('names the token being sent, and leaves BSV’s satoshi figures out of it', () => {
    const { title, body } = failureCopy(SDK_FUNDS, { asset: 'USDX' })
    expect(title).toBe('Not enough USDX')
    expect(body).not.toMatch(/BSV|satoshi/)
  })

  it('keeps nothing of the seventy-word original', () => {
    expect(failureCopy(SDK_FUNDS).body.length).toBeLessThan(90)
  })
})

describe('the causes with words of their own', () => {
  it('Local Network access, which is a trip to Settings', () => {
    const { title, body } = failureCopy('Local Network access is off. Enable it in Settings to pay nearby devices.')
    expect(title).toBe('Local Network is off')
    expect(body).toContain('Nothing left your wallet')
  })

  it('a wallet on another network, where the core’s own first sentence names it', () => {
    const { title, body } = failureCopy(
      'This code is for a wallet on testnet. Your wallet is on mainnet, so this payment cannot go through. Switch networks, or ask them to.'
    )
    expect(title).toBe('Different network')
    expect(body).toBe('This code is for a wallet on testnet.')
  })

  it('a payment they refused', () => {
    const { title, body } = failureCopy('The recipient didn’t accept this payment — it doesn’t match their request. Scan their code again.')
    expect(title).toBe('They didn’t accept it')
    expect(body).toBe('The recipient didn’t accept this payment — it doesn’t match their request.')
  })

  it('a payment in hand that isn’t saved: never "nothing was sent", because something was', () => {
    const { title, body } = failureCopy('The recipient couldn’t save the payment. Nothing was sent — try again.')
    expect(title).toBe('Not saved yet')
    expect(body).not.toMatch(/Nothing left your wallet/)
    expect(body).toContain('before handing anything over')
  })

  it('a payment the other phone couldn’t verify: says whose phone, and what to do with it', () => {
    const { title, body } = failureCopy(
      'Their device needs internet to verify your payment, so nothing was sent. Once they are online, scan their code again.'
    )
    expect(title).toBe('They couldn’t verify it')
    // its own words, not the core's sentence cut off before the actionable half
    expect(body).toContain('Once they’re online, scan their code again')
    expect(body).toContain('Nothing left your wallet')
  })

  it('the same cause written the old way still lands on it, for a peer on an earlier build', () => {
    expect(
      failureCopy('This device couldn’t check the payment against the blockchain, so it wasn’t accepted. Connect to the internet briefly.').title
    ).toBe('They couldn’t verify it')
  })
})

describe('a cause with no words of its own', () => {
  it('keeps the core’s first sentence rather than guessing', () => {
    const { title, body } = failureCopy('createAction failed in storage. The action was not signed.')
    expect(title).toBe('Payment failed')
    expect(body).toBe('createAction failed in storage.')
  })

  it('claims nothing about the money', () => {
    expect(failureCopy('ERR_INTERNAL: something gave way.').body).not.toMatch(/Nothing left your wallet/)
  })

  it('caps a sentence that never ends', () => {
    const long = 'A'.repeat(40) + ' ' + 'b'.repeat(200)
    expect(failureCopy(long).body.length).toBeLessThanOrEqual(151)
    expect(failureCopy(long).body.endsWith('…')).toBe(true)
  })

  it('has something to say for an empty cause', () => {
    expect(failureCopy('').body).toBeTruthy()
    expect(failureCause('')).toBe('unknown')
  })
})

describe('the cause behind the sentence', () => {
  it('reads a straight apostrophe as well as the core’s curly one', () => {
    expect(failureCause('The recipient couldn’t save the payment.')).toBe('unsaved')
    expect(failureCause("The recipient couldn't save the payment.")).toBe('unsaved')
  })

  it('names each one it knows', () => {
    expect(failureCause(SDK_FUNDS)).toBe('funds')
    expect(failureCause('Local Network access is off.')).toBe('network-permission')
    expect(failureCause('This code is for a wallet on testnet.')).toBe('wrong-network')
    expect(failureCause('That request has already been paid. Nothing was sent.')).toBe('declined')
    expect(failureCause('This payment’s data is too large to hand over with QR codes.')).toBe('too-large')
  })
})

describe('a cause the caller already knows', () => {
  it('wins over the words of the sentence', () => {
    expect(failureCopy(SDK_FUNDS, { cause: 'too-large' }).title).toBe('Too big for a code')
    expect(failureCopy('Nicht genug Guthaben.', { cause: 'funds' }).title).toBe('Not enough BSV')
  })

  it('still reads the shortfall figure out of the sentence', () => {
    expect(failureCopy(SDK_FUNDS, { cause: 'funds' }).body).toContain('0.0000142 BSV')
  })

  it('maps each toolbox code to its own cause', () => {
    expect(nearbyCause('insufficient-funds')).toBe('funds')
    for (const c of ['network-permission', 'wrong-network', 'declined', 'unverified', 'unsaved', 'too-large', 'unknown'] as const)
      expect(nearbyCause(c)).toBe(c)
  })

  it('reads a code from a newer toolbox as unknown, and claims nothing about the money', () => {
    const cause = nearbyCause('something-new' as never)
    expect(cause).toBe('unknown')
    expect(failureCopy('It broke.', { cause }).body).not.toMatch(/Nothing left your wallet/)
  })
})
