<?php
/** Template Name: Вид обработки — ALFAGLASS */
defined('ABSPATH') || exit;
$dir=get_template_directory(); $uri=get_template_directory_uri();
$pid=get_queried_object_id();
$description=get_post_meta($pid,'_yoast_wpseo_metadesc',true);
$paint_path='/agm-paint-20261215';
$paint=is_page('okrashivanie-stekla') && is_readable($dir.$paint_path.'/paint.html');
if ($paint) {
    $paint_title='Покраска стекла по RAL и NCS на заказ в Москве — ALFAGLASS';
    $description='Окрашивание гладкого, матового и рифлёного стекла МОРУ по RAL и NCS для мебели и стеновых панелей. Партии от 10 м². Москва и Московская область.';
    foreach (['pre_get_document_title','wpseo_title'] as $hook) {
        add_filter($hook,static function() use ($paint_title){return $paint_title;},1000);
    }
}
add_filter('pre_get_document_title',function()use($pid){return get_the_title($pid).' — ALFAGLASS';},999);
add_filter('wpseo_title',function()use($pid){return get_the_title($pid).' — ALFAGLASS';},999);
add_filter('wpseo_metadesc',function()use($description){return $description;},999);
$cleanup=function(){foreach(wp_styles()->queue as $h){if(!in_array($h,['admin-bar','dashicons','agm-company','sm_theme_style','sm_style'],true))wp_dequeue_style($h);}foreach(wp_scripts()->queue as $h){if(!in_array($h,['admin-bar','sm_script'],true))wp_dequeue_script($h);}};
add_action('wp_enqueue_scripts',$cleanup,PHP_INT_MAX);
add_action('wp_footer',$cleanup,0);
$home=agm_navigation_render(file_get_contents($dir.'/agm-homepage/index.html'));
preg_match('/<header class="site-header">.*?<\/header>/s',$home,$header);
preg_match('/<svg[^>]*class="svg-library".*?<\/svg>/s',$home,$sprite);
preg_match('/<footer\b.*?<\/footer>/s',$home,$footer);
$nav=preg_replace('/(<a\b[^>]*href=")#([^"]*)"/','$1'.esc_url(home_url('/')).'#$2"',$header[0]??'');
$nav=preg_replace('/<button class="icon-button search-toggle".*?<\/button>/s','',$nav);
$foot=preg_replace('/(<a\b[^>]*href=")#([^"]*)"/','$1'.esc_url(home_url('/')).'#$2"',$footer[0]??'');
$foot=preg_replace('/<button[^>]*data-privacy-button[^>]*>.*?<\/button>/s','<a href="'.esc_url(home_url('/privacy-policy/')).'">Обработка данных</a>',$foot);
$replace=['__AGM_HOME__'=>esc_url(home_url('/')),'__AGM_ASSETS__'=>esc_url($uri.'/agm-homepage'),'__PROCESS_ASSETS__'=>esc_url($uri.'/agm-processing-pages')];
?><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<?php if(!defined('WPSEO_VERSION')): ?><meta name="description" content="<?php echo esc_attr($description); ?>"><?php endif; ?>
<?php wp_head(); ?>
<link rel="stylesheet" href="<?php echo esc_url($uri.'/agm-homepage/css/style.css'); ?>">
<link rel="stylesheet" href="<?php echo esc_url($uri.'/agm-processing-pages/style.css?v=20261019'); ?>">
<?php if ($paint): ?>
<link rel="stylesheet" href="<?php echo esc_url($uri.$paint_path.'/paint.css'); ?>">
<script src="<?php echo esc_url($uri.$paint_path.'/paint.js'); ?>" defer></script>
<?php endif; ?>
</head><body class="designers-page" id="top"><?php wp_body_open(); ?><a class="skip-link" href="#main">Перейти к содержанию</a>
<?php echo strtr(($sprite[0]??'').$nav,$replace); ?>
<?php if ($paint): ?>
<?php echo str_replace('__PAINT__',esc_url($uri.$paint_path),file_get_contents($dir.$paint_path.'/paint.html')); ?>
<?php else: ?>
<?php echo strtr(get_post_field('post_content',$pid),$replace); ?>
<?php endif; ?>
<?php echo strtr($foot,$replace); ?>
<script src="<?php echo esc_url($uri.'/agm-glass/app.js'); ?>" defer></script>
<?php wp_footer(); ?></body></html>
