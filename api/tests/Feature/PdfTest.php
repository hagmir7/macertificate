<?php

namespace Tests\Feature;

use App\Models\Template;
use App\Services\PdfRenderer;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PdfTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CatalogSeeder::class);
    }

    private function payload(): array
    {
        return ['locale' => 'ar', 'paper' => 'A4', 'values' => ['title' => 'شهادة شكر وتقدير', 'recipient' => 'أحمد بن علي — Alex ١٢٣', 'message' => 'شُكرًا لجهودك المتميزة']];
    }

    public function test_catalog_has_all_launch_templates(): void
    {
        $this->getJson('/api/v1/templates')->assertOk()->assertJsonCount(27);
    }

    public function test_rejects_invalid_input_and_uploads(): void
    {
        $this->postJson('/api/v1/templates/appreciation-classic/pdf', [])->assertUnprocessable();
        $this->postJson('/api/v1/templates/appreciation-classic/pdf', array_merge($this->payload(), ['images' => ['logo' => 'data:image/png;base64,ZmFrZQ==']]))->assertUnprocessable();
        $this->postJson('/api/v1/templates/appreciation-classic/pdf', array_merge($this->payload(), ['values' => ['recipient' => str_repeat('a', 241)]]))->assertUnprocessable();
    }

    public function test_pdf_endpoint_returns_real_pdf_and_reuses_cache(): void
    {
        $r = $this->postJson('/api/v1/templates/appreciation-classic/pdf', $this->payload());
        $r->assertOk()->assertHeader('content-type', 'application/pdf');
        $path = $r->baseResponse->getFile()->getPathname();
        $this->assertStringStartsWith('%PDF-', file_get_contents($path));
        $mtime = filemtime($path);
        $next = $this->postJson('/api/v1/templates/appreciation-classic/pdf', $this->payload());
        $next->assertOk();
        $this->assertSame($path, $next->baseResponse->getFile()->getPathname());
        $this->assertSame($mtime, filemtime($path));
    }

    public function test_every_design_renders_in_all_locales(): void
    {
        foreach (Template::all() as $t) {
            foreach (['en', 'fr', 'ar'] as $locale) {
                $data = $this->payload();
                $data['locale'] = $locale;
                $path = app(PdfRenderer::class)->render($t, $data);
                $this->assertStringStartsWith('%PDF-', file_get_contents($path));
            }
        }
    }

    public function test_pdf_endpoint_is_rate_limited(): void
    {
        for ($i = 0; $i < 20; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.17'])->postJson('/api/v1/templates/appreciation-classic/pdf', [])->assertUnprocessable();
        }
        $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.17'])->postJson('/api/v1/templates/appreciation-classic/pdf', [])->assertStatus(429);
    }

    public function test_cors_rejects_unconfigured_origin(): void
    {
        $this->withHeaders(['Origin' => 'https://untrusted.example'])->getJson('/api/v1/templates')->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    }

    public static function selectedFonts(): array
    {
        return [
            'Arabic sans' => ['sans', 'ar', 'DejaVuSans'],
            'English serif' => ['serif', 'en', 'DejaVuSerif'],
            'Arabic Tajawal' => ['tajawal', 'ar', 'Tajawal'],
            'Arabic Lateef' => ['lateef', 'ar', 'Lateef'],
            'French Lato' => ['lato', 'fr', 'Lato'],
        ];
    }

    #[DataProvider('selectedFonts')]
    public function test_pdf_embeds_the_selected_font(string $font, string $locale, string $expectedFont): void
    {
        $payload = array_merge($this->payload(), ['locale' => $locale, 'font' => $font, 'transparent' => true]);
        if ($locale !== 'ar') {
            $payload['values'] = ['title' => 'Certificate of Appreciation', 'recipient' => 'Camille Martin', 'message' => 'Merci pour votre créativité.'];
        }

        $response = $this->postJson('/api/v1/templates/appreciation-classic/pdf', $payload);

        $response->assertOk()->assertHeader('content-type', 'application/pdf');
        $bytes = file_get_contents($response->baseResponse->getFile()->getPathname());
        $this->assertStringContainsString($expectedFont, $bytes);
        if ($font === 'tajawal') {
            $this->assertStringNotContainsString('DejaVuSans', $bytes);
            $this->assertStringContainsString('Tajawal-Bold', $bytes);
        }
    }

    public function test_pdf_rejects_an_unknown_font_or_an_incompatible_arabic_font(): void
    {
        foreach (['not-a-font', 'lato'] as $font) {
            $this->postJson('/api/v1/templates/appreciation-classic/pdf', array_merge($this->payload(), ['font' => $font]))
                ->assertUnprocessable()->assertJsonValidationErrors('font');
        }
    }
}
