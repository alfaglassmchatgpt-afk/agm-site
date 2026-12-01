<?php
/** Public framed-mirror entry point using the shared configurator. */
defined('ABSPATH') || exit;

function agm_home_product_miniature($kind) {
    $shapes = array(
        'glass' => '<path d="M7 6h18v23H7z" fill="#93cbd5" stroke="#276578"/><path d="M15 10h17v24H15z" fill="#d5eced" fill-opacity=".8" stroke="#397989"/><path d="m18 27 10-12M18 21l6-7" stroke="#fff" stroke-width="2"/>',
        'facade' => '<rect x="8" y="4" width="24" height="32" rx="1" fill="#57616a" stroke="#e8eef0"/><path d="M11 7h18v26H11z" fill="#aec7cc"/><path d="m12 26 15-17-15 6z" fill="#e2eff0" fill-opacity=".8"/><path d="M26 18v6" stroke="#37414a" stroke-width="2" stroke-linecap="round"/>',
        'mirror' => '<rect x="9" y="3" width="22" height="34" rx="5" fill="#c7aa72" stroke="#f1e0bb"/><rect x="12" y="6" width="16" height="28" rx="3" fill="#c4dce0"/><path d="m13 26 14-15v-3L13 22zM13 18l9-10h-4l-5 6z" fill="#f5faf9"/>'
    );
    return '<svg class="agm-product-miniature" width="30" height="30" viewBox="0 0 40 40" aria-hidden="true" focusable="false">'.$shapes[$kind].'</svg>';
}

function agm_framed_mirror_home_link($html) {
    $html = preg_replace('~<p class="hero-intro">Индивидуальные решения для профессионалов<br class="desktop-break"\s*/?>\s*и частных клиентов\. От вашей идеи — до готового изделия\.</p>~u', '', $html, 1);
    if (strpos($html, 'class="agm-mirror-configurator-link"') !== false) return $html;
    $html = preg_replace_callback('~(<a\b[^>]*>)(Заказать стекло или зеркало|3D конфигуратор фасадов)\s*<svg\b[^>]*>[\s\S]*?</svg>\s*</a>~u', function ($m) {
        return $m[1].'<span class="agm-product-link-label">'.$m[2].'</span>'.agm_home_product_miniature($m[2] === 'Заказать стекло или зеркало' ? 'glass' : 'facade').'</a>';
    }, $html);
    return preg_replace_callback('~(<a\b[^>]*href="[^"]*agm-aluminium-configurator/index\.html[^"<]*"[^>]*>\s*(?:<span[^>]*>)?3D конфигуратор фасадов[\s\S]*?</a>)~u', function ($m) {
        return $m[1].'<a class="agm-mirror-configurator-link" href="/konfigurator-zerkal/"><span class="agm-product-link-label">Конфигуратор зеркал в раме</span>'.agm_home_product_miniature('mirror').'</a><style>.hero-buttons{width:100%;max-width:360px!important;gap:8px!important;align-items:stretch}.hero-buttons .button,.hero-buttons .agm-mirror-configurator-link{display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;padding:8px 14px!important;font-size:14px;line-height:1.2;text-align:center;margin:0!important}.hero-buttons .agm-mirror-configurator-link{grid-column:1/-1;background:#176b70;color:#fff;border:1px solid #176b70;border-radius:10px;font-weight:600;text-decoration:none;transition:background .2s,border-color .2s}.hero-buttons .agm-mirror-configurator-link:hover{background:#12575b;border-color:#12575b;color:#fff}.hero-buttons .agm-mirror-configurator-link:focus-visible{outline:3px solid #67d1db;outline-offset:3px}.hero-buttons .agm-product-miniature{display:block;width:30px!important;height:30px!important;flex:0 0 30px;margin:0!important;transform:none!important}.hero-buttons .button,.hero-buttons .agm-mirror-configurator-link{gap:10px!important;padding-top:6px!important;padding-bottom:6px!important}.hero-buttons .agm-product-link-label{flex:1;min-width:0}.hero-buttons .button:after,.hero-buttons .agm-mirror-configurator-link:after{content:none!important}</style>';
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
