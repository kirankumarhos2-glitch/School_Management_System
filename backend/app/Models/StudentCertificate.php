<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentCertificate extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'student_name',
        'class_name',
        'section',
        'gender',
        'certificate_type',
        'certificate_body',
         'date', 
    ];
}
