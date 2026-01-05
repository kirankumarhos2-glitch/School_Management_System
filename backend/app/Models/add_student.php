<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class add_student extends Model
{
    use HasFactory;

    protected $table = 'add_students';

    protected $fillable = [
        'student_id',
        'first_name',
        'middle_name',
        'last_name',
        'DOB',
        'Gender',
        'phone',
        'email',
        'photo',
        'admissionDate',
        'academicYear',
        'currentClass',
        'section',
        'discount_in_fee',
        'RTE',
        'RTE_no'
    ];

    protected $casts = [
        'admissionDate'   => 'array',
        'academicYear'    => 'array',
        'currentClass'    => 'array',
        'section'         => 'array',
        'discount_in_fee' => 'array',
    ];
}
