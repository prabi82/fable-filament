# Internationalization and RTL (Phase 3-5)

Many conversions (especially Gulf/MENA clients like the Al Angham context) are bilingual
Arabic + English with RTL. Decide translatability **per field** in Phase 1, implement in
the data layer, and mirror layouts in the frontend.

## Translatable fields — spatie/laravel-translatable

```bash
composer require spatie/laravel-translatable
```

```php
use Spatie\Translatable\HasTranslations;

class Dish extends Model
{
    use HasTranslations;

    public array $translatable = ['name', 'description'];   // price is NOT translatable
    protected $casts = ['name' => 'array', 'description' => 'array'];
}
```

Stored as JSON: `{"en": "Shuwa", "ar": "الشواء"}`. Access auto-resolves to the current
locale; set explicitly with `$dish->getTranslation('name', 'ar')`.

## Filament — editing both locales

Simplest: a language switcher per form, or side-by-side fields.

```php
use Filament\Forms\Components\{Tabs, TextInput, Textarea};

Tabs::make('Translations')->tabs([
    Tabs\Tab::make('English')->schema([
        TextInput::make('name.en')->required(),
        Textarea::make('description.en'),
    ]),
    Tabs\Tab::make('العربية')->schema([
        TextInput::make('name.ar')->required(),
        Textarea::make('description.ar'),
    ]),
])->columnSpanFull();
```

For many-locale projects consider a plugin
(`filament-spatie-laravel-translatable-plugin`) that adds a locale switcher to resources.
For two locales the Tabs approach is clear and dependency-light.

## Static UI strings — Laravel lang files

Prototype chrome text (button labels, nav, form labels) that is not model data goes in
lang files, mirroring the fable design skills' `messages/{ar,en}.json` if present.

```
lang/
├── en/messages.php
└── ar/messages.php
```

```blade
<a href="{{ route('reserve') }}" class="btn">{{ __('messages.book_now') }}</a>
```

If the prototype already ships `messages/en.json` + `messages/ar.json`, import those keys
directly.

## Locale routing and switching

Prefix routes with locale or use a middleware that sets `app()->setLocale()` from a
segment/cookie:

```php
Route::prefix('{locale}')->whereIn('locale', ['en', 'ar'])->group(function () {
    Route::get('/', HomeController::class)->name('home');
    // ...
});
```

Locale switcher in the header partial:

```blade
<a href="{{ route('home', ['locale' => 'ar']) }}" class="lang-switch">العربية</a>
<a href="{{ route('home', ['locale' => 'en']) }}" class="lang-switch">EN</a>
```

## RTL in the frontend

Set `dir` from the locale and let the prototype's RTL styles (or logical properties) do
the mirroring:

```blade
<html lang="{{ app()->getLocale() }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
```

Fidelity notes:

- Prefer CSS **logical properties** (`margin-inline-start`, `padding-inline`) so one
  stylesheet serves both directions. If the prototype used physical properties
  (`margin-left`), add `[dir="rtl"]` overrides.
- Load an Arabic display font that matches the design weight (e.g. a serif/naskh pairing).
- Mirror icons that imply direction (arrows, chevrons); leave logos/brand marks alone.
- Verify numerals: decide Western (1234) vs Eastern Arabic (١٢٣٤) per design.

## Filament panel locale (optional)

The admin panel can stay English even for a bilingual site — the client edits both
locales via the Tabs above. Only localize the panel itself if admins need it.

## Checklist

- [ ] Per-field translatable decisions match Phase 1 (not everything is translated)
- [ ] Both locales seedable and seeded from prototype content
- [ ] `dir` flips with locale; RTL layout mirrors correctly at all breakpoints
- [ ] Arabic font loaded and matches design weight
- [ ] Locale switch preserves the current page where possible
