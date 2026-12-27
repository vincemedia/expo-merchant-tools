<?php
// Run with assertions enabled in a disposable PHP process.
define('ABSPATH', __DIR__);
define('MTBSV_SECRET', str_repeat('x', 32));
define('MTBSV_TOKEN', str_repeat('z', 32));
define('MTBSV_URL', 'https://store.invalid');
define('MTBSV_NETWORK', 'test');
define('MTBSV_LOCATION', 'web');
require __DIR__.'/merchant-tools-bsv/checkout.php';
class WP_Error { public function __construct(...$args) {} }
function wp_safe_remote_request($url,$args) {
    global $verified;
    assert($args['redirection'] === 0);
    assert($url === MTBSV_URL.'/api/v1/payments/'.$verified['id']);
    return $verified;
}
function is_wp_error($r) { return false; }
function wp_remote_retrieve_response_code($r) { return 200; }
function wp_remote_retrieve_body($r) { return json_encode($r); }
function wc_get_order($id) { global $order; return $order; }
$wpdb = new class {
    function prepare($sql,...$a) { return $sql; }
    function get_var($sql) { return 1; }
};
$order = new class {
    public $count = 0, $tx = '', $price = '10.8000';
    function get_id() {return 80;}
    function get_total(){return $this->price;}
    function get_currency(){return 'EUR';}
    function get_payment_method(){return 'mt_bsv';}
    function needs_payment(){return !$this->count;}
    function get_meta($k){return str_repeat('a',36);}
    function get_transaction_id(){return $this->tx;}
    function payment_complete($tx){$this->tx=$tx;$this->count++;return true;}
};
$payment = mtbsv_terms($order) + ['id'=>str_repeat('a',36),'status'=>'accepted','mode'=>'hosted',
  'txid'=>str_repeat('b',64),'network'=>'test','receipt'=>['signature'=>[1]]];
assert($payment['amount']===1080);
$r = new class {
    function get_body(){global $payment;return json_encode(['version'=>1,'type'=>'payment.accepted','payment'=>$payment]);}
};
$time=(string)time();
$mac=hash_hmac('sha256',$time.'.'.$r->get_body(),MTBSV_SECRET);
assert(mtbsv_signature($r->get_body(),$time,$mac));
assert(!mtbsv_signature($r->get_body().' ',$time,$mac));
assert(!mtbsv_signature($r->get_body(),(string)(time()-500),$mac));
foreach(['amount'=>1,'currency'=>'GBP','network'=>'main','status'=>'pending','txid'=>str_repeat('c',64),'receipt'=>null] as $k=>$v){
    $verified=array_replace($payment,[$k=>$v]);
    assert(mtbsv_event($r) instanceof WP_Error);
}
assert($order->count===0);
$verified=$payment;
assert(mtbsv_event($r)===['paid'=>true]);
assert(mtbsv_event($r)===['duplicate'=>true]);
assert($order->count===1);
echo "Passed amount, signature, wrong network, status, receipt, transaction and replay checks.\n";
