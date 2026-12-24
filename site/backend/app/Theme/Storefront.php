<?php
/**
 * Storefront: finishes a page file of /deshme on the server, before it is sent (called by /index.php).
 *   - the owner's wording, slider and menu (Admin > Online Store > Home page)
 *   - what Google and WhatsApp read: title, description, main address, share picture, price and stock
 *   - Meta Pixel and Google Analytics, when they are switched on in Admin > Marketing (never for logged-in staff)
 */

declare(strict_types=1);

namespace App\Theme;

use App\Core\Database;
use App\Services\SiteHome;

final class Storefront
{
    private const BRAND = "d'eshme";
    /** A product cheaper than this (rupees) is a payment test: it is on sale, but Google is not told about it */
    public const TEST_PRICE = 10;
    /** Pages with one fixed main address */
    private const PAGES = ['index.html' => '/', 'about.html' => '/pages/about', 'contact.html' => '/pages/contact', 'privacy-policy.html' => '/pages/privacy-policy',
        'return-exchange.html' => '/pages/return-exchange', 'terms.html' => '/pages/terms', 'shipping-policy.html' => '/pages/shipping-policy'];

    /** @return array{0:int,1:string} status code and page */
    public static function render(string $file, string $path): array
    {
        Database::pdo(true);                                                       // no database: stop here, /index.php sends the plain page file
        $html = (string) file_get_contents(PUBLIC_PATH . '/deshme/' . $file);
        $status = $file === '404.html' ? 404 : 200;
        $canon = self::PAGES[$file] ?? '';
        $title = $desc = $img = $extra = '';
        $ld = [];
        $type = 'website';

        if ($file === 'index.html') {
            $html = SiteHome::fill($html);
            $ld[] = ['@context' => 'https://schema.org', '@type' => 'Organization', 'name' => self::BRAND, 'legalName' => 'Aadhya Shakti Global', 'url' => Seo::SITE . '/', 'logo' => Seo::SITE . '/deshme/img/logo.png', 'email' => 'support@deshme.com'];
            $ld[] = ['@context' => 'https://schema.org', '@type' => 'WebSite', 'name' => self::BRAND, 'url' => Seo::SITE . '/'];
        } elseif ($file === 'shop.html') {
            $h = str_starts_with($path, '/collections/') ? substr($path, 13) : 'all';
            $c = $h === 'all' ? [] : Database::one('SELECT title, seo_title, seo_description, description_html FROM collections WHERE handle = ? AND is_published = 1', [$h]);
            if ($h !== 'all' && !$c) {
                $status = 404;
            } else {
                $canon = '/collections/' . $h;
                if ($c) {
                    $title = ($c['seo_title'] ?: $c['title']) . ' | ' . self::BRAND;
                    $desc = self::plain((string) ($c['seo_description'] ?: $c['description_html'])) ?: $c['title'] . ": long-lasting d'eshme perfumes, made in India.";
                }
            }
        } elseif ($file === 'product.html') {
            $p = Database::one("SELECT p.id, p.handle, p.title, p.seo_title, p.seo_description, p.description_html, p.product_type, p.rating, p.rating_count,
                    (SELECT COALESCE(NULLIF(i.src_local, ''), i.src_original) FROM product_images i WHERE i.product_id = p.id AND i.media_type = 'image' ORDER BY i.position, i.id LIMIT 1) img
                FROM products p WHERE p.handle = ? AND p.status = 'active'", [substr($path, 10)]);
            $vs = $p ? Database::all("SELECT id, title, price, sku, (track_inventory = 0 OR inventory_qty > 0 OR inventory_policy <> 'deny') ok FROM product_variants
                WHERE product_id = ? AND COALESCE(channel, 'all') <> 'admin' ORDER BY position, id", [(int) $p['id']]) : [];
            if (!$p || !$vs) {
                $status = 404;
            } else {
                $type = 'product';
                $low = (float) min(array_column($vs, 'price'));
                $canon = $low >= self::TEST_PRICE ? '/products/' . $p['handle'] : '';
                $title = ($p['seo_title'] ?: $p['title']) . ' | ' . self::BRAND;
                $desc = self::plain((string) ($p['seo_description'] ?: $p['description_html'])) ?: $p['title'] . ": a long-lasting perfume by d'eshme, made in India.";
                $img = self::shareImage((int) $p['id'], (string) $p['img']);
                $url = Seo::SITE . '/products/' . $p['handle'];
                $item = ['@context' => 'https://schema.org', '@type' => 'Product', 'name' => $p['title'], 'url' => $url, 'description' => $desc, 'brand' => ['@type' => 'Brand', 'name' => self::BRAND],
                    'image' => [str_starts_with((string) $p['img'], '/') ? Seo::SITE . $p['img'] : ($p['img'] ?: Seo::SITE . '/deshme/img/share.jpg')],
                    'offers' => array_map(static fn(array $v): array => ['@type' => 'Offer', 'url' => $url . '?variant=' . $v['id'], 'priceCurrency' => 'INR', 'price' => number_format((float) $v['price'], 2, '.', ''),
                        'availability' => 'https://schema.org/' . ((int) $v['ok'] ? 'InStock' : 'OutOfStock'), 'itemCondition' => 'https://schema.org/NewCondition'], $vs)];
                if ((int) $p['rating_count'] > 0 && (float) $p['rating'] > 0) {
                    $item['aggregateRating'] = ['@type' => 'AggregateRating', 'ratingValue' => round((float) $p['rating'], 1), 'reviewCount' => (int) $p['rating_count']];
                }
                $ld[] = $item;
                $extra .= '<meta property="product:price:amount" content="' . number_format($low, 2, '.', '') . '"><meta property="product:price:currency" content="INR">'
                    // the Meta and Google scripts read the opened product from here
                    . '<script>window.__TM_PRODUCT=' . self::json(['title' => $p['title'], 'type' => (string) $p['product_type'], 'variants' => array_map(static fn(array $v): array => ['id' => (int) $v['id'], 'title' => $v['title'], 'price' => (float) $v['price'], 'available' => (bool) (int) $v['ok']], $vs)]) . '</script>';
            }
        }

        if ($title !== '') {
            $html = (string) preg_replace_callback('#<title>[^<]*</title>#', static fn(): string => '<title>' . self::e($title) . '</title>', $html, 1);
        } elseif (preg_match('#<title>([^<]*)</title>#', $html, $m)) {
            $title = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5);
        }
        if ($desc === '' && preg_match('#<meta name="description" content="([^"]*)"#', $html, $m)) {
            $desc = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5);
        } elseif ($desc !== '') {
            $html = (string) preg_replace('#<meta name="description"[^>]*>\n?#', '', $html);
            $extra .= '<meta name="description" content="' . self::e($desc) . '">';
        }
        if ($canon === '') {
            $extra .= '<meta name="robots" content="noindex">';                    // not found, the customer's own pages, test products
        } else {
            $extra .= '<link rel="canonical" href="' . self::e(Seo::SITE . $canon) . '"><meta property="og:url" content="' . self::e(Seo::SITE . $canon) . '">';
        }
        $extra .= '<meta property="og:site_name" content="' . self::e(self::BRAND) . '"><meta property="og:type" content="' . $type . '"><meta property="og:title" content="' . self::e($title) . '">'
            . ($desc !== '' ? '<meta property="og:description" content="' . self::e($desc) . '">' : '')
            . '<meta property="og:image" content="' . self::e(Seo::SITE . ($img ?: '/deshme/img/share.jpg')) . '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">';
        foreach ($ld as $j) {
            $extra .= '<script type="application/ld+json">' . self::json($j) . '</script>';
        }
        $extra .= '<script>window.DESHME_SITE=' . self::json(SiteHome::forScripts($file === 'index.html')) . '</script>';
        $pos = (int) stripos($html, '</head>');
        $html = substr($html, 0, $pos) . $extra . "\n" . substr($html, $pos);

        if ($file !== 'review.html') {                                             // that address holds the customer's private review key
            $staff = Front::isAdmin();
            $html = GaFront::inject(PixelFront::inject($html, $staff), $staff, $status === 404);
        }
        return [$status, $html];
    }

