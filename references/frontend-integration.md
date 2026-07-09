# Frontend integration (Phase 5)

Rebuild the public site so it renders from the database yet looks **identical** to the
prototype. Fidelity is a hard requirement — you port the design, you do not reinterpret it.

## Principle: port, then wire

1. **Port the markup verbatim** into Blade — same tags, same classes, same structure.
2. **Then replace content** with model/settings data and Builder blocks.
3. Never restyle to "Filament defaults" or a component library. The prototype's CSS wins.

## 1. Layout and partials

Split the prototype's shared chrome into a layout + partials:

```
resources/views/
├── layouts/app.blade.php        # <head>, tokens, header/footer includes, @yield/$slot
├── partials/
│   ├── header.blade.php         # nav + logo from Settings
│   └── footer.blade.php         # address, socials, hours from Settings
├── blocks/                      # per-block partials (see block-builder.md)
├── dishes/{index,show}.blade.php
├── halls/{index,show}.blade.php
└── pages/show.blade.php         # renders Builder blocks
```

`layouts/app.blade.php` keeps the prototype `<head>` exactly (fonts, meta, favicon) and
adds Vite:

```blade
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? settings('site_name') }}</title>
    {{-- keep the prototype's font links / meta verbatim --}}
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="{{ $bodyClass ?? '' }}">
    @include('partials.header')
    <main>{{ $slot }}</main>
    @include('partials.footer')
</body>
</html>
```

## 2. Carry the design tokens

Move the prototype's CSS variables into Tailwind v4 `@theme` in `resources/css/app.css`
(see `filament-v5-setup.md`). If the prototype shipped a full stylesheet, you can also
import it directly and let Tailwind layer on top:

```css
@import "tailwindcss";
@import "./prototype.css";   /* the prototype's own stylesheet, unchanged */

@theme {
  --color-brand: #b8860b;
  --font-display: "Playfair Display", serif;
}
```

Keeping the prototype stylesheet intact is often the fastest path to pixel fidelity —
Tailwind utilities coexist with it.

## 3. Wire data into views

Static prototype:

```html
<h1 class="hero__title">Authentic Omani Cuisine</h1>
<img src="images/hero.jpg" class="hero__bg">
```

Converted (singleton hero from Settings, collection cards from a model):

```blade
<h1 class="hero__title">{{ settings('hero_title') }}</h1>
<img src="{{ settings_image('hero_image') }}" class="hero__bg" alt="">

<div class="dishes__grid">
    @foreach ($dishes as $dish)
        @include('partials.dish-card', ['dish' => $dish])
    @endforeach
</div>
```

`partials/dish-card.blade.php` reuses the prototype card markup exactly:

```blade
<article class="card">
    <img src="{{ $dish->image_url }}" alt="{{ $dish->name }}" class="card__img">
    <h3 class="card__title">{{ $dish->name }}</h3>
    <p class="card__price">OMR {{ number_format($dish->price, 3) }}</p>
</article>
```

## 4. Routes and controllers

Thin controllers; route-model binding by slug; published scope.

```php
Route::get('/', HomeController::class)->name('home');
Route::get('/dishes', [DishController::class, 'index'])->name('dishes.index');
Route::get('/dishes/{dish:slug}', [DishController::class, 'show'])->name('dishes.show');
Route::get('/{page:slug}', [PageController::class, 'show'])->name('pages.show');   // keep last
Route::post('/reserve', [ReservationController::class, 'store'])->name('reserve');
```

```php
class DishController extends Controller
{
    public function index()
    {
        $dishes = Dish::where('is_published', true)->orderBy('sort')->get();
        return view('dishes.index', compact('dishes'));
    }

    public function show(Dish $dish)
    {
        abort_unless($dish->is_published, 404);
        return view('dishes.show', compact('dish'));
    }
}
```

## 5. Model accessors for media

Keep views clean and fidelity-safe:

```php
// App\Models\Dish
public function getImageUrlAttribute(): string
{
    return $this->image
        ? \Storage::disk('public')->url($this->image)
        : asset('images/placeholder-dish.jpg');   // a prototype-consistent fallback
}
```

## 6. Preserve motion and JS

If the prototype has scroll animations / interactions, port its JS into
`resources/js/app.js` (or keep the original file and `@vite` it). Do not drop the motion —
it is part of the design.

## Fidelity checklist (feeds Phase 6)

- [ ] Same fonts loading (network tab shows the prototype's font files)
- [ ] Design tokens identical (colors, spacing, radii)
- [ ] Card/grid markup unchanged; layout matches at all breakpoints
- [ ] Images render (uploaded via admin) with correct aspect handling
- [ ] Animations/interactions preserved
- [ ] RTL mirrored if bilingual
