<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Homework extends Model
{
     protected $table = 'homeworks'; // ✅ important fix

    protected $fillable = [
        'class',
        'section',
        'subject',
        'homeworkdate',
        'submissiondate',
        'maxmarks',
        'description',
        'file',
    ];

    protected $casts = [
        'homeworkdate' => 'array',
        'submissiondate' => 'array',
        'maxmarks' => 'array',
        'description' => 'array',
        'file' => 'array',
    ];

    public function evaluations()
    {
        return $this->hasMany(HomeworkEvaluation::class);
    }
}
