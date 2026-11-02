<?php

namespace Database\Seeders\Support;

use GdImage;
use Illuminate\Support\Facades\Storage;

/**
 * Draws minimalist placeholder illustrations (GD) for the demo catalogue so
 * the storefront can be previewed without real product photography. Replace
 * them with genuine product photos from the admin before launch.
 */
final class ProductArt
{
    public const PALETTE = [
        'gold' => [200, 169, 106],
        'silver' => [201, 204, 209],
        'rose' => [212, 165, 154],
        'black' => [30, 30, 30],
        'brown' => [107, 74, 53],
        'cognac' => [150, 92, 52],
        'navy' => [36, 50, 74],
        'green' => [47, 74, 61],
        'burgundy' => [106, 38, 50],
        'cream' => [239, 230, 216],
        'white' => [250, 248, 244],
        'blue' => [52, 84, 128],
    ];

    private const SS = 2; // supersampling factor for smooth edges

    private GdImage $img;

    private int $w;

    private int $h;

    /**
     * @param  array{metal?: string, strap?: string, dial?: string, body?: string, accent?: string, dark?: bool}  $c
     */
    public function render(string $kind, array $c, string $path, int $width = 900, int $height = 1125): string
    {
        $this->w = $width * self::SS;
        $this->h = $height * self::SS;
        $this->img = imagecreatetruecolor($this->w, $this->h);
        imagealphablending($this->img, true);

        $dark = $c['dark'] ?? false;
        $this->gradient($dark ? [43, 36, 32] : [246, 241, 233], $dark ? [26, 22, 20] : [233, 223, 208]);

        $cx = (int) ($this->w / 2);
        $cy = (int) ($this->h * 0.5);
        $s = min($this->w, $this->h) / 1000;

        $this->shadow($cx, (int) ($cy + 330 * $s), (int) (520 * $s), (int) (70 * $s));

        match ($kind) {
            'watch' => $this->watch($cx, $cy, $s, $c),
            'bag' => $this->bag($cx, $cy, $s, $c),
            'wallet' => $this->wallet($cx, $cy, $s, $c),
            'belt' => $this->belt($cx, $cy, $s, $c),
            'sunglasses' => $this->sunglasses($cx, $cy, $s, $c),
            'cap' => $this->cap($cx, $cy, $s, $c),
            'pack' => $this->pack($cx, $cy, $s, $c),
            default => null,
        };

        return $this->save($path, $width, $height);
    }

    /** Wide editorial banner with a large watch on one side. */
    public function banner(string $path, array $c, int $width = 2000, int $height = 1100): string
    {
        $this->w = $width * self::SS;
        $this->h = $height * self::SS;
        $this->img = imagecreatetruecolor($this->w, $this->h);
        $this->gradient([52, 40, 33], [22, 18, 16], horizontal: true);

        $s = $this->h / 1000 * 0.95;
        $cx = (int) ($this->w * 0.72);
        $cy = (int) ($this->h * 0.52);
        $this->glow($cx, $cy, (int) (520 * $s), [200, 169, 106]);
        $this->watch($cx, $cy, $s, $c);

        return $this->save($path, $width, $height);
    }

    // ── objects ──────────────────────────────────────────────────────────

