<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Test_marks extends Model
{
    use HasFactory;
      // ✅ FIX: Add 'student_id' and other fields here to allow saving
    protected $fillable = [
        'student_id',
        'class_id',
        'year',
        'test',
        'subject_marks',
    ];

    // ✅ Automatically convert JSON to Array
    protected $casts = [
        'year' => 'array',
        'test' => 'array',
        'subject_marks' => 'array',
    ];
}
