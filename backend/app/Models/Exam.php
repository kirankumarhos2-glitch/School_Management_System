<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Exam extends Model
{
     protected $table = 'exams';

    protected $fillable = [
        'class_id',
        'exam_type',
        'exam_name',
        'subject',
        'year',
        'month',
        'start_time',
        'end_time',
        'date',
        
    ];

      protected $casts = [
        'subject' => 'array',
        'start_time' => 'array',
        'end_time' => 'array',
    ];
}

