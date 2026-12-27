import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { LineEditor } from '../src/pos/LineEditor'
import { menu, type Item } from '../src/pos/store'

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))

const item: Item = {
  ...menu[0],
  groups: [
    {
      name: 'Flavours',
      required: false,
      multi: true,
      choices: [
        { name: 'Vanilla', price: 30, preset: true },
        { name: 'Honey', price: 20 }
      ]
    },
    {
      name: 'Size',
      required: true,
      multi: false,
      choices: [
        { name: 'Small', price: 0 },
        { name: 'Large', price: 100 }
      ]
    },
    {
      name: 'Milk',
      required: true,
      multi: false,
      choices: [
        { name: 'Oat', price: 50 },
        { name: 'Dairy', price: 0 }
      ]
    }
  ]
}
function editor(editing = false) {
  const save = jest.fn()
  const line = {
    id: item.id,
    name: item.name,
    price: item.price,
    qty: editing ? 3 : 1,
    options: editing
      ? [
          { name: 'Small', price: 0 },
          { name: 'Dairy', price: 0 }
        ]
      : undefined
  }
  const screen = render(
    <LineEditor item={item} currency="EUR" line={line} editing={editing} close={jest.fn()} onSave={save} error="" />
  )
  const button = (name: string | RegExp) => screen.getByRole('button', { name })
  return { button, save, screen, press: (name: string | RegExp) => fireEvent.press(button(name)) }
}

test('required groups advance in order, presets and multi choices affect the displayed unit price', () => {
  const { button, press, save } = editor()
  expect(button('Choose Size')).toBeDisabled()
  press(/Large.*1.00/)
  expect(button('Choose Milk')).toBeDisabled()
  press('Dairy')
  press('Flavours · Vanilla')
  press(/Honey.*0.20/)
  press('Add to basket · €5.00')
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      price: 500,
      qty: 1,
      options: [
        { name: 'Vanilla', price: 30 },
        { name: 'Honey', price: 20 },
        { name: 'Large', price: 100 },
        { name: 'Dairy', price: 0 }
      ]
    }),
    'replace'
  )
})

test('change milk on one of three coffees without changing the others', () => {
  const { press, save, screen } = editor(true)
  press('Just one')
  press('Milk · Dairy')
  press(/Oat.*0.50/)
  fireEvent.changeText(screen.getByLabelText('Item note'), 'Extra hot')
  fireEvent.changeText(screen.getByLabelText('Discount per item'), '0.25')
  press('Save changes · €3.75')
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ price: 375, unitDiscount: 25, itemNote: 'Extra hot', qty: 1 }),
    'split'
  )
})
