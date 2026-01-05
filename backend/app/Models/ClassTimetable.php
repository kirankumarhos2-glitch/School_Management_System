<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClassTimetable extends Model
{

     protected $table = 'class_timetables';
    protected $fillable = ['class_id','timetable_json','effective_from'];

    protected $casts = [
        'timetable_json' => 'array',
        'effective_from' => 'date',
    ];

    public function classRoom()
    {
        return $this->belongsTo(\App\Models\ClassRoom::class, 'class_id');
         
    }
}
