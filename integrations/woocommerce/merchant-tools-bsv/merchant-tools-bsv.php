<?php
/**
 * Plugin Name: Merchant Tools BSV for WooCommerce
 * Description: Verified hosted Bitcoin SV checkout. Adapted from BSVanon SendBSV 6.1.1.
 * Version: 1.0.0
 * License: GPL-2.0-or-later
 * Requires PHP: 8.1
 * Requires Plugins: woocommerce
 */
// Exit if accessed directly
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


// Declare WooCommerce feature compatibilities - MUST be called inside before_woocommerce_init hook
add_action(
	'before_woocommerce_init',
	function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', __FILE__, true );
		}
	}
);

require_once __DIR__ . '/checkout.php';

add_action('plugins_loaded', static function () {
    if (!class_exists('WC_Payment_Gateway')) return;
    final class MTBSV_Gateway extends WC_Payment_Gateway {
        public function __construct() {
            $this->id = 'mt_bsv';
            $this->method_title = 'Merchant Tools · BSV';
            $this->method_description = 'Configure the hosted service and location credentials in wp-config.php before enabling.';
            $this->supports = ['products'];
            $this->form_fields = [
                'enabled' => ['title' => 'Enable hosted checkout', 'type' => 'checkbox', 'default' => 'no'],
                'title' => ['title' => 'Title', 'type' => 'text', 'default' => 'Pay with BSV'],
                'description' => ['title' => 'Description', 'type' => 'text', 'default' => 'Review the amount and approve it in your Bitcoin SV wallet.']
            ];
            $this->init_settings();
            foreach (array_keys($this->form_fields) as $key) $this->$key = $this->get_option($key);
            add_action('woocommerce_update_options_payment_gateways_' . $this->id, [$this, 'process_admin_options']);
        }

        public function is_available() {
            return mtbsv_configured() && parent::is_available() &&
                in_array(get_woocommerce_currency(), ['EUR','USD','GBP','CHF','CAD','AUD'], true);
        }

        public function process_payment($order_id) {
            try {
                $order = wc_get_order($order_id);
                if (!$order || !$order->needs_payment() || !mtbsv_configured()) throw new RuntimeException();
                $terms = mtbsv_terms($order);
                $return = $this->get_return_url($order);
                $reply = mtbsv_request('checkouts', $terms + ['successUrl' => $return, 'cancelUrl' => $order->get_checkout_payment_url()]);
                $p = $reply['payment'] ?? [];
                $url = $reply['url'] ?? '';
                if (!mtbsv_matches($p, $terms) || !in_array($p['status'], ['pending','accepted'], true) ||
                    !preg_match('~^' . preg_quote(MTBSV_URL, '~') . '/pay\.html#' . preg_quote($p['id'], '~') . '\.[a-f0-9]{64}$~D', $url))
                    throw new RuntimeException();
                $saved = $order->get_meta('_mtbsv_payment');
                if ($saved && $saved !== $p['id']) throw new RuntimeException();
                $order->update_meta_data('_mtbsv_payment', $p['id']);
                $order->save();
                return ['result' => 'success', 'redirect' => $url];
            } catch (Throwable $e) {
                wc_add_notice('Check this order with the shop before retrying payment.', 'error');
                return ['result' => 'failure'];
            }
        }
    }
    add_filter('woocommerce_payment_gateways', static fn($list) => array_merge($list, [MTBSV_Gateway::class]));
}, 20);

add_action('woocommerce_blocks_loaded', static function () {
    if (!class_exists(Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType::class)) return;
    require_once __DIR__ . '/blocks.php';
    add_action('woocommerce_blocks_payment_method_type_registration', static function ($registry) {
        $registry->register(new MTBSV_Blocks());
    });
});

add_action('rest_api_init', static function () {
    register_rest_route('merchant-tools/v1', '/payment', [
        'methods' => 'POST',
        'permission_callback' => static fn($r) => mtbsv_signature($r->get_body(), $r->get_header('x-mt-time'), $r->get_header('x-mt-signature')),
        'callback' => 'mtbsv_event'
    ]);
});

add_action('woocommerce_order_status_cancelled', static function ($id) {
    $order = wc_get_order($id);
    if (!$order || $order->get_payment_method() !== 'mt_bsv') return;
    $payment = $order->get_meta('_mtbsv_payment');
    if (!preg_match('/^[0-9a-f-]{36}$/D', $payment)) return;
    try {
        mtbsv_request('payments/' . $payment . '/cancel', []);
    } catch (Throwable $e) {
        $order->add_order_note('Check BSV payment manually. Cancellation was not confirmed.');
    }
});
