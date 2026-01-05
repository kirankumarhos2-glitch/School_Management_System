<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeesCollection extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'student_name',
        'class_name',
        'receipt_no',
        'receipts',
        'total_paid',
        'yet_to_pay',
        'payment_type',
        'status',
    ];

    protected $casts = [
        'receipts' => 'array',   // JSON
    ];

    // 🔹 Relationship to student
    public function student()
    {
        return $this->belongsTo(add_student::class, 'student_id', 'student_id');
    }
}
