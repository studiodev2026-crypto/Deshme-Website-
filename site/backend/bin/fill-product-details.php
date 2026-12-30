<?php
/**
 * Fills in the perfume details of the d'eshme products as product metafields (Admin > Products > a product > Metafields):
 * who it is for, top / heart / base notes, accords and occasions. It also adds the matching tags (For him, For her,
 * Unisex, Daily wear, Party, ...) that the shop's filters read.
 *
 * The deploy runs it every time. It only fills what is empty: a field or tag the owner has changed or set in Admin is
 * never overwritten, and a product that is not in the list below is not touched.
 *
 *   php bin/fill-product-details.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require dirname(__DIR__) . '/app/bootstrap.php';

use App\Core\Cache;
use App\Core\Database;
use App\Services\ProductFieldDefs;

/* handle => details. Notes follow each perfume's own description. */
const DETAILS = [
    'velvet-orchid' => ['gender' => 'For her', 'top' => ['Red apple'], 'heart' => ['Vanilla orchid'], 'base' => ['Sandalwood', 'Vanilla'],
        'accords' => ['Fruity', 'Floral', 'Sweet', 'Woody'], 'occasion' => ['Date night', 'Party', 'Gifting']],
    'golden-vanilla' => ['gender' => 'Unisex', 'top' => ['Blood orange'], 'heart' => ['Cinnamon', 'Vanilla orchid'], 'base' => ['Vanilla bean'],
        'accords' => ['Sweet', 'Spicy', 'Citrus', 'Floral'], 'occasion' => ['Date night', 'Festive', 'Gifting']],
    'emerald-woods' => ['gender' => 'For him', 'top' => ['Lime', 'Green leaves'], 'heart' => ['Star anise'], 'base' => ['Sandalwood'],
        'accords' => ['Fresh', 'Woody', 'Citrus', 'Spicy'], 'occasion' => ['Daily wear', 'Gifting']],
    'azure-citrus' => ['gender' => 'Unisex', 'top' => ['Lemon', 'Lime'], 'heart' => ['Green leaves'], 'base' => ['Sandalwood'],
        'accords' => ['Citrus', 'Fresh', 'Woody'], 'occasion' => ['Daily wear', 'Gifting']],
    'ruby-spice' => ['gender' => 'Unisex', 'top' => ['Red apple', 'Blood orange'], 'heart' => ['Cinnamon', 'Star anise'], 'base' => ['Vanilla'],
        'accords' => ['Fruity', 'Spicy', 'Citrus', 'Sweet'], 'occasion' => ['Party', 'Festive', 'Gifting']],
    'copy-of-desmi-royal-oud' => ['gender' => 'For him', 'top' => ['Saffron'], 'heart' => ['Oud', 'Rose'], 'base' => ['Amber', 'Sandalwood'],
        'accords' => ['Woody', 'Oud', 'Spicy', 'Amber'], 'occasion' => ['Festive', 'Party', 'Date night']],
    'desmi-midnight-noir' => ['gender' => 'For him', 'top' => ['Bergamot', 'Black pepper'], 'heart' => ['Lavender'], 'base' => ['Patchouli', 'Amber'],
        'accords' => ['Woody', 'Spicy', 'Amber', 'Fresh'], 'occasion' => ['Date night', 'Party']],
    'bleu-de-chanel' => ['gender' => 'For him', 'top' => ['Grapefruit', 'Lemon', 'Mint'], 'heart' => ['Ginger', 'Sea notes'], 'base' => ['Cedarwood', 'Sandalwood'],
        'accords' => ['Fresh', 'Citrus', 'Aquatic', 'Woody'], 'occasion' => ['Daily wear', 'Gifting']],
];

/* field => [name in Admin, type, where it comes from] */
const FIELDS = [
    'gender' => ['Who it is for', 'single_line_text_field', 'gender'],
    'top_notes' => ['Top notes', 'list.single_line_text_field', 'top'],
    'heart_notes' => ['Heart notes', 'list.single_line_text_field', 'heart'],
    'base_notes' => ['Base notes', 'list.single_line_text_field', 'base'],
    'accords' => ['Main accords', 'list.single_line_text_field', 'accords'],
    'occasion_list' => ['Occasions', 'list.single_line_text_field', 'occasion'],
];

ProductFieldDefs::ensure();
$pin = 1;
foreach (FIELDS as $key => [$name, $type]) {
    Database::execute('INSERT IGNORE INTO product_metafield_defs (namespace, mkey, name, description, type, otype, pinned) VALUES (?,?,?,?,?,?,?)',
        ['deshme', $key, $name, 'Shown on the product page', $type, null, $pin++]);
}

$changed = 0;
foreach (DETAILS as $handle => $d) {
    $id = (int) (Database::value('SELECT id FROM products WHERE handle = ?', [$handle]) ?: 0);
    if (!$id) {
        continue;
    }
    foreach (FIELDS as $key => [, $type, $from]) {
        $value = is_array($d[$from]) ? json_encode($d[$from], JSON_UNESCAPED_UNICODE) : $d[$from];
        $changed += Database::execute('INSERT IGNORE INTO product_metafields (product_id, namespace, mkey, type, value) VALUES (?,?,?,?,?)',
            [$id, 'deshme', $key, $type, $value]) ? 1 : 0;
    }
    /* tags for the shop's filters, only when the owner has not set who it is for already */
    $tags = array_column(Database::all('SELECT tag FROM product_tags WHERE product_id = ?', [$id]), 'tag');
    $hasWho = (bool) preg_grep('/^(for her|for him|unisex)$/i', $tags);
    foreach ($hasWho ? [] : [$d['gender'], ...$d['occasion']] as $t) {
        Database::execute('INSERT IGNORE INTO product_tags (product_id, tag) VALUES (?, ?)', [$id, $t]);
        $changed++;
    }
}

if ($changed) {
    Cache::flush('pages');
    Cache::flush('data');
}
echo "Product details: $changed filled.\n";
