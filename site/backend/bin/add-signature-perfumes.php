<?php
/**
 * Adds the five signature perfumes to Admin > Products as Active, so they have the normal Add to Bag and Checkout.
 * The deploy runs it. It works once: a note in site_settings stops it from adding a perfume again that the owner
 * has since deleted. A product that already has the same web address is never changed.
 *
 * The first run also turns the checkout gift (Rs. 140 for 20 ml) off, as the owner asked on 23 Dec 2026: these perfumes
 * are 20 ml and would be sold as that gift. It can be turned on again in Admin > Orders > Settings.
 * The photos are copied from deshme/img/bottles (no download).
 *
 *   php bin/add-signature-perfumes.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/app/bootstrap.php';

use App\Core\Cache;
use App\Core\Database;
use App\Services\ImageStore;
use App\Services\Orders;
use App\Services\ProductCsv;

const DONE = 'deshme_signature_perfumes_added';

Orders::ensure();       // adds the product columns that a new database does not have yet

if (!Database::value('SELECT svalue FROM site_settings WHERE skey = ?', ['deshme_gift_turned_off'])) {
    Orders::set('gift.on', '0');
    Database::execute('INSERT INTO site_settings (skey, svalue) VALUES (?, ?)', ['deshme_gift_turned_off', date('c')]);
    echo "Checkout gift: turned off.\n";
}

if (Database::value('SELECT svalue FROM site_settings WHERE skey = ?', [DONE])) {
    echo "Signature perfumes: already done before.\n";
    exit(0);
}

$list = [];
$pics = [];
foreach ([
    ['ruby', 'Ruby Spice', 799, 'Crisp red apple and blood orange over cinnamon and star anise, settling into soft vanilla.'],
    ['azure', 'Azure Citrus', 749, 'Sparkling lemon and lime with green leaves, resting on a smooth sandalwood base.'],
    ['emerald', 'Emerald Woods', 849, 'Fresh lime and crushed leaves, a touch of star anise and creamy sandalwood.'],
    ['golden', 'Golden Vanilla', 899, 'Blood orange and cinnamon wrapped in vanilla orchid and warm vanilla bean.'],
    ['violet', 'Velvet Orchid', 849, 'Red apple and vanilla orchid on a soft base of sandalwood and vanilla.'],
] as [$pic, $title, $price, $text]) {
    $handle = strtolower(str_replace(' ', '-', $title));
    $pics[$handle] = [dirname(__DIR__, 2) . "/deshme/img/bottles/$pic.webp", "$title perfume bottle"];
    $list[] = ['handle' => $handle, 'rows' => [[
        '_line' => '1', 'Handle' => $handle, 'Title' => $title, 'Body (HTML)' => "<p>$text</p>", 'Vendor' => "d'eshme", 'Type' => 'Perfume',
        'Tags' => 'New', 'Status' => 'active', 'Option1 Name' => 'Size', 'Option1 Value' => '20 ml', 'Variant SKU' => '',
        'Variant Price' => (string) $price,
    ]]];
}

$bad = 0;
foreach (ProductCsv::import($list, true, false) as $r) {
    echo $r['handle'], ': ', $r['action'], $r['errors'] ? ' (' . implode(' ', $r['errors']) . ')' : '', "\n";
    $bad += $r['action'] === 'error' ? 1 : 0;
    if ($r['action'] !== 'create') {
        continue;
    }
    [$file, $alt] = $pics[$r['handle']];
    $rel = is_file($file) ? (new ImageStore())->saveWebp((string) file_get_contents($file), 'products/' . (int) $r['id'], basename($file, '.webp')) : null;
    if ($rel === null) {
        echo "  photo not saved: add it in Admin > Products\n";
        continue;
    }
    Database::insert('product_images', ['product_id' => (int) $r['id'], 'position' => 1, 'src_local' => $rel, 'alt' => $alt]);
    Database::execute('UPDATE products SET featured_image = ? WHERE id = ?', [$rel, (int) $r['id']]);
}
if ($bad) {
    // why the database refused it (the import keeps the reason in the app log only): error code and column name, no data
    $log = array_slice(explode("\n", trim((string) @file_get_contents(STORAGE_PATH . '/logs/app.log', false, null, max(0, (int) @filesize(STORAGE_PATH . '/logs/app.log') - 6000)))), -20);
    foreach (preg_grep('/products\.import ruby-spice failed/', $log) ?: [] as $l) {
        echo '  ', preg_match("/SQLSTATE.{0,160}/", $l, $m) ? $m[0] : 'unknown', "\n";
    }
    exit(1);        // the next deploy tries again; the ones already added are skipped
}
Cache::flush('pages');
Cache::flush('data');
Database::execute('INSERT INTO site_settings (skey, svalue) VALUES (?, ?) ON DUPLICATE KEY UPDATE svalue = VALUES(svalue)', [DONE, date('c')]);
