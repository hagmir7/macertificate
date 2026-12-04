<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Faq;
use App\Models\Template;
use App\Models\Tool;
use App\Services\DocumentFonts;
use App\Services\PdfRenderer;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CatalogController extends Controller
{
    public function categories()
    {
        return Category::where('is_active', true)->orderBy('sort_order')->get();
    }

    public function templates(Request $r)
    {
        return Template::where('is_active', true)->when($r->query('category'), fn ($q, $c) => $q->where('category_slug', $c))->orderBy('sort_order')->get();
    }

    public function template(string $slug)
    {
        return Template::where('slug', $slug)->where('is_active', true)->firstOrFail();
    }

    public function tool(string $slug)
    {
        return ['tool' => Tool::where('slug', $slug)->where('is_active', true)->firstOrFail(), 'templates' => Template::where('tool_slug', $slug)->where('is_active', true)->get(), 'faqs' => Faq::where('is_active', true)->where(fn ($q) => $q->where('tool_slug', $slug)->orWhereNull('tool_slug'))->get()];
    }

    public function sitemap()
    {
        return Tool::where('is_active', true)->get(['slug', 'category_slug', 'updated_at']);
    }

    public function pdf(Request $r, string $slug, PdfRenderer $renderer)
    {
        $t = $this->template($slug);
        $data = $r->validate(['locale' => ['required', Rule::in(['ar', 'fr', 'en'])], 'values' => 'required|array:title,subtitle,recipient,message,issuer,date', 'values.*' => 'nullable|string|max:240', 'paper' => ['required', Rule::in(['A4', 'Letter'])], 'orientation' => ['sometimes', Rule::in(['landscape', 'portrait'])], 'color' => 'sometimes|regex:/^#[0-9a-fA-F]{6}$/', 'font' => ['sometimes', Rule::in(array_column(DocumentFonts::all(), 'id'))], 'transparent' => 'sometimes|boolean', 'images' => 'sometimes|array:logo,signature', 'images.*' => 'string|max:2800000', 'cells' => 'sometimes|array|max:100', 'cells.*' => 'nullable|string|max:200']);
        foreach ($data['images'] ?? [] as $key => $image) {
            if (! preg_match('#^data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$#D', $image, $m) || ! ($bytes = base64_decode($m[2], true)) || strlen($bytes) > 2 * 1024 * 1024 || ! ($info = @getimagesizefromstring($bytes)) || ! in_array($info['mime'], ['image/png', 'image/jpeg', 'image/webp']) || $info[0] > 6000 || $info[1] > 6000) {
                throw ValidationException::withMessages(["images.$key" => 'Use a valid PNG, JPEG or WebP image under 2 MB and 6000 pixels.']);
            }
        }
        $data['values'] = array_map(fn ($v) => strip_tags($v ?? ''), $data['values']);
        $data['cells'] = array_map(fn ($v) => strip_tags($v ?? ''), $data['cells'] ?? []);
        $path = $renderer->render($t, $data);

        return response()->download($path, $t->slug.'.pdf', ['Content-Type' => 'application/pdf', 'Cache-Control' => 'private, no-store']);
    }
}
