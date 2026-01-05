<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GradeCalculate extends Model
{
    use HasFactory;

    
       protected $table="grade_calculates";

        protected $fillable = [
            'min','max','grade','gradepoint','remark'

        ];
}
