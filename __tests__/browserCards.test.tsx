// The browser card — "Use this wallet in Safari" on iOS, "…in Chrome" on
// Android — in both stacks it appears in, and the tint that sets it apart
// from the cards it sits with.
import React from 'react'
import { render } from '@testing-library/react-native'
import { Platform } from 'react-native'
import { HomeCards } from '../src/home/HomeCards'
import { SmallCards } from '../src/home/SmallCards'
import { BROWSER } from '../src/art/BrowserArt'
import { TINTS } from '../src/ui/Backdrop'

// the real motion vocabulary, with the art asked to stand still: what is
// under test is which card is there and what it says, not how it moves
jest.mock('../src/ui/motion', () => ({ ...jest.requireActual('../src/ui/motion'), useReducedMotion: () => true }))

const noop = () => {}

const big = (showBrowser: boolean) =>
  render(
    <HomeCards
      showTour={false}
      showSeed={false}
      showSync={false}
      showBrowser={showBrowser}
      onTour={noop}
      onBackup={noop}
      onSync={noop}
      onSyncLater={noop}
      onBrowser={noop}
      onBrowserLater={noop}
    />
  )

const small = (showBrowser: boolean) =>
  render(
    <SmallCards
      showTour={false}
      showSeed={false}
      showSync={false}
      showBrowser={showBrowser}
      onTour={noop}
      onTourDismiss={noop}
      onBackup={noop}
      onSync={noop}
      onSyncDismiss={noop}
      onBrowser={noop}
      onBrowserDismiss={noop}
    />
  )

describe('the browser card', () => {
  test('names the browser this phone actually has', () => {
    // the card is useless if it sends an Android user to Safari
    expect(BROWSER).toBe(Platform.OS === 'ios' ? 'Safari' : 'Chrome')
    expect(big(true).getByText(`Use this wallet in ${BROWSER}`)).toBeTruthy()
    // the small card says it shorter, but it still has to name the browser
    expect(small(true).getByText(`Use in ${BROWSER}`)).toBeTruthy()
  })

  test('is in both stacks, and in neither once it is put away', () => {
    expect(big(false).queryByText(`Use this wallet in ${BROWSER}`)).toBeNull()
    expect(small(false).queryByText(`Use in ${BROWSER}`)).toBeNull()
  })

  test('offers a way in and a way out', () => {
    const { getByText } = big(true)
    expect(getByText(Platform.OS === 'ios' ? 'Show me how' : 'How it works')).toBeTruthy()
    // nothing can tick this card off for you, so it must be dismissible
    expect(getByText('Not now')).toBeTruthy()
    expect(small(true).getByLabelText(`Hide Use in ${BROWSER}`)).toBeTruthy()
  })

  test('wears a tint of its own, not one of the cards it sits with', () => {
    const { coral, ...others } = TINTS
    expect(coral).toBeDefined()
    for (const [name, colours] of Object.entries(others)) {
      expect(`${name}: ${colours.join()}`).not.toBe(`${name}: ${coral.join()}`)
      // the lead blob is what the eye reads as "the card's colour"
      expect(colours[0]).not.toBe(coral[0])
    }
  })
})
