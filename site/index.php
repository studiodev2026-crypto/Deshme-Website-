<?php
/**
 * Website entry. Every address that is not a real file ends up here (nginx: try_files ... /index.php).
 *
 * The Deshme storefront (demo) lives in /deshme: home, shop/collections and product pages.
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
}

http_response_code($page === '404.html' ? 404 : 200);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
if ($method === 'GET') {
    readfile(__DIR__ . '/deshme/' . $page);
}
