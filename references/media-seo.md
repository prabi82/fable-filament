# Media and SEO (Phase 4)

## Media handling

### Baseline — FileUpload + public disk

Simplest, no packages. Requires `php artisan storage:link`.

```php
FileUpload::make('image')->image()->directory('dishes')->disk('public')
    ->imageEditor()                 // crop/rotate in admin
    ->maxSize(4096)                 // KB
    ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp']);
```

Render with the stored path:

```php
public function getImageUrlAttribute(): ?string
{
    return $this->image ? \Storage::disk('public')->url($this->image) : null;
}
```

### Responsive/optimized — spatie/laravel-medialibrary

Use when the prototype needs multiple sizes or WebP conversions.

```bash
composer require spatie/laravel-medialibrary
php artisan vendor:publish --provider="Spatie\MediaLibrary\MediaLibraryServiceProvider" --tag="medialibrary-migrations"
php artisan migrate
```

```php
use Spatie\MediaLibrary\{HasMedia, InteractsWithMedia};
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Dish extends Model implements HasMedia
{
    use InteractsWithMedia;

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('card')->width(600)->height(450)->sharpen(8);
        $this->addMediaConversion('hero')->width(1600)->height(900);
    }
}
```

Filament field:

```php
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;

SpatieMediaLibraryFileUpload::make('image')
    ->collection('dish')
    ->image()
    ->conversion('card');
```

Frontend:

```blade
<img src="{{ $dish->getFirstMediaUrl('dish', 'card') }}"
     srcset="{{ $dish->getFirstMediaUrl('dish', 'card') }} 600w,
             {{ $dish->getFirstMediaUrl('dish', 'hero') }} 1600w"
     alt="{{ $dish->name }}" class="card__img">
```

## SEO

### Per-model SEO fields

Add to any model with a public URL:

```php
// migration
$table->string('meta_title')->nullable();
$table->text('meta_description')->nullable();
$table->string('og_image')->nullable();
```

Filament (group in a collapsible section):

```php
Section::make('SEO')->schema([
    TextInput::make('meta_title')->maxLength(60),
    Textarea::make('meta_description')->maxLength(160),
    FileUpload::make('og_image')->image()->directory('seo')->disk('public'),
])->collapsed();
```

### Blade head

Push meta from the view into the layout:

```blade
{{-- in a page view --}}
@section('meta')
    <title>{{ $dish->meta_title ?: $dish->name }}</title>
    <meta name="description" content="{{ $dish->meta_description }}">
    <meta property="og:title" content="{{ $dish->meta_title ?: $dish->name }}">
    <meta property="og:image" content="{{ $dish->og_image_url }}">
@endsection
```

### Sitemap

```bash
composer require spatie/laravel-sitemap
```

```php
// a scheduled command or route
SitemapGenerator::create(config('app.url'))->writeToFile(public_path('sitemap.xml'));
```

Or build it explicitly from published models for control:

```php
$sitemap = Sitemap::create();
Dish::where('is_published', true)->each(fn ($d) =>
    $sitemap->add(Url::create(route('dishes.show', $d)))
);
$sitemap->writeToFile(public_path('sitemap.xml'));
```

## Checklist

- [ ] `php artisan storage:link` run (uploads 404 without it)
- [ ] Every public model has meta_title/description
- [ ] og:image set for share cards
- [ ] Images have `alt` from content (name/title), not empty
- [ ] Large prototype images optimized (medialibrary conversions or pre-sized)
- [ ] sitemap.xml + robots.txt present for production
