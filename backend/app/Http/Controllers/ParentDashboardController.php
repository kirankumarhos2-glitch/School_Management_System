<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\FeesCollection;
use App\Models\fee_installment;
use Carbon\Carbon;

class ParentDashboardController extends Controller
{
    // ==================================================
    // 1. Get All Children for Logged-in Parent
    // ==================================================
    public function getParentStats(Request $request)
{
    $userId = $request->parent_id ?? auth()->id();
    $user = User::find($userId);

    if (!$user) return response()->json([]);

    // 1. Get Child linked to Parent email
    $childMap = DB::table('student_additional_details')
        ->where('parentEmail', $user->email)
        ->first();

    if (!$childMap) {
        return response()->json([
            ['label' => 'Attendance', 'value' => '0%'],
            ['label' => 'Fees Due', 'value' => '0'],
            ['label' => 'Next Exam', 'value' => 'None'],
            ['label' => 'Homework', 'value' => '0']
        ]);
    }

    $studentId = $childMap->student_id;

    // 2. Get Student Data
    $student = DB::table('add_students')->where('id', $studentId)->first();

    $cRaw = json_decode($student->currentClass ?? '[]', true);
    $sRaw = json_decode($student->section ?? '[]', true);

    $clsName = is_array($cRaw) ? end($cRaw) : $cRaw;
    $secName = is_array($sRaw) ? end($sRaw) : $sRaw;

    // *********************************************************
    // 3. Attendance Calculation
    // *********************************************************

    $month = Carbon::now()->month;
    $year = Carbon::now()->year;

    // Get School Class ID (needed for attendance_submitted)
    $classInfo = DB::table('classes')
        ->where('name', $clsName)
        ->where('section', $secName)
        ->first();

    $totalDays = 0;
    if ($classInfo) {
        $totalDays = DB::table('attendance_submissions')
            ->whereMonth('submitted_date', $month)
            ->whereYear('submitted_date', $year)
            ->where('class_id', $classInfo->id)
            ->distinct('submitted_date')
            ->count('submitted_date');
    }

    // Count absent days for current month
    $currentMonthShort = strtolower(Carbon::now()->format('M')); // dec
    $absenceRecord = DB::table('attendance_absences')
        ->where('student_id', $student->student_id)
        ->first();

    $absentDays = 0;
    if ($absenceRecord && $absenceRecord->$currentMonthShort) {
        $absentJson = json_decode($absenceRecord->$currentMonthShort, true);
        $absentDays = is_array($absentJson) ? count($absentJson) : 0;
    }

    // Calculate final % safely
    $attendancePercent = $totalDays > 0
        ? round((($totalDays - $absentDays) / $totalDays) * 100)
        : 0;

    // *********************************************************
    // 4. Fees Calculation
    // *********************************************************

    $feeDue = 0;
    $collection = DB::table('fees_collections')
        ->where('student_id', $student->student_id)
        ->orderBy('updated_at', 'desc')
        ->first();

    if ($collection) {
        $feeDue = $collection->yet_to_pay;
    } else {
        $structure = DB::table('fees_structures')
            ->where('class_name', $clsName)
            ->first();

        $feeDue = $structure ? $structure->total : 0;
    }

    // *********************************************************
    // 5. Next Exam
    // *********************************************************



// *********************************************************
    // 5. Next Exam
    // *********************************************************

    $today = Carbon::today();
    $nextExam = 'None'; 

    if ($classInfo) {
        
        $schedule = DB::table('exam_schedules')
            ->where('class_id', $classInfo->id)
            ->first();

        if ($schedule) {
            $examNames = json_decode($schedule->exam_name, true);   
            $examDates = json_decode($schedule->date, true);       

            if (is_array($examNames) && is_array($examDates)) {

                foreach ($examDates as $index => $dates) {
                    if (is_array($dates)) {
                        foreach ($dates as $dateStr) {
                           
                            if (Carbon::parse($dateStr)->gte($today)) {
                               
                                $name = $examNames[$index] ?? 'Exam';
                                
                                
                                $nextExam = $name . ' (' . Carbon::parse($dateStr)->format('d M') . ')';
                                
                               
                                break 2; 
                            }
                        }
                    }
                }
            }
        }
    }
    // *********************************************************
    // 6. Homework Count
    // *********************************************************

  // *********************************************************
// 6. Homework Pending Logic
// *********************************************************

$today = Carbon::now()->format('Y-m-d');

$homeworks = DB::table('homeworks')
    ->where('class', $clsName)
    ->where('section', $secName)
    ->get();

$pendingHomeworkCount = 0;

foreach ($homeworks as $hw) {

    // Decode submission dates (some entries have multiple dates in array)
    $submissionDates = json_decode($hw->submissiondate, true);
    $dueDate = is_array($submissionDates) ? end($submissionDates) : $submissionDates;

    if (!$dueDate) continue;

    // Only check homeworks where submission date is past today
    if ($today <= $dueDate) {
        continue; // Parent should not see future due homeworks as pending
    }

    // Check if evaluation exists in homework_evaluations table
    $eval = DB::table('homework_evaluations')
        ->where('homework_id', $hw->id)
        ->get();

    $evaluated = false;

    foreach ($eval as $ev) {
        $evalData = json_decode($ev->evaluations, true);

        if (is_array($evalData)) {
            foreach ($evalData as $record) {
                if ($record['student_id'] == $student->student_id) {
                    $evaluated = true;
                    break;
                }
            }
        }

        if ($evaluated) break;
    }

    if (!$evaluated) {
        $pendingHomeworkCount++;
    }
}



    // *********************************************************
    // 7. Final Response
    // *********************************************************

    return response()->json([
        ['label' => 'Attendance', 'value' => $attendancePercent . '%'],
        ['label' => 'Fees Due', 'value' => $feeDue],
        ['label' => 'Next Exam', 'value' => $nextExam],
        ['label' => 'Homework', 'value' => $pendingHomeworkCount . " Pending"]
    ]);
}

public function getYearlyAttendance(Request $request)
{
    $parentId = $request->parent_id ?? auth()->id();
    $user = User::find($parentId);

    if (!$user) return response()->json([]);

    // Get student linked to parent  
    $childMap = DB::table('student_additional_details')
        ->where('parentEmail', $user->email)
        ->first();

    if (!$childMap) return response()->json([]); 

    $studentId = $childMap->student_id;

    // Get student record
    $student = DB::table('add_students')->where('id', $studentId)->first();

    // Get class info
    $cRaw = json_decode($student->currentClass ?? '[]', true);
    $sRaw = json_decode($student->section ?? '[]', true);
    $clsName = is_array($cRaw) ? end($cRaw) : $cRaw;
    $secName = is_array($sRaw) ? end($sRaw) : $sRaw;

    $classInfo = DB::table('classes')
        ->where('name', $clsName)
        ->where('section', $secName)
        ->first();

    if (!$classInfo) return response()->json([]);

    // MONTH LIST
    $months = [
        'jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'
    ];

    $attendanceAbsence = DB::table('attendance_absences')
        ->where('student_id', $student->student_id)
        ->first();

    $data = [];
    foreach ($months as $index => $monthKey) {

        $monthNumber = $index + 1;

        // Get how many days school attendance submitted
        $totalDays = DB::table('attendance_submissions')
            ->whereMonth('submitted_date', $monthNumber)
            ->whereYear('submitted_date', date('Y'))
            ->where('class_id', $classInfo->id)
            ->distinct('submitted_date')
            ->count('submitted_date');

        // Count absences from JSON
        $absentDays = 0;
        if ($attendanceAbsence && !empty($attendanceAbsence->$monthKey)) {
            $decoded = json_decode($attendanceAbsence->$monthKey, true);
            $absentDays = is_array($decoded) ? count($decoded) : 0;
        }

        $presentDays = max($totalDays - $absentDays, 0);

        $data[] = [
            "month" => strtoupper(substr($monthKey, 0, 3)),
            "present" => $presentDays,
            "absent" => $absentDays,
             "total" => $totalDays,
    "percent" => $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0
        ];
    }

    return response()->json($data);
}



public function getParentFees(Request $request)
{
    $parentId = $request->parent_id ?? auth()->id();
    $parent = User::find($parentId);

    if (!$parent) {
        return response()->json([
            "message" => "Parent not found",
            "chartData" => [],
            "installments" => [],
            "total_paid" => 0,
            "total_due" => 0
        ]);
    }

    // Find student using parent email
    $child = DB::table('student_additional_details')
        ->where('parentEmail', $parent->email)
        ->first();

    if (!$child) {
        return response()->json([
            "message" => "Student not linked to parent",
            "chartData" => [],
            "installments" => [],
            "total_paid" => 0,
            "total_due" => 0
        ]);
    }

    // Get student record
    $student = DB::table('add_students')->where('id', $child->student_id)->first();

    if (!$student) {
        return response()->json([
            "message" => "Student not found",
            "chartData" => [],
            "installments" => [],
            "total_paid" => 0,
            "total_due" => 0
        ]);
    }

    // Extract class & year
 // ---- FIXED BLOCK ----
$ay = json_decode($student->academicYear, true);
$academicYear = is_array($ay) ? end($ay) : $student->academicYear;

$clsArr = json_decode($student->currentClass, true);
$className = is_array($clsArr) ? end($clsArr) : $student->currentClass;

    // Fee structure lookup
  $feeStructure = DB::table('fees_structures')
    ->where('class_name', $className)
    ->first();

    if (!$feeStructure) {
        return response()->json([
            "message" => "No fee structure found",
            "chartData" => [],
            "installments" => [],
            "total_paid" => 0,
            "total_due" => 0
        ]);
    }

    // Decode fee fields
  // Decode fee fields (still useful if you need total etc.)
$fees = json_decode($feeStructure->fees, true);

// Check payments made (latest record for this student & year)
$latestPayment = DB::table('fees_collections')
    ->where('student_id', $student->student_id)
    ->where('academic_year', $academicYear)
    ->orderBy('id', 'desc')
    ->first();

// Build PAID breakdown from receipts JSON (only what was actually paid)
$paidBreakdown = [
    "tuitionFee"    => 0,
    "examFee"       => 0,
    "libraryFee"    => 0,
    "transportFee"  => 0,
];

if ($latestPayment && $latestPayment->receipts) {
    $receiptDetails = json_decode($latestPayment->receipts, true);

    if (is_array($receiptDetails)) {
        foreach ($receiptDetails as $rec) {
            if (!empty($rec['fees']) && is_array($rec['fees'])) {
                foreach ($rec['fees'] as $key => $amount) {
                    if (array_key_exists($key, $paidBreakdown)) {
                        $paidBreakdown[$key] += (float) $amount;
                    }
                }
            }
        }
    }
}

// Data sent to Pie chart – ONLY paid amounts
$chartData = [
    ["name" => "Tuition Fee",   "value" => $paidBreakdown['tuitionFee']],
    ["name" => "Exam Fee",      "value" => $paidBreakdown['examFee']],
    ["name" => "Library Fee",   "value" => $paidBreakdown['libraryFee']],
    ["name" => "Transport Fee", "value" => $paidBreakdown['transportFee']],
];

$totalPaid = $latestPayment->total_paid ?? 0;
$totalDue  = $latestPayment->yet_to_pay ?? max(($feeStructure->total - $totalPaid), 0);


    // Installment Logic
    $installmentRecord = DB::table('fee_installments')->first();
    $installments = [];

    if ($installmentRecord) {
        $rawInstallments = json_decode($installmentRecord->installment_data, true);
        $remainingAmount = $totalPaid;

        foreach ($rawInstallments as $inst) {
            $expectedAmount = ($feeStructure->total * $inst['percentage']) / 100;

            $status = "Pending";

            if ($remainingAmount >= $expectedAmount) {
                $status = "Paid";
                $remainingAmount -= $expectedAmount;
            } elseif ($remainingAmount > 0 && $remainingAmount < $expectedAmount) {
                $status = "Partially Paid";
                $remainingAmount = 0;
            }

            $installments[] = [
                "installment" => $inst['installment'],
                "percentage" => $inst['percentage'],
                "start_date" => $inst['start_date'],
                "end_date" => $inst['end_date'],
                "expected_amount" => $expectedAmount,
                "status" => $status
            ];
        }
    }

    return response()->json([
        "message" => "success",
        "chartData" => $chartData,
        "installments" => $installments,
        "total_paid" => $totalPaid,
        "total_due" => $totalDue,


        "feeStructure" => json_decode($feeStructure->fees, true),
    "feeTotal" => $feeStructure->total,
    "className" => $className,
    "academicYear" => $academicYear,
     "history" => $receiptDetails,

    // Payment history (optional but frontend expects it)
    "latestPayment" => $latestPayment
    ]);
    
}


public function getParentStudent(Request $request)
{
    $email = $request->email;

    $child = DB::table('student_additional_details')
        ->where('parentEmail', $email)
        ->first();

    if (!$child) {
        return response()->json(["student_id" => null]);
    }

    return response()->json(["student_id" => $child->student_id]);
}
  
public function getStudentSubjectsList(Request $request)
{
    // Validate that a parent ID was sent
    $request->validate([
        'parent_id' => 'required|integer'
    ]);

    $parentId = $request->parent_id;

    // Find the student linked to this parent by matching emails across tables
    $studentData = DB::table('users as u')
        ->select('st.id as student_id', 'st.first_name', 'st.currentClass')
        ->join('student_additional_details as sad', 'u.email', '=', 'sad.parentEmail')
        ->join('add_students as st', 'sad.student_id', '=', 'st.id')
        ->where('u.id', $parentId)
        ->first();

    if (!$studentData) {
        return response()->json(['message' => 'Student not found for this parent'], 404);
    }

    // The Class ID is stored as a JSON array (e.g., ["8"]), so we decode it to get the ID
    $classArray = json_decode($studentData->currentClass, true);
    $classId = $classArray[0] ?? null;

    if (!$classId) {
        return response()->json(['message' => 'Student is not assigned to a class'], 404);
    }

    // Retrieve the subjects and teacher IDs assigned to this class
    $subjectData = DB::table('class_subjects')
        ->where('class_id', $classId)
        ->first();

    if (!$subjectData) {
        return response()->json([], 200);
    }

    // Convert the JSON strings for subjects and teachers into PHP arrays
    $subjectsList = json_decode($subjectData->subject_names, true) ?? [];
    $teacherIds = json_decode($subjectData->subject_teachers, true) ?? [];

    // Fetch actual teacher names from the 'employees' table using the IDs found above
    $teacherNames = DB::table('employees')
        ->whereIn('id', $teacherIds)
        ->pluck('name', 'id');

    // Format the data for the frontend (mapping names and assigning UI colors)
    $formattedSubjects = [];
    
    $colors = ['#e3f2fd', '#f3e5f5', '#e8f5e9', '#fff3e0', '#eceff1'];
    $iconColors = ['#1565c0', '#7b1fa2', '#2e7d32', '#ef6c00', '#37474f'];

    foreach ($subjectsList as $index => $subjectName) {
        $tid = $teacherIds[$index] ?? null;
        
        // Check if we found a name for this teacher ID, otherwise default to "Not Assigned"
        $teacherName = $tid && isset($teacherNames[$tid]) ? $teacherNames[$tid] : 'Not Assigned';

        $formattedSubjects[] = [
            'name' => $subjectName,
            'teacher' => $teacherName,
            'color' => $colors[$index % count($colors)], 
            'iconColor' => $iconColors[$index % count($iconColors)]
        ];
    }

    return response()->json($formattedSubjects);
}
}
