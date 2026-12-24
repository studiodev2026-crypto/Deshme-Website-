<?php
/**
 * Website entry. Every address that is not a real file ends up here (nginx: try_files ... /index.php).
 *
 * The Deshme storefront (demo) lives in /deshme: home, shop/collections, product pages,
 * and the contact, privacy policy and return & exchange pages.
 * Cart, checkout, payment and other server addresses still go to the backend (backend/store.php).
 */

declare(strict_types=1);

$path = rawurldecode((string) (parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/'));
if ($path !== '/') {
    $path = rtrim($path, '/');
}
$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

// Addresses the backend answers (cart, checkout, payments, SEO files, pixels ...)
$backend = ['/cart', '/checkout', '/discount/', '/variants/', '/o/', '/pay/', '/tm-', '/robots.txt', '/sitemap.xml', '/llms.txt', '/cdn/'];
$toBackend = $method !== 'GET' && $method !== 'HEAD';
foreach ($backend as $prefix) {
    if (str_starts_with($path, $prefix)) {
        $toBackend = true;
        break;
    }
}
if (preg_match('#^/products/.+\.js(on)?$#', $path)) {
    $toBackend = true;
}
if ($toBackend) {
    require __DIR__ . '/backend/store.php';
    return;
}

// Deshme storefront pages
$page = '404.html';
if ($path === '/' || $path === '/index.html') {
    $page = 'index.html';
} elseif ($path === '/shop' || $path === '/collections' || preg_match('#^/collections/[a-z0-9-]+$#', $path)) {
    $page = 'shop.html';
} elseif (preg_match('#^/products/[a-z0-9-]+$#', $path)) {
    $page = 'product.html';
} elseif (preg_match('#^/r/[A-Za-z0-9]{8}$#', $path)) {      // the personal review link of one order (Admin > Reviews)
    $page = 'review.html';
} elseif ($path === '/account') {                                // OTP login, orders and tracking
    $page = 'account.html';
} elseif (in_array($path, ['/pages/contact', '/pages/contact-us', '/contact'], true)) {
    $page = 'contact.html';
} elseif (in_array($path, ['/pages/privacy-policy', '/policies/privacy-policy'], true)) {
    $page = 'privacy-policy.html';
} elseif (in_array($path, ['/pages/return-exchange', '/pages/return-and-exchange', '/pages/returns', '/policies/refund-policy'], true)) {
    $page = 'return-exchange.html';
} elseif (in_array($path, ['/pages/terms', '/pages/terms-and-conditions', '/pages/terms-of-service', '/policies/terms-of-service', '/terms'], true)) {
    $page = 'terms.html';
} elseif (in_array($path, ['/pages/shipping-policy', '/pages/shipping', '/policies/shipping-policy', '/shipping'], true)) {
    $page = 'shipping-policy.html';
} elseif (in_array($path, ['/pages/about', '/pages/about-us', '/about'], true)) {
    $page = 'about.html';
}

$status = $page === '404.html' ? 404 : 200;
$html = null;
if ($method === 'GET' || $method === 'HEAD') {
    try {                                                            // the owner's wording, Google / WhatsApp facts, Pixel and Analytics
        require_once __DIR__ . '/backend/app/bootstrap.php';
        [$status, $html] = \App\Theme\Storefront::render($page, $path);
    } catch (\Throwable $e) {                                         // e.g. the database is away: the page itself still opens
        error_log('storefront: ' . $e->getMessage());
        $html = null;
    }
}
header_remove('X-Robots-Tag');                                       // pages that Google must not list say so themselves
http_response_code($status);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
if ($method === 'GET') {
    echo $html ?? file_get_contents(__DIR__ . '/deshme/' . $page);
}
