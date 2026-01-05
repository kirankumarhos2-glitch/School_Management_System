<?php

namespace App\Http\Controllers;

use App\Models\Discount;
use Illuminate\Http\Request;

class DiscountController extends Controller
{
    // List all discounts
    public function discounts_list()
    {
        $discounts = Discount::orderBy('id', 'desc')->get();

        return response()->json($discounts, 200);
    }

    // Store new discount
    public function discounts_store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:discounts,name',
            'percentage' => 'required|numeric|min:0|max:100',
        ]);

        $discount = Discount::create($validated);

        return response()->json([
            'message' => 'Discount created successfully.',
            'data' => $discount
        ], 201);
    }

    // Show a single discount
    public function show($id)
    {
        $discount = Discount::find($id);

        if (!$discount) {
            return response()->json(['message' => 'Discount not found.'], 404);
        }

        return response()->json($discount, 200);
    }

    // Update discount
    public function discounts_update(Request $request, $id)
    {
        $discount = Discount::find($id);

        if (!$discount) {
            return response()->json(['message' => 'Discount not found.'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255|unique:discounts,name,' . $id,
            'percentage' => 'sometimes|required|numeric|min:0|max:100',
            'is_active' => 'sometimes|boolean',
        ]);

        $discount->update($validated);

        return response()->json([
            'message' => 'Discount updated successfully.',
            'data' => $discount
        ], 200);
    }

    // Delete discount
    public function discounts_delete($id)
    {
        $discount = Discount::find($id);

        if (!$discount) {
            return response()->json(['message' => 'Discount not found.'], 404);
        }

        $discount->delete();

        return response()->json(['message' => 'Discount deleted successfully.'], 200);
    }
}
