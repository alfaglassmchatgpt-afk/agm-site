<?php
/** Preliminary facade prices. Return only final retail totals. */
defined('ABSPATH') || exit;

function agm_kf_rail($stocks, $parts, $whole, $grip, $rate, $factor) {
    if (!$stocks || min($parts)<=0) throw new InvalidArgumentException();
    rsort($parts);
    usort($stocks, function($a,$b){return $a['cost']<=>$b['cost'] ?: $a['length']<=>$b['length'];});
    $best=null;
    $visit=function($i,$bars) use (&$visit,&$best,$stocks,$parts,$grip,$rate) {
        $cost=array_sum(array_column($bars,'cost'))*$rate;
        if ($best && $cost>$best['cost']+1e-8) return;
        if ($i===count($parts)) {
            $waste=array_sum(array_column($bars,'left'));
            if (!$best || $cost<$best['cost']-1e-8 || (abs($cost-$best['cost'])<1e-8 && $waste<$best['waste'])) $best=compact('bars','cost','waste');
            return;
        }
        $n=$parts[$i]; $seen=[];
        foreach ($bars as $j=>$bar) {
            if ($grip!==null || $bar['left']<$n+4 || isset($seen[(string)$bar['left']])) continue;
            $seen[(string)$bar['left']]=true;
            $next=$bars; $next[$j]['left']-=$n+4; $next[$j]['used']+=$n;
            $visit($i+1,$next);
        }
        foreach ($stocks as $s) {
            $trim=$s['trim'];
            $left=$s['length']-2*$trim-$n-4;
            if ($left<0) continue;
            if ($grip!==null) {
                if (!is_numeric($s['center']) || $grip<125 || $grip>$n-125) continue;
                $start=$s['center']-$grip;
                if ($start<$trim+4 || $start+$n+4>$s['length']-$trim) continue;
                $left-=4;
            }
            $next=$bars; $next[]=$s+['left'=>$left,'used'=>$n];
            $visit($i+1,$next);
        }
    };
    $visit(0,[]);
    if (!$best) throw new InvalidArgumentException();
    $amount=0;
    foreach ($best['bars'] as $bar) $amount+=$bar['cost']*$rate/$bar['length']*$bar['used'];
    $q=$whole?count($best['bars']):array_sum($parts)/1000;
    return round($q*round(($whole?round($best['cost'],2):$amount)*$factor/$q,2),2);
}

function agm_kf_unit($c,$d,$rate) {
    foreach (['w','h'] as $k) if (!is_int($c[$k]??null)||$c[$k]<200||$c[$k]>6000) return null;
    $w=$c['w'];$h=$c['h'];$id=$c['profile'];$p=$d['profiles'][$id]??null;
    $hinges=$c['hinges']??null;$qty=$c['suppliedHingeCount']??0;
    if (!$p||!is_array($hinges)||count($hinges)>100||!is_int($qty)||$qty<0||$qty>100) return null;
    $rail=function($key,$parts,$whole=false,$grip=null) use ($d,$c,$rate){
        return agm_kf_rail($d['stocks'][$key.'|'.$c['color']]??[],$parts,$whole,$grip,$rate,$d['factor']);
    };
    if ($p['handle']) {
        $x=$w-$p['offset'];
        $sum=$rail($p['article'],[$x,$x,$h])+$rail($id,[$h],true,$p['grip']?($c['gripAt']??$h/2):null);
    } elseif ($id==='13'&&!empty($c['handle'])) {
        $span=min(250,$h-80);$end=($h-$span)/2;
        $sum=$rail('MZ13',[$w,$w,$h,$end,$end])+$rail('MZ13-01',[$span],true);
    } else $sum=$rail($p['article'],[$w,$w,$h,$h]);
    $rows=[[$p['count'],$p['corner']*$rate],[1,$d['assembly']],[$w*$h/1e6,$d['pack']]];
    if ($qty && ($c['suppliedHinge']??'none')!=='none') {
        $hinge=$d['hinges'][$c['suppliedHinge']]??null;
        if ($hinge===null) return null;
        $rows[]=[$qty,$hinge*$rate];
    }
    $drill=$c['drillingType']??'auto';
    if (count($hinges)&&$c['hinge']!=='none'&&$drill!=='none') {
        // Most named drillings also use the generic "custom" hinge geometry.
        if ($drill==='auto'||$drill==='custom'||!$drill) $drill='cup35';
        if (!isset($d['drill'][$drill],$d['drill']['cup35'])||$drill==='suspension') return null;
        $multiple=in_array($drill,['aero','salice','secret'],true)?2:1;
        $rows[]=[count($hinges),$d['drill']['cup35']*$multiple];
    }
    if ($c['glass']!=='none') {
        $glass=$d['glass'][$c['glass']]??null;
        $x=$w-$p['dw'];$y=$h-$p['dh'];
        if (!$glass||min($x,$y)<=0) return null;
        $area=$x*$y/1e6;$per=2*($x+$y)/1000;
        if (!in_array($id,['10','12'],true)) {
            $seal=in_array($id,['07','17'],true)?'special':($c['sealColor']??(in_array($c['color'],['25','26'],true)?'Чёрный':'Прозрачный'));
            if (!isset($d['seals'][$seal])) return null;
            $rows[]=[$per,$d['seals'][$seal]*$rate];
        }
        $factor=($area<0.3?2:1)+(max($x,$y)>2500?0.2:0)+(min($x,$y)>1000?0.2:0);
        $rows[]=[$area,$glass[0]*$factor+$glass[1]];
        $rows[]=[$per,$d['cut']];
        $rows[]=[$per,260]; // Притупление кромки, руб. за погонный метр.
        if ($glass[2]) $rows[]=[$area,$d['film']];
        if ($p['bond']) $rows[]=[$per,$d['bond']];
    }
    foreach ($rows as $row) $sum+=round($row[0]*round($row[1],2),2);
    return (int)round(round($sum,2));
}

add_action('rest_api_init',function(){
    register_rest_route('agm-facades/v1','/price',[
        'methods'=>'POST','permission_callback'=>'__return_true',
        'callback'=>function($request){
            try {
                if (strlen($request->get_body())>65536) throw new InvalidArgumentException();
                $items=$request->get_json_params();
                if (!is_array($items)||count($items)>100) throw new InvalidArgumentException();
                $rate=agm_mirror_price_rate()['rate'];
                $data=require __DIR__.'/agm-facade-retail.php';
                $out=[];
                foreach ($items as $item) {
                    try {
                        foreach (['profile','color','glass','hinge','drillingType','suppliedHinge','sealColor'] as $key)
                            if (isset($item[$key])&&!is_string($item[$key])) throw new InvalidArgumentException();
                        if (!isset($item['profile'],$item['color'],$item['glass'],$item['hinge'])) throw new InvalidArgumentException();
                        $out[]=agm_kf_unit($item,$data,$rate);
                    } catch (Throwable $e) { $out[]=null; }
                }
                return rest_ensure_response($out);
            } catch (Throwable $e) {return new WP_Error('agm_price','Стоимость уточнит менеджер.', ['status'=>503]);}
        }
    ]);
});
