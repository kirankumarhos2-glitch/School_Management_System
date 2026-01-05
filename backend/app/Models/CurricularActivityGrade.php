<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CurricularActivityGrade extends Model
{
    use HasFactory;
    
    protected $table = 'curricular_activity_grades'; 
    protected $fillable = [
        'student_id',
        'class_id',
        'activities' 
    ];
    protected $casts = [
        'activities' => 'array', 
    ];

}