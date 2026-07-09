# Filament resources cookbook (Phase 4)

Schema-API patterns for the collection models from Phase 1. Valid on Filament v4 and v5.

## Generate

```bash
php artisan make:filament-resource Dish --generate
# non-default panel:
php artisan make:filament-resource Dish --generate --panel=staff
```

## Resource skeleton (v5 Schema API)

Note: `Schema` (not v3 `Form`), `BackedEnum` icon typing, `recordActions`/`toolbarActions`.

```php
use BackedEnum;
use Filament\Actions\{BulkActionGroup, DeleteAction, DeleteBulkAction, EditAction};
use Filament\Forms\Components\{FileUpload, Select, Textarea, TextInput, Toggle};
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\{IconColumn, ImageColumn, TextColumn};
use Filament\Tables\Table;
use Illuminate\Support\Str;

class DishResource extends Resource
{
    protected static ?string $model = Dish::class;
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCake;
    protected static string|\UnitEnum|null $navigationGroup = 'Content';
    protected static ?int $navigationSort = 1;
    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')
                ->required()->maxLength(255)
                ->live(onBlur: true)
                ->afterStateUpdated(fn ($state, $set) => $set('slug', Str::slug($state))),
            TextInput::make('slug')->required()->unique(ignoreRecord: true),
            Select::make('category_id')->relationship('category', 'name')->searchable()->preload(),
            Textarea::make('description')->columnSpanFull(),
            TextInput::make('price')->numeric()->prefix('OMR'),
            FileUpload::make('image')->image()->directory('dishes')->disk('public'),
            Toggle::make('is_published')->default(true),
            TextInput::make('sort')->numeric()->default(0),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('image')->disk('public'),
                TextColumn::make('name')->searchable()->sortable(),
                TextColumn::make('category.name')->badge(),
                TextColumn::make('price')->money('OMR')->sortable(),
                IconColumn::make('is_published')->boolean(),
            ])
            ->defaultSort('sort')
            ->reorderable('sort')
            ->recordActions([EditAction::make(), DeleteAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }
}
```

## Field recipes

| Need | Snippet |
|------|---------|
| Slug auto-fill | `TextInput::make('name')->live(onBlur: true)->afterStateUpdated(fn ($state, $set) => $set('slug', Str::slug($state)))` |
| Image upload | `FileUpload::make('image')->image()->directory('x')->disk('public')` (needs `storage:link`) |
| Multiple images | `FileUpload::make('gallery')->image()->multiple()->reorderable()->directory('x')` + `array` cast |
| Rich text | `RichEditor::make('body')->columnSpanFull()` |
| Repeater (JSON) | `Repeater::make('features')->schema([TextInput::make('label')])` + `array` cast |
| Relationship select | `Select::make('category_id')->relationship('category', 'name')->searchable()->preload()` |
| Money | `TextInput::make('price')->numeric()->prefix('OMR')` and column `->money('OMR')` |
| Enum select | `Select::make('status')->options(Status::class)` |
| Toggle publish | `Toggle::make('is_published')->default(false)` |
| Drag reorder | table `->reorderable('sort')->defaultSort('sort')` |

## Sections and layout in forms

Group long forms so the admin is usable:

```php
use Filament\Schemas\Components\{Section, Grid};

$schema->components([
    Section::make('Details')->schema([
        TextInput::make('name'),
        TextInput::make('slug'),
    ])->columns(2),
    Section::make('Media')->schema([
        FileUpload::make('image')->image(),
    ]),
    Section::make('Publishing')->schema([
        Toggle::make('is_published'),
        TextInput::make('sort')->numeric(),
    ])->columns(2),
]);
```

## Read-mostly resources (form submissions)

For `Reservation` / `Enquiry` created by the public site, expose view + status only:

```php
public static function form(Schema $schema): Schema
{
    return $schema->components([
        TextInput::make('name')->disabled(),
        TextInput::make('email')->disabled(),
        Textarea::make('message')->disabled()->columnSpanFull(),
        Select::make('status')->options([
            'new' => 'New', 'contacted' => 'Contacted', 'closed' => 'Closed',
        ])->required(),
    ]);
}
```

Disable creation: `public static function canCreate(): bool { return false; }`

## Navigation grouping

Match the editability contract structure so admins find things:

- `'CMS'` — Pages (flexible blocks), Menus
- `'Content'` — Dishes, Halls, Posts, Team
- `'Enquiries'` — Reservations, Contact messages
- `'Settings'` — site settings page

Set per resource: `protected static string|\UnitEnum|null $navigationGroup = 'Content';`
