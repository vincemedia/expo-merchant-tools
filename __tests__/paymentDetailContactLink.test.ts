// On a payment's own page, the face and the name are the person.
//
// The handle in the From row has always opened that person's page. The
// portrait above it and the name beside it — the two things anyone would
// reach for first — did nothing. They open the same page now, and only when
// there is a page to open: a counterparty this wallet has not saved has no
// contact to show, and a tap that silently does nothing is worse than a face
// that was never offering one.
import fs from 'fs'
import path from 'path'
import { inlineEnglish } from './support/inlineEnglish'

const screen = inlineEnglish(fs.readFileSync(path.join(__dirname, '..', 'wallet-routes/activity/[id].tsx'), 'utf8'))
/** the block that draws the portrait, the title and the date */
const who = /<Animated\.View style=\{\[styles\.who[\s\S]*?<\/Animated\.View>/.exec(screen)?.[0] ?? ''

describe('the face and the name open the contact', () => {
  it('wraps both of them in one target', () => {
    expect(who).toContain('<Pressable')
    expect(who).toContain('<Face ')
    expect(who).toContain('styles.title')
  })

  it('goes to that contact’s own page, the same route the From row uses', () => {
    expect(who).toContain("pathname: '/contacts/[key]'")
    expect(who).toContain('key: contact.identityKey')
  })

  it('is inert for somebody who is not a contact', () => {
    expect(who).toContain('disabled={!contact}')
    // no role and no label either, so a screen reader is not offered a link
    // to a page that does not exist
    expect(who).toContain("accessibilityRole={contact ? 'link' : undefined}")
  })

  it('leaves the date out of the target', () => {
    const tap = /<Pressable[\s\S]*?<\/Pressable>/.exec(who)?.[0] ?? ''
    expect(tap).not.toContain('whenLabel')
    expect(who).toContain('whenLabel')
  })

  it('keeps the block’s own alignment, so wrapping them moved nothing', () => {
    const whoStyle = /\n {2}who: \{[^}]*\}/.exec(screen)?.[0] ?? ''
    const tapStyle = /\n {2}whoTap: \{[^}]*\}/.exec(screen)?.[0] ?? ''
    for (const rule of ["alignItems: 'flex-start'", 'gap: 4']) {
      expect(whoStyle).toContain(rule)
      expect(tapStyle).toContain(rule)
    }
  })
})

/**
 * The From row, for a sender nobody has saved.
 *
 * Where they are a contact the handle opens their page. Where they are not,
 * the same handle is the offer to make them one — rather than a name you can
 * read and not act on, with the only way in buried in the overflow menu.
 */
describe('an unsaved sender’s handle offers to save them', () => {
  const row = /\.\.\.\(senderHandle[\s\S]*?: \[\]\),/.exec(screen)?.[0] ?? ''

  it('is a button, not a label', () => {
    expect(row).toContain('<Pressable')
    expect(row).toMatch(/<Handle\s+handle=\{senderHandle\}/)
  })

  it('opens the very sheet the menu opens', () => {
    expect(row).toContain('onPress={startAdding}')
    // and that sheet exists on exactly the condition this row appears under
    expect(screen).toContain('{key && !contact && (')
  })

  it('says what the tap will do', () => {
    expect(row).toContain('Add {{handle}} to contacts')
    expect(row).toContain('handle: senderHandle')
  })

  it('is only ever a received payment, so the row is right to say From', () => {
    // senderLookupKey returns undefined unless tx.incoming
    const lookup = require('fs').readFileSync(
      require('path').join(__dirname, '..', 'src/activity/senderHandle.ts'),
      'utf8'
    )
    expect(lookup).toContain('if (!tx?.incoming')
  })
})

/**
 * The receipt is on the page, not only in the overflow menu.
 *
 * It is the thing people come back to a finished payment for, and a menu is
 * a poor place to keep the verb they came for. Both entry points call one
 * handler, so what the button does and what the menu does cannot drift.
 */
describe('the receipt has a button of its own', () => {
  it('sits at the foot of the page as a secondary action', () => {
    const cta = /<Animated\.View style=\{\[styles\.receipt[\s\S]*?<\/Animated\.View>/.exec(screen)?.[0] ?? ''
    expect(cta).toContain('variant="outline"')
    expect(cta).toContain('label="Download receipt (PDF)"')
    expect(cta).toContain('onPress={() => void downloadReceipt()}')
  })

  it('and stays in the menu too, on the same handler', () => {
    expect(screen).toContain("label: 'Download receipt (PDF)', run: () => void downloadReceipt()")
  })

  it('names itself the same way in both places', () => {
    expect(screen.match(/Download receipt \(PDF\)/g)).toHaveLength(2)
  })
})

/**
 * What the other side is called on this page.
 *
 * "Identity key" is the protocol's word and the wallet's; the row exists so
 * the value can be copied and checked, and the reader does not need the name
 * for the kind of thing it is. The code still says identityKey — the word
 * changed for the reader, not for the wallet.
 */
describe('the other side is an identifier, not an identity key', () => {
  const visible = screen.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')

  it('the row is labelled From identifier', () => {
    expect(visible).toContain("'From identifier'")
    expect(visible).toContain("'To identifier'")
  })

  it('and so is everything on that row', () => {
    expect(visible).toContain("'Identifier copied'")
    expect(visible).toContain("'Copy identifier'")
    expect(visible).toContain("'Identifier · {{key}}'")
  })

  it('says it nowhere on this page any more', () => {
    expect(visible).not.toMatch(/identity key/i)
  })

  it('but the code still calls the thing what the protocol calls it', () => {
    expect(screen).toContain("kind === 'identityKey'")
  })
})
