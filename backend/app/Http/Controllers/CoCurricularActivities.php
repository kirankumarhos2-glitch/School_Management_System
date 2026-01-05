<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\curricularActivities;

class CoCurricularActivities extends Controller
{
      public function activities_list()
    {
        $activities = curricularActivities::orderBy('id', 'desc')->get();

        return response()->json($activities, 200);
    }

    public function Add_activities(Request $request)
    {
        $validated = $request->validate([
            'activityName' => 'required|string',
            'description' => 'required|string',
         
        ]);

        $activity = curricularActivities::create($validated);

        return response()->json([
            'message' => 'Activity created successfully.',
            'data' =>$activity
        ], 201);
    }


    public function show($id)
    {
        $pattern = curricularActivities::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Activity not found.'], 404);
        }

        return response()->json($pattern, 200);
    }


    public function update_activities(Request $request, $id)
    {
        $pattern = curricularActivities::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Activity not found.'], 404);
        }

        $validated = $request->validate([
            'activityName' => 'required|string',
            'description' => 'required|string',
     
        ]);

        $pattern->update($validated);

        return response()->json([
            'message' => 'Activity updated successfully.',
            'data' => $pattern
        ], 200);
    }

 
    public function delete_activities($id)
    {
        $pattern = curricularActivities::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Activity not found.'], 404);
        }

        $pattern->delete();

        return response()->json(['message' => 'Activity deleted successfully.'], 200);
    }
}
