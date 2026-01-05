<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeAttendanceAbsence extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'employee_name',
        'role_id',
        'jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'
    ];

    protected $casts = [
        'jan' => 'array',
        'feb' => 'array',
        'mar' => 'array',
        'apr' => 'array',
        'may' => 'array',
        'jun' => 'array',
        'jul' => 'array',
        'aug' => 'array',
        'sep' => 'array',
        'oct' => 'array',
        'nov' => 'array',
        'dec' => 'array',
    ];
}
