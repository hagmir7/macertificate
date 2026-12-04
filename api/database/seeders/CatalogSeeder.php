<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Faq;
use App\Models\Template;
use App\Models\Tool;
use Illuminate\Database\Seeder;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['certificates' => ['Certificates', 'Certificats', 'الشهادات'], 'planners' => ['Planners', 'Plannings', 'المخططات'], 'timetables' => ['Timetables', 'Emplois du temps', 'الجداول']] as $slug => $names) {
            Category::updateOrCreate(['slug' => $slug], ['translations' => array_combine(['en', 'fr', 'ar'], array_map(fn ($n) => ['name' => $n], $names))]);
        }
        $items = json_decode(file_get_contents(base_path('../shared/templates.json')), true, 512, JSON_THROW_ON_ERROR);
        foreach ($items as $i => $spec) {
            Template::updateOrCreate(['slug' => $spec['slug']], ['category_slug' => $spec['category'], 'tool_slug' => $spec['tool'], 'spec' => $spec, 'sort_order' => $i, 'translations' => array_fill_keys(['en', 'fr', 'ar'], ['title' => $spec['name']])]);
            Tool::firstOrCreate(['slug' => $spec['tool']], ['category_slug' => $spec['category'], 'translations' => array_fill_keys(['en', 'fr', 'ar'], ['title' => $spec['tool'], 'intro' => ''])]);
        }
        Faq::firstOrCreate(['slug' => 'free-templates'], ['translations' => ['en' => ['question' => 'Are these templates free?', 'answer' => 'Yes. No account is required.'], 'fr' => ['question' => 'Les modèles sont-ils gratuits ?', 'answer' => 'Oui, sans inscription.'], 'ar' => ['question' => 'هل القوالب مجانية؟', 'answer' => 'نعم، دون حساب.']]]);
        $intro = json_decode(file_get_contents(base_path('../shared/editorial.json')), true, 512, JSON_THROW_ON_ERROR);
        $guidance = json_decode(file_get_contents(base_path('../shared/guidance.json')), true, 512, JSON_THROW_ON_ERROR);
        foreach (Tool::all() as $tool) {
            $translations = $tool->translations;
            foreach (['en', 'fr', 'ar'] as $locale) {
                if (empty($translations[$locale]['intro'])) {
                    $translations[$locale]['intro'] = implode("\n\n", [$intro[$tool->slug][$locale] ?? '', ...$guidance[$locale]]);
                }
            }$tool->update(['translations' => $translations]);
        }
    }
}
