<?php
/** Admin > Online Store > Home page: wording, big slider and side menu of the website (owner, 24 Dec 2026). */

declare(strict_types=1);

namespace App\Api;

use App\Services\SiteHome;

final class SiteHomeApi
{
    public function get(array $in): array
    {
        return SiteHome::get();
    }

    /** text {key: words}, slides [...], menu [...]: only the parts that are sent */
    public function save(array $in): array
    {
        try {
            return SiteHome::save($in);
        } catch (\InvalidArgumentException $e) {
            throw new ApiException($e->getMessage(), 422);
        }
    }

    public function reset(array $in): array
    {
        return SiteHome::reset((string) ($in['part'] ?? ''));
    }

    /** Form field: file (PNG / WEBP bottle photo with a see-through background) */
    public function upload(array $in): array
    {
        $f = $_FILES['file'] ?? null;
        if (!is_array($f) || is_array($f['error'] ?? null)) {
            throw new ApiException('No photo was received.', 422);
        }
        $err = (int) ($f['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE || (int) $f['size'] > 8 * 1024 * 1024) {
            throw new ApiException('This photo is too big. It can be up to 8 MB.', 413);
        }
        if ($err !== UPLOAD_ERR_OK || !is_uploaded_file((string) $f['tmp_name'])) {
            throw new ApiException('The photo could not be received. Please try again.', 422);
        }
        try {
            return ['url' => SiteHome::upload((string) file_get_contents((string) $f['tmp_name']))];
        } catch (\InvalidArgumentException $e) {
            throw new ApiException($e->getMessage(), 422);
        }
    }
}
