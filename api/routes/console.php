<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schedule;

Artisan::command('pdf:prune', function () {
    $dir = storage_path('app/private/pdf-cache');
    if (is_dir($dir)) {
        foreach (File::files($dir) as $file) {
            if ($file->getMTime() < time() - 86400) {
                File::delete($file->getPathname());
            }
        }
    }
    $this->info('Expired PDF files removed.');
});
Schedule::command('pdf:prune')->daily();

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
