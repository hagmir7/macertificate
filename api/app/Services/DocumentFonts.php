<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

class DocumentFonts
{
    public static function all(): array
    {
        return json_decode(file_get_contents(base_path('../shared/fonts.json')), true, 512, JSON_THROW_ON_ERROR);
    }

    public static function resolve(?string $id, string $locale, string $type = 'free'): array
    {
        $id ??= $type === 'grid' ? 'sans' : ($locale === 'ar' ? 'tajawal' : 'serif');
        foreach (self::all() as $font) {
            if ($font['id'] === $id && in_array($locale, $font['locales'], true)) {
                return $font;
            }
        }
        throw ValidationException::withMessages(['font' => 'Choose a font compatible with this document language.']);
    }

    public static function configuration(): array
    {
        $configuration = [];
        foreach (self::all() as $font) {
            $configuration[$font['pdf']] = ['R' => $font['regular'], 'B' => $font['bold'], 'useOTL' => in_array('ar', $font['locales'], true) ? 0xFF : 0, 'useKashida' => 0];
        }

        return $configuration;
    }
}
