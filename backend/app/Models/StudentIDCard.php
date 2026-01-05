<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentIDCard extends Model
{
    use HasFactory;

    protected $table = 'student_id_cards';

    protected $fillable = [
        'student_id',
        'name',
        'dob',
        'blood_group',
        'phone',
        'father_name',
        'mother_name',
        'address',
        'academic_year',
        'class_name',
        'section',
        'photo',
         'school_name',       // 👈 add this
    'school_address', 
    ];
     public $timestamps = false; // 👈 Disable auto timestamps

    // Relation to student
    public function student()
    {
        return $this->belongsTo(add_student::class, 'student_id');
    }
}
