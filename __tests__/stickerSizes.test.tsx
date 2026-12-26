// The Accepted Here sticker on every roll it is offered on: it draws, the
// right pieces are on it, and nothing is set at a size a thermal head cannot
// print. The sums behind it are in src/print/acceptedFit.ts; this is the
// check that the component actually uses them.
import React from 'react'
import { render } from '@testing-library/react-native'
import { LabelView } from '../src/print/LabelView'
import { LABEL, LABEL_SIZES, isTall } from '../src/print/labelPlan'
import { FEES_LINE, SCAN, acceptedColumn, feesSize, scaleOf } from '../src/print/acceptedFit'

jest.mock('react-native-svg', () => {
  const { View } = jest.requireActual('react-native')
  return { SvgXml: View }
})

const spec = { type: 'accepted' as const, qr: '<svg></svg>', handle: '@johngalt', shop: 'Galt’s Coffee' }

describe.each(LABEL_SIZES.map(s => [s.name, s] as const))('the sticker on %s', (_name, size) => {
  test('draws, with the instruction, the handle and the shop on it', () => {
    const { getByText, queryByText } = render(<LabelView spec={spec} width={300} size={size} />)
    expect(getByText(SCAN)).toBeTruthy()
    expect(getByText(spec.shop)).toBeTruthy()
    expect(getByText('@johngalt')).toBeTruthy()
    // the claims come off only where the column cannot hold them
    const room = isTall(size) || feesSize(acceptedColumn(size), scaleOf(size)) > 0
    expect(Boolean(queryByText(FEES_LINE))).toBe(room)
  })
})

test('a wallet with no handle gets the sticker without the line that types one', () => {
  const { queryByText } = render(<LabelView spec={{ type: 'accepted', qr: '<svg></svg>' }} width={300} size={LABEL} />)
  expect(queryByText('@johngalt')).toBeNull()
  expect(queryByText(FEES_LINE)).toBeTruthy()
})
