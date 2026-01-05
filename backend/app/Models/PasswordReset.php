<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PasswordReset extends Model
{
    protected $table = 'password_resets';

    public $timestamps = false; // We manually handle created_at only

    protected $fillable = [
        'email',
        'token',
        'created_at',
    ];

    // Optional helper – check if token expired (example: 60 min)
    public function isExpired()
    {
        return now()->diffInMinutes($this->created_at) > 60;
    }
}
