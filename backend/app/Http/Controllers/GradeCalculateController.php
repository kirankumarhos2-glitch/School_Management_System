<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\GradeCalculate;

class GradeCalculateController extends Controller
{
     public function grade_list()
    {
        $activities = GradeCalculate::orderBy('id', 'desc')->get();

        return response()->json($activities, 200);
    }

    public function Add_grade(Request $request)
    {
        $validated = $request->validate([
            'min' => 'required|numeric|min:0|max:100',
            'max' => 'required|numeric|min:0|max:100',
            'grade' => 'required|string',
            'gradepoint' => 'required|numeric|min:0|max:100',
            'remark' => 'required|string',
         
        ]);

        $Grade = GradeCalculate::create($validated);

        return response()->json([
            'message' => 'Grade created successfully.',
            'data' =>$Grade
        ], 201);
    }


    public function show($id)
    {
        $pattern = GradeCalculate::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Grade not found.'], 404);
        }

        return response()->json($pattern, 200);
    }


    public function update_grade(Request $request, $id)
    {
        $pattern = GradeCalculate::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Grade not found.'], 404);
        }

        $validated = $request->validate([
            'min' => 'required|numeric|min:0|max:100',
            'max' => 'required|numeric|min:0|max:100',
            'grade' => 'required|string',
            'gradepoint' => 'required|numeric|min:0|max:100',
            'remark' => 'required|string',
     
        ]);

        $pattern->update($validated);

        return response()->json([
            'message' => 'Grade updated successfully.',
            'data' => $pattern
        ], 200);
    }

 
    public function delete_grade($id)
    {
        $pattern = GradeCalculate::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Grade not found.'], 404);
        }

        $pattern->delete();

        return response()->json(['message' => 'Grade deleted successfully.'], 200);
    }
}
