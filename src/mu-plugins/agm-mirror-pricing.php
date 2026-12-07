<?php
/** Preliminary public mirror totals. Private retail coefficients are never returned. */
defined('ABSPATH') || exit;
function agm_mirror_price_calculate($c, $d, $rate) {
    foreach (array('w'=>array(200,2000),'h'=>array(200,3200),'quantity'=>array(1,999)) as $key=>$range) {
        $v=$c[$key]??($key==='quantity'?1:null);
        if (!is_numeric($v) || (int)$v != $v || $v<$range[0] || $v>$range[1]) throw new InvalidArgumentException('Проверьте размеры и количество.');
        $c[$key]=(int)$v;
    }
    $p=$d['profiles'][$c['profile']??'']??null;
    $stocks=$p['colors'][$c['color']??'']??null;
    $glass=$d['materials'][$c['glass']??'']??null;
    $seal=$d['seal'][$c['sealColor']??'Прозрачный']??null;
    if (!$p || !$stocks || $glass===null || $seal===null || !is_bool($c['wallMountKit']??null)) throw new InvalidArgumentException('Стоимость этой комплектации уточнит менеджер.');
    $w=$c['w'];$h=$c['h'];$parts=array($w,$w,$h,$h);rsort($parts);
    // Same four-part search as RF: minimise purchased bars, then waste; bill consumed metres only.
    $best=null;
    $visit=function($index,$bars) use (&$visit,&$best,$parts,$stocks) {
        $cost=array_sum(array_column($bars,'cost'));
        if ($best && $cost>$best['cost']+0.00000001) return;
        if ($index===4) {
            $waste=array_sum(array_column($bars,'remaining'));
            if (!$best || $cost<$best['cost']-0.00000001 || (abs($cost-$best['cost'])<0.00000001 && $waste<$best['waste'])) $best=array('cost'=>$cost,'waste'=>$waste,'bars'=>$bars);
            return;
        }
        $length=$parts[$index];$seen=array();
        foreach ($bars as $i=>$b) if ($b['remaining'] >= $length+4 && !in_array($b['remaining'],$seen,true)) {
            $seen[]=$b['remaining'];$next=$bars;$next[$i]['remaining']-=$length+4;$next[$i]['used']+=$length;$visit($index+1,$next);
        }
        $sorted=$stocks;usort($sorted,function($a,$b){return $a['cost']<=>$b['cost'] ?: $a['length']<=>$b['length'];});
        foreach ($sorted as $s) if ($length+4 <= $s['length']-100) {$next=$bars;$s['remaining']=$s['length']-100-$length-4;$s['used']=$length;$next[]=$s;$visit($index+1,$next);}
    };
    $visit(0,array());if (!$best) throw new InvalidArgumentException('Раскрой требует согласования с менеджером.');
    $used=0;foreach($best['bars'] as $b)$used+=$b['cost']/$b['length']*$b['used'];
    $a=($w-$p['delta'])*($h-$p['delta'])/1000000;$per=2*($w+$h-2*$p['delta'])/1000;$length=2*($w+$h)/1000;
    $percent=(max($w-$p['delta'],$h-$p['delta'])>2500?0.2:0)+(min($w-$p['delta'],$h-$p['delta'])>1000?0.2:0);
    $rows=array(array($length,$used*$rate/$length),array(4,$d['corner']*$rate),array($per,$seal*$rate),array(2,$d['drilling']),array(1,$d['assembly']),array($w*$h/1000000,$d['pack']),array($a,$glass*(($a<0.3?2:1)+$percent)),array($per,$d['cut']),array($a,$d['film']),array($per,$d['edge']));
    if($c['wallMountKit'])$rows[]=array(1,250);
    $unit=0;foreach($rows as $row)$unit+=round($row[0]*round($row[1],2),2);
    return array('unit'=>round($unit,2),'quantity'=>$c['quantity'],'total'=>round($unit*$c['quantity'],2));
}
function agm_mirror_price_rate() {
    $key='agm_mirror_cbr_v2_'.wp_date('Y-m-d',null,new DateTimeZone('Europe/Moscow'));$cached=get_transient($key);if(is_array($cached))return $cached;
    $response=wp_remote_get('https://www.cbr.ru/scripts/XML_daily.asp?date_req='.wp_date('d/m/Y',null,new DateTimeZone('Europe/Moscow')),array('timeout'=>10,'redirection'=>2));
    if(is_wp_error($response)||wp_remote_retrieve_response_code($response)!==200)throw new RuntimeException('Курс ЦБ временно недоступен. Стоимость уточнит менеджер.');
    $body=wp_remote_retrieve_body($response);
    if(!preg_match('~<ValCurs[^>]*Date="([0-9.]+)"~',$body,$date)||!preg_match('~<Valute\b[^>]*>\s*<NumCode>840</NumCode>.*?<Nominal>([0-9]+)</Nominal>.*?<Value>([0-9,]+)</Value>~s',$body,$m))throw new RuntimeException('Не удалось получить курс ЦБ.');
    $rate=(float)str_replace(',','.',$m[2])/(int)$m[1];if($rate<=0)throw new RuntimeException('Курс ЦБ недоступен.');
    $value=array('rate'=>$rate,'date'=>$date[1]);set_transient($key,$value,3600);return $value;
}
add_action('rest_api_init',function(){register_rest_route('agm-mirrors/v1','/price',array('methods'=>'POST','permission_callback'=>'__return_true','callback'=>function($request){
    try {
        $c=$request->get_json_params();if(!is_array($c)||strlen($request->get_body())>8192)throw new InvalidArgumentException('Некорректная конфигурация.');
        $file=__DIR__.'/agm-mirror-prices-data.php';if(!is_readable($file))throw new RuntimeException('Стоимость уточнит менеджер.');
        $d=require $file;$rate=agm_mirror_price_rate();$result=agm_mirror_price_calculate($c,$d,$rate['rate']);$result['rateDate']=$rate['date'];
        $response=new WP_REST_Response($result,200);$response->header('Cache-Control','no-store');return $response;
    }catch(InvalidArgumentException $e){return new WP_Error('mirror_price_input',$e->getMessage(),array('status'=>422));}
    catch(Throwable $e){return new WP_Error('mirror_price_unavailable','Стоимость уточнит менеджер: расчёт временно недоступен.',array('status'=>503));}
}));});
