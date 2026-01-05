<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class curricularActivities extends Model
{
    use HasFactory;

    
       protected $table="curricular_activities";

        protected $fillable = [

            'activityName','description'

        ];
}
