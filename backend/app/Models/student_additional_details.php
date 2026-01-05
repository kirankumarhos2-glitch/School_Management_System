<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class student_additional_details extends Model
{
    use HasFactory;

    protected $fillable = ['id','student_id','Nationality','Blood_group','religion','category','fatherName','motherName',
     'MotherContact','address','city','state','previousSchool' ,'admissionType' ,'transferCertificate','parentEmail',
     'FatherContact','guardianContact','guardianName'
      
    ];
}
