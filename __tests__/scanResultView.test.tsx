import React from 'react'
import { Linking } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import type { ScanView } from '../src/vault/scanView'

jest.mock('lucide-react-native', () => ({ CircleAlert: () => null }))
jest.mock('../src/theme', () => ({ font: () => ({}), usePalette: () => new Proxy({}, { get: () => '#000000' }) }))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: require('react-native').Text }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: require('react-native').TextInput }))
jest.mock('../src/ui/GlassButton', () => {
  const { Pressable, Text } = require('react-native')
  return {
    GlassButton: ({ label, onPress }: { label: string; onPress: () => void }) => (
      <Pressable accessibilityRole="button" onPress={onPress}>
        <Text>{label}</Text>
      </Pressable>
    )
  }
})

// eslint-disable-next-line import/first
import { ScanResultView } from '../src/vault/ScanResultView'

const view = (over: Partial<ScanView> = {}): ScanView => ({
  kind: 'none',
  title: 'No vault found',
  body: 'The blockchain shows no vault deposits for this wallet.',
  incomplete: false,
  places: 0,
  incompleteLine: null,
  notes: [],
  groups: [],
  groupsHeading: null,
  canScanAgain: false,
  offerTxidRestore: false,
  markerAddresses: [],
  ...over
})

describe('ScanResultView', () => {
  test('a complete scan has no Scan again button', () => {
    render(<ScanResultView view={view()} scanning={false} onScanAgain={jest.fn()} />)
    expect(screen.getByText('No vault found')).toBeTruthy()
    expect(screen.queryByText('Scan again')).toBeNull()
  })

  test('an incomplete scan shows the count and a working Scan again', () => {
    const onScanAgain = jest.fn()
    render(
      <ScanResultView
        view={view({
          kind: 'incomplete',
          title: 'Couldn’t check 3 places on the blockchain',
          incomplete: true,
          places: 3,
          canScanAgain: true
        })}
        scanning={false}
        onScanAgain={onScanAgain}
      />
    )
    expect(screen.getByText('Couldn’t check 3 places on the blockchain')).toBeTruthy()
    expect(screen.queryByText('No vault found')).toBeNull()
    fireEvent.press(screen.getByText('Scan again'))
    expect(onScanAgain).toHaveBeenCalled()
  })

  test('lists set-apart vaults and runs the group action with the group', () => {
    const onPress = jest.fn()
    const group = {
      id: 'a:1',
      vaultId: 'a',
      created: '14 Nov 2026',
      satoshis: 150_000,
      amount: '0.0015 BSV',
      deposits: 2,
      keyNames: ['Key 1', 'Key 2']
    }
    render(
      <ScanResultView
        view={view({
          kind: 'conflict',
          title: 'More than one vault fits this wallet',
          groups: [group],
          groupsHeading: 'Vaults that fit this wallet'
        })}
        scanning={false}
        onScanAgain={jest.fn()}
        groupAction={{ label: 'Use this one', onPress }}
      />
    )
    expect(screen.getByText('Vaults that fit this wallet')).toBeTruthy()
    expect(screen.getByText('0.0015 BSV')).toBeTruthy()
    expect(screen.getByText('2 deposits, made 14 Nov 2026')).toBeTruthy()
    expect(screen.getByText('Keys: Key 1, Key 2')).toBeTruthy()
    fireEvent.press(screen.getByText('Use this one'))
    expect(onPress).toHaveBeenCalledWith(group)
  })

  test('the transaction-ID field shows only when an address was unknown, and sends its text', () => {
    const onRestoreTxids = jest.fn()
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined)
    const { rerender } = render(
      <ScanResultView view={view()} scanning={false} onScanAgain={jest.fn()} onRestoreTxids={onRestoreTxids} />
    )
    expect(screen.queryByLabelText('Transaction IDs')).toBeNull()
    rerender(
      <ScanResultView
        view={view({
          kind: 'incomplete',
          offerTxidRestore: true,
          canScanAgain: true,
          markerAddresses: ['1BoatSLRHtKNngkdXEeobR76b53LETtpyT']
        })}
        scanning={false}
        onScanAgain={jest.fn()}
        onRestoreTxids={onRestoreTxids}
        txidError="1 of those is not a transaction ID. An ID has 64 letters and numbers."
      />
    )
    expect(screen.getByText('1 of those is not a transaction ID. An ID has 64 letters and numbers.')).toBeTruthy()
    fireEvent.press(screen.getByText('1BoatSLRHtKNngkdXEeobR76b53LETtpyT'))
    expect(open).toHaveBeenCalledWith('https://whatsonchain.com/address/1BoatSLRHtKNngkdXEeobR76b53LETtpyT')
    fireEvent.changeText(screen.getByLabelText('Transaction IDs'), 'abc')
    fireEvent.press(screen.getByText('Restore from these IDs'))
    expect(onRestoreTxids).toHaveBeenCalledWith('abc')
  })

  describe('restore with a key', () => {
    test('shows for a vault that needs a key and calls the handler', () => {
      const onRestoreWithKey = jest.fn()
      render(
        <ScanResultView
          view={view({ kind: 'needs-key', title: 'Vault found', body: 'Tap one of its keys to restore it.' })}
          scanning={false}
          onScanAgain={jest.fn()}
          onRestoreWithKey={onRestoreWithKey}
        />
      )
      fireEvent.press(screen.getByText('Restore with a key'))
      expect(onRestoreWithKey).toHaveBeenCalledTimes(1)
    })

    test('shows for a conflict, not for none or incomplete', () => {
      const props = { scanning: false, onScanAgain: jest.fn(), onRestoreWithKey: jest.fn() }
      const { rerender } = render(<ScanResultView view={view({ kind: 'conflict' })} {...props} />)
      expect(screen.getByText('Restore with a key')).toBeTruthy()
      rerender(<ScanResultView view={view()} {...props} />)
      expect(screen.queryByText('Restore with a key')).toBeNull()
      rerender(<ScanResultView view={view({ kind: 'incomplete', canScanAgain: true })} {...props} />)
      expect(screen.queryByText('Restore with a key')).toBeNull()
    })

    test('with no transaction-ID field the busy-address case offers the key restore instead', () => {
      const busy = view({ kind: 'incomplete', offerTxidRestore: true, canScanAgain: true })
      const props = { scanning: false, onScanAgain: jest.fn(), onRestoreWithKey: jest.fn() }
      const { rerender } = render(<ScanResultView view={busy} {...props} />)
      expect(screen.getByText('Restore with a key')).toBeTruthy()
      expect(screen.queryByLabelText('Transaction IDs')).toBeNull()
      rerender(<ScanResultView view={busy} {...props} onRestoreTxids={jest.fn()} />)
      expect(screen.getByLabelText('Transaction IDs')).toBeTruthy()
      expect(screen.queryByText('Restore with a key')).toBeNull()
    })

    test('without the prop nothing new shows', () => {
      const props = { scanning: false, onScanAgain: jest.fn() }
      const { rerender } = render(<ScanResultView view={view({ kind: 'needs-key' })} {...props} />)
      expect(screen.queryByText('Restore with a key')).toBeNull()
      rerender(<ScanResultView view={view({ kind: 'conflict' })} {...props} />)
      expect(screen.queryByText('Restore with a key')).toBeNull()
    })
  })
})
