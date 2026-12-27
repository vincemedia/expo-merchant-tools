<?php
// Adapted from BSVanon 6.1.1 under GPL-2.0-or-later. See readme.txt.

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
/**
 * WooCommerce Blocks Integration for Bitcoin SV Payment Gateway
 *
 * @package Bitcoin-SV-Payments-for-WooCommerce
 * @since 5.1.0
 */

use Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType;

/**
 * BSV payment method integration for WooCommerce Blocks
 */
final class MTBSV_Blocks extends AbstractPaymentMethodType {
	/**
	 * Payment method name/id/slug.
	 *
	 * @var string
	 */
	protected $name = 'mt_bsv';

	/**
	 * Initializes the payment method type.
	 */
	public function initialize() {
		$this->settings = get_option( 'woocommerce_mt_bsv_settings', array() );
	}

	/**
	 * Returns if this payment method should be active. If false, the scripts will not be enqueued.
	 *
	 * @return boolean
	 */
	public function is_active() {
		$payment_gateways = WC()->payment_gateways->payment_gateways();
		return isset( $payment_gateways['mt_bsv'] ) && $payment_gateways['mt_bsv']->is_available();
	}

	/**
	 * Returns an array of scripts/handles to be registered for this payment method.
	 *
	 * @return array
	 */
	public function get_payment_method_script_handles() {
		$script_path       = '/assets/js/blocks/bsv-payment-method.js';
		$script_url        = plugins_url( $script_path, __FILE__ );
		$script_asset_path = __DIR__ . '/assets/js/blocks/bsv-payment-method.asset.php';

		$script_asset = file_exists( $script_asset_path )
			? require $script_asset_path
			: array(
				'dependencies' => array(),
				'version'      => '1.0.0',
			);

		// Use filemtime for cache busting
		$script_file_path = __DIR__ . $script_path;
		$script_version   = $script_asset['version'];
		if ( file_exists( $script_file_path ) ) {
			$script_version .= '.' . filemtime( $script_file_path );
		}

		wp_register_script(
			'mt-bsv-blocks',
			$script_url,
			$script_asset['dependencies'],
			$script_version,
			true
		);

		return array( 'mt-bsv-blocks' );
	}

	/**
	 * Returns an array of key=>value pairs of data made available to the payment methods script.
	 *
	 * @return array
	 */
	public function get_payment_method_data() {
		$payment_gateways = WC()->payment_gateways->payment_gateways();
		$gateway          = $payment_gateways['mt_bsv'] ?? null;

		if ( ! $gateway ) {
			return array();
		}

		return array(
			'title'       => $gateway->get_option( 'title' ),
			'description' => $gateway->get_option( 'description' ),
			'supports'    => $gateway->supports,
		);
	}
}
