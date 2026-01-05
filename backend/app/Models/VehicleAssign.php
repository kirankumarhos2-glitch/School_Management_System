<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VehicleAssign extends Model
{
    use HasFactory;


    protected $table="vehicle_assigns";

    protected $fillable=[
        "route","vehicle"
    ];


    public function route()
    {
        return $this->belongsTo(BusRoute::class, 'route', 'id');
    }
    
}
