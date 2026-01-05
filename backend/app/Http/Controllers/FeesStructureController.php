<?php

namespace App\Http\Controllers;

use App\Models\FeesStructure;
use Illuminate\Http\Request;

class FeesStructureController extends Controller
{
    // Store
    public function fees_structures_store(Request $request)
    {
        $request->validate([
            'class_name' => 'required|string|unique:fees_structures,class_name',
            'fees'       => 'required|array',
        ]);

        $total = array_sum($request->fees);

        $structure = FeesStructure::create([
            'class_name' => $request->class_name,
            'fees'       => $request->fees,
            'total'      => $total,
        ]);

        return response()->json(['message' => 'Fees Structure created successfully', 'data' => $structure], 201);
    }

    // List all
    public function fees_structures_all()
    {
        return response()->json(FeesStructure::all(), 200);
    }

    // Show single
    public function show($id)
    {
        $structure = FeesStructure::findOrFail($id);
        return response()->json($structure, 200);
    }

    // Update
    public function fees_structures_update(Request $request, $id)
    {
        $structure = FeesStructure::findOrFail($id);

        $request->validate([
            'class_name' => 'sometimes|string|unique:fees_structures,class_name,' . $id,
            'fees'       => 'sometimes|array',
        ]);

        if ($request->has('fees')) {
            $structure->fees = $request->fees;
            $structure->total = array_sum($request->fees);
        }

        if ($request->has('class_name')) {
            $structure->class_name = $request->class_name;
        }

        $structure->save();

        return response()->json(['message' => 'Fees Structure updated successfully', 'data' => $structure], 200);
    }

    // Delete
    public function fees_structures_delete($id)
    {
        $structure = FeesStructure::findOrFail($id);
        $structure->delete();

        return response()->json(['message' => 'Fees Structure deleted successfully'], 200);
    }
}
