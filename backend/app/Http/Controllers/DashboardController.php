<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\add_student;
use App\Models\employee;
use App\Models\Event;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
       public function stats()
    {
        $totalStudents = add_student::count();
        $totalTeachers = employee::where("employee_role",2)->count();
        $workingStaff  = employee::where("employee_role","!=",2)->count();
         // ✅ Get total paid fees only for current year
    $currentYear = now()->year;

     $totalIncome = \App\Models\FeesCollection::whereYear('created_at', $currentYear)
        ->sum('total_paid');

       
        $data = [
            ['label' => 'Total Students', 'value' => $totalStudents, 'bgLight' => '#eff7df'],
            ['label' => 'Total Teachers', 'value' => $totalTeachers, 'bgLight' => '#e4e4f6'],
            ['label' => 'Working Staff', 'value' => $workingStaff, 'bgLight' => '#f9f0e5'],
            ['label' => 'Total Income', 'value' => $totalIncome, 'bgLight' => '#eaf7fc'],
            
        ];

        

        return response()->json($data);
    }


 public function add_events(Request $request)
{
    $request->validate([
        'Event' => 'required|string',
        'date'  => 'required|date',
    ]);

    $newEvent = [
        "title_of_events" => $request->Event,
        "date" => $request->date,
    ];

    // Extract year automatically from date
    $year = date('Y', strtotime($request->date));

    // Check if row for this year already exists
    $yearlyEvent = Event::where('year', $year)->first();

    if ($yearlyEvent) {
        $events = $yearlyEvent->events; // array (thanks to cast)
        $events[] = $newEvent;

        $yearlyEvent->update([
            'events' => $events
        ]);
    } else {
        $yearlyEvent = Event::create([
            'year' => $year,
            'events' => [$newEvent],
        ]);
    }

    return response()->json([
        'success' => true,
        'message' => 'Event added successfully!',
        'data'    => $yearlyEvent
    ]);
}


public function getEvents()
{
    $events = Event::all();

    $allEvents = $events->flatMap(function ($event) {
        return $event->events; // no json_decode needed
    });

    return response()->json($allEvents->values());
}


    public function getYearlyExpenses(Request $request)
    {
        // Get year from query param or default to current year
$currentYear = date('Y');

$monthlyExpenses = DB::table('expenses')
    ->selectRaw('MONTH(`date`) as month_number, MONTHNAME(`date`) as month, SUM(amount) as total_amount')
    ->whereYear('date', $currentYear)
    ->groupByRaw('MONTH(`date`), MONTHNAME(`date`)')
    ->orderByRaw('MONTH(`date`)')
    ->get();

return response()->json($monthlyExpenses);
    }
    
public function getMonthlyFees()
{
    $collections = \App\Models\FeesCollection::with('student')->get();

    $monthly = [];

    foreach ($collections as $c) {

        if (!$c->student) {
            continue;
        }

        $student = $c->student;

        // Always use student's current class
        $class = $student->currentClass ?? null;

        if (!$class) {
            continue;
        }

        $feesStructure = \App\Models\FeesStructure::where('class_name', $class)->first();
        $totalFee = $feesStructure->total ?? 0;

        $paid = $c->total_paid ?? 0;
        $pending = max(0, $totalFee - $paid);

        $month = $c->created_at->format('Y-m');

        if (!isset($monthly[$month])) {
            $monthly[$month] = [
                'Paid' => 0,
                'Pending' => 0,
            ];
        }

        $monthly[$month]['Paid'] += $paid;
        $monthly[$month]['Pending'] += $pending;
    }

    // Convert and sort
    $result = [];

    foreach ($monthly as $month => $values) {
        $result[] = [
            'month'   => $month,
            'Paid'    => $values['Paid'],
            'Pending' => $values['Pending'],
        ];
    }

    // Sort in ascending order
    usort($result, function ($a, $b) {
        return strcmp($a['month'], $b['month']);
    });

    return response()->json($result);
}




    
 // Get month-wise total paid and pending fees

// public function getMonthlyFees()
// {
//     // Get all collections with student
//     $collections = \App\Models\FeesCollection::with('student')->get();

//     $monthly = [];

//     foreach ($collections as $c) {
//         $student = $c->student;
//         $feesStructure = \App\Models\FeesStructure::where('class_name', $student->currentClass)->first();
//         $totalFee = $feesStructure ? $feesStructure->total : 0;

//         $paid = $c->total_paid ?? 0;
//         $pending = max(0, $totalFee - $paid);

//         $month = $c->created_at->format('Y-m'); // Month format YYYY-MM

//         if (!isset($monthly[$month])) {
//             $monthly[$month] = ['Paid' => 0, 'Pending' => 0];
//         }

//         $monthly[$month]['Paid'] += $paid;
//         $monthly[$month]['Pending'] += $pending;
//     }

//     // Convert to array for frontend
//     $result = [];
//     foreach ($monthly as $month => $values) {
//         $result[] = [
//             'month'   => $month,
//             'Paid'    => $values['Paid'],
//             'Pending' => $values['Pending'],
//         ];
//     }

//     return response()->json($result);
// }

}