<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class teacher extends Model
{
    use HasFactory;


        protected $fillable = [
        'teacher_id','Role','name','email','contact','gender','department','qualification','DOB','DOJ','experience','address','level_of_education',
    ];
    

        protected $hidden = [
        'password',
        'remember_token',
    ];

 
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];
}
