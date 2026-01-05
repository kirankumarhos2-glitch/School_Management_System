<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\PettyCash;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ExpenseController extends Controller
{
    // List all expenses
    public function expenses_list()
    {
        $expenses = Expense::latest()->get();
        return response()->json($expenses);
    }

   
public function expenses_store(Request $request)
{
    $validated = $request->validate([
        'date' => 'required|date',
        'expense_type' => 'required|string|max:255',
        'payment_mode' => 'required|string|max:255',
        'amount' => 'required|numeric',
        'description' => 'nullable|string',
    ]);

    
    DB::beginTransaction();
    try {
       
        $totalCash = PettyCash::sum('amount');

      
        $totalExpenses = Expense::sum('amount');


        $currentBalance = $totalCash - $totalExpenses;

        if ($validated['amount'] > $currentBalance) {
            return response()->json([
                'message' => 'Expense exceeds available petty cash',
                'current_balance' => $currentBalance
            ], 400);
        }

        // Save the expense
        $expense = Expense::create($validated);

        DB::commit();

        return response()->json([
            'message' => 'Expense added successfully',
            'data' => $expense,
            'remaining_balance' => $currentBalance - $validated['amount'],
        ], 201);

    } catch (\Exception $e) {
        DB::rollBack();
        return response()->json([
            'message' => 'Failed to add expense',
            'error' => $e->getMessage()
        ], 500);
    }
}

    // Update expense
    public function expenses_update(Request $request, $id)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'expense_type' => 'required|string|max:255',
            'payment_mode' => 'required|string|max:255',
            'amount' => 'required|numeric',
            'description' => 'nullable|string',
        ]);

        $expense = Expense::findOrFail($id);
        $expense->update($validated);

        return response()->json([
            'message' => 'Expense updated successfully',
            'data' => $expense,
        ]);
    }

    // Delete expense
    public function expenses_delete($id)
    {
        $expense = Expense::findOrFail($id);
        $expense->delete();

        return response()->json(['message' => 'Expense deleted successfully']);
    }
}
