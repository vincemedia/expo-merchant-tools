// The toolbox screens the app mounts take the app's look: grouped sections on the canvas with
// secondary-colour Nunito headers, and rows that draw lucide icons in Nunito. The app used to patch
// this in; toolbox 0.26.0 ships it. These read the toolbox files as text, so a later toolbox bump
// that drops the restyle fails here and not only on a phone.
import fs from 'fs'
import path from 'path'

const read = (rel: string) =>
  fs.readFileSync(path.join(__dirname, '../node_modules/@bsv/expo-wallet-toolbox', rel), 'utf8')

describe('the toolbox restyle', () => {
  test('GroupedSection takes card={false} and draws Nunito headers in the secondary colour', () => {
    const src = read('ui/components/ui/GroupedList.tsx')
    expect(src).toContain('card?: boolean')
    expect(src).toContain('card = true')
    expect(src).toContain('colors.textSecondary')
    expect(src).not.toContain('colors.textTertiary')
    expect(src).toContain("fontFamily: 'Nunito'")
  })

  test('ListRow draws lucide icons in Nunito', () => {
    const src = read('ui/components/ui/ListRow.tsx')
    expect(src).toContain("from 'lucide-react-native'")
    expect(src).toContain("fontFamily: 'Nunito'")
  })
})
