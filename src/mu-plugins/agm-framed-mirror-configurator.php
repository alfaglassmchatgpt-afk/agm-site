<?php
/** Public framed-mirror entry point using the shared configurator. */
defined('ABSPATH') || exit;

function agm_framed_mirror_home_link($html) {
    if (strpos($html, 'class="agm-mirror-configurator-link"') !== false) return $html;
    return preg_replace_callback('~(<a\b[^>]*href="[^"]*agm-aluminium-configurator/index\.html[^"<]*"[^>]*>\s*3D конфигуратор фасадов[\s\S]*?</a>)~u', function ($m) {
        return $m[1].'<a class="agm-mirror-configurator-link" href="/konfigurator-zerkal/">Конфигуратор зеркал в раме ↗</a><style>.hero-buttons{width:100%;max-width:360px!important;gap:8px!important;align-items:stretch}.hero-buttons .button,.hero-buttons .agm-mirror-configurator-link{display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;padding:8px 14px!important;font-size:14px;line-height:1.2;text-align:center;margin:0!important}.hero-buttons .agm-mirror-configurator-link{grid-column:1/-1;background:#176b70;color:#fff;border:1px solid #176b70;border-radius:10px;font-weight:600;text-decoration:none;transition:background .2s,border-color .2s}.hero-buttons .agm-mirror-configurator-link:hover{background:#12575b;border-color:#12575b;color:#fff}.hero-buttons .agm-mirror-configurator-link:focus-visible{outline:3px solid #67d1db;outline-offset:3px}</style>';
    }, $html, 1);
}

add_action('template_redirect', function () {
    if (is_admin()) return;
    if (is_front_page()) ob_start('agm_framed_mirror_home_link');
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    if (rtrim($path, '/') !== '/konfigurator-zerkal') return;
    $file = get_template_directory().'/agm-aluminium-configurator/index.html';
    if (!is_readable($file)) return;
    status_header(200);
    header('Content-Type: text/html; charset=UTF-8');
    $html = file_get_contents($file);
    $base = esc_url(get_template_directory_uri().'/agm-aluminium-configurator/');
    $html = str_replace('<head>', '<head><base href="'.$base.'"><link rel="canonical" href="'.esc_url(home_url('/konfigurator-zerkal/')).'"><meta name="description" content="Подберите прямоугольное зеркало в алюминиевой раме MODUS MZ 01 или MZ 02: размеры, цвет, зеркало и крепление на стену. Сохраните проект или отправьте заявку.">', $html);
    $html = preg_replace('~<title>.*?</title>~s', '<title>Конфигуратор зеркал в раме — АльфаГласс М</title>', $html, 1);
    $html = str_replace('<h1>Соберите свой фасад</h1>', '<h1>Конфигуратор зеркал</h1>', $html);
    $html = preg_replace('~<a id="manager-login"[\s\S]*?</a>~', '', $html);
    echo $html;
    exit;
}, -110);
