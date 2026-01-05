<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeAttendanceSubmission extends Model
{
    use HasFactory;

    protected $fillable = [
        'role_id',
        'role_name',
        'submitted_by',
        'submitted_date',
    ];

    protected $casts = [
        'submitted_date' => 'date',
    ];
}
