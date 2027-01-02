<?php
/**
 * SiteHome: what the owner changes in Admin > Online Store > Home page (owner, 24 Dec 2026).
 *   text    every wording of the home page. The page file (deshme/index.html) marks each one: <!--t:key-->original<!--/t-->
 *           Only changed ones are saved; an empty box brings the original back.
 *   slides  the big slider at the top   (null = the five original perfumes, listed in SLIDES)
 *   menu    the side menu of every page (null = MENU)
 *   video   the video at the top of the shop page ('' = the original, VIDEO). Uploaded videos go to /uploads/videos.
 * All in one setting, "deshme.site" (JSON). Bottle photos go to /uploads/slides (never touched by a deploy).
 */

declare(strict_types=1);

namespace App\Services;

use App\Core\Database;

final class SiteHome
{
    private const KEY = 'deshme.site';
    private const DIR = '/uploads/slides';
    private const VDIR = '/uploads/videos';
    public const VIDEO = '/deshme/video/shop.mp4';
    public const LOOKS = ['ruby' => 'Apple, cinnamon', 'azure' => 'Lemon, lime', 'emerald' => 'Lime, leaves', 'golden' => 'Blood orange, vanilla', 'violet' => 'Orchid, apple'];

    /** group => key => name of the box */
    private const TEXT = [
        'Big slider: last screen' => ['endA' => 'First line (empty = "Five scents.", counted by itself)', 'endB' => 'Second line', 'endC' => 'Small line'],
        'Moving line under the slider' => ['tick1' => 'Text 1', 'tick2' => 'Text 2', 'tick3' => 'Text 3', 'tick4' => 'Text 4'],
        'Signature bottle' => ['pin1s' => 'Small line above the name', 'pin1' => 'Perfume name', 'pinb' => 'Line below the bottle',
            'ing1' => 'Ingredient 1', 'ing2' => 'Ingredient 2', 'ing3' => 'Ingredient 3', 'ing4' => 'Ingredient 4', 'ing5' => 'Ingredient 5', 'ingcap' => 'Line below the ingredients'],
        'Bottle that opens' => ['anaKick' => 'Small line', 'anaTitle' => 'Heading', 'anaText' => 'Text', 'capT' => 'Part 1: name', 'capD' => 'Part 1: about', 'atoT' => 'Part 2: name', 'atoD' => 'Part 2: about',
            'oilT' => 'Part 3: name', 'oilD' => 'Part 3: about', 'gloT' => 'Part 4: name', 'gloD' => 'Part 4: about', 'anaEnd' => 'Heading at the end'],
        'Collection slider' => ['colKick' => 'Small line', 'colTitle' => 'Heading', 'colBtn' => 'Button'],
        'Ritual picture' => ['rit1' => 'Top left', 'rit2' => 'Top right', 'rit3' => 'Bottom left', 'rit4' => 'Bottom right'],
        'Reviews' => ['revTitle' => 'Heading'],
        'Scent finder' => ['sfL' => 'Word on the left', 'sfTitle' => 'Heading', 'sfBtn' => 'Button', 'sfR' => 'Word on the right'],
        'Brand story' => ['man1' => 'Line 1', 'man2' => 'Line 2', 'man3' => 'Line 3', 'stKick' => 'Small line', 'stTitle' => 'Heading', 'stText' => 'Text', 'stBtn' => 'Button', 'stLink' => 'Link beside the button',
            'mis1T' => 'Card 1: small line', 'mis1' => 'Card 1: text', 'mis2T' => 'Card 2: small line', 'mis2' => 'Card 2: text'],
        'Side menu' => ['menuTop' => 'Top line', 'menuFoot' => 'Line at the bottom'],
    ];
    /** Texts that the scripts write, so they are not marked in the page file */
    private const SCRIPT_TEXT = ['endA' => '', 'endB' => 'One bottle.', 'endC' => 'Pick the one that feels like you.', 'menuTop' => "MAISON d'eshme", 'menuFoot' => 'FIRST EDITION · EST. 2026'];

