<?php

namespace App\Filament\Resources\Faqs;

use App\Filament\Resources\Faqs\Pages\ManageFaqs;
use App\Models\Category;
use App\Models\Faq;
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

class FaqResource extends Resource
{
    protected static ?string $model = Faq::class;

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
                Textarea::make('translations.en.question')->label('EN question')->rows(2),
                Textarea::make('translations.en.answer')->label('EN answer')->rows(4),
                Textarea::make('translations.fr.question')->label('FR question')->rows(2),
                Textarea::make('translations.fr.answer')->label('FR answer')->rows(4),
                Textarea::make('translations.ar.question')->label('AR question')->rows(2),
                Textarea::make('translations.ar.answer')->label('AR answer')->rows(4),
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
            'index' => ManageFaqs::route('/'),
        ];
    }
}
