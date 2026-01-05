<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\BusRoute;



class RouteController extends Controller
{
    public function routes_list()
    {
        return response()->json(BusRoute::all());
    }

    public function add_routes(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $route = BusRoute::create($validated); 
        return response()->json(['message' => 'Route added successfully!', 'data' => $route]);
    }

    public function routes_update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $route = BusRoute::findOrFail($id);
        $route->update($validated);

        return response()->json(['message' => 'Route updated successfully!', 'data' => $route]);
    }

    public function routes_delete($id)
    {
        $route = BusRoute::findOrFail($id);
        $route->delete();

        return response()->json(['message' => 'Route deleted successfully!']);
    }

public function fetchroute()
{
    // Fetch all routes from BusRoute model and return as JSON
    $routes = BusRoute::all();
    return response()->json(["routes"=>$routes]);
}
}
