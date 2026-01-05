<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class fee_installment extends Model
{
    use HasFactory;

    protected $table="fee_installments";
    protected $fillable = ['installment_data'];

    protected $casts = [
        'installment_data' => 'array', // Laravel will automatically convert array to JSON
    ];
}


