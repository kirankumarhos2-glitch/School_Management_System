<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ids_patterns_table extends Model
{
    use HasFactory;

       protected $table="ids_patterns";

        protected $fillable = [

            'userType','prefix','length'

        ];
}
