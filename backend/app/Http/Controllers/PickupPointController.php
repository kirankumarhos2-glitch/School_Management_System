<?php

namespace App\Http\Controllers;

use App\Models\PickupPoint;
use Illuminate\Http\Request;
use App\Models\BusRoute; // your route model
use Illuminate\Support\Facades\DB;

class PickupPointController extends Controller
{

public function pickup_points_list()
{
   
    $pickupPoints = DB::table('pickup_points')
        ->join('routes', 'pickup_points.route_name', '=', 'routes.id')
        ->select(
            'pickup_points.id',
            'pickup_points.pickup_point',
            'pickup_points.latitude',
            'pickup_points.longitude',
            'routes.name as name',
            'routes.id as route_id'
        )
        ->get();

    return response()->json($pickupPoints);
}

    public function add_pickup_points(Request $request)
    {
        $validated = $request->validate([
            'route_name'=>'required|integer',
            'pickup_point' => 'required|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        $pickupPoint = PickupPoint::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Pickup point added successfully',
            'data' => $pickupPoint,
        ]);
    }



    // 🔹 4. Update pickup point
    public function update_pickup_point(Request $request, $id)
    {
        $pickupPoint = PickupPoint::findOrFail($id);

        $validated = $request->validate([
            'route_name'=>'required|integer',
            'pickup_point' => 'required|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        $pickupPoint->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Pickup point updated successfully',
            'data' => $pickupPoint,
        ]);
    }


    public function delete_pickup_point($id)
    {
        $pickupPoint = PickupPoint::findOrFail($id);
        $pickupPoint->delete();

        return response()->json([
            'success' => true,
            'message' => 'Pickup point deleted successfully',
        ]);
    }
}
