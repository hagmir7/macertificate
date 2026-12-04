<?php

namespace App\Filament\Resources\Templates;

use App\Filament\Resources\Templates\Pages\ManageTemplates;
use App\Models\Category;
use App\Models\Template;
use App\Models\Tool;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TemplateResource extends Resource
{
    protected static ?string $model = Template::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('slug')->required()->regex('/^[a-z0-9-]+$/')->unique(ignoreRecord: true),
                Toggle::make('is_active')->default(true),
                TextInput::make('sort_order')->numeric()->default(0),
                Select::make('category_slug')->options(Category::pluck('slug', 'slug'))->required(),
                Select::make('tool_slug')->options(Tool::pluck('slug', 'slug'))->required(),
                Textarea::make('translations.en.title')->label('EN title')->rows(2),
                Textarea::make('translations.en.intro')->label('EN intro')->rows(4),
                Textarea::make('translations.en.how_to')->label('EN how_to')->rows(4),
                Textarea::make('translations.en.meta_title')->label('EN meta_title')->rows(2),
                Textarea::make('translations.en.meta_description')->label('EN meta_description')->rows(2),
                Textarea::make('translations.fr.title')->label('FR title')->rows(2),
                Textarea::make('translations.fr.intro')->label('FR intro')->rows(4),
                Textarea::make('translations.fr.how_to')->label('FR how_to')->rows(4),
                Textarea::make('translations.fr.meta_title')->label('FR meta_title')->rows(2),
                Textarea::make('translations.fr.meta_description')->label('FR meta_description')->rows(2),
                Textarea::make('translations.ar.title')->label('AR title')->rows(2),
                Textarea::make('translations.ar.intro')->label('AR intro')->rows(4),
                Textarea::make('translations.ar.how_to')->label('AR how_to')->rows(4),
                Textarea::make('translations.ar.meta_title')->label('AR meta_title')->rows(2),
                Textarea::make('translations.ar.meta_description')->label('AR meta_description')->rows(2),
                Toggle::make('is_premium')->default(false),
                Textarea::make('spec')->label('Shared template specification (JSON)')->rows(18)->required()->formatStateUsing(fn ($state) => is_array($state) ? json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) : $state)->rules(['json'])->dehydrateStateUsing(fn ($state) => json_decode($state, true, 512, JSON_THROW_ON_ERROR))->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([TextColumn::make('slug')->searchable()->sortable(), IconColumn::make('is_active')->boolean(), TextColumn::make('sort_order')->sortable(), TextColumn::make('updated_at')->since()])
            ->filters([
                //
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageTemplates::route('/'),
        ];
    }
}