    private function watch(int $cx, int $cy, float $s, array $c): void
    {
        $metal = $this->color($c['metal'] ?? 'gold');
        $metalDark = $this->color($c['metal'] ?? 'gold', 0.78);
        $strap = $this->color($c['strap'] ?? 'brown');
        $strapDark = $this->color($c['strap'] ?? 'brown', 0.8);
        $dial = $this->color($c['dial'] ?? 'black');
        $marker = ($c['dial'] ?? 'black') === 'white' || ($c['dial'] ?? '') === 'cream' ? $this->color('black') : $metal;

        $sw = (int) (190 * $s);
        $this->roundRect($cx - $sw / 2, $cy - 470 * $s, $cx + $sw / 2, $cy - 150 * $s, 40 * $s, $strap);
        $this->roundRect($cx - $sw / 2, $cy + 150 * $s, $cx + $sw / 2, $cy + 470 * $s, 40 * $s, $strap);
        for ($i = 1; $i <= 3; $i++) {
            $y = (int) ($cy + 170 * $s + $i * 70 * $s);
            imagefilledellipse($this->img, $cx, $y, (int) (22 * $s), (int) (22 * $s), $strapDark);
        }

        imagefilledrectangle($this->img, (int) ($cx + 205 * $s), (int) ($cy - 28 * $s), (int) ($cx + 250 * $s), (int) ($cy + 28 * $s), $metalDark);
        imagefilledellipse($this->img, $cx, $cy, (int) (450 * $s), (int) (450 * $s), $metalDark);
        imagefilledellipse($this->img, $cx, $cy, (int) (425 * $s), (int) (425 * $s), $metal);
        imagefilledellipse($this->img, $cx, $cy, (int) (360 * $s), (int) (360 * $s), $dial);

        imagesetthickness($this->img, max(2, (int) (9 * $s)));
        for ($i = 0; $i < 12; $i++) {
            $a = deg2rad($i * 30);
            $r1 = ($i % 3 === 0 ? 120 : 140) * $s;
            $r2 = 160 * $s;
            imageline($this->img, (int) ($cx + sin($a) * $r1), (int) ($cy - cos($a) * $r1), (int) ($cx + sin($a) * $r2), (int) ($cy - cos($a) * $r2), $marker);
        }
        imagesetthickness($this->img, max(2, (int) (12 * $s)));
        imageline($this->img, $cx, $cy, (int) ($cx + sin(deg2rad(300)) * 95 * $s), (int) ($cy - cos(deg2rad(300)) * 95 * $s), $marker);
        imagesetthickness($this->img, max(2, (int) (8 * $s)));
        imageline($this->img, $cx, $cy, (int) ($cx + sin(deg2rad(60)) * 140 * $s), (int) ($cy - cos(deg2rad(60)) * 140 * $s), $marker);
        imagesetthickness($this->img, 1);
        imagefilledellipse($this->img, $cx, $cy, (int) (22 * $s), (int) (22 * $s), $metal);
    }

    private function bag(int $cx, int $cy, float $s, array $c): void
    {
        $body = $this->color($c['body'] ?? 'black');
        $shade = $this->color($c['body'] ?? 'black', 0.82);
        $accent = $this->color($c['accent'] ?? 'gold');

        imagesetthickness($this->img, (int) (26 * $s));
        imagearc($this->img, $cx, (int) ($cy - 150 * $s), (int) (360 * $s), (int) (380 * $s), 180, 360, $shade);
        imagesetthickness($this->img, 1);

        $this->polygon([
            $cx - 300 * $s, $cy + 300 * $s,
            $cx + 300 * $s, $cy + 300 * $s,
            $cx + 250 * $s, $cy - 150 * $s,
            $cx - 250 * $s, $cy - 150 * $s,
        ], $body);
        $this->polygon([
            $cx - 250 * $s, $cy - 150 * $s,
            $cx + 250 * $s, $cy - 150 * $s,
            $cx + 235 * $s, $cy + 20 * $s,
            $cx - 235 * $s, $cy + 20 * $s,
        ], $shade);
        $this->roundRect($cx - 40 * $s, $cy - 5 * $s, $cx + 40 * $s, $cy + 50 * $s, 10 * $s, $accent);
    }

    private function wallet(int $cx, int $cy, float $s, array $c): void
    {
        $body = $this->color($c['body'] ?? 'brown');
        $shade = $this->color($c['body'] ?? 'brown', 0.8);
        $accent = $this->color($c['accent'] ?? 'gold');

        $this->roundRect($cx - 330 * $s, $cy - 210 * $s, $cx + 330 * $s, $cy + 210 * $s, 36 * $s, $body);
        $this->roundRect($cx - 330 * $s, $cy - 210 * $s, $cx + 330 * $s, $cy - 40 * $s, 36 * $s, $shade);
        imagesetthickness($this->img, max(2, (int) (4 * $s)));
        $this->dashedRect($cx - 305 * $s, $cy - 185 * $s, $cx + 305 * $s, $cy + 185 * $s, $this->color('cream', 0.85));
        imagesetthickness($this->img, 1);
        $this->roundRect($cx - 45 * $s, $cy + 60 * $s, $cx + 45 * $s, $cy + 110 * $s, 8 * $s, $accent);
    }

