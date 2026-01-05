<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class student_medical_info extends Model
{
    use HasFactory;

protected $table="student_medical_infos";


        protected $fillable = [
            'student_id',
            'bloodGroup',
            'height',
            'weight','MedicalCondition',
            'MedicalConditionType',
            'physicallyHandicapped',
            'disabilityType'


        ];
}
