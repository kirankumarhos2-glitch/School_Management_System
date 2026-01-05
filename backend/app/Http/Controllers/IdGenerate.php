<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ids_patterns_table;

class IdGenerate extends Controller
{

    public function id_pattern_list()
    {
        $patterns = ids_patterns_table::orderBy('id', 'desc')->get();

        return response()->json($patterns, 200);
    }

    public function Id_pattern(Request $request)
    {
        $validated = $request->validate([
            'userType' => 'required|string|max:255',
            'prefix' => 'required|string',
            'length' => 'required|numeric|min:0|max:10',
        ]);

        $pattern = ids_patterns_table::create($validated);

        return response()->json([
            'message' => 'Id Pattern created successfully.',
            'data' => $pattern
        ], 201);
    }


    public function show($id)
    {
        $pattern = ids_patterns_table::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Pattern not found.'], 404);
        }

        return response()->json($pattern, 200);
    }

    // Update pattern
    public function id_pattern_update(Request $request, $id)
    {
        $pattern = ids_patterns_table::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Discount not found.'], 404);
        }

        $validated = $request->validate([
            'userType' => 'required|string',
            'prefix' => 'required|string',
            'length' => 'required|numeric|min:0|max:10',
            'is_active' => 'sometimes|boolean',
        ]);

        $pattern->update($validated);

        return response()->json([
            'message' => 'Id pattern updated successfully.',
            'data' => $pattern
        ], 200);
    }

    // Delete pattern
    public function id_pattern_delete($id)
    {
        $pattern = ids_patterns_table::find($id);

        if (!$pattern) {
            return response()->json(['message' => 'Id Pattern  not found.'], 404);
        }

        $pattern->delete();

        return response()->json(['message' => 'Id Pattern deleted successfully.'], 200);
    }
}
