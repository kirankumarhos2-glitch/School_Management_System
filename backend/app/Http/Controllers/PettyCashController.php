<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\PettyCash;
use App\Models\Expense;

class PettyCashController extends Controller
{
 
public function petty_cash_balance()
{
    $totalCash = PettyCash::sum('amount');
    $totalExpenses = Expense::sum('amount'); 

    $remainingBalance = $totalCash - $totalExpenses;

    return response()->json([
        'remaining_balance' => $remainingBalance
    ]);
}


 public function index()
{
 
    $records = PettyCash::orderBy('date', 'desc')->get();


    $totalPettyCash = PettyCash::sum('amount');


    $totalExpenses = Expense::sum('amount');


    $balance = $totalPettyCash - $totalExpenses;

    return response()->json([
        'records' => $records,
        'balance' => $balance,
        'total_petty_cash' => $totalPettyCash,
        'total_expenses' => $totalExpenses,
    ]);
}

    public function store(Request $request)
    {
        $request->validate([
            'description' => 'required|string',
            'amount' => 'required|numeric',
            'date' => 'required|date',
        ]);

        $record = PettyCash::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Petty cash record added successfully!',
            'data' => $record
        ]);
    }


    public function update(Request $request, $id)
    {
        $request->validate([
            'description' => 'required|string',
            'amount' => 'required|numeric',
            'date' => 'required|date',
        ]);

        $record = PettyCash::findOrFail($id);
        $record->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Petty cash record updated successfully!',
            'data' => $record
        ]);
    }

    // Delete record
    public function destroy($id)
    {
        $record = PettyCash::findOrFail($id);
        $record->delete();

        return response()->json([
            'success' => true,
            'message' => 'Petty cash record deleted successfully!'
        ]);
    }
}
