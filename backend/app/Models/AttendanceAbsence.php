<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceAbsence extends Model
{
    protected $fillable = [
        'student_id', 'student_name', 'class_id',
        'jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'
    ];

    protected $casts = [
        'jan'=>'array','feb'=>'array','mar'=>'array','apr'=>'array','may'=>'array','jun'=>'array',
        'jul'=>'array','aug'=>'array','sep'=>'array','oct'=>'array','nov'=>'array','dec'=>'array',
    ];
}
