<?php
/**
 * d'eshme storefront API (read-only JSON). The website pages in /deshme read the products from here.
 *
 *   /deshme/api.php?a=catalog   every Active product: sizes (variants) with prices, pictures, collections, tags
 *   /deshme/api.php?a=product&handle=oud-royale   one Active product (with the full description)
 *
 * Only products with status Active in Admin > Products are shown. Sizes marked "Admin only" are left out.
 * Prices are in rupees. A size is "available" unless stock is tracked, at 0, and selling at 0 is not allowed.
 */

declare(strict_types=1);

require __DIR__ . '/../backend/app/bootstrap.php';

use App\Core\Database;

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=60');

/** /uploads/... pictures go through the resizer (/cdn/img/...?width=N); other addresses stay as they are. */
function ds_img(?string $src, int $width): string
{
    $src = (string) $src;
    if (str_starts_with($src, '/uploads/')) {
        return '/cdn/img/' . substr($src, 9) . '?width=' . $width;
    }
    return $src;
}

function ds_text(string $html, int $max): string
{
    $t = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(str_replace(['</p>', '<br>', '<br/>', '<br />'], ' ', $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
    return mb_strlen($t) > $max ? rtrim(mb_substr($t, 0, $max - 1)) . '…' : $t;
}

/** @param list<array<string,mixed>> $rows products rows @return list<array<string,mixed>> */
function ds_products(array $rows, bool $full): array
{
    if (!$rows) {
        return [];
    }
    $ids = array_map(static fn($r): int => (int) $r['id'], $rows);
    $in = implode(',', array_fill(0, count($ids), '?'));

    $variants = [];
    foreach (Database::all("SELECT id, product_id, title, option1, option2, option3, price, compare_at_price, inventory_qty, inventory_policy, track_inventory, image_id
            FROM product_variants WHERE product_id IN ($in) AND COALESCE(channel, 'all') <> 'admin' ORDER BY position, id", $ids) as $v) {
        $variants[(int) $v['product_id']][] = $v;
    }
    $images = [];
    foreach (Database::all("SELECT id, product_id, src_local, src_original, alt FROM product_images
            WHERE product_id IN ($in) AND media_type = 'image' ORDER BY position, id", $ids) as $im) {
        $images[(int) $im['product_id']][] = $im;
    }
    $cols = [];
    foreach (Database::all("SELECT cp.product_id, c.handle, c.title FROM collection_products cp JOIN collections c ON c.id = cp.collection_id
            WHERE cp.product_id IN ($in) AND c.is_published = 1", $ids) as $c) {
        $cols[(int) $c['product_id']][] = $c['handle'];
    }
    $tags = [];
    foreach (Database::all("SELECT product_id, tag FROM product_tags WHERE product_id IN ($in)", $ids) as $t) {
        $tags[(int) $t['product_id']][] = $t['tag'];
    }

    $out = [];
    foreach ($rows as $p) {
        $id = (int) $p['id'];
        $imgList = [];
        $imgById = [];
        foreach ($images[$id] ?? [] as $im) {
            $src = (string) ($im['src_local'] ?: $im['src_original']);
            if ($src === '') {
                continue;
            }
            $one = ['src' => ds_img($src, 900), 'thumb' => ds_img($src, 400), 'alt' => (string) $im['alt']];
            $imgList[] = $one;
            $imgById[(int) $im['id']] = $one['src'];
        }
        $vs = [];
        foreach ($variants[$id] ?? [] as $v) {
            $available = !((int) $v['track_inventory'] === 1 && (int) $v['inventory_qty'] <= 0 && $v['inventory_policy'] === 'deny');
            $vs[] = [
                'id' => (int) $v['id'],
                'title' => $v['title'] === 'Default Title' ? '' : (string) $v['title'],
                'price' => (float) $v['price'],
                'compare' => $v['compare_at_price'] !== null && (float) $v['compare_at_price'] > (float) $v['price'] ? (float) $v['compare_at_price'] : null,
                'available' => $available,
                'image' => $v['image_id'] ? ($imgById[(int) $v['image_id']] ?? null) : null,
            ];
        }
        if (!$vs) {
            continue;       // nothing to sell
        }
        $item = [
            'id' => $id,
            'handle' => (string) $p['handle'],
            'title' => (string) $p['title'],
            'type' => (string) $p['product_type'],
            'vendor' => (string) $p['vendor'],
            'short' => ds_text((string) $p['description_html'], 110),
            'image' => $imgList[0]['thumb'] ?? null,
            'images' => $imgList,
            'variants' => $vs,
            'collections' => $cols[$id] ?? [],
            'tags' => $tags[$id] ?? [],
            'rating' => $p['rating'] !== null ? (float) $p['rating'] : null,
            'reviews' => (int) $p['rating_count'],
            'sold' => (int) $p['units_sold'],
            'created' => (string) $p['created_at'],
        ];
        if ($full) {
            $item['description'] = (string) $p['description_html'];
            $item['seoTitle'] = (string) $p['seo_title'];
            $item['seoDescription'] = (string) $p['seo_description'];
        }
        $out[] = $item;
    }
    return $out;
}

$fields = 'id, handle, title, description_html, vendor, product_type, seo_title, seo_description, rating, rating_count, units_sold, created_at';
try {
    $a = (string) ($_GET['a'] ?? '');
    if ($a === 'catalog') {
        $rows = Database::all("SELECT $fields FROM products WHERE status = 'active' ORDER BY COALESCE(published_at, created_at) DESC, id DESC LIMIT 1000");
        $collections = Database::all("SELECT c.handle, c.title, COUNT(p.id) n FROM collections c
                JOIN collection_products cp ON cp.collection_id = c.id JOIN products p ON p.id = cp.product_id AND p.status = 'active'
                WHERE c.is_published = 1 GROUP BY c.id, c.handle, c.title ORDER BY c.title");
        $shipFrom = 0;
        try {
            $shipFrom = (int) (\App\Services\Checkout::settings()['ship_from'] ?? 0);    // Settings > Payments & checkout: free shipping above
        } catch (\Throwable) {
        }
        echo json_encode(['ship_from' => $shipFrom, 'products' => ds_products($rows, false), 'collections' => array_map(static fn($c): array => ['handle' => $c['handle'], 'title' => $c['title'], 'count' => (int) $c['n']], $collections)],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }
    if ($a === 'product') {
        $handle = (string) ($_GET['handle'] ?? '');
        $row = preg_match('/^[a-z0-9-]{1,255}$/', $handle) ? Database::one("SELECT $fields FROM products WHERE handle = ? AND status = 'active'", [$handle]) : null;
        $list = $row ? ds_products([$row], true) : [];
        if (!$list) {
            http_response_code(404);
            echo '{"error":"not_found"}';
            exit;
        }
        echo json_encode(['product' => $list[0]], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }
    http_response_code(404);
    echo '{"error":"unknown"}';
} catch (\Throwable $e) {
    app_log('deshme api: ' . $e->getMessage());
    http_response_code(500);
    echo '{"error":"server"}';
}