    private const SLIDES = [
        ['look' => 'ruby', 'a' => 'Ruby', 'b' => 'Spice', 'd' => 'Crisp red apple and blood orange over cinnamon and star anise, settling into soft vanilla.'],
        ['look' => 'azure', 'a' => 'Azure', 'b' => 'Citrus', 'd' => 'Sparkling lemon and lime with green leaves, resting on a smooth sandalwood base.'],
        ['look' => 'emerald', 'a' => 'Emerald', 'b' => 'Woods', 'd' => 'Fresh lime and crushed leaves, a touch of star anise and creamy sandalwood.'],
        ['look' => 'golden', 'a' => 'Golden', 'b' => 'Vanilla', 'd' => 'Blood orange and cinnamon wrapped in vanilla orchid and warm vanilla bean.'],
        ['look' => 'violet', 'a' => 'Velvet', 'b' => 'Orchid', 'd' => 'Red apple and vanilla orchid on a soft base of sandalwood and vanilla.'],
    ];
    /** #collections = every published collection, #track = WhatsApp "where is my order" */
    private const MENU = [['t' => 'Home', 'u' => '/'], ['t' => 'Collection', 'u' => '/collections/all'], ['t' => 'Your collections', 'u' => '#collections'], ['t' => 'My Profile', 'u' => '/account'],
        ['t' => 'Our Story', 'u' => '/pages/about'], ['t' => 'Contact', 'u' => '/pages/contact'], ['t' => 'Track Order', 'u' => '#track']];

    /** @return array{text:array<string,string>,slides:?array,menu:?array,video:string} */
    private static function saved(): array
    {
        $s = json_decode(Orders::get(self::KEY, ''), true);
        $s = is_array($s) ? $s : [];
        return ['text' => is_array($s['text'] ?? null) ? $s['text'] : [], 'slides' => is_array($s['slides'] ?? null) ? $s['slides'] : null, 'menu' => is_array($s['menu'] ?? null) ? $s['menu'] : null,
            'video' => is_string($s['video'] ?? null) ? $s['video'] : ''];
    }

