<?php
// Exercise the real enquiry handler with fake WordPress/mail adapters. Never sends email.
define('ABSPATH',__DIR__);define('HOUR_IN_SECONDS',3600);define('DAY_IN_SECONDS',86400);
if (in_array('--staging',$argv,true)) define('AGM_STAGING',true);
class WP_Error {public $code;function __construct($c,...$args){$this->code=$c;}}
function is_wp_error($v){return $v instanceof WP_Error;}
function add_action(...$args){}
function wp_salt($v){return 'isolated-test-only';}
function home_url(){return 'https://example.invalid/';}
function wp_parse_url(...$args){return parse_url(...$args);}
function wp_json_encode($v){return json_encode($v);}
function sanitize_text_field($v){return strip_tags($v);}
function esc_html($v){return htmlspecialchars((string)$v,ENT_QUOTES,'UTF-8');}
function esc_attr($v){return esc_html($v);}
function sanitize_textarea_field($v){return strip_tags($v);}
function sanitize_email($v){return $v;}
function is_email($v){return filter_var($v,FILTER_VALIDATE_EMAIL);}
function get_template_directory(){return dirname(__DIR__).'/src/themes/alfa-glass-home-2026';}
$transients=[];$options=[];$mails=[];
function get_transient($k){global $transients;return $transients[$k]??false;}
function set_transient($k,$v,...$args){global $transients;$transients[$k]=$v;}
function add_option($k,$v,...$args){global $options;if(isset($options[$k]))return false;$options[$k]=$v;return true;}
function delete_option($k){global $options;unset($options[$k]);}
function wp_schedule_single_event(...$args){}
function wp_mail($to,$subject,$body,$headers=[],$files=[]){global $mails,$sheet,$saved,$attachments;$mails[]=$body;if($files){$saved=$files[0];$sheet=file_get_contents($saved);$attachments=array_combine($files,array_map("file_get_contents",$files));}return true;}
class Request {public $data;function __construct($d){$this->data=$d;}function get_json_params(){return $this->data;}function get_header($n){return 'https://example.invalid';}}
require dirname(__DIR__).'/src/mu-plugins/agm-aluminium-request.php';
function check($condition,$label){if(!$condition)throw new Exception($label);}
$items=[['type'=>'material','title'=>'Обычное зеркало','summary'=>"600 × 900 мм\n4 мм; 2 шт."],['type'=>'mirror','title'=>'Зеркало в раме','summary'=>"Диаметр 800 мм\nПодсветка: Да"],['type'=>'facade','title'=>'Фасад','summary'=>"350 × 600 мм\nMODUS MZ 01; Серебро"]];
$items[]=['type'=>'door','title'=>'Маятниковая дверь','summary'=>"900 × 2100 мм\n8 мм; FKF-20 + FKF-21"];
$id=str_repeat('a',32);$time=(string)(time()-5);
$data=['id'=>$id,'time'=>$time,'token'=>agm_al_request_token($id,$time),'product'=>'mixed','name'=>'Локальная проверка','phone'=>'+70000000000','email'=>'','dimensions'=>'Позиций: 4','comment'=>'','consent'=>'1','website'=>'','items'=>$items];
$data['managerItems']=$items;
$data['managerItems'][2]['config']=['profile'=>'01','w'=>350,'h'=>600,'color'=>'00','glass'=>'none','hinge'=>'mzf','hinges'=>[100,500],'side'=>'left','reed'=>'vertical'];
$result=agm_al_request_send(new Request($data));
if(defined('AGM_STAGING')){check(is_wp_error($result)&&$result->code==='disabled','staging blocked');check(!$mails,'No staging mail');echo "PASS staging remains disabled\n";exit;}
check(!is_wp_error($result)&&$result['ok'],'Mixed handler succeeds');check(count($mails)===1,'Exactly one mail');
check(!file_exists($saved),'Private attachment cleaned up');
check(count($attachments)===2,'Manager and production attachments');
foreach(array_keys($attachments) as $path)check(!file_exists($path),'All attachments cleaned up');
$technical=array_values($attachments)[1];check(strpos($technical,'Локальная проверка')===false,'Production excludes customer contact');check(strpos($technical,'Карта раскроя')!==false,'Production includes cuts');
$priced=$data;$priced['comment']='Стоимость заказа: 12345 рублей';$tech=agm_facade_report($priced,true);check(strpos($tech,'12345')===false,'Production excludes monetary comment');
foreach(['Ведомость материалов','Карта раскроя','Лист присадки','Размерный эскиз','Маятниковая дверь'] as $section)check(strpos($sheet,$section)!==false,'Missing manager section');
foreach($items as $item){check(strpos($mails[0],$item['title'])!==false,'All titles included');check(strpos($mails[0],$item['summary'])!==false,'All details included');}
agm_al_request_send(new Request($data));check(count($mails)===1,'Retry deduplicated');
check(is_wp_error(agm_quote_items_text([])),'Empty rejected');check(is_wp_error(agm_quote_items_text([['type'=>'bogus','title'=>'x','summary'=>'x']])),'Unknown type rejected');
check(is_wp_error(agm_quote_items_text([['type'=>'mirror','title'=>'x','summary'=>str_repeat('x',1048577)]])),'Oversize rejected');
$bad=$data;$bad['consent']='0';check(is_wp_error(agm_al_request_send(new Request($bad))),'Consent required');
foreach(['facades','mirrors','partitions'] as $kind){$d=$data;$d['id']=md5($kind);$d['token']=agm_al_request_token($d['id'],$time);$d['product']=$kind;unset($d['items']);check(!is_wp_error(agm_al_request_send(new Request($d))),'Legacy request preserved');}
echo "PASS mixed payload/mail composition, retry deduplication, validation and legacy types; wp_mail stub only\n";

// Mirror hole sketches use the same validated private attachments as showers.
$mirrorSketch=['type'=>'material','title'=>'Mirror test','summary'=>'Holes: 2','shelf'=>['productKind'=>'mirror'],'sketch'=>['name'=>'holes.pdf','base64'=>base64_encode("%PDF-1.4\n%%EOF")]];
$decoded=agm_shower_decode_sketch($mirrorSketch);
check($decoded && $decoded['ext']==='pdf','Mirror PDF accepted');
$invalid=$mirrorSketch;$invalid['sketch']['base64']=base64_encode('not PDF');
check(agm_shower_decode_sketch($invalid)===null,'Fake PDF rejected');
$invalid=$mirrorSketch;$invalid['sketch']['name']='holes.exe';
check(agm_shower_decode_sketch($invalid)===null,'Executable rejected');
$paths=[];
check(agm_with_shower_attachment(['items'=>[$mirrorSketch]],[],function($files)use(&$paths,$decoded){$paths=$files;return count($files)===1 && file_get_contents($files[0])===$decoded['bytes'];},[0=>$decoded]),'Mirror attachment bytes delivered');
check(!file_exists($paths[0]),'Mirror attachment removed after delivery');
echo "PASS mirror PDF validation, attachment delivery and private cleanup\n";