    private function belt(int $cx, int $cy, float $s, array $c): void
    {
        $body = $this->color($c['body'] ?? 'black');
        $shade = $this->color($c['body'] ?? 'black', 0.8);
        $accent = $this->color($c['accent'] ?? 'silver');

        // Strap laid flat, tip on the right, buckle on the left.
        $this->roundRect($cx - 380 * $s, $cy - 55 * $s, $cx + 440 * $s, $cy + 55 * $s, 50 * $s, $body);
        imagefilledrectangle($this->img, (int) ($cx - 380 * $s), (int) ($cy - 55 * $s), (int) ($cx + 400 * $s), (int) ($cy - 38 * $s), $shade);
        for ($i = 0; $i < 5; $i++) {
            imagefilledellipse($this->img, (int) ($cx + 160 * $s + $i * 50 * $s), $cy, (int) (18 * $s), (int) (18 * $s), $shade);
        }
        imagefilledrectangle($this->img, (int) ($cx - 250 * $s), (int) ($cy - 70 * $s), (int) ($cx - 205 * $s), (int) ($cy + 70 * $s), $shade);
        $t = 24 * $s;
        [$x1, $y1, $x2, $y2] = [$cx - 470 * $s, $cy - 100 * $s, $cx - 320 * $s, $cy + 100 * $s];
        $this->roundRect($x1, $y1, $x2, $y1 + $t, $t / 2, $accent);
        $this->roundRect($x1, $y2 - $t, $x2, $y2, $t / 2, $accent);
        $this->roundRect($x1, $y1, $x1 + $t, $y2, $t / 2, $accent);
        $this->roundRect($x2 - $t, $y1, $x2, $y2, $t / 2, $accent);
        imagefilledrectangle($this->img, (int) ($x1 + $t), (int) ($cy - 8 * $s), (int) ($cx - 300 * $s), (int) ($cy + 8 * $s), $accent);
    }

    private function sunglasses(int $cx, int $cy, float $s, array $c): void
    {
        $frame = $this->color($c['body'] ?? 'black');
        $lens = $this->color($c['accent'] ?? 'black', 0.55);

        foreach ([-1, 1] as $side) {
            $x = (int) ($cx + $side * 190 * $s);
            imagefilledellipse($this->img, $x, $cy, (int) (330 * $s), (int) (270 * $s), $frame);
            imagefilledellipse($this->img, $x, $cy, (int) (290 * $s), (int) (230 * $s), $lens);
            imagesetthickness($this->img, (int) (22 * $s));
            imageline($this->img, (int) ($cx + $side * 345 * $s), (int) ($cy - 60 * $s), (int) ($cx + $side * 450 * $s), (int) ($cy - 80 * $s), $frame);
        }
        imagesetthickness($this->img, (int) (22 * $s));
        imagearc($this->img, $cx, (int) ($cy + 10 * $s), (int) (90 * $s), (int) (70 * $s), 200, 340, $frame);
        imagesetthickness($this->img, 1);
    }

    private function cap(int $cx, int $cy, float $s, array $c): void
    {
        $body = $this->color($c['body'] ?? 'navy');
        $shade = $this->color($c['body'] ?? 'navy', 0.78);
        $accent = $this->color($c['accent'] ?? 'gold');

        imagefilledellipse($this->img, (int) ($cx + 170 * $s), (int) ($cy + 110 * $s), (int) (560 * $s), (int) (170 * $s), $shade);
        imagefilledarc($this->img, $cx, (int) ($cy + 110 * $s), (int) (620 * $s), (int) (560 * $s), 180, 360, $body, IMG_ARC_PIE);
        imagefilledellipse($this->img, $cx, (int) ($cy - 165 * $s), (int) (40 * $s), (int) (30 * $s), $shade);
        $this->roundRect($cx - 50 * $s, $cy - 10 * $s, $cx + 50 * $s, $cy + 40 * $s, 8 * $s, $accent);
    }

    private function pack(int $cx, int $cy, float $s, array $c): void
    {
        $box = $this->color($c['body'] ?? 'black');
        $lid = $this->color($c['body'] ?? 'black', 0.82);
        $ribbon = $this->color($c['accent'] ?? 'gold');

        $this->roundRect($cx - 300 * $s, $cy - 120 * $s, $cx + 300 * $s, $cy + 300 * $s, 10 * $s, $box);
        $this->roundRect($cx - 330 * $s, $cy - 200 * $s, $cx + 330 * $s, $cy - 90 * $s, 10 * $s, $lid);
        imagefilledrectangle($this->img, (int) ($cx - 28 * $s), (int) ($cy - 200 * $s), (int) ($cx + 28 * $s), (int) ($cy + 300 * $s), $ribbon);
        imagefilledrectangle($this->img, (int) ($cx - 300 * $s), (int) ($cy + 70 * $s), (int) ($cx + 300 * $s), (int) ($cy + 120 * $s), $ribbon);
        imagefilledellipse($this->img, (int) ($cx - 90 * $s), (int) ($cy - 250 * $s), (int) (200 * $s), (int) (110 * $s), $ribbon);
        imagefilledellipse($this->img, (int) ($cx + 90 * $s), (int) ($cy - 250 * $s), (int) (200 * $s), (int) (110 * $s), $ribbon);
        imagefilledellipse($this->img, $cx, (int) ($cy - 230 * $s), (int) (70 * $s), (int) (70 * $s), $this->color($c['accent'] ?? 'gold', 0.85));
    }