    /** key => original wording as the owner types it: new line, *italic*, **bold** @return array<string,string> */
    private static function originals(): array
    {
        $out = self::SCRIPT_TEXT;
        preg_match_all('#<!--t:(\w+)-->(.*?)<!--/t-->#s', (string) file_get_contents(PUBLIC_PATH . '/deshme/index.html'), $m, PREG_SET_ORDER);
        foreach ($m as $x) {
            $t = (string) preg_replace('/[ \t\r\n]+/', ' ', trim($x[2]));
            $t = (string) preg_replace(['#\s*<br ?/?>\s*#', '#</?strong>#', '#</?em>#'], ["\n", '**', '*'], $t);
            $out[$x[1]] = html_entity_decode(strip_tags($t), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        }
        return $out;
    }

    private static function html(string $t): string
    {
        $h = htmlspecialchars($t, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        return str_replace("\n", '<br>', (string) preg_replace(['/\*\*(.+?)\*\*/s', '/\*(.+?)\*/s'], ['<strong>$1</strong>', '<em>$1</em>'], $h));
    }

    // ------------------------------------------------------------------ the website

    /** The owner's wording in the home page. */
    public static function fill(string $html): string
    {
        $text = self::saved()['text'];
        return (string) preg_replace_callback('#<!--t:(\w+)-->(.*?)<!--/t-->#s', static fn(array $m): string => isset($text[$m[1]]) ? self::html((string) $text[$m[1]]) : $m[2], $html);
    }

    /** What the scripts of the pages need (window.DESHME_SITE). Only what the owner changed. */
    public static function forScripts(bool $home): array
    {
        $s = self::saved();
        $on = static fn(array $list): array => array_values(array_filter($list, static fn($x): bool => is_array($x) && !empty($x['on'])));
        $out = ['text' => (object) array_intersect_key($s['text'], self::SCRIPT_TEXT)];
        if ($s['menu'] !== null) {
            $out['menu'] = $on($s['menu']);
        }
        if ($home && $s['slides'] !== null && $on($s['slides'])) {
            $out['slides'] = $on($s['slides']);
        }
        if ($s['video'] !== '') {
            $out['video'] = $s['video'];
        }
        return $out;
    }

    // ------------------------------------------------------------------ Admin

    public static function get(): array
    {
        $s = self::saved();
        $orig = self::originals();
        $groups = [];
        foreach (self::TEXT as $g => $keys) {
            $rows = [];
            foreach ($keys as $k => $label) {
                $rows[] = ['key' => $k, 'label' => $label, 'original' => $orig[$k] ?? '', 'value' => $s['text'][$k] ?? ($orig[$k] ?? '')];
            }
            $groups[] = ['name' => $g, 'rows' => $rows];
        }
        $full = static fn(array $x): array => $x + ['p' => '', 'img' => '', 'on' => true];
        return [
            'groups' => $groups,
            'slides' => array_map($full, $s['slides'] ?? self::SLIDES),
            'menu' => array_map(static fn(array $x): array => $x + ['on' => true], $s['menu'] ?? self::MENU),
            'looks' => self::LOOKS,
            'video' => $s['video'],
            'videoOriginal' => self::VIDEO,
            'products' => Database::all("SELECT handle, title FROM products WHERE status = 'active' ORDER BY title LIMIT 500"),
        ];
    }

    /** @param array<string,mixed> $in text, slides, menu: only the parts that are sent are changed */
    public static function save(array $in): array
    {
        $s = self::saved();
        $line = static fn($v, int $max): string => mb_substr(trim((string) preg_replace('/\s+/u', ' ', is_scalar($v) ? (string) $v : '')), 0, $max);
        if (is_array($in['text'] ?? null)) {
            $orig = self::originals();
            foreach ($in['text'] as $k => $v) {
                if (!isset($orig[$k]) || !is_string($v)) {
                    continue;
                }
                $v = mb_substr(trim(str_replace("\r", '', $v)), 0, 1200);
                if ($v === '' || $v === trim($orig[$k])) {
                    unset($s['text'][$k]);
                } else {
                    $s['text'][$k] = $v;
                }
            }
        }
        if (is_array($in['slides'] ?? null)) {
            $list = [];
            foreach (array_slice($in['slides'], 0, 8) as $x) {
                $x = is_array($x) ? $x : [];
                $one = ['look' => isset(self::LOOKS[$x['look'] ?? '']) ? $x['look'] : 'ruby', 'a' => $line($x['a'] ?? '', 24), 'b' => $line($x['b'] ?? '', 24), 'd' => $line($x['d'] ?? '', 200),
                    'p' => preg_match('/^[a-z0-9-]{1,190}$/', (string) ($x['p'] ?? '')) ? (string) $x['p'] : '',
                    'img' => preg_match('#^' . self::DIR . '/[a-z0-9-]+\.png$#', (string) ($x['img'] ?? '')) ? (string) $x['img'] : '', 'on' => !empty($x['on'])];
                if ($one['a'] === '') {
                    throw new \InvalidArgumentException('Every slide needs a name.');
                }
                $list[] = $one;
            }
            if (!array_filter($list, static fn(array $x): bool => $x['on'])) {
                throw new \InvalidArgumentException('Keep at least one slide switched on.');
            }
            $s['slides'] = $list;
        }
        if (array_key_exists('video', $in)) {
            $v = trim(is_string($in['video']) ? $in['video'] : '');
            if ($v === self::VIDEO) {
                $v = '';
            }
            if ($v !== '' && !preg_match('#^(' . preg_quote(self::VDIR, '#') . '/[a-z0-9-]+\.(mp4|webm)|/deshme/[a-z0-9/_-]+\.(mp4|webm)|https://[^\s"<>\\\\]{4,400}\.(mp4|webm)(\?[^\s"<>\\\\]{0,200})?)$#i', $v)) {
                throw new \InvalidArgumentException('The video link is not right. Upload a video, or paste a full https:// link that ends in .mp4 or .webm');
            }
            $s['video'] = $v;
        }
        if (is_array($in['menu'] ?? null)) {
            $list = [];
            foreach (array_slice($in['menu'], 0, 15) as $x) {
                $x = is_array($x) ? $x : [];
                $t = $line($x['t'] ?? '', 40);
                $u = trim((string) ($x['u'] ?? ''));
                if ($t === '') {
                    throw new \InvalidArgumentException('Every menu line needs a name.');
                }
                if (!in_array($u, ['#collections', '#track'], true) && !preg_match('~^(/(?!/)[^\s"<>\\\\]{0,300}|https://[^\s"<>\\\\]{4,300}|(mailto|tel):[^\s"<>]{3,120})$~', $u)) {
                    throw new \InvalidArgumentException('The link of "' . $t . '" is not right. Start it with / (a page of your shop) or https://');
                }
                $list[] = ['t' => $t, 'u' => $u, 'on' => !empty($x['on'])];
            }
            if (!array_filter($list, static fn(array $x): bool => $x['on'])) {
                throw new \InvalidArgumentException('Keep at least one menu line switched on.');
            }
            $s['menu'] = $list;
        }
        self::store($s);
        return self::get();
    }

    private static function store(array $s): void
    {
        Orders::set(self::KEY, (string) json_encode(['text' => (object) $s['text'], 'slides' => $s['slides'], 'menu' => $s['menu'], 'video' => $s['video']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    /** "slides", "menu" or "video" back to the original */
    public static function reset(string $part): array
    {
        $s = self::saved();
        if ($part === 'slides' || $part === 'menu') {
            $s[$part] = null;
        } elseif ($part === 'video') {
            $s['video'] = '';
        } elseif ($part === 'text') {
            $s['text'] = [];
        }
        self::store($s);
        return self::get();
    }

    /** A bottle photo for a slide: the empty border is cut and it is put on the slider's bottle size, standing on the floor. */
    public static function upload(string $raw): string
    {
        $info = @getimagesizefromstring($raw);
        if ($info === false || !in_array($info[2], [IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
            throw new \InvalidArgumentException('Use a PNG or WEBP photo with a see-through background.');
        }
        if ($info[0] < 100 || $info[1] < 200 || $info[0] * $info[1] > 25_000_000) {
            throw new \InvalidArgumentException('The photo must be between 100 x 200 px and 5000 x 5000 px.');
        }
        $src = @imagecreatefromstring($raw);
        if (!$src instanceof \GdImage) {
            throw new \InvalidArgumentException('This photo could not be read. Try a PNG.');
        }
        imagepalettetotruecolor($src);
        [$w, $h] = [imagesx($src), imagesy($src)];
        $clear = static fn(int $x, int $y): bool => ((imagecolorat($src, $x, $y) >> 24) & 127) > 100;
        if (!$clear(0, 0) || !$clear($w - 1, 0)) {
            throw new \InvalidArgumentException('This photo still has a background. Remove the background first and save it as PNG.');
        }
        [$x0, $y0, $x1, $y1] = [$w, $h, -1, -1];
        $step = max(1, intdiv(max($w, $h), 900));
        for ($y = 0; $y < $h; $y += $step) {
            for ($x = 0; $x < $w; $x += $step) {
                if (!$clear($x, $y)) {
                    [$x0, $y0, $x1, $y1] = [min($x0, $x), min($y0, $y), max($x1, $x), max($y1, $y)];
                }
            }
        }
        if ($x1 < 0) {
            throw new \InvalidArgumentException('This photo is empty.');
        }
        [$cw, $ch] = [min($w, $x1 + $step) - $x0, min($h, $y1 + $step) - $y0];
        [$W, $H] = [522, 1292];
        $k = min($W / $cw, $H / $ch);
        [$nw, $nh] = [max(1, (int) round($cw * $k)), max(1, (int) round($ch * $k))];
        $dst = imagecreatetruecolor($W, $H);
        imagealphablending($dst, false);
        imagesavealpha($dst, true);
        imagefill($dst, 0, 0, (int) imagecolorallocatealpha($dst, 255, 255, 255, 127));
        imagecopyresampled($dst, $src, intdiv($W - $nw, 2), $H - $nh, $x0, $y0, $nw, $nh, $cw, $ch);
        $dir = PUBLIC_PATH . self::DIR;
        if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new \RuntimeException('The folder for the photos could not be made on the server.');
        }
        $name = 'b' . time() . '-' . bin2hex(random_bytes(3)) . '.png';
        if (!@imagepng($dst, $dir . '/' . $name, 8)) {
            throw new \RuntimeException('The photo could not be saved on the server.');
        }
        return self::DIR . '/' . $name;
    }

    /** A video for the shop page (MP4 or WEBM). It is kept as it is, under /uploads/videos. */
    public static function uploadVideo(string $tmp): string
    {
        $head = (string) @file_get_contents($tmp, false, null, 0, 16);
        $ext = substr($head, 4, 4) === 'ftyp' ? 'mp4' : (substr($head, 0, 4) === "\x1A\x45\xDF\xA3" ? 'webm' : '');
        if ($ext === '') {
            throw new \InvalidArgumentException('Use an MP4 or WEBM video.');
        }
        $dir = PUBLIC_PATH . self::VDIR;
        if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new \RuntimeException('The folder for the videos could not be made on the server.');
        }
        $name = 'v' . time() . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
        if (!@move_uploaded_file($tmp, $dir . '/' . $name)) {
            throw new \RuntimeException('The video could not be saved on the server.');
        }
        @chmod($dir . '/' . $name, 0644);
        return self::VDIR . '/' . $name;
    }
}
