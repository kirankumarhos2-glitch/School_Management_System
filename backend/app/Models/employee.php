<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class employee extends Model
{
    use HasFactory;


        protected $fillable = [
        'employee_id','employee_role','name','email','contact','gender','salary','qualification','DOB','DOJ',
        'experience','address','level_of_education','nationality','Blood_group','guardian_name','profile','documents'
    ];
    



        protected $hidden = [
        'password',
        'remember_token',
    ];

 
   
      protected $casts = [
        'documents' => 'array',
      ];
}
