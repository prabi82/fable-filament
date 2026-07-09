# Settings and singletons (Phase 4)

Global chrome (logo, nav, contact, hours, socials, footer) and one-off page copy are
**singletons** — one editable instance, never a collection. Two solid patterns.

## Option A — spatie/laravel-settings (recommended for typed settings)

```bash
composer require spatie/laravel-settings
php artisan vendor:publish --provider="Spatie\LaravelSettings\LaravelSettingsServiceProvider" --tag="migrations"
php artisan migrate
```

Define a settings class:

```php
use Spatie\LaravelSettings\Settings;

class SiteSettings extends Settings
{
    public string $site_name;
    public ?string $logo;
    public ?string $phone;
    public ?string $whatsapp;
    public ?string $hero_title;
    public ?string $hero_subtitle;
    public ?string $hero_image;
    public array $hours;        // [['day' => 'Sun-Thu', 'open' => '10:00', 'close' => '23:00']]
    public array $socials;      // ['instagram' => '...', 'x' => '...']
    public ?string $footer_address;

    public static function group(): string
    {
        return 'site';
    }
}
```

Seed defaults in a settings migration so `migrate:fresh` reproduces the prototype.

## Option B — single-row Eloquent model (no package)

```php
// migration: settings table with key/value OR one typed row
// App\Models\Setting with a helper
class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function get(string $key, $default = null)
    {
        return static::query()->where('key', $key)->value('value') ?? $default;
    }
}
```

## Filament settings page

A custom Page with a form (not a resource — there is only one record):

```php
use Filament\Pages\Page;
use Filament\Schemas\Schema;
use Filament\Forms\Components\{FileUpload, Repeater, TextInput};

class ManageSettings extends Page
{
    protected static string|\BackedEnum|null $navigationIcon = \Filament\Support\Icons\Heroicon::OutlinedCog6Tooth;
    protected static string|\UnitEnum|null $navigationGroup = 'Settings';
    protected string $view = 'filament.pages.manage-settings';

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(app(SiteSettings::class)->toArray());
    }

    public function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('site_name')->required(),
            FileUpload::make('logo')->image()->directory('brand')->disk('public'),
            TextInput::make('phone'),
            TextInput::make('whatsapp'),
            TextInput::make('hero_title'),
            TextInput::make('hero_subtitle'),
            FileUpload::make('hero_image')->image()->directory('brand')->disk('public'),
            Repeater::make('hours')->schema([
                TextInput::make('day')->required(),
                TextInput::make('open'),
                TextInput::make('close'),
            ]),
        ])->statePath('data');
    }

    public function save(): void
    {
        $settings = app(SiteSettings::class);
        $settings->fill($this->form->getState());
        $settings->save();
        \Filament\Notifications\Notification::make()->title('Settings saved')->success()->send();
    }
}
```

```blade
{{-- resources/views/filament/pages/manage-settings.blade.php --}}
<x-filament-panels::page>
    <form wire:submit="save" class="space-y-6">
        {{ $this->form }}
        <x-filament::button type="submit">Save</x-filament::button>
    </form>
</x-filament-panels::page>
```

## Menus

If the client edits navigation, model `MenuItem` (label, url, sort, parent_id, locale) as a
reorderable resource. Otherwise keep nav in the header partial (static) — most conversions
do not need editable menus.

## Frontend helper

Expose settings to Blade cleanly:

```php
// app/helpers.php (autoloaded via composer files)
function settings(string $key, $default = null) {
    return app(SiteSettings::class)->{$key} ?? $default;
}
function settings_image(string $key): ?string {
    $v = settings($key);
    return $v ? \Storage::disk('public')->url($v) : null;
}
```

```blade
<img src="{{ settings_image('logo') }}" alt="{{ settings('site_name') }}">
<a href="tel:{{ settings('phone') }}">{{ settings('phone') }}</a>
```

Share globally via a view composer or `View::share` in a service provider so the header
and footer partials always have settings without every controller passing them.
