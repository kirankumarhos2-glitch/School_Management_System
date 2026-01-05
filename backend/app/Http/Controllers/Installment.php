<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\fee_installment;

class Installment extends Controller
{
     public function installment_list()
    {
        $installment = fee_installment::orderBy('id', 'desc')->get();

        return response()->json($installment, 200);
    }

//    public function add_installments(Request $request)
// {
//     $data = $request->all();

//     if (!is_array($data)) {
//         return response()->json(['message' => 'Invalid data format.'], 400);
//     }

//     $created = [];

//     foreach ($data as $item) {
//         $validated = validator($item, [
//            'installment' => 'required|integer',
//             'percentage' => 'required|string',
//             'start_date' => 'required|date',
//             'end_date' => 'required|date',
//         ])->validate();

//         $created[] =fee_installment::create($validated);
//     }

//     return response()->json([
//         'message' => 'Installments created successfully.',
//         'data' => $created
//     ], 201);
// }

public function add_installments(Request $request)
    {
        $data = $request->all();

        if (!is_array($data)) {
            return response()->json(['message' => 'Invalid data format.'], 400);
        }

        // Validate each item
        foreach ($data as $item) {
            validator($item, [
               'installment' => 'required|integer',
                'percentage'  => 'required|string',
                'start_date'  => 'required|date',
                'end_date'    => 'required|date',
                // 'is_active'   => 'required|boolean',
            ])->validate();
        }

        // Store all installments as JSON in one row
        $installment = Fee_installment::create([
            'installment_data' => $data
        ]);

        return response()->json([
            'message' => 'Installments saved successfully.',
            'data' => $installment
        ], 201);
    }

    public function show($id)
    {
        $installment = fee_installment::find($id);

        if (!$installment) {
            return response()->json(['message' => 'installment not found.'], 404);
        }

        return response()->json($installment, 200);
    }

  
//     public function update_installment(Request $request, $id)
// {
//     $installment = fee_installment::find($id);

//     if (!$installment) {
//         return response()->json(['message' => 'Installment not found.'], 404);
//     }

//     $validated = $request->validate([
//         'installment' => 'required|integer',
//         'percentage'  => 'required|string',
//         'start_date'  => 'required|date',
//         'end_date'    => 'required|date',
//     ]);

//     $installment->update($validated);

//     return response()->json([
//         'message' => 'Installment updated successfully.',
//         'data' => $installment
//     ], 200);
// }

public function update_installment(Request $request, $id)
    {
        $installment = Fee_installment::find($id);

        if (!$installment) {
            return response()->json(['message' => 'Installment not found.'], 404);
        }

        $data = $request->all();

        if (!is_array($data)) {
            return response()->json(['message' => 'Invalid data format.'], 400);
        }

        foreach ($data as $item) {
            validator($item, [
                'installment' => 'required|integer',
                'percentage'  => 'required|string',
                'start_date'  => 'required|date',
                'end_date'    => 'required|date',
                // 'is_active'   => 'required|boolean',
            ])->validate();
        }

        $installment->update([
            'installment_data' => $data
        ]);

        return response()->json([
            'message' => 'Installments updated successfully.',
            'data' => $installment
        ], 200);
    }


    public function installment_delete($id)
    {
        $installment =fee_installment::find($id);

        if (!$installment) {
            return response()->json(['message' => 'Id installment  not found.'], 404);
        }

        $installment->delete();

        return response()->json(['message' => 'Id installment deleted successfully.'], 200);
    }

    public function installment()
{
    $data = fee_installment::orderBy('id', 'desc')->get();
    $installments = [];

    foreach ($data as $item) {
        // installment_data is already an array
        $json = $item->installment_data;

        if (is_array($json)) {
            foreach ($json as $install) {
                $installments[] = [
                    'installment' => $install['installment'] ?? null,
                    'percentage'  => $install['percentage'] ?? null,
                    'start_date'  => $install['start_date'] ?? null,
                    'end_date'    => $install['end_date'] ?? null,
                ];
            }
        }
    }

    return response()->json($installments, 200);
}


}
