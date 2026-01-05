<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClassSubject extends Model
{
    protected $fillable = [
        'class_id', 'subject_names', 'subject_teachers', 'marks',
    ];

    protected $casts = [
        'subject_names'    => 'array',
        'subject_teachers' => 'array',
        'marks'            => 'array',
    ];

    // Optional: relationships
    public function schoolClass()
    {
        // adjust if your model is named differently (e.g., ClassModel)
        return $this->belongsTo(\App\Models\ClassRoom::class, 'class_id');
    }
     public function classRoom()
    {
        return $this->belongsTo(\App\Models\ClassRoom::class, 'class_id');
    }
}
