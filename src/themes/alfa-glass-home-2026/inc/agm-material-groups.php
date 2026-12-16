<?php

/** Shared material categories; existing material URLs remain unchanged. */

defined('ABSPATH') || exit;

function agm_material_groups() {

    return [

        'zerkala' => ['title' => 'Зеркала', 'slugs' => ['zerkalo-serebro', 'zerkalo-osvetlyonnoe', 'tonirovannye-zerkala', 'zerkalo-gezella', 'matovoe-zerkalo-clear', 'matovoe-zerkalo-crystalvision', 'matovoe-zerkalo-bronze', 'matovoe-zerkalo-grey']],

        'craft-triplex' => ['title' => 'Крафтовый триплекс', 'slugs' => ['craft-moru-bronze-mat', 'craft-moru-grey-mat', 'craft-moru-dark-grey-mat']],

        'riflenoe-steklo' => ['title' => 'Рифлёное стекло', 'slugs' => ['moru-magnetron-bronze', 'moru-magnetron-grey', 'flutelite-s', 'estriado', 'estriado-crystal', 'estriado-ultra', 'riflenoe-steklo-flutes', 'moru-crystal', 'moru-ultra', 'moru-bronze-toned', 'moru-grey', 'raywall90', 'raywall', 'vison-sun', 'flutes-moru-bronze', 'flutes-moru-ultra', 'flutes-moru-grey', 'flutes-moru-grey-mat', 'flutes-moru-bronze-mat', 'flutes-moru-ultra-mat', 'tonirovannoe-v-masse-steklo-moru']],

        'sostarennye-zerkala' => ['title' => 'Состаренные зеркала', 'slugs' => ['sostarennye-zerkala', 'sostarennye-zerkala-k1']],

        'tonirovannoe-steklo' => ['title' => 'Тонированное стекло', 'slugs' => ['tonirovannoe-steklo-grey', 'moru-bronze', 'moru-dark-grey', 'tonirovannoe-steklo-blue', 'tonirovannoe-steklo-green', 'tonirovannoe-steklo-black']],

        'okrashennoe-steklo' => ['title' => 'Окрашенное стекло', 'slugs' => ['lacobel-1013', 'lacobel-1014', 'lacobel-1015', 'lacobel-1236', 'lacobel-5001', 'lacobel-7000', 'lacobel-7013', 'lacobel-7016', 'lacobel-7035', 'lacobel-8815', 'lacobel-9003', 'lacobel-9005', 'lacobel-9010', 'matelac-1013-agc', 'matelac-8815-agc', 'matelac-9005-agc', 'matelac-9006-agc', 'matelac-9010-agc', 'matelac-1236-agc', 'matelac-7000-agc', 'matelac-7013-agc', 'matelac-1013-poland', 'matelac-9003', 'steklo-lacobel', 'steklo-matelak']],

        'uzorchatoe-steklo' => ['title' => 'Узорчатое стекло', 'slugs' => ['diamant', 'hithicross', 'gothic', 'silvit', 'kathedral-klein', 'monumental-atlantic', 'krepi', 'kathedralaqualite']],

        'matovoe-steklo' => ['title' => 'Матовое стекло', 'slugs' => ['steklo-matovoe-matelux', 'steklo-matovoe-osvetlyonnoe', 'moru-bronze-mat', 'moru-grey-mat', 'moru-dark-grey-mat']],

        'prozrachnoe-steklo' => ['title' => 'Прозрачное и осветлённое стекло', 'slugs' => ['float-steklo-clear-m1', 'steklo-kristalvizhn-crystalvision', 'steklo-osvetlyonnoe-clearvision']],

        'solncezashhitnoe-steklo' => ['title' => 'Солнцезащитное стекло', 'slugs' => ['steklo-solnczezashhitnoe-stopsol', 'stopsol-phoenix-bronze', 'stopsol-phoenix-gray']],

        'dihroichnoe-steklo' => ['title' => 'Дихроичное стекло', 'slugs' => ['dihroichnoe-steklo'], 'direct' => 'dihroichnoe-steklo/'],

        'other' => ['title' => 'Другие материалы', 'slugs' => []],

    ];

}

function agm_material_grouped_pages() {

    $groups = agm_material_groups();

    foreach ($groups as &$group) { $group['pages'] = []; }

    unset($group);

    foreach (agm_navigation_pages('materials') as $page) {
        if ($page->post_name === 'matovye-zerkala') { continue; }

        $key = get_post_meta($page->ID, '_agm_material_group', true);

        if (!isset($groups[$key])) {

            $key = 'other';

            foreach ($groups as $candidate => $group) {

                if (in_array($page->post_name, $group['slugs'], true)) { $key = $candidate; break; }

            }

        }

        // Existing reeded cards are hidden while their replacement content is prepared.

        // Explicit slugs allow newly created cards to appear without lifting this hold.

        $held_reeded = ['raywall', 'flutes-moru-bronze', 'flutes-moru-ultra', 'flutes-moru-grey', 'flutes-moru-grey-mat', 'flutes-moru-bronze-mat', 'tonirovannoe-v-masse-steklo-moru'];

        if ($key === 'riflenoe-steklo' && in_array($page->post_name, $held_reeded, true)) { continue; }

        $groups[$key]['pages'][] = $page;

    }

    $order = array_flip($groups['zerkala']['slugs']);

    usort($groups['zerkala']['pages'], function ($a, $b) use ($order) { return ($order[$a->post_name] ?? 99) <=> ($order[$b->post_name] ?? 99); });

    $order = array_flip($groups['prozrachnoe-steklo']['slugs']);

    usort($groups['prozrachnoe-steklo']['pages'], function ($a, $b) use ($order) { return ($order[$a->post_name] ?? 99) <=> ($order[$b->post_name] ?? 99); });

    $order = array_flip($groups['matovoe-steklo']['slugs']);

    usort($groups['matovoe-steklo']['pages'], function ($a, $b) use ($order) { return ($order[$a->post_name] ?? 99) <=> ($order[$b->post_name] ?? 99); });

    $order = array_flip($groups['tonirovannoe-steklo']['slugs']);

    usort($groups['tonirovannoe-steklo']['pages'], function ($a, $b) use ($order) { return ($order[$a->post_name] ?? 99) <=> ($order[$b->post_name] ?? 99); });

    $order = array_flip($groups['okrashennoe-steklo']['slugs']);

    usort($groups['okrashennoe-steklo']['pages'], function ($a, $b) use ($order) { return ($order[$a->post_name] ?? 99) <=> ($order[$b->post_name] ?? 99); });

    $order = array_flip($groups['solncezashhitnoe-steklo']['slugs']);

    usort($groups['solncezashhitnoe-steklo']['pages'], function ($a, $b) use ($order) { return ($order[$a->post_name] ?? 99) <=> ($order[$b->post_name] ?? 99); });

    return array_filter($groups, function ($group) { return !empty($group['pages']); });

}

add_action('template_redirect', function () {
    if (is_page('materialy') && isset($_GET['group']) && is_string($_GET['group']) && wp_unslash($_GET['group']) === 'dihroichnoe-steklo') {
        wp_safe_redirect(home_url('/materialy/dihroichnoe-steklo/'), 301);
        exit;
    }
});

function agm_material_group_url($key) {
    $group = agm_material_groups()[$key] ?? [];
    if (!empty($group['direct'])) { return home_url('/materialy/' . $group['direct']); }

    return apply_filters('agm_material_group_link', add_query_arg('group', $key, home_url('/materialy/')), $key);

}

