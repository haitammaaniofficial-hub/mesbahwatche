<?php

namespace App\Services\Settings;

use App\Models\Setting;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;

/**
 * Key/value store settings, cached as a single map and invalidated on write.
 */
class SettingsRepository
{
    private const CACHE_KEY = 'settings.all';

    /** @var array<string, array{value: mixed, group: string, is_public: bool}>|null */
    private ?array $memo = null;

    public function get(string $key, mixed $default = null): mixed
    {
        return $this->all()[$key]['value'] ?? $default;
    }

    /** @return array<string, mixed> */
    public function public(): array
    {
        return collect($this->all())
            ->filter(fn (array $s) => $s['is_public'])
            ->map(fn (array $s) => $s['value'])
            ->all();
    }

    /** @return array<string, array<string, mixed>> grouped by setting group */
    public function grouped(): array
    {
        $out = [];
        foreach ($this->all() as $key => $s) {
            $out[$s['group']][$key] = $s['value'];
        }

        return $out;
    }

    /** @param array<string, mixed> $values */
    public function setMany(array $values): void
    {
        foreach ($values as $key => $value) {
            Setting::query()->where('key', $key)->update(['value' => json_encode($value)]);
        }
        $this->flush();
    }

    public function set(string $key, mixed $value, string $group = 'general', bool $public = false): void
    {
        Setting::query()->updateOrCreate(['key' => $key], ['value' => $value, 'group' => $group, 'is_public' => $public]);
        $this->flush();
    }

    public function flush(): void
    {
        $this->memo = null;
        Cache::forget(self::CACHE_KEY);
    }

    /** @return array<string, array{value: mixed, group: string, is_public: bool}> */
    private function all(): array
    {
        return $this->memo ??= Cache::rememberForever(self::CACHE_KEY, fn () => Setting::query()
            ->get()
            ->mapWithKeys(fn (Setting $s) => [$s->key => Arr::only($s->toArray(), ['value', 'group', 'is_public'])])
            ->all());
    }
}