    // ── primitives ───────────────────────────────────────────────────────

    /** @param array{0:int,1:int,2:int} $a @param array{0:int,1:int,2:int} $b */
    private function gradient(array $a, array $b, bool $horizontal = false): void
    {
        $len = $horizontal ? $this->w : $this->h;
        for ($i = 0; $i < $len; $i++) {
            $t = $i / max(1, $len - 1);
            $col = imagecolorallocate($this->img, (int) ($a[0] + ($b[0] - $a[0]) * $t), (int) ($a[1] + ($b[1] - $a[1]) * $t), (int) ($a[2] + ($b[2] - $a[2]) * $t));
            $horizontal ? imageline($this->img, $i, 0, $i, $this->h, $col) : imageline($this->img, 0, $i, $this->w, $i, $col);
        }
    }

    private function shadow(int $cx, int $cy, int $w, int $h): void
    {
        for ($i = 10; $i > 0; $i--) {
            $col = imagecolorallocatealpha($this->img, 60, 45, 30, 127 - (int) (5 * (11 - $i) / 1.5));
            imagefilledellipse($this->img, $cx, $cy, (int) ($w * $i / 10), (int) ($h * $i / 10), $col);
        }
    }

    /** @param array{0:int,1:int,2:int} $rgb */
    private function glow(int $cx, int $cy, int $r, array $rgb): void
    {
        for ($i = 20; $i > 0; $i--) {
            $col = imagecolorallocatealpha($this->img, $rgb[0], $rgb[1], $rgb[2], 124);
            imagefilledellipse($this->img, $cx, $cy, (int) ($r * 2 * $i / 20), (int) ($r * 2 * $i / 20), $col);
        }
    }

    private function roundRect(float $x1, float $y1, float $x2, float $y2, float $r, int $col): void
    {
        [$x1, $y1, $x2, $y2, $r] = array_map('intval', [$x1, $y1, $x2, $y2, $r]);
        imagefilledrectangle($this->img, $x1 + $r, $y1, $x2 - $r, $y2, $col);
        imagefilledrectangle($this->img, $x1, $y1 + $r, $x2, $y2 - $r, $col);
        foreach ([[$x1 + $r, $y1 + $r], [$x2 - $r, $y1 + $r], [$x1 + $r, $y2 - $r], [$x2 - $r, $y2 - $r]] as [$x, $y]) {
            imagefilledellipse($this->img, $x, $y, $r * 2, $r * 2, $col);
        }
    }

    private function dashedRect(float $x1, float $y1, float $x2, float $y2, int $col): void
    {
        imagesetstyle($this->img, array_merge(array_fill(0, 18, $col), array_fill(0, 12, IMG_COLOR_TRANSPARENT)));
        imagerectangle($this->img, (int) $x1, (int) $y1, (int) $x2, (int) $y2, IMG_COLOR_STYLED);
    }

    /** @param list<float> $points */
    private function polygon(array $points, int $col): void
    {
        imagefilledpolygon($this->img, array_map('intval', $points), $col);
    }

    private function color(string $name, float $factor = 1.0): int
    {
        [$r, $g, $b] = self::PALETTE[$name] ?? self::PALETTE['black'];

        return imagecolorallocate($this->img, min(255, (int) ($r * $factor)), min(255, (int) ($g * $factor)), min(255, (int) ($b * $factor)));
    }

    private function save(string $path, int $width, int $height): string
    {
        $out = imagecreatetruecolor($width, $height);
        imagecopyresampled($out, $this->img, 0, 0, 0, 0, $width, $height, $this->w, $this->h);
        ob_start();
        imagejpeg($out, null, 86);
        Storage::disk('public')->put($path, (string) ob_get_clean());
        imagedestroy($out);
        imagedestroy($this->img);

        return $path;
    }
}