function agm_material_catalog_render($html, $family = '') {

    $groups = agm_material_grouped_pages();

    $selected = isset($_GET['group']) && is_string($_GET['group']) ? sanitize_key(wp_unslash($_GET['group'])) : '';

    if (!isset($groups[$selected])) { $selected = ''; }

    $families = ['steklo-lacobel' => ['title' => 'Лакобель (Lacobel)', 'prefix' => 'lacobel-'], 'steklo-matelak' => ['title' => 'Стекло Мателак (Matelac)', 'prefix' => 'matelac-']];

    if (isset($families[$family])) {

        $selected = 'okrashennoe-steklo';

        $groups[$selected]['title'] = $families[$family]['title'];

        $prefix = $families[$family]['prefix'];

        $groups[$selected]['pages'] = array_values(array_filter($groups[$selected]['pages'], function ($page) use ($prefix) { return strpos($page->post_name, $prefix) === 0; }));

        $groups = [$selected => $groups[$selected]];

    } elseif ($selected === 'okrashennoe-steklo') {

        $groups[$selected]['pages'] = array_values(array_filter($groups[$selected]['pages'], function ($page) use ($families) { return isset($families[$page->post_name]); }));

    }

    if ($selected) {

        // Group links open the actual collection, without the catalog introduction.

        $html = preg_replace('/<section class="container gc-intro">.*?<\/section>/s', '', $html, 1);

        $html = str_replace(' / Все материалы</div>', ' / ' . esc_html($groups[$selected]['title']) . '</div>', $html);

    }

    preg_match_all('/<a class="gc-card"[^>]*>.*?<\/a>/s', $html, $matches);

    $cards = [];

    foreach ($matches[0] as $card) {

        if (preg_match('/href="[^"]*materialy\/([^\/"?]+)\//', $card, $match)) { $cards[$match[1]] = $card; }

    }

    foreach ($families as $familySlug => $details) {

        $preview = '';

        if (isset($cards[$familySlug]) && preg_match('/<img\b[^>]*>/', $cards[$familySlug], $image)) { $preview = $image[0]; }

        $finish = $familySlug === 'steklo-lacobel' ? 'Глянцевое окрашенное стекло' : 'Матовое окрашенное стекло';

        $cards[$familySlug] = '<a class="gc-card" data-material-card href="' . esc_url(home_url('/materialy/' . $familySlug . '/')) . '">' . $preview . '<div><h3>' . esc_html($details['title']) . '</h3><p>' . esc_html($finish) . '</p><strong>Смотреть цвета →</strong></div></a>';

    }

    $out = '<section class="container gc-catalog" data-selected-group="' . esc_attr($selected) . '">';

    if ($selected) { $out .= '<h1>' . esc_html($groups[$selected]['title']) . '</h1>'; }

    if ($family === 'steklo-matelak') { $out .= '<p>Ищете матовое зеркало со световым отливом? <a href="' . esc_url(home_url('/materialy/matovye-zerkala/')) . '">Матовые зеркала Matelac Silver →</a></p>'; }
    $show_search = $selected !== 'okrashennoe-steklo' || isset($families[$family]);
    if ($show_search) {
        $out .= '<label class="gc-search">' . ($selected ? 'Найти в этой группе' : 'Найти среди всех материалов') . '<input id="material-search" type="search" placeholder="Например: Moru, бронза, рифлёное"></label>';
    }

    $out .= '<div class="gc-category-grid"' . ($selected ? ' hidden' : '') . '>';

    foreach ($groups as $key => $group) {

        $preview = '';

        foreach ($group['pages'] as $page) {

            if (isset($cards[$page->post_name]) && preg_match('/<img\b[^>]*>/', $cards[$page->post_name], $image)) { $preview = preg_replace('/alt="[^"]*"/', 'alt=""', $image[0]); break; }

        }

        if (!empty($group['direct'])) {
            $out .= '<a class="gc-category" href="' . esc_url(agm_material_group_url($key)) . '">' . $preview . '<div><h2>' . esc_html($group['title']) . '</h2><p>Стекло с цветовыми эффектами</p><strong>Смотреть материал →</strong></div></a>';
            continue;
        }
        $caption = $key === 'okrashennoe-steklo' ? 'Лакобель, Мателак и покраска на заказ' : 'Материалов: ' . count($group['pages']);
        $out .= '<a class="gc-category" href="' . esc_url(agm_material_group_url($key)) . '">' . $preview . '<div><h2>' . esc_html($group['title']) . '</h2><p>' . esc_html($caption) . '</p><strong>Смотреть группу →</strong></div></a>';

    }

    $out .= '</div>';
    if ($show_search) {
        $out .= '<p id="material-count" aria-live="polite"></p>';
    }

    $out .= '<a class="gc-back" href="' . esc_url($family ? agm_material_group_url('okrashennoe-steklo') : home_url('/materialy/')) . '"' . ($selected ? '' : ' hidden') . '>← ' . ($family ? 'Окрашенное стекло' : 'Все группы материалов') . '</a>';

    foreach ($groups as $key => $group) {

        $out .= '<section class="gc-material-group" data-group="' . esc_attr($key) . '"' . ($selected === $key ? '' : ' hidden') . '>' . ($selected === $key ? '' : '<h2>' . esc_html($group['title']) . '</h2>') . '<div class="gc-grid">';

        foreach ($group['pages'] as $page) {

            if ($page->post_name === 'matovoe-zerkalo-clear') { $out .= '</div><h2><a href="' . esc_url(home_url('/materialy/matovye-zerkala/')) . '">Матовые зеркала Matelac Silver</a></h2><div class="gc-grid">'; }
            $card = $cards[$page->post_name] ?? '<a class="gc-card" data-material-card href="' . esc_url(get_permalink($page)) . '"><div><h3>' . esc_html($page->post_title) . '</h3><strong>Выбрать материал →</strong></div></a>';

            if ($page->post_name === 'tonirovannye-zerkala') { $card = agm_tinted_cascade_card(get_permalink($page)); }

            $card = preg_replace('/ data-groups="[^"]*"/', '', $card);

            $out .= str_replace('data-material-card', 'data-material-card data-groups="' . esc_attr($key) . '"', $card);

        }

        if ($key === 'okrashennoe-steklo' && !$family) {
            $out .= '<a class="gc-card" data-material-card data-groups="okrashennoe-steklo" href="' . esc_url(home_url('/obrabotka-stekla-i-zerkal/okrashivanie-stekla/')) . '">'
                . '<img src="' . esc_url(get_template_directory_uri() . '/agm-glass/paint-card.webp') . '" width="960" height="960" loading="lazy" alt="Окрашенное рифлёное стекло МОРУ и веер оттенков">'
                . '<div><h3>Покраска стекла</h3><p>Гладкое и рифлёное стекло, включая МОРУ. Цвет по RAL или NCS. Заказ от 10 м².</p><strong>Выбрать цвет →</strong></div></a>';
        }

        $out .= '</div></section>';

    }

    $out .= '<p id="no-results" hidden>' . ($family && empty($groups[$selected]['pages']) ? 'Цвета этой подгруппы пока не добавлены.' : 'Ничего не найдено. Попробуйте другое название.') . '</p></section>';

    $assets = get_template_directory_uri() . '/agm-glass/';

    $html = str_replace('</head>', '<link rel="stylesheet" href="' . esc_url(get_template_directory_uri() . '/agm-glass/sample-standard.css?v=' . filemtime(get_template_directory() . '/agm-glass/sample-standard.css')) . '"></head>', $html);

    $html = str_replace('</head>', '<link rel="stylesheet" href="' . esc_url($assets . 'group-navigation.css?v=' . filemtime(get_template_directory() . '/agm-glass/group-navigation.css')) . '"></head>', $html);

    $html = str_replace('</head>', '<link rel="stylesheet" href="' . esc_url($assets . 'craft.css?v=1') . '"></head>', $html);

    $html = str_replace('</head>', '<link rel="stylesheet" href="' . esc_url($assets . 'tinted-cascade.css?v=2') . '"></head>', $html);

    $html = str_replace('</body>', '<script src="' . esc_url($assets . 'tinted-cascade.js?v=2') . '" defer></script></body>', $html);

    return preg_replace_callback('/<section class="container gc-catalog">.*?<\/section>/s', function () use ($out) { return $out; }, $html, 1);

}

