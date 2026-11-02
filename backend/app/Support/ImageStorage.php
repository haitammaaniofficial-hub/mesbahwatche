<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Stores validated uploads on the public disk under random names, so client
 * file names never reach the filesystem.
 */
class ImageStorage
{
    public function store(UploadedFile $file, string $folder): string
    {
        $extension = $file->guessExtension() ?: 'jpg';

        return $file->storeAs($folder, Str::ulid()->toBase32().'.'.strtolower($extension), 'public');
    }

    public function delete(?string $path): void
    {
        if ($path && ! Str::startsWith($path, ['http://', 'https://'])) {
            Storage::disk('public')->delete($path);
        }
    }
}