    private static function e(string $s): string
    {
        return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    private static function json(array $d): string
    {
        return (string) json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    private static function plain(string $html): string
    {
        $t = trim((string) preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(str_replace('<', ' <', $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
        return mb_strlen($t) <= 160 ? $t : rtrim((string) preg_replace('/\s\S*$/u', '', mb_substr($t, 0, 158)), ' ,.;:-') . '…';
    }

    /** The product photo as a 1200 x 630 JPG on ivory, for WhatsApp / Facebook previews. Made once per photo, '' when it cannot be made. */
    private static function shareImage(int $id, string $src): string
    {
        $from = PUBLIC_PATH . $src;
        if (!preg_match('#^/uploads/[\w./-]+$#', $src) || str_contains($src, '..') || !is_file($from)) {
            return '';
        }
        $url = '/uploads/share/p' . $id . '-' . substr(md5($src . filemtime($from)), 0, 10) . '.jpg';
        if (is_file(PUBLIC_PATH . $url)) {
            return $url;
        }
        $im = @imagecreatefromstring((string) file_get_contents($from));
        if (!$im instanceof \GdImage || (!is_dir(PUBLIC_PATH . '/uploads/share') && !@mkdir(PUBLIC_PATH . '/uploads/share', 0775, true))) {
            return '';
        }
        $out = imagecreatetruecolor(1200, 630);
        imagefill($out, 0, 0, (int) imagecolorallocate($out, 246, 241, 233));
        $k = min(1100 / imagesx($im), 590 / imagesy($im));
        [$w, $h] = [(int) round(imagesx($im) * $k), (int) round(imagesy($im) * $k)];
        imagecopyresampled($out, $im, intdiv(1200 - $w, 2), intdiv(630 - $h, 2), 0, 0, $w, $h, imagesx($im), imagesy($im));
        return @imagejpeg($out, PUBLIC_PATH . $url, 86) ? $url : '';
    }
}
