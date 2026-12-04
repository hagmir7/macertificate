<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Template extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['translations' => 'array', 'spec' => 'array', 'is_active' => 'boolean', 'is_premium' => 'boolean'];
    }
}
