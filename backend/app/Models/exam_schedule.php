<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class exam_schedule extends Model
{
    use HasFactory;

    
    protected $table = 'exam_schedules';

    protected $fillable = [
        'class_id',
        'exam_type',
        'exam',
        'exam_name',
        'schedule',
        'start_time',
        'end_time',
        'date',
        'year',
        'month',
    ];

    protected $casts = [
        'exam_type' => 'array',
        'exam' => 'array',
        'exam_name' => 'array',
        'schedule' => 'array',
        'start_time' => 'array',
        'end_time' => 'array',
        'date' => 'array',
        'year' => 'array',
        'month' => 'array',
    ];

}
