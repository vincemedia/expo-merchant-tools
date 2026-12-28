import React from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { DraftPicker } from '../src/pos/DraftPicker'
import { ImportProducts } from '../src/pos/CatalogueEditor'
import { fresh } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: async () => ({ canceled: false, assets: [{ uri: 'shop.json' }] })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pos/protocol', () => ({ randomId: () => 'rose' }))
jest.mock('expo-file-system', () => ({
  File: class {
    size = 250
    text = async () =>
      JSON.stringify({
        version: 1,
        name: 'Harbour Flowers',
        currency: 'GBP',
        taxPercent: '10',
        included: false,
        footer: 'Thanks!',
        products: [{ name: 'Roses', category: 'Flowers', price: '12.50', stock: 9 }]
      })
  }
}))
it('requires separate confirmation for settings and owner product import', async () => {
  const apply = jest.fn(),
    submit = jest.fn()
  const picker = render(<DraftPicker apply={apply} />)
  fireEvent.press(picker.getByText('Open a shop draft'))
  await picker.findByText(/Harbour Flowers/)
  expect(apply).not.toHaveBeenCalled()
  fireEvent.press(picker.getByText('Keep my current details'))
  expect(apply).not.toHaveBeenCalled()
  fireEvent.press(picker.getByText('Open a shop draft'))
  fireEvent.press(await picker.findByText('Fill in my shop details'))
  expect(apply).toHaveBeenCalledWith({
    name: 'Harbour Flowers',
    currency: 'GBP',
    tax: 1000,
    included: false,
    footer: 'Thanks!'
  })
  picker.unmount()
  const till = { s: fresh(apply.mock.calls[0][0]), run: (f: () => void) => f(), submit } as unknown as Till
  const stock = render(<ImportProducts t={till} />)
  fireEvent.press(stock.getByText('Import CSV or shop draft'))
  await stock.findByText(/Roses/)
  expect(submit).not.toHaveBeenCalled()
  fireEvent.press(stock.getByText(/Add 1 product/))
  await waitFor(() =>
    expect(submit).toHaveBeenCalledWith({
      type: 'import',
      items: [{ name: 'Roses', id: 'rose', category: 'Flowers', stock: 9, price: 1250, barcode: '' }]
    })
  )
})
