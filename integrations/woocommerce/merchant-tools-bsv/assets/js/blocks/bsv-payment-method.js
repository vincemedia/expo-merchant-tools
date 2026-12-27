;(() => {
  /**
   * Bitcoin SV Payment Method for WooCommerce Blocks
   *
   * @package Bitcoin-SV-Payments-for-WooCommerce
   * @since 5.1.0
   */

  const { registerPaymentMethod } = window.wc.wcBlocksRegistry
  const { getSetting } = window.wc.wcSettings
  const { decodeEntities } = window.wp.htmlEntities

  const settings = getSetting('mt_bsv_data', {})

  const defaultLabel = decodeEntities(settings.title) || 'Bitcoin SV Payment'
  const defaultDescription =
    decodeEntities(settings.description) || 'Please proceed to the next screen to see necessary payment details.'

  const { createElement } = window.wp.element
  const Content = () => createElement('p', null, defaultDescription)

  const BitcoinPaymentMethod = {
    name: 'mt_bsv',
    label: defaultLabel,
    content: createElement(Content, {}),
    edit: createElement(Content, {}),
    canMakePayment: () => true,
    ariaLabel: defaultLabel,
    supports: {
      features: settings.supports || ['products']
    }
  }

  registerPaymentMethod(BitcoinPaymentMethod)
})()
