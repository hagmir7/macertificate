<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['categories', 'tools', 'templates', 'faqs'] as $name) {
            Schema::create($name, function (Blueprint $table) use ($name) {
                $table->id();
                $table->string('slug')->unique();
                $table->json('translations');
                $table->boolean('is_active')->default(true);
                $table->unsignedInteger('sort_order')->default(0);
                if ($name !== 'categories') {
                    $table->string('category_slug')->nullable();
                }if (in_array($name, ['templates', 'faqs'])) {
                    $table->string('tool_slug')->nullable();
                }if ($name === 'templates') {
                    $table->json('spec');
                    $table->boolean('is_premium')->default(false);
                }$table->timestamps();
            });
        }
    }

    public function down(): void
    {
        foreach (['faqs', 'templates', 'tools', 'categories'] as $name) {
            Schema::dropIfExists($name);
        }
    }
};
