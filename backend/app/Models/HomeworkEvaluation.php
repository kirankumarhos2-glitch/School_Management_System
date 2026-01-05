<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomeworkEvaluation extends Model
{
    use HasFactory;

    protected $fillable = [
        'homework_id',
        'entry_index',
        'evaluations',
    ];

    protected $casts = [
        'evaluations' => 'array',
    ];

    public function homework()
    {
        return $this->belongsTo(Homework::class, 'homework_id');
    }
}
