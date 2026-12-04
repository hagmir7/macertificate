<?php

namespace App\Services;

use App\Models\Template;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use Mpdf\Output\Destination;

class PdfRenderer
{
    public function render(Template $template, array $data): string
    {
        $spec = $template->spec;
        $font = DocumentFonts::resolve($data['font'] ?? null, $data['locale'], $spec['type']);
        $data['font'] = $font['id'];
        $fontFamily = $font['pdf'];
        $view = $spec['type'] === 'grid' ? 'grid' : 'certificate';
        $hash = hash('sha256', json_encode([$spec, $data, hash_file('sha256', resource_path("views/pdf/$view.blade.php")), hash_file('sha256', resource_path('views/pdf/decoration.blade.php')), hash_file('sha256', base_path('../shared/text-fit.json')), hash_file('sha256', base_path('../shared/fonts.json'))], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        $dir = storage_path('app/private/pdf-cache');
        File::ensureDirectoryExists($dir);
        $path = "$dir/$hash.pdf";

        return Cache::lock("pdf-$hash", 60)->block(30, function () use ($path, $spec, $data, $fontFamily) {
            if (is_file($path) && filemtime($path) > time() - 86400) {
                return $path;
            }
            $temp = storage_path('app/mpdf-tmp');
            File::ensureDirectoryExists($temp);
            $pdf = new Mpdf(['tempDir' => $temp, 'format' => $data['paper'], 'orientation' => ($data['orientation'] ?? $spec['page']['orientation']) === 'portrait' ? 'P' : 'L', 'margin_left' => 0, 'margin_right' => 0, 'margin_top' => 0, 'margin_bottom' => 0, 'default_font' => $fontFamily, 'fontDir' => [...(new ConfigVariables)->getDefaults()['fontDir'], base_path('../shared/fonts')], 'fontdata' => array_merge((new FontVariables)->getDefaults()['fontdata'], DocumentFonts::configuration()), 'autoScriptToLang' => false, 'autoLangToFont' => false]);
            $pdf->autoScriptToLang = false;
            $pdf->autoLangToFont = false;
            if ($data['locale'] === 'ar') {
                $pdf->SetDirectionality('rtl');
            }
            $html = view($spec['type'] === 'grid' ? 'pdf.grid' : 'pdf.certificate', compact('spec', 'data', 'fontFamily'))->render();
            $pdf->WriteHTML($html);
            $pdf->Output($path, Destination::FILE);

            return $path;
        });
    }
}
