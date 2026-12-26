// The allowance line in the permission sheet is one run of text: "Up to <amount> each month, until you remove it".
// A real device cannot be driven from here, so this proves the part that decides how it lays out: the amount is
// plain text inside the same <Text> (no nested View), so the line wraps as one sentence on any screen width.
import fs from 'fs'
import path from 'path'
import React from 'react'
import { Text } from 'react-native'
import { render } from '@testing-library/react-native'

jest.mock('@bsv/expo-wallet-toolbox', () => {
  const React = require('react')
  return {
    useWallet: () => ({ settings: { currency: 'BSV' } }),
    ExchangeRateContext: React.createContext({}),
    formatAmount: (n: number) => `${n} sats`
  }
})

import AmountDisplay from '@bsv/expo-wallet-toolbox/ui/components/wallet/AmountDisplay'

const root = path.join(__dirname, '../node_modules/@bsv/expo-wallet-toolbox')
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8')

describe('allowance line in the permission sheet', () => {
  it('the sheet puts both phrases and the amount in one Text', () => {
    expect(read('ui/components/ui/PermissionSheet.tsx')).toMatch(
      /\{t\('spending_up_to'\)\} <AmountDisplay>\{group\.spendingAuthorization\.amount\}<\/AmountDisplay> \{t\('spending_each_month'\)\}/
    )
  })

  it('renders as one sentence of plain text', () => {
    const en = read('core/i18n/translations.tsx')
    const upTo = /spending_up_to: '([^']+)'/.exec(en)?.[1]
    const eachMonth = /spending_each_month: '([^']+)'/.exec(en)?.[1]
    expect(upTo).toBe('Up to')
    expect(eachMonth).toBe('each month, until you remove it')

    const { toJSON, getByText } = render(
      <Text>
        {upTo} <AmountDisplay>{100000}</AmountDisplay> {eachMonth}
      </Text>
    )
    const tree = toJSON() as { type: string; children: unknown[] }
    expect(tree.type).toBe('Text')
    // every child is a string: AmountDisplay adds no View or other element in the middle of the line
    expect(tree.children.every(c => typeof c === 'string')).toBe(true)
    expect(getByText('Up to 100000 sats each month, until you remove it')).toBeTruthy()
  })
})
