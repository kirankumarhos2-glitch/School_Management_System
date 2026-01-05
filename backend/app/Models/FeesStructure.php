<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeesStructure extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_name',
        'fees',
        'total',
    ];

    protected $casts = [
        'fees' => 'array', // Convert JSON to array automatically
    ];
}
