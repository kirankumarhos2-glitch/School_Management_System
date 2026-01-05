<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\VehicleModel;
use App\Models\Employee;




class VehicleController extends Controller
{

    public function Vehicle_list()
    {
     
  $vehicles = VehicleModel::orderBy('id', 'desc')->get();

foreach ($vehicles as $vehicle) {
    // Driver License Photo URL
    $vehicle->driver_licence_photo_url = $vehicle->driver_licence_photo
        ? url($vehicle->driver_licence_photo)
        : null;

    // Vehicle Photo URL
    $vehicle->vehicle_photo_url = $vehicle->vehicle_photo
        ? url($vehicle->vehicle_photo)
        : null;
}

return $vehicles;


    }

    // Store a new vehicle
    public function add_vehicles(Request $request)
    {
        $data = $request->validate([
            'VehicleNumber' => 'required|string|unique:vehiclemodel,vehicle_number',
            'VehicleModel' => 'nullable|string',
            'RegistrationNumber' => 'nullable|string',
            'DriverName' => 'nullable|string',
            'DriverLicence' => 'nullable|string',
            'DriverContact' => 'nullable|string',
            'MaxSeatingCapacity' => 'nullable|integer',
            'Note' => 'nullable|string',
            'DriverLicencePhoto' => 'nullable|image|mimes:jpeg,png,jpg',
            'VehiclePhoto' => 'nullable|image|mimes:jpeg,png,jpg',
        ]);

        $vehicleData = [
            'vehicle_number' => $data['VehicleNumber'],
            'vehicle_model' => $data['VehicleModel'] ?? null,
            'registration_number' => $data['RegistrationNumber'] ?? null,
            'driver_name' => $data['DriverName'] ?? null,
            'driver_licence' => $data['DriverLicence'] ?? null,
            'driver_contact' => $data['DriverContact'] ?? null,
            'max_seating_capacity' => $data['MaxSeatingCapacity'] ?? null,
            'note' => $data['Note'] ?? null,
        ];

          $validated['driver_licence_photo'] = null;
          if ($request->hasFile('driver_licence_photo') && $request->file('driver_licence_photo')->isValid()) {
                 $photo = $request->file('driver_licence_photo');
                 $photoName = time() . '_' . $photo->getClientOriginalName();
                 $photo->move(public_path('driver_licence_photo'), $photoName);
                 $validated['driver_licence_photo'] = 'driver_licence/' . $photoName;
             }

          $validated['VehiclePhoto'] = null;
          if ($request->hasFile('VehiclePhoto') && $request->file('VehiclePhoto')->isValid()) {
                 $VehiclePhoto = $request->file('VehiclePhoto');
                 $VehiclePhotoName = time() . '_' . $VehiclePhoto->getClientOriginalName();
                 $VehiclePhoto->move(public_path('Vehicles'), $VehiclePhotoName);
                 $validated['VehiclePhoto'] = 'Vehicles/' . $VehiclePhotoName;
             }
        $vehicle = VehicleModel::create($vehicleData);

        return response()->json($vehicle, 201);
    }

public function update_vehicle(Request $request, $id)
{
    $vehicle = VehicleModel::findOrFail($id);

    $vehicle->vehicle_number = $request->input('VehicleNumber');
    $vehicle->vehicle_model = $request->input('VehicleModel');
    $vehicle->registration_number = $request->input('RegistrationNumber');
    $vehicle->driver_name = $request->input('DriverName');
    $vehicle->driver_licence = $request->input('DriverLicence');
    $vehicle->driver_contact = $request->input('DriverContact');
    $vehicle->max_seating_capacity = $request->input('MaxSeatingCapacity');



    if ($request->hasFile('VehiclePhoto') && $request->file('VehiclePhoto')->isValid()) {
        $photo = $request->file('VehiclePhoto');
        $photoName = time() . '_' . $photo->getClientOriginalName();
        $photo->move(public_path('Vehicles'), $photoName);
        $vehicle->vehicle_photo = 'Vehicles/' . $photoName;
    }


    if ($request->hasFile('DriverLicencePhoto') && $request->file('DriverLicencePhoto')->isValid()) {
        $licPhoto = $request->file('DriverLicencePhoto');
        $licPhotoName = time() . '_' . $licPhoto->getClientOriginalName();
        $licPhoto->move(public_path('driver_licence'), $licPhotoName);
        $vehicle->driver_licence_photo = 'driver_licence/' . $licPhotoName;
    }

    $vehicle->save();

    return response()->json([
        'success' => true,
        'message' => 'Vehicle updated successfully.',
        'vehicle' => $vehicle
    ]);
}

    // Delete vehicle
    public function delete_vehicle($id) {
    $vehicle = VehicleModel::find($id);
    if(!$vehicle) return response()->json(['message' => 'Not Found'], 404);
    $vehicle->delete();
    return response()->json(['message' => 'Deleted successfully']);
}



public function getDrivers()
{
    $query = Employee::select('*')
        ->where('employee_role',7)
        ->orderBy('id');
    return response()->json($query->get());
}


public function fetchvehicle()
{
    $vehicles = VehicleModel::select('vehicle_number','id')->get();
    return response()->json(['vehicle' => $vehicles]);
}

}
