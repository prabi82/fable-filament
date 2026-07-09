# Filament v5 setup (Phase 2)

Filament v5 is **API-identical to v4** — it exists only to support Livewire v4. Every
Schema-API pattern here works on both. Do NOT use Filament v3 patterns.

## Requirements

- PHP **8.2+**
- Laravel **11.28+** (12 recommended)
- Livewire **v4**
- Tailwind CSS **v4.1+**

## Install (new project)

```bash
composer create-project laravel/laravel myportal   # or use the existing app
cd myportal
composer require filament/filament:"^5.0"
php artisan filament:install --panels
php artisan make:filament-user
php artisan storage:link
```

Windows PowerShell ignores `^` in version constraints — use `~5.0` instead:

```powershell
composer require filament/filament:"~5.0"
```

Verify `app/Providers/Filament/AdminPanelProvider.php` is registered in
`bootstrap/providers.php`.

## Install (existing Laravel app)

```bash
composer require filament/filament:"^5.0"
php artisan filament:install --panels
```

Then set up the frontend assets for the **public** site (Tailwind v4):

```bash
npm install tailwindcss @tailwindcss/vite --save-dev
```

`vite.config.js`:

```js
import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    laravel({ input: ["resources/css/app.css", "resources/js/app.js"], refresh: true }),
    tailwindcss(),
  ],
});
```

`resources/css/app.css` (public site — carry prototype tokens into `@theme`):

```css
@import "tailwindcss";

@theme {
  --color-brand: #b8860b;        /* from prototype tokens */
  --font-display: "Playfair Display", serif;
  /* ...the rest of the prototype design tokens... */
}

@variant dark (&:where(.dark, .dark *));
```

Filament's own panel CSS is separate from your public site CSS — the panel is themed via
the panel provider `->colors()`, not your `app.css`.

## Panel provider

One provider per panel. Only ONE panel calls `->default()`.

```php
<?php

namespace App\Providers\Filament;

use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\Widgets\AccountWidget;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->login()
            ->colors(['primary' => Color::Amber])   // match the prototype brand
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\\Filament\\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\\Filament\\Pages')
            ->pages([Dashboard::class])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\\Filament\\Widgets')
            ->widgets([AccountWidget::class])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([Authenticate::class]);
    }
}
```

For a second panel (e.g. `staff`), copy the provider, change `id`/`path`/`colors`, point
discovery at `Filament/Staff/...`, remove `->default()`, register in `bootstrap/providers.php`.

## Role-based access

Implement `FilamentUser` — without it, in production any authenticated user can reach
every panel (403 is thrown only when the method exists and returns false; its absence is
the bug).

```php
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;

class User extends Authenticatable implements FilamentUser
{
    public function canAccessPanel(Panel $panel): bool
    {
        return match ($panel->getId()) {
            'admin' => $this->role === 'admin',
            'staff' => in_array($this->role, ['admin', 'staff']),
            default => false,
        };
    }
}
```

Add `role` to the users migration and `$fillable`.

## Sanity check before Phase 3

```bash
php artisan about        # confirms Filament + Livewire + Laravel versions
php artisan serve        # /admin should show the login
```

If the whole site 500s, a PHP parse error in a provider/middleware is the usual cause —
check the log first; Filament errors surface as generic 500s, not helpful traces.
