// A short ID printed on every page and label of one print, so slices of the same print can be told apart from
// slices of another. The toolbox makes it (generatePrintId: random, unrelated to the secret) and puts it INSIDE
// every slice string (attachPrintId: x.y.threshold.integrity.printId), so the restore flow can check it by itself.
// Old four-part slices, printed before this, carry no ID and still restore; they never mix with a five-part set.
export {
  PRINT_ID_ALPHABET,
  PRINT_ID_LENGTH,
  attachPrintId,
  generatePrintId,
  isPrintId
} from '@bsv/expo-wallet-toolbox/core/recovery/shares'

/** "K7Q3MF" -> "K7Q-3MF" */
export function formatPrintId(id: string): string {
  return `${id.slice(0, 3)}-${id.slice(3)}`
}
