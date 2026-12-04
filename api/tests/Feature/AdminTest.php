<?php
namespace Tests\Feature;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Filament\Facades\Filament;
class AdminTest extends TestCase {
 use RefreshDatabase;
 public function test_only_allowlisted_users_can_use_admin():void {
  config(['app.admin_emails'=>'owner@example.test']);
  $this->seed(CatalogSeeder::class);
  $user=User::factory()->create(['email'=>'visitor@example.test']);
  $this->assertFalse($user->canAccessPanel(Filament::getPanel('admin')));
  $owner=User::factory()->create(['email'=>'owner@example.test']);
  $this->assertTrue($owner->canAccessPanel(Filament::getPanel('admin')));
  foreach(['categories','templates','tools','faqs'] as $path)$this->actingAs($owner)->get('/admin/'.$path)->assertOk();
 }
}
