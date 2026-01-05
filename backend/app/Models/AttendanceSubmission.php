<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceSubmission extends Model
{
    protected $fillable = [
        'class_id', 'class_name', 'section', 'submitted_date', 'submitted_by'
    ];

    protected $casts = [
        'submitted_date' => 'date',
    ];

    public function classRoom()
    {
        return $this->belongsTo(\App\Models\ClassRoom::class, 'class_id');
    }
}
