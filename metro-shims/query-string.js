// Expo Router 57 imports named functions from query-string 7. The maintained
// ESM package exports the same operations on a single default object.
import queryString from 'query-string'

export const { parse, stringify } = queryString
