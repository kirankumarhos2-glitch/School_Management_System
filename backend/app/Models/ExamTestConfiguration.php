<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExamTestConfiguration extends Model
{
    use HasFactory;

    protected $table = 'exam_test_configurations';

    protected $fillable = [
        'class_id',
        'exam_type',
        'exam_name',
        'subjects_with_marks'
    ];

    protected $casts = [
        'exam_type' => 'array',
        'exam_name' => 'array',
        'subjects_with_marks' => 'array',
    ];
}
