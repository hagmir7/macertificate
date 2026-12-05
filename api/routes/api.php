<?php

use App\Http\Controllers\Api\CatalogController;
use Illuminate\Support\Facades\Route;



Route::prefix('v1')->group(function () {
    Route::get('categories', [CatalogController::class, 'categories']);
    Route::get('templates', [CatalogController::class, 'templates']);
    Route::get('templates/{slug}', [CatalogController::class, 'template']);
    Route::get('tools/{slug}', [CatalogController::class, 'tool']);
    Route::get('sitemap-data', [CatalogController::class, 'sitemap']);
    Route::post('templates/{slug}/pdf', [CatalogController::class, 'pdf'])->middleware('throttle:pdf');
});
