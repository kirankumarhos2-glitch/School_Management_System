<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\VehicleAssign;
use App\Models\BusRoute;
use Illuminate\Support\Facades\DB;

class VehicleAssignController extends Controller
{


public function vehicle_assign_list()
{
    $assignments = DB::table('vehicle_assigns as va')
        ->join('routes as r', 'va.route', '=', 'r.id')
        ->select(
            'va.id',
            'va.route as routeId',
            'r.name as routeName',
            'va.vehicle as vehicleNumber'
        )
        ->get();

    return response()->json(['assignments' => $assignments]);
}


public function vehicle_assign(Request $request)
{
    try {
        $routeId = $request->route_id;
        $vehicleNumbers = $request->vehicle_numbers; // array from frontend

        if (!$vehicleNumbers || count($vehicleNumbers) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'No vehicles selected'
            ], 422);
        }

        $alreadyAssigned = VehicleAssign::whereIn('vehicle', $vehicleNumbers)
            ->where('route', '<>', $routeId)
            ->pluck('vehicle')
            ->toArray();

        if (count($alreadyAssigned) > 0) {
            return response()->json([
                'success' => false,
                'message' => 'These vehicles are already assigned to another route: ' . implode(', ', $alreadyAssigned)
            ], 409);
        }

        // Insert new assignments for this route
        $newRecords = [];
        foreach ($vehicleNumbers as $vehicle) {
            $newRecords[] = VehicleAssign::create([
                'route' => $routeId,
                'vehicle' => $vehicle,
            ]);
        }

        return response()->json([
            'success' => true,
            'new_records' => $newRecords,
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => $e->getMessage(),
        ], 500);
    }
}


public function update_vehicle_assign(Request $request, $id)
{
    $routeId = $request->route_id;
    $vehicleNumbers = $request->vehicle_numbers; // array from frontend

    if (!$vehicleNumbers || count($vehicleNumbers) === 0) {
        return response()->json([
            'success' => false,
            'message' => 'No vehicles selected'
        ]);
    }

    // Check if any vehicle is already assigned to a different route
    $alreadyAssigned = VehicleAssign::whereIn('vehicle', $vehicleNumbers)
        ->where('route', '!=', $routeId)
        ->pluck('vehicle')
        ->toArray();

    if (!empty($alreadyAssigned)) {
        return response()->json([
            'success' => false,
            'message' => 'These vehicles are already assigned to another route: ' . implode(', ', $alreadyAssigned)
        ]);
    }

    // Delete all previous assignments for this route
    VehicleAssign::where('route', $routeId)->delete();

    // Insert new assignments
    foreach ($vehicleNumbers as $vehicleNumber) {
        VehicleAssign::create([
            'route' => $routeId,
            'vehicle' => $vehicleNumber,
        ]);
    }

    return response()->json(['success' => true]);
}


public function delete_vehicle_assign($id)
{
    try {
        $assignment = VehicleAssign::where("route",1);
        $assignment->delete();

        return response()->json(['success' => true, 'message' => 'Assignment deleted successfully']);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
}



public function routeVehicleList()
{
    $routes = DB::table('routes')->get();

    $result = [];

    foreach ($routes as $route) {
        // Fetch pickup points
        $pickupPoints = DB::table('pickup_points')
            ->where('route_name', $route->id)
            ->pluck('pickup_point')
            ->unique()
            ->values()
            ->toArray();

        // Fetch vehicles
        $vehicles = DB::table('vehicle_assigns')
            ->where('route', $route->id)
            ->pluck('vehicle')
            ->unique()
            ->values()
            ->toArray();

        $result[] = [
            'id' => $route->id,
            'route_name' => $route->name,
            'vehicle_number' => $vehicles, // always an array
            'pickup_points' => $pickupPoints,
        ];
    }

    return response()->json($result);
}

}
