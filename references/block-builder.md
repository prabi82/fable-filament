# Flexible content blocks (Phase 4)

For **flexible-block** pages (Phase 1), use Filament's **Builder** — the
Gutenberg-style approach where the client assembles a page from reorderable blocks. Store
the block array in a JSON column and render each block with its own Blade partial.

## 1. Model + migration

```php
// migration
$table->id();
$table->string('title');
$table->string('slug')->unique();
$table->json('blocks')->nullable();
$table->string('meta_title')->nullable();
$table->text('meta_description')->nullable();
$table->boolean('is_published')->default(false);
$table->timestamps();

// App\Models\Page
protected $fillable = ['title', 'slug', 'blocks', 'meta_title', 'meta_description', 'is_published'];
protected $casts = ['blocks' => 'array', 'is_published' => 'boolean'];
```

## 2. Builder field in the Filament resource

Define ONE block type per prototype section pattern. Derive the block set from the audit —
do not invent generic blocks the design never uses.

```php
use Filament\Forms\Components\Builder;
use Filament\Forms\Components\Builder\Block;
use Filament\Forms\Components\{FileUpload, Repeater, RichEditor, Select, TextInput, Textarea};

Builder::make('blocks')
    ->blocks([
        Block::make('hero')
            ->icon(Heroicon::OutlinedPhoto)
            ->schema([
                TextInput::make('title')->required(),
                TextInput::make('subtitle'),
                FileUpload::make('image')->image()->directory('pages')->disk('public'),
                TextInput::make('cta_label'),
                TextInput::make('cta_url'),
            ]),
        Block::make('richtext')
            ->icon(Heroicon::OutlinedDocumentText)
            ->schema([
                RichEditor::make('body')->columnSpanFull(),
            ]),
        Block::make('gallery')
            ->icon(Heroicon::OutlinedPhoto)
            ->schema([
                FileUpload::make('images')->image()->multiple()->reorderable()->directory('pages')->disk('public'),
            ]),
        Block::make('cards')
            ->icon(Heroicon::OutlinedSquares2x2)
            ->schema([
                TextInput::make('heading'),
                Repeater::make('items')->schema([
                    FileUpload::make('image')->image()->directory('pages')->disk('public'),
                    TextInput::make('title')->required(),
                    Textarea::make('text'),
                ])->columns(1),
            ]),
        Block::make('cta')
            ->icon(Heroicon::OutlinedMegaphone)
            ->schema([
                TextInput::make('title')->required(),
                TextInput::make('button_label'),
                TextInput::make('button_url'),
            ]),
        Block::make('stats')
            ->icon(Heroicon::OutlinedChartBar)
            ->schema([
                Repeater::make('stats')->schema([
                    TextInput::make('value')->required(),
                    TextInput::make('label')->required(),
                ]),
            ]),
    ])
    ->collapsible()
    ->blockNumbers(false)
    ->columnSpanFull();
```

## 3. Render on the frontend

The stored value is an array of `['type' => 'hero', 'data' => [...]]`. Loop and delegate
to a per-block partial so markup stays faithful to the prototype.

```blade
{{-- resources/views/pages/show.blade.php --}}
<x-app-layout>
    @foreach ($page->blocks ?? [] as $block)
        @includeIf('blocks.' . $block['type'], ['data' => $block['data']])
    @endforeach
</x-app-layout>
```

Per-block partials mirror the prototype's exact markup and classes:

```blade
{{-- resources/views/blocks/hero.blade.php --}}
<section class="hero">   {{-- same classes as the prototype --}}
    <div class="hero__inner">
        <h1 class="hero__title">{{ $data['title'] }}</h1>
        @if (!empty($data['subtitle']))
            <p class="hero__subtitle">{{ $data['subtitle'] }}</p>
        @endif
        @if (!empty($data['image']))
            <img src="{{ Storage::disk('public')->url($data['image']) }}" alt="" class="hero__bg">
        @endif
        @if (!empty($data['cta_label']))
            <a href="{{ $data['cta_url'] ?? '#' }}" class="btn btn--primary">{{ $data['cta_label'] }}</a>
        @endif
    </div>
</section>
```

```blade
{{-- resources/views/blocks/cards.blade.php --}}
<section class="cards">
    @if (!empty($data['heading']))<h2 class="cards__heading">{{ $data['heading'] }}</h2>@endif
    <div class="cards__grid">
        @foreach ($data['items'] ?? [] as $item)
            <article class="card">   {{-- prototype card markup --}}
                @if (!empty($item['image']))
                    <img src="{{ Storage::disk('public')->url($item['image']) }}" alt="" class="card__img">
                @endif
                <h3 class="card__title">{{ $item['title'] }}</h3>
                <p class="card__text">{{ $item['text'] ?? '' }}</p>
            </article>
        @endforeach
    </div>
</section>
```

## 4. Block previews (optional)

To show rendered previews inside the admin instead of forms:

```php
Block::make('hero')->schema([...])
    ->preview('blocks.previews.hero');   // a lightweight Blade preview
```

## Rules

- **One block per real section pattern** — hero, richtext, gallery, cards, cta, stats,
  plus whatever the prototype actually contains. No speculative blocks.
- **Partials reuse prototype classes** so blocks render pixel-identical.
- **Guard every optional field** with `!empty()` — blocks are user-assembled.
- **`array` cast** on the column, JSON in the DB — never normalize blocks into tables.
- If the project needs many block types with heavy logic, consider
  `statikbe/laravel-filament-flexible-content-blocks`, but the built-in Builder covers
  most conversions.
