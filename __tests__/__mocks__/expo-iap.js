// expo-iap is a native module: in Jest the store is never reachable, so every
// call resolves to nothing and no products are on sale.
const noop = async () => null
const sub = () => ({ remove() {} })
module.exports = {
  initConnection: noop,
  endConnection: noop,
  fetchProducts: async () => [],
  requestPurchase: noop,
  finishTransaction: noop,
  restorePurchases: noop,
  getAvailablePurchases: async () => [],
  purchaseUpdatedListener: sub,
  purchaseErrorListener: sub,
  isUserCancelledError: () => false
}
