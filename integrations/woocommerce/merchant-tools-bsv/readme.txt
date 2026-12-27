=== Merchant Tools BSV for WooCommerce ===
License: GPL-2.0-or-later
Requires PHP: 8.1
Requires Plugins: woocommerce

Adapted from BSVanon SendBSV BSV Payments for WooCommerce 6.1.1
https://github.com/BSVanon/bsv-woocommerce-gateway/tree/46cf5d3f1035fa7c1f550458ffef5e966ca16454
Changes by Merchant Tools contributors. Retains the Blocks bridge and asset registration,
with a separate gateway ID, hosted BRC-29 checkout and signed webhook processing.
No address derivation, direct broadcasting, wallet key or imported legacy payment state.
See docs/woocommerce.md in the Merchant Tools repository for configuration.
