import {readFileSync,writeFileSync} from 'node:fs';
for(const [plural,singular] of [['Categories','Category'],['Templates','Template'],['Tools','Tool'],['Faqs','Faq']]){
const path=`api/app/Filament/Resources/${plural}/${singular}Resource.php`;
let text=readFileSync(path,'utf8');
const forms=[`\\Filament\\Forms\\Components\\TextInput::make('slug')->required()->regex('/^[a-z0-9-]+$/')->unique(ignoreRecord:true)`,`\\Filament\\Forms\\Components\\Toggle::make('is_active')->default(true)`,`\\Filament\\Forms\\Components\\TextInput::make('sort_order')->numeric()->default(0)`];
if(singular!=='Category')forms.push(`\\Filament\\Forms\\Components\\Select::make('category_slug')->options(\\App\\Models\\Category::pluck('slug','slug'))->required()`);
if(['Template','Faq'].includes(singular))forms.push(`\\Filament\\Forms\\Components\\Select::make('tool_slug')->options(\\App\\Models\\Tool::pluck('slug','slug'))->required()`);
for(const locale of ['en','fr','ar'])for(const field of singular==='Faq'?['question','answer']:singular==='Category'?['name','intro','meta_title','meta_description']:['title','intro','how_to','meta_title','meta_description'])forms.push(`\\Filament\\Forms\\Components\\Textarea::make('translations.${locale}.${field}')->label('${locale.toUpperCase()} ${field}')->rows(${['intro','how_to','answer'].includes(field)?4:2})`);
if(singular==='Template')forms.push(`\\Filament\\Forms\\Components\\Toggle::make('is_premium')->default(false)`,`\\Filament\\Forms\\Components\\Textarea::make('spec')->label('Shared template specification (JSON)')->rows(18)->required()->formatStateUsing(fn($state)=>is_array($state)?json_encode($state,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE):$state)->rules(['json'])->dehydrateStateUsing(fn($state)=>json_decode($state,true,512,JSON_THROW_ON_ERROR))->columnSpanFull()`);
text=text.replace('->components([\n                //\n            ])',`->components([\n${forms.join(',\n')}\n])`).replace(/->components\(\[\r\n                \/\/\r\n            \]\)/,`->components([\n${forms.join(',\n')}\n])`);
text=text.replace(/->columns\(\[\r?\n                \/\/\r?\n            \]\)/,`->columns([\\Filament\\Tables\\Columns\\TextColumn::make('slug')->searchable()->sortable(),\\Filament\\Tables\\Columns\\IconColumn::make('is_active')->boolean(),\\Filament\\Tables\\Columns\\TextColumn::make('sort_order')->sortable(),\\Filament\\Tables\\Columns\\TextColumn::make('updated_at')->since()])`);
writeFileSync(path,text);
}
