import { BRIEF_LAST, briefing, type KeyKind } from '../src/backup/briefing'

const kinds: KeyKind[] = ['phrase', 'slices']

const lostCard = (kind: KeyKind) => {
  const card = briefing(kind).find(c => c.title === 'Don’t lose it')
  if (!card) throw new Error('Don’t lose it card not found')
  return card
}

describe('backup briefing', () => {
  it.each(kinds)('the Don’t lose it card warns about a Face ID or fingerprint change (%s)', kind => {
    const { body } = lostCard(kind)
    expect(body).toContain('Face ID or fingerprint')
    expect(body).toContain('removes the wallet key')
  })

  it('phrase: ends "Then only your recovery phrase brings the wallet back."', () => {
    expect(lostCard('phrase').body.endsWith('Then only your recovery phrase brings the wallet back.')).toBe(true)
  })

  it('slices: ends "Then only your key slices bring the wallet back."', () => {
    expect(lostCard('slices').body.endsWith('Then only your key slices bring the wallet back.')).toBe(true)
  })

  it('BRIEF_LAST is still 6', () => {
    expect(BRIEF_LAST).toBe(6)
    expect(briefing('phrase')).toHaveLength(7)
    expect(briefing('slices')).toHaveLength(7)
  })

  it.each(kinds)('every card has a title, body and button (%s)', kind => {
    for (const card of briefing(kind)) {
      expect(card.title.length).toBeGreaterThan(0)
      expect(card.body.length).toBeGreaterThan(0)
      expect(card.button.length).toBeGreaterThan(0)
    }
  })
})
