<?php
defined('ABSPATH') || exit;

function mtbsv_configured() {
    return defined('MTBSV_URL') && preg_match('~^https://[a-z0-9.-]+$~D', MTBSV_URL) &&
        defined('MTBSV_TOKEN') && strlen(MTBSV_TOKEN) >= 32 &&
        defined('MTBSV_SECRET') && strlen(MTBSV_SECRET) >= 32 && MTBSV_SECRET !== MTBSV_TOKEN &&
        defined('MTBSV_LOCATION') && preg_match('/^[a-zA-Z0-9-]{1,80}$/D', MTBSV_LOCATION) &&
        defined('MTBSV_NETWORK') && in_array(MTBSV_NETWORK, ['test','main'], true);
}

function mtbsv_signature($body, $time, $mac) {
    return mtbsv_configured() && strlen($body) <= 150000 && is_string($time) && is_string($mac) &&
        preg_match('/^[0-9]{10}$/D', $time) && abs(time() - (int)$time) <= 300 &&
        hash_equals(hash_hmac('sha256', $time . '.' . $body, MTBSV_SECRET), $mac);
}

function mtbsv_terms($order) {
    $raw = (string)$order->get_total();
    if (!preg_match('/^([0-9]{1,7})(?:\.([0-9]{1,2})0*)?$/D', $raw, $m)) throw new RuntimeException();
    $amount = (int)$m[1] * 100 + (int)str_pad($m[2] ?? '', 2, '0');
    if ($amount < 1 || $amount > 100000000) throw new RuntimeException();
    return ['amount' => $amount, 'currency' => $order->get_currency(), 'locationId' => MTBSV_LOCATION,
        'externalOrderId' => 'wc-' . $order->get_id()];
}

function mtbsv_matches($p, $terms) {
    if (!is_array($p) || ($p['network'] ?? '') !== MTBSV_NETWORK || ($p['mode'] ?? '') !== 'hosted' ||
        !preg_match('/^[0-9a-f-]{36}$/D', $p['id'] ?? '')) return false;
    foreach ($terms as $key => $expected) if (($p[$key] ?? null) !== $expected) return false;
    return true;
}

function mtbsv_request($path, $data = null) {
    if (!mtbsv_configured()) throw new RuntimeException();
    $args = ['timeout' => 22, 'redirection' => 0, 'limit_response_size' => 150000,
        'headers' => ['Authorization' => 'Bearer ' . MTBSV_TOKEN, 'Content-Type' => 'application/json']];
    if ($data !== null) {
        $args['method'] = 'POST';
        $args['body'] = wp_json_encode((object)$data);
    }
    $r = wp_safe_remote_request(MTBSV_URL . '/api/v1/' . $path, $args);
    if (is_wp_error($r) || wp_remote_retrieve_response_code($r) !== 200) throw new RuntimeException();
    return json_decode(wp_remote_retrieve_body($r), true, 16, JSON_THROW_ON_ERROR);
}

function mtbsv_event($request) {
    $event = json_decode($request->get_body(), true);
    $p = $event['payment'] ?? [];
    if (($event['version'] ?? 0) !== 1) return new WP_Error('invalid', 'Invalid event', ['status'=>400]);
    if (($event['type'] ?? '') !== 'payment.accepted' || ($p['locationId'] ?? '') !== MTBSV_LOCATION ||
        !preg_match('/^wc-([1-9][0-9]*)$/D', $p['externalOrderId'] ?? '', $m)) return ['ignored'=>true];
    global $wpdb;
    // Serialize simultaneous retries without bypassing WooCommerce order storage.
    $lock = 'mtbsv-' . $m[1];
    if (!$wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, 2)', $lock))) return new WP_Error('retry', 'Busy', ['status'=>503]);
    try {
        $order = wc_get_order((int)$m[1]);
        if (!$order || $order->get_payment_method() !== 'mt_bsv' || ($p['status'] ?? '') !== 'accepted' ||
            !mtbsv_matches($p, mtbsv_terms($order)) || $order->get_meta('_mtbsv_payment') !== $p['id'])
            throw new RuntimeException();
        $verified = mtbsv_request('payments/' . $p['id']);
        if (!mtbsv_matches($verified, mtbsv_terms($order)) || $verified['id'] !== $p['id'] ||
            ($verified['status'] ?? '') !== 'accepted' || !preg_match('/^[a-f0-9]{64}$/D', $verified['txid'] ?? '') ||
            $verified['txid'] !== ($p['txid'] ?? '') || empty($verified['receipt'])) throw new RuntimeException();
        if ($order->get_transaction_id() === $verified['txid']) return ['duplicate'=>true];
        if (!$order->needs_payment() || $order->get_transaction_id() || !$order->payment_complete($verified['txid']))
            throw new RuntimeException();
        return ['paid'=>true];
    } catch (Throwable $e) {
        return new WP_Error('check_order', 'Reconcile the original BSV order.', ['status'=>409]);
    } finally {
        $wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $lock));
    }
}
