// Settings → Handles with paid handles on: a wallet that is not open says Paid
// or Free by its handle, and "Owned" no longer says bought handles are coming.
import React from 'react'
import { render } from '@testing-library/react-native'

const mockWallets = [
  { index: 0, active: true, name: 'Main', handle: 'rosa', look: null },
  { index: 1, active: false, name: 'Two', handle: 'rosb', look: null },
  { index: 2, active: false, name: 'Three', handle: 'swift-otter-42', look: null }
]
jest.mock('../src/home/useWalletList', () => ({ useWalletList: () => mockWallets }))
jest.mock('../src/ui/Handle', () => ({ useOwnDomains: () => [] }))
jest.mock('../src/contacts/handles', () => ({ handleLabel: (h: string) => `@${h}` }))
jest.mock('../src/handles/useHandleStatus', () => ({ useHandleStatus: () => ({ status: null, phase: 'none' }) }))
jest.mock('../src/handles/status', () => ({ pillFor: () => 'Renews' }))
jest.mock('../src/handles/generator', () => ({ isGeneratedPattern: (n: string) => n.includes('-') }))
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Avatar', () => ({ Avatar: () => null }))
jest.mock('../src/ui/ColumnEdges', () => ({ ColumnEdges: () => null }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
jest.mock('../src/ui/ViewInfo', () => ({ ViewInfo: () => null }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))

import { HandlesBody } from '../wallet-routes/handles'

describe('Settings → Handles', () => {
  it('labels a closed wallet by its handle, and drops the "later update" copy', () => {
    const { getAllByText, queryByText } = render(<HandlesBody />)
    expect(getAllByText('Renews')).toHaveLength(1) // the open wallet
    expect(getAllByText('Paid')).toHaveLength(1) // rosb, in a wallet that is not open
    expect(getAllByText('Free')).toHaveLength(1) // the generated handle
    expect(queryByText('No bought handles')).toBeNull()
    expect(queryByText(/later update/)).toBeNull()
  })
})
