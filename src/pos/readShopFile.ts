import { copy } from '../i18n/merchant'
import { check } from './store'

export async function readShopFile() {
  const { getDocumentAsync } = require('expo-document-picker') as typeof import('expo-document-picker')
  const choice = await getDocumentAsync({ copyToCacheDirectory: true })
  if (choice.canceled) return
  const { File } = require('expo-file-system') as typeof import('expo-file-system')
  const file = new File(choice.assets[0].uri)
  check(file.size <= 64000, copy('draftSize'))
  return file.text()
}
