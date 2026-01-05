<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VehicleModel extends Model
{
    use HasFactory;

     protected $table = 'vehiclemodel';

    protected $fillable = [
        'vehicle_number',
        'vehicle_model',
        'registration_number',
        'driver_name',
        'driver_licence',
        'driver_contact',
        'max_seating_capacity',
        'driver_licence_photo',
        'vehicle_photo',
        'note',
    ];

}
