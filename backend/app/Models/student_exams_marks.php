<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class student_exams_marks extends Model
{
    use HasFactory;

    protected $table = 'student_exams_marks';

    protected $fillable = [
        'student_id',
        'class_id',
        'year',
        'exam_type',
        'exam',
        'exam_name',
        'subject_marks_obtained'
 
    ];

    protected $casts = [
        'exam_type' => 'array',
        'exam' => 'array',
        'exam_name' => 'array',
        'subject_marks_obtained' => 'array',
        'year' => 'array',
      
    ];
}
