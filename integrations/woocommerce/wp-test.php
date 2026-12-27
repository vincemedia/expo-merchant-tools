<?php
// Disposable test only. Run through scripts/woo-test.sh.
if (PHP_SAPI !== 'cli' || getenv('MT_DISPOSABLE') !== '1') exit(1);
if(!isset($argv[1]))define('WP_INSTALLING',true);
define('WP_HTTP_BLOCK_EXTERNAL',true);
define('DISABLE_WP_CRON',true);
define('MTBSV_SECRET', str_repeat('x', 32));
define('MTBSV_TOKEN', str_repeat('z', 32));
define('MTBSV_URL', 'https://store.invalid');
define('MTBSV_NETWORK', 'test');
define('MTBSV_LOCATION', 'web');
$_SERVER['HTTP_HOST']='shop.invalid';
$_SERVER['REQUEST_URI']='/';
$_SERVER['HTTPS']='on';
require '/var/www/html/wp-load.php';
require_once ABSPATH.'wp-admin/includes/upgrade.php';
if(!isset($argv[1]))wp_install('Shop','demo','shop@example.invalid',false,'','demo-password');
wp_installing(false);
if (!isset($argv[1])) {
    require_once ABSPATH.'wp-admin/includes/plugin.php';
    foreach (['woocommerce/woocommerce.php','merchant-tools-bsv/merchant-tools-bsv.php'] as $plugin) {
        $result=activate_plugin($plugin);
        assert(!is_wp_error($result));
    }
}
update_option('woocommerce_mt_bsv_settings',['enabled'=>'yes','title'=>'BSV','description'=>'Pay']);
update_option('woocommerce_currency','EUR');
if(!isset($argv[1])){passthru('php -d zend.assertions=1 -d assert.exception=1 -d memory_limit=512M /tmp/check.php run',$status);exit($status);}
WC_Install::install();
$gateway=WC()->payment_gateways()->payment_gateways()['mt_bsv'];
assert($gateway->is_available());
$order=wc_create_order();
$order->set_payment_method($gateway);
$order->set_total('10.80');
$order->save();
$p=mtbsv_terms($order)+['id'=>wp_generate_uuid4(),'status'=>'pending','network'=>'test','mode'=>'hosted'];
$url='https://store.invalid/pay.html#'.$p['id'].'.'.str_repeat('c',64);
add_filter('pre_http_request', function($r,$args,$dest)use(&$p,$url){
  if(!str_starts_with($dest,MTBSV_URL))return $r;
  return ['response'=>['code'=>200],'body'=>json_encode(str_ends_with($dest,'checkouts')?['payment'=>$p,'url'=>$url]:$p)];
},1,3);
assert($gateway->process_payment($order->get_id())['redirect']===$url);
$p['status']='accepted';
$p['txid']=str_repeat('a',64);
$p['receipt']=['signature'=>[1]];
$r=new WP_REST_Request('POST','/merchant-tools/v1/payment');
$r->set_body(json_encode(['version'=>1,'type'=>'payment.accepted','payment'=>$p]));
assert(rest_do_request($r)->get_status()>=400);
$t=(string)time();
$r->set_header('x-mt-time',$t);
$r->set_header('x-mt-signature',hash_hmac('sha256',$t.'.'.$r->get_body(),MTBSV_SECRET));
assert(rest_do_request($r)->get_data()['paid']);
assert(rest_do_request($r)->get_data()['duplicate']);
assert(wc_get_order($order->get_id())->is_paid());
echo "Passed WooCommerce ".WC_VERSION." on WordPress ".get_bloginfo('version')." order creation, hosted redirect, authentication, payment completion and idempotent retry\n";