add_action('add_meta_boxes_page', function () {

    add_meta_box('agm-material-group', 'Группа материала', function ($post) {

        wp_nonce_field('agm_material_group', 'agm_material_group_nonce');

        $value = get_post_meta($post->ID, '_agm_material_group', true);

        echo '<select name="agm_material_group" style="width:100%"><option value="">Автоматически по материалу</option>';

        foreach (agm_material_groups() as $key => $group) {
            if (!empty($group['direct'])) { continue; }

            echo '<option value="' . esc_attr($key) . '" ' . selected($value, $key, false) . '>' . esc_html($group['title']) . '</option>';

        }

        echo '</select><p>Для опубликованных страниц раздела «Материалы».</p>';

    }, 'page', 'side');

});

add_action('save_post_page', function ($id) {

    if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || !current_user_can('edit_post', $id)) { return; }

    if (!isset($_POST['agm_material_group_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['agm_material_group_nonce'])), 'agm_material_group')) { return; }

    $key = isset($_POST['agm_material_group']) ? sanitize_key(wp_unslash($_POST['agm_material_group'])) : '';

    if (isset(agm_material_groups()[$key])) { update_post_meta($id, '_agm_material_group', $key); }

    else { delete_post_meta($id, '_agm_material_group'); }

});

function agm_tinted_cascade_card($url) {

    $colors = ['bronze'=>'Бронза','grey'=>'Серое','gold'=>'Золотое','pink'=>'Розовое','rainbow'=>'Радужное','blue'=>'Синее','black'=>'Чёрное'];

    $out = '<article class="gc-card tint-cascade" data-material-card><a class="tint-deck" data-tint-link href="' . esc_url(add_query_arg('variant','tint_bronze',$url)) . '" aria-label="Тонированное зеркало — Бронза">';

    $n = 0;

    foreach ($colors as $key=>$label) {

        $out .= '<img data-cascade-color="' . esc_attr($key) . '" data-label="' . esc_attr($label) . '" src="' . esc_url(get_template_directory_uri() . '/agm-materials/assets/tinted-' . $key . '-catalog-v3.png') . '" alt="' . esc_attr($label) . ' — визуализация зеркала" style="--slot:' . $n . ';z-index:' . (7-$n) . '" loading="lazy">';

        $n++;

    }

    $out .= '</a><div class="tint-copy"><h3>Тонированные зеркала</h3><p>7 оттенков</p><div class="tint-swatches" role="group" aria-label="Цвет зеркала" hidden>';

    foreach ($colors as $key=>$label) {

        $out .= '<button type="button" data-swatch="' . esc_attr($key) . '" aria-label="' . esc_attr($label) . '" title="' . esc_attr($label) . '" aria-pressed="' . ($key === 'bronze' ? 'true' : 'false') . '"></button>';

    }

    $out .= '</div><p class="tint-color-label" data-cascade-label aria-live="polite">Бронза</p><a data-tint-link href="' . esc_url(add_query_arg('variant','tint_bronze',$url)) . '"><strong>Выбрать материал →</strong></a></div></article>';

    return $out;

}
