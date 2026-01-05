<?php

namespace App\Http\Controllers;

use App\Models\FeesCollection;
use App\Models\FeesStructure;
use App\Models\add_student;
use App\Models\student_additional_details;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

class FeesCollectionController extends Controller
{
    
 
 private function getStudentYearData($student)
{
    // Helper function to decode JSON safely
    $decodeJsonSafe = function ($value) {
        return is_array($value) ? $value : json_decode($value ?? '[]', true);
    };

    // Decode all fields safely
    $years     = $decodeJsonSafe($student->academicYear);
    $classes   = $decodeJsonSafe($student->currentClass);
    $sections  = $decodeJsonSafe($student->section);
    $discounts = $decodeJsonSafe($student->discount_in_fee);

    // If no years exist, return nulls
    if (empty($years)) {
        return [
            'academic_year' => null,
            'class'         => null,
            'section'       => null,
            'discount'      => null,
        ];
    }

    // Current year
    $currentYear = (int) date('Y');
    $index = null;

    // Loop through years to find matching year
    foreach ($years as $i => $yearRange) {
        // Match formats: 2024-25 or 2024-2025
        if (preg_match('/^(\d{4})-(\d{2}|\d{4})$/', $yearRange, $matches)) {
            $start = (int)$matches[1];
            $end   = strlen($matches[2]) === 2 
                        ? (int)($matches[1] / 100 * 100 + $matches[2]) // convert "25" to 2025
                        : (int)$matches[2];

            if ($currentYear >= $start && $currentYear <= $end) {
                $index = $i;
                break;
            }
        }
    }

    // Fallback to last index if no match
    if ($index === null) {
        $index = count($years) - 1;
    }

    // Safely pick data from arrays
    return [
        'academic_year' => $years[$index] ?? null,
        'class'         => $classes[$index] ?? null,
        'section'       => $sections[$index] ?? null,
        'discount'      => $discounts[$index] ?? null,
    ];
}

     
 public function getStudentFeesData($student_id)
{
    $student = add_student::where('student_id', $student_id)->first();
    if (!$student) {
        return response()->json(['message' => 'Student not found'], 404);
    }

    // 1️⃣ Decode JSON arrays (parallel arrays)
    $academicYears = json_decode($student->academicYear ?? '[]', true);
    $classes       = json_decode($student->currentClass ?? '[]', true);
    $sections      = json_decode($student->section ?? '[]', true);
    $discounts     = json_decode($student->discount_in_fee ?? '[]', true);

    if (empty($academicYears)) {
        return response()->json(['message' => 'No academic record found'], 404);
    }

    // 2️⃣ Match current academic year (e.g. 2025-26)
    $currentYear = date('Y');
    $index = null;
    $currentAcad = null;

    foreach ($academicYears as $i => $year) {
        if (strpos($year, $currentYear) === 0) {
            $index = $i;
            $currentAcad = $year;
            break;
        }
    }

    // If not found, fallback to latest
    if ($index === null) {
        $index = count($academicYears) - 1;
        $currentAcad = $academicYears[$index];
    }

    // 3️⃣ Extract correct class, section, and discount for that year
    $className  = $classes[$index]   ?? null;
    $section    = $sections[$index]  ?? null;
    $discountId = $discounts[$index] ?? null;

    if (!$className) {
        return response()->json(['message' => 'Class not found for this academic year'], 404);
    }

    // 4️⃣ Fetch fee structure
    $feesStructure = FeesStructure::where('class_name', $className)->first();
    if (!$feesStructure) {
        return response()->json(['message' => 'No fee structure found for class'], 404);
    }

    $classFees = $feesStructure->fees ?? [];
    if (is_string($classFees)) $classFees = json_decode($classFees, true);
    $totalClassFee = $feesStructure->total ?? array_sum($classFees);

    // 5️⃣ Apply discount (only to tuitionFee)
    $discountType = null;
    $discountPercentage = 0;
    $discountAmount = 0;

    if (!empty($discountId)) {
        $discount = DB::table('discounts')->where('id', $discountId)->first();
        if ($discount && isset($classFees['tuitionFee'])) {
            $discountType = $discount->name;
            $discountPercentage = (float)$discount->percentage;
            $discountAmount = round(($classFees['tuitionFee'] * $discountPercentage) / 100, 2);
            $classFees['tuitionFee'] = round($classFees['tuitionFee'] - $discountAmount, 2);
        }
    }

    $totalClassFee = array_sum($classFees);

    // 6️⃣ Fetch payment collections
    $collection = FeesCollection::where('student_id', $student_id)->first();

    $paid_breakdown = [];
    $totalPaid = 0;

    if ($collection && !empty($collection->receipts)) {
        foreach ($collection->receipts as $p) {
            foreach ($p['fees'] as $key => $val) {
                $paid_breakdown[$key] = ($paid_breakdown[$key] ?? 0) + (float)$val;
                $totalPaid += (float)$val;
            }
        }
    }

    // 7️⃣ Compute remaining amounts
    $remaining = [];
    foreach ($classFees as $key => $amount) {
        $paid = $paid_breakdown[$key] ?? 0;
        $remaining[$key] = max(0, (float)$amount - $paid);
    }

    $yetToPay = max(0, $totalClassFee - $totalPaid);
    $status = $yetToPay == 0 ? 'Paid' : 'Pending';

    // 8️⃣ Combine full name properly
    $fullName = trim(implode(' ', array_filter([
        $student->first_name,
        $student->middle_name,
        $student->last_name,
    ])));

    // ✅ Final structured response
    return response()->json([
        'student' => [
            'student_id'           => $student->student_id,
            'student_name'         => $fullName,
            'class_name'           => $className,
            'section'              => $section,
            'academic_year'        => $currentAcad,
            'discount_type'        => $discountType,
            'discount_percentage'  => $discountPercentage,
            'discount_amount'      => $discountAmount,
        ],
        'fees'           => $classFees,
        'paid_breakdown' => $paid_breakdown,
        'remaining'      => $remaining,
        'total'          => $totalClassFee,
        'total_paid'     => $totalPaid,
        'yet_to_pay'     => $yetToPay,
        'status'         => $status,
    ]);
}
public function store(Request $request)
{
    $request->validate([
        'student_id'   => 'required|string',
        'fees'         => 'required|array',
        'total'        => 'required|numeric|min:1',
        'payment_type' => 'required|string',
    ]);

    // Get student
    $student = add_student::where('student_id', $request->student_id)->first();
    if (!$student) return response()->json(['message' => 'Student not found'], 404);

    $academicYears = $student->academicYear ?? [];
    $classes       = $student->currentClass ?? [];
    $sections      = $student->section?? [];
    $discounts     = $student->discount_in_fee?? [];

    $start = date('Y');
    $end = substr($start + 1, -2);
    $currentYear = "$start-$end";

    if (!in_array($currentYear, $academicYears)) {
        $academicYears[] = $currentYear;
        $classes[] = count($classes) ? end($classes) + 1 : 1;

        $student->academicYear = $academicYears;
        $student->currentClass = $classes;
        $student->save();
    }

    $index = array_search($currentYear, $academicYears);
    $className = $classes[$index] ?? null;
    $section = $sections[$index] ?? null;
    $discountId = $discounts[$index] ?? null;

    $feesStructure = FeesStructure::where('class_name', $className)->first();
    if (!$feesStructure) return response()->json(['message' => 'Fee structure missing'], 404);

    $fees = $feesStructure->fees;
    $totalClassFee = $feesStructure->total;

    $collection = FeesCollection::firstOrNew(['student_id' => $request->student_id]);

    // ---- Prevent overwrite: decode receipts safely ----
    $existingReceipts = is_string($collection->receipts)
        ? json_decode($collection->receipts, true)
        : (is_array($collection->receipts) ? $collection->receipts : []);

    // Add new receipt
    $receiptNo = "RCPT-" . time();

    $existingReceipts[] = [
        'receipt_no' => $receiptNo,
        'academic_year' => $currentYear,
        'class' => $className,
        'fees' => $request->fees,
        'amount' => $request->total,
        'payment_type' => $request->payment_type,
        'date' => now()->toDateTimeString()
    ];

    // Calculate only current year total
    $filteredYearReceipts = array_filter($existingReceipts, fn($r) => $r['academic_year'] === $currentYear);
    $totalPaid = array_sum(array_column($filteredYearReceipts, 'amount'));
    $yetToPay = max(0, $totalClassFee - $totalPaid);

    $fullName = trim("$student->first_name $student->middle_name $student->last_name");

    // -------- SAVE --------
    if (!$collection->exists) { 
        // First entry only
        $collection->academic_year = $currentYear;
        $collection->class_name = $className;
    }

    $collection->student_name = $fullName;
    $collection->receipt_no = $receiptNo;
    $collection->receipts = $existingReceipts;
    $collection->total_paid = $totalPaid;
    $collection->yet_to_pay = $yetToPay;
    $collection->status = ($yetToPay == 0 ? 'Paid' : 'Pending');
    $collection->save();

    return response()->json([
        'message' => 'Payment stored successfully',
        'receipt_no' => $receiptNo,
        'student' => $request->student_id,
        'total_paid' => $totalPaid,
        'remaining' => $yetToPay,
        'total_receipts' => count($existingReceipts)
    ]);
}


    /**
     * List all collections
     */
    public function index()
    {
        return response()->json(FeesCollection::all(), 200);
    }

public function show(Request $request)
{
    $query = $request->query('query'); // can be ID or name

    if (!$query) {
        return response()->json(['message' => 'No query provided'], 200);
    }

    // 1️⃣ Find student by ID or full name
    $student = DB::table('add_students')
        ->where('student_id', $query)
        ->orWhere(DB::raw("CONCAT_WS(' ', first_name, middle_name, last_name)"), 'like', "%{$query}%")
        ->first();

    if (!$student) {
        return response()->json(['message' => 'Student not found'], 200);
    }

    $studentId = $student->student_id;

    // 2️⃣ Decode JSON arrays safely
    $academicYears = json_decode($student->academicYear ?? '[]', true);
    $classes = json_decode($student->currentClass ?? '[]', true);
    $sections = json_decode($student->section ?? '[]', true);
    $discounts = json_decode($student->discount_in_fee ?? '[]', true);

    // 3️⃣ Determine current academic year dynamically
    $currentYear = now()->year;
    $nextYearShort = ($currentYear + 1) % 100;
    $academicYearPattern = "{$currentYear}-{$nextYearShort}";

    // Match index
    $index = collect($academicYears)->search($academicYearPattern);
    if ($index === false) {
        $index = count($academicYears) - 1;
    }

 
    $currentClass = $classes[$index] ?? null;
    $currentSection = $sections[$index] ?? null;
    $currentDiscountId = $discounts[$index] ?? null;


    $feesStructure = FeesStructure::where('class_name', $currentClass)->first();
    $totalFees = [];

    if ($feesStructure) {
        $feesData = $feesStructure->fees;
        $totalFees = is_string($feesData) ? json_decode($feesData, true) : $feesData;
    }

 
$discountAmount = 0;
$discountPercentage = 0;
$discountType = "No Discount";

if (!empty($currentDiscountId)) {

    $discount = DB::table('discounts')->where('id', $currentDiscountId)->first();

    if ($discount) {

        // If selected discount type is NOT "No Discount", apply calculation
        if (strtolower($discount->name) !== "no discount" && isset($totalFees['tuitionFee'])) {

            $discountType = $discount->name;
            $discountPercentage = (float)$discount->percentage;

            $discountAmount = round(($totalFees['tuitionFee'] * $discountPercentage) / 100, 2);
            $totalFees['tuitionFee'] = round($totalFees['tuitionFee'] - $discountAmount, 2);

        } else {
            // For "No Discount", ensure everything stays zero
            $discountType = "No Discount";
            $discountPercentage = 0;
            $discountAmount = 0;
        }
    }
}


    $totalAmount = array_sum($totalFees);

    // 8️⃣ Fetch installment config
    $installmentsRow = DB::table('fee_installments')->orderBy('id', 'desc')->first();
    $installments = json_decode($installmentsRow->installment_data ?? '[]', true);

    // 8.1️⃣ Extract payments correctly from receipts
    $paymentRow = DB::table('fees_collections')->where('student_id', $studentId)->first();
    $payments = [];

    if ($paymentRow && $paymentRow->receipts) {
        $receipts = json_decode($paymentRow->receipts, true);
        foreach ($receipts as $receipt) {
            if ($receipt['academic_year'] === $academicYears[$index]) {
                $payments[] = (object)[
                    'amount'       => $receipt['amount'],
                    'payment_type' => $receipt['payment_type'],
                    'created_at'   => $receipt['date']
                ];
            }
        }
    }

    // 9️⃣ Prepare installment status
    $installmentData = [];
    foreach ($installments as $inst) {
        $instAmount = ($totalAmount * $inst['percentage']) / 100;

        $installmentData[$inst['installment']] = [
            'installment' => $inst['installment'],
            'percentage'  => $inst['percentage'],
            'start_date'  => $inst['start_date'],
            'end_date'    => $inst['end_date'],
            'amount'      => round($instAmount, 2),
            'paid'        => 0,
            'remaining'   => round($instAmount, 2),
            'status'      => 'Pending',
            'paid_within_period' => false,
            'payment_details' => [],
        ];
    }

    // 🔟 Apply receipts to installments
    $totalPaidOverall = 0;

    foreach ($payments as $pay) {
        $amountLeft = $pay->amount;
        $paymentDate = date('Y-m-d', strtotime($pay->created_at));

        foreach ($installmentData as &$inst) {

            if ($amountLeft <= 0) break;

            $remaining = $inst['remaining'];

            if ($remaining > 0) {

                $toPay = min($remaining, $amountLeft);

                // Store payment entry
                $inst['payment_details'][] = [
                    'payment_date' => $paymentDate,
                    'amount_paid'  => $toPay,
                    'payment_type' => $pay->payment_type,
                    'within_period'=> ($paymentDate >= $inst['start_date'] && $paymentDate <= $inst['end_date']),
                ];

                $inst['paid'] += $toPay;
                $inst['remaining'] -= $toPay;
                $amountLeft -= $toPay;
                $totalPaidOverall += $toPay;

                if ($paymentDate >= $inst['start_date'] && $paymentDate <= $inst['end_date']) {
                    $inst['paid_within_period'] = true;
                }
            }

            // Update status
            if ($inst['remaining'] == 0) $inst['status'] = 'Paid';
            elseif ($inst['paid'] > 0)  $inst['status'] = 'Partially Paid';
        }
    }

    // Remaining per fee category
    $remainingFees = [];
    $paidLeft = $totalPaidOverall;

    foreach ($totalFees as $key => $value) {
        if ($paidLeft >= $value) {
            $remainingFees[$key] = 0;
            $paidLeft -= $value;
        } else {
            $remainingFees[$key] = round($value - $paidLeft, 2);
            $paidLeft = 0;
        }
    }

    $yetToPay = $totalAmount - $totalPaidOverall;
    $nextInstallment = collect($installmentData)->firstWhere('status', '!=', 'Paid');
    // ------------------------------------
// 🔥 NEW: Previous Academic Pending Logic
// ------------------------------------

$previousYearPending = [];

// Determine actual current year format (same as main logic)
$currYear = now()->year;
$nextY = ($currYear + 1) % 100;
$currentFormattedYear = "{$currYear}-{$nextY}";

// Find previous year index
$currentYearIndex = array_search($currentFormattedYear, $academicYears);
$previousYearIndex = $currentYearIndex !== false ? $currentYearIndex - 1 : null;

if ($previousYearIndex !== null && $previousYearIndex >= 0) {

    $year = $academicYears[$previousYearIndex];
    $pastClass = $classes[$previousYearIndex] ?? null;
    $pastDiscount = $discounts[$previousYearIndex] ?? null;

    // Fee Structure
    $pastFeeStructure = FeesStructure::where('class_name', $pastClass)->first();
    if ($pastFeeStructure) {

        $pastFees = is_string($pastFeeStructure->fees)
            ? json_decode($pastFeeStructure->fees, true)
            : $pastFeeStructure->fees;

        $pastTotalFee = array_sum($pastFees);

        // Apply discount only if not "No Discount"
        $pastDiscountAmount = 0;
        if (!empty($pastDiscount)) {
            $disc = DB::table('discounts')->where('id', $pastDiscount)->first();
            if ($disc && strtolower($disc->name) !== "no discount" && isset($pastFees['tuitionFee'])) {
                $pastDiscountAmount = round(($pastFees['tuitionFee'] * $disc->percentage) / 100, 2);
                $pastFees['tuitionFee'] -= $pastDiscountAmount;
            }
        }

        $pastNetFee = array_sum($pastFees);

        // Paid amount for that previous year only
// Paid amount for that previous year only
$pastPaid = 0;

if ($paymentRow && $paymentRow->receipts) {
    $allReceipts = json_decode($paymentRow->receipts, true);

    foreach ($allReceipts as $receipt) {
        if (($receipt['academic_year'] ?? null) === $year) {
            $pastPaid += $receipt['amount'] ?? 0;
        }
    }
}



        $remaining = max(0, $pastNetFee - $pastPaid);

        if ($remaining > 0) {
            $previousYearPending[] = [
                'academic_year' => $year,
                'class' => $pastClass,
                'total_fee' => round($pastNetFee, 2),
                'paid' => round($pastPaid, 2),
                'remaining' => round($remaining, 2),
                'status' => 'Pending'
            ];
        }
    }
}


    // Final Response
    return response()->json([
        'student' => [
            'student_id' => $student->student_id,
            'student_name' => trim("$student->first_name $student->middle_name $student->last_name"),
            'academic_year' => $academicYears[$index] ?? null,
            'class_name' => $currentClass,
            'section' => $currentSection,
            'discount_in_fee' => $discountType,
            'discount_percentage' => $discountPercentage,
            'discount_amount' => $discountAmount,
        ],
        'fees' => $totalFees,
        'remaining' => $remainingFees,
        'status' => $yetToPay <= 0 ? 'Paid' : 'Pending',
        'total_paid' => round($totalPaidOverall, 2),
        'yet_to_pay' => round($yetToPay, 2),
        'installments' => array_values($installmentData),
        'next_installment' => $nextInstallment,
        'previous_year_pending' => $previousYearPending
    ]);
}


    public function pending()
    {
        $pending = FeesCollection::where('status', 'Pending')->get();
        return response()->json($pending, 200);
    }

// public function getReports(Request $request)
// {
//     $collections = FeesCollection::with('student')->latest()->get();
//     $reports = [];

//     foreach ($collections as $c) {
//         $student = $c->student;
//         if (!$student) continue;

//         // ✅ Get correct academic-year-based class/section/discount
//         $data = $this->getStudentYearData($student);
//         $className = $data['class'];

//         // ✅ Get class fee structure
//         $feesStructure = FeesStructure::where('class_name', $className)->first();
//         $combinedFees = [];
//         if ($feesStructure) {
//             $feesData = $feesStructure->fees;
//             $combinedFees = is_string($feesData) ? json_decode($feesData, true) : (array)$feesData;
//         }

//         // ✅ Combine full name
//         $fullName = trim(
//             $student->first_name . ' ' .
//             ($student->middle_name ? $student->middle_name . ' ' : '') .
//             ($student->last_name ?? '')
//         );

//         // ✅ Loop receipts
//         if (!empty($c->receipts)) {
//             foreach ($c->receipts as $receipt) {
//                 $reports[] = [
//                     'student_id'    => $student->student_id,
//                     'name'  => $fullName,
//                     'class'         => $className,
//                     'section'       => $data['section'],
//                     'academic_year' => $data['academic_year'],
//                     'discount_id'   => $data['discount'],
//                     'payment_type'  => $receipt['payment_type'] ?? $c->payment_type,
//                     'status'        => $c->status,
//                     'receipt_no'    => $receipt['receipt_no'] ?? $c->receipt_no,
//                     'paid_on'       => $receipt['date'] ?? now()->toDateString(),
//                     'amount'        => $receipt['amount'] ?? 0,
//                     'fee_structure' => $combinedFees,
//                     'paid_details'  => $receipt['fees'] ?? [],
//                 ];
//             }
//         }
//     }

 
    
//     return response()->json($reports);

// }

public function getReports(Request $request)
{
    $collections = FeesCollection::with('student')->latest()->get();
    $reports = [];

    // Detect CURRENT Academic Year
    $start = date('Y');
    $end = substr($start + 1, -2);
    $currentYear = "$start-$end";

    foreach ($collections as $c) {

        $student = $c->student;
        if (!$student) continue;

        /** -------------------------
         *  FIND CORRECT YEAR INDEX
         * ------------------------- */
        $academicYears = $student->academicYear ?? '[]';
        $classes = $student->currentClass ?? '[]';
        $sections = $student->section ?? '[]';
        $discounts = $student->discount_in_fee ?? '[]';

        // Match year exactly (trim safe)
        $index = collect($academicYears)->search(fn($year) => trim($year) === trim($currentYear));

        // If not found → fallback to last year
        if ($index === false || $index === null) {
            $index = count($academicYears) - 1;
        }

        // Extract mapped values
        $className = $classes[$index] ?? null;
        $section = $sections[$index] ?? null;
        $discountId = $discounts[$index] ?? null;

        /** -------------------------
         *  GET FEE STRUCTURE
         * ------------------------- */
        $feesStructure = FeesStructure::where('class_name', $className)->first();
        $combinedFees = [];

        if ($feesStructure) {
            $feesData = $feesStructure->fees;
            $combinedFees = is_string($feesData) ? json_decode($feesData, true) : (array)$feesData;
        }

        /** -------------------------
         * STUDENT NAME
         * ------------------------- */
        $fullName = trim(
            $student->first_name . ' ' .
            ($student->middle_name ? $student->middle_name . ' ' : '') .
            ($student->last_name ?? '')
        );

        /** -------------------------
         * FILTER RECEIPTS FOR CURRENT YEAR
         * ------------------------- */
        $receipts = is_string($c->receipts) ? json_decode($c->receipts, true) : $c->receipts;
        $filteredReceipts = array_filter($receipts ?? [], fn($r) => ($r['academic_year'] ?? null) === $currentYear);

        if (empty($filteredReceipts)) continue; // Skip if no current year data

        /** -------------------------
         * ADD REPORT DATA
         * ------------------------- */
        foreach ($filteredReceipts as $receipt) {

            // Handle "No Discount"
            $discountLabel = "No Discount";
            if (!empty($discountId) && $discountId !== "0") {
                $disc = DB::table('discounts')->where('id', $discountId)->first();
                if ($disc) {
                    $discountLabel = $disc->name;
                }
            }

            $reports[] = [
                'student_id'    => $student->student_id,
                'name'          => $fullName,
                'class'         => $className,
                'section'       => $section,
                'academic_year' => $currentYear,
                'discount'      => $discountLabel,
                'receipt_no'    => $receipt['receipt_no'],
                'amount'        => $receipt['amount'] ?? 0,
                'paid_on'       => $receipt['date'] ?? now()->toDateString(),
                'payment_type'  => $receipt['payment_type'] ?? $c->payment_type,
                'status'        => $c->status,
                'paid_details'  => $receipt['fees'] ?? [],
                'fee_structure' => $combinedFees,
            ];
        }
    }

    return response()->json($reports);
}


public function getPending()
{
    // Detect CURRENT academic year
    $start = date('Y');
    $end = substr($start + 1, -2);
    $currentYear = "$start-$end";

    // Prefetch for performance
    $students = add_student::all();
    $discounts = DB::table('discounts')->get()->keyBy('id');
    $feeStructures = FeesStructure::all()->keyBy('class_name');

    $pending = [];

    foreach ($students as $student) {

        // Extract year-based dataset
        $academicYears = $student->academicYear ?? '[]';
        $classes = $student->currentClass ?? '[]';
        $sections = $student->section ?? '[]';
        $discountIds = $student->discount_in_fee ?? '[]';

        // Find matching current year index
        $index = collect($academicYears)->search(fn($year) => trim($year) == trim($currentYear));

        if ($index === false || $index === null) continue; // Student not in current year → skip

        $className = $classes[$index] ?? null;
        $section = $sections[$index] ?? null;
        $discountId = $discountIds[$index] ?? null;

        if (!$className) continue;

        // Get Fee Structure
        $feesStructure = $feeStructures[$className] ?? null;
        if (!$feesStructure) continue;

        $classFees = $feesStructure->fees;
        if (is_string($classFees)) $classFees = json_decode($classFees, true);

        if (!is_array($classFees)) continue;

        $originalFees = $classFees;
        $actualTotal = array_sum($originalFees);

        // Apply discount ONLY to tuitionFee
        $discountAmount = 0;
        $discountPercentage = 0;
        $discountType = "No Discount";

        if (!empty($discountId) && isset($discounts[$discountId])) {
            $discount = $discounts[$discountId];
            $discountPercentage = (float)$discount->percentage;
            $discountType = $discount->name;

            if (isset($classFees['tuitionFee'])) {
                $discountAmount = round(($classFees['tuitionFee'] * $discountPercentage) / 100, 2);
                $classFees['tuitionFee'] -= $discountAmount;
            }
        }

        $netTotal = array_sum($classFees);

        /** --------------------------
         *   CALCULATE CURRENT YEAR PAID AMOUNT
         * -------------------------- */
        $collection = FeesCollection::where('student_id', $student->student_id)->first();
        $paid = 0;

        if ($collection && !empty($collection->receipts)) {
            $receipts = is_string($collection->receipts)
                ? json_decode($collection->receipts, true)
                : $collection->receipts;

            // Sum only current year receipts
            foreach ($receipts as $r) {
                if (($r['academic_year'] ?? null) === $currentYear) {
                    $paid += $r['amount'] ?? 0;
                }
            }
        }

        // Pending Calculation
        $yetToPay = max(0, $netTotal - $paid);

        // Skip if no pending
        if ($yetToPay <= 0) continue;

        // Build student name
        $fullName = trim(
            $student->first_name . ' ' .
            ($student->middle_name ? $student->middle_name . ' ' : '') .
            ($student->last_name ?? '')
        );

        // Push result
        $pending[] = [
            'student_id' => $student->student_id,
            'name' => $fullName,
            'class' => $className,
            'section' => $section,
            'academic_year' => $currentYear,
            'discount_type' => $discountType,
            'discount_percentage' => $discountPercentage,
            'discount_amount' => round($discountAmount, 2),
            'total_fee' => round($actualTotal, 2),
            'net_total_fee' => round($netTotal, 2),
            'paid' => round($paid, 2),
            'yet_to_pay' => round($yetToPay, 2),
            'status' => 'Pending',
        ];
    }

    // Sort response neatly
    usort($pending, fn($a, $b) => [$a['class'], $a['name']] <=> [$b['class'], $b['name']]);

    return response()->json($pending);
}

// ✅ Helper to get latest class, section, discount info
private function extractLatestStudentData($student)
{
   $academicYears = is_array($student->academicYear) ? $student->academicYear : json_decode($student->academicYear ?? '[]', true);
$classes       = is_array($student->currentClass) ? $student->currentClass : json_decode($student->currentClass ?? '[]', true);
$sections      = is_array($student->section) ? $student->section : json_decode($student->section ?? '[]', true);
$discounts     = is_array($student->discount_in_fee) ? $student->discount_in_fee : json_decode($student->discount_in_fee ?? '[]', true);


    // Safely handle inconsistent data lengths
    $count = max(
        count($academicYears),
        count($classes),
        count($sections),
        count($discounts)
    );

    if ($count === 0) {
        return [
            'academic_year' => null,
            'class'         => null,
            'section'       => null,
            'discount_id'   => null,
        ];
    }

    // Use the last (most recent) index from the longest array
    $index = $count - 1;

    return [
        'academic_year' => $academicYears[$index] ?? end($academicYears),
        'class'         => $classes[$index] ?? end($classes),
        'section'       => $sections[$index] ?? end($sections),
        'discount_id'   => $discounts[$index] ?? end($discounts),
    ];
}



public function getStudentStatus($studentId)
{
    $student = \App\Models\add_student::where('student_id', $studentId)->first();

    if (!$student) {
        return response()->json(['message' => 'Student not found'], 404);
    }

    $data = $this->extractLatestStudentData($student);

    // 🔹 Get fees structure for student's current class
    $feesStructure = \App\Models\FeesStructure::where('class_name', $data['class'])->first();
    if (!$feesStructure) {
        return response()->json(['message' => 'No fee structure found for class'], 404);
    }

    // 🔹 Decode fees safely
    $classFees = $feesStructure->fees;
    if (is_string($classFees)) {
        $classFees = json_decode($classFees, true);
    }
    $classFees = is_array($classFees) ? $classFees : [];

    // 🔹 Apply discount if available
    $discountAmount = 0;
    $discountPercentage = 0;
    $discountType = null;

    if (!empty($data['discount_id'])) {
        $discount = DB::table('discounts')->where('id', $data['discount_id'])->first();
        if ($discount && isset($classFees['tuitionFee'])) {
            $discountType = $discount->name;
            $discountPercentage = (float)$discount->percentage;
            $discountAmount = round(($classFees['tuitionFee'] * $discountPercentage) / 100, 2);
            $classFees['tuitionFee'] -= $discountAmount;
        }
    }

    $totalFee = array_sum($classFees);

    // 🔹 Fetch all payment collections for this student
    $collections = \App\Models\FeesCollection::where('student_id', $studentId)->get();

    $alreadyPaid = $collections->sum('total_paid');

    // 🔹 Compute remaining per head
    $remaining = [];
    foreach ($classFees as $head => $amount) {
        $paidForHead = 0;

        foreach ($collections as $c) {
            $fees = $c->fees ?? [];
            if (is_string($fees)) $fees = json_decode($fees, true);
            if (is_array($fees) && isset($fees[$head])) {
                $paidForHead += (float)$fees[$head];
            }
        }

        $remaining[$head] = max(0, $amount - $paidForHead);
    }

    $yetToPay = max(0, $totalFee - $alreadyPaid);

    // 🔹 Build student name properly (first + middle + last)
    $fullName = trim(
        $student->first_name . ' ' .
        ($student->middle_name ? $student->middle_name . ' ' : '') .
        ($student->last_name ?? '')
    );

    return response()->json([
        'student' => [
            'student_id'          => $student->student_id,
            'student_name'        => $fullName,
            'class_name'          => $data['class'],
            'section'             => $data['section'],
            'academic_year'       => $data['academic_year'],
            'discount_type'       => $discountType,
            'discount_percentage' => $discountPercentage,
            'discount_amount'     => $discountAmount,
        ],
        'fees'       => $classFees,
        'paid'       => round($alreadyPaid, 2),
        'yet_to_pay' => round($yetToPay, 2),
        'status'     => $alreadyPaid >= $totalFee ? 'Paid' : 'Pending',
        'remaining'  => $remaining,
    ]);
}



// Autocomplete by Student ID
public function autocompleteById(Request $request)
{
    $query = $request->query('query');

    if (!$query) {
        return response()->json([]);
    }

    $students = \App\Models\add_student::select('student_id', 'first_name', 'middle_name', 'last_name', 'currentClass')
        ->where('student_id', 'like', "%{$query}%")
        ->limit(10)
        ->get();

    $students->transform(function ($s) {
        // Safely decode currentClass JSON
      $classes = is_array($s->currentClass)
    ? $s->currentClass
    : json_decode($s->currentClass ?? '[]', true);

        $s->currentClass = is_array($classes) && count($classes) > 0 ? end($classes) : null;

        // Combine full name
        $s->full_name = trim(
            $s->first_name . ' ' .
            ($s->middle_name ? $s->middle_name . ' ' : '') .
            ($s->last_name ?? '')
        );

        // Optionally, remove raw name fields if frontend doesn’t need them
        unset($s->first_name, $s->middle_name, $s->last_name);

        return $s;
    });

    return response()->json($students);
}


// Autocomplete by Student Name
public function autocompleteByName(Request $request)
{
    $query = $request->query('query');
    if (!$query) {
        return response()->json([]);
    }

    $students = \App\Models\add_student::select('student_id', 'first_name', 'middle_name', 'last_name', 'currentClass')
        ->whereRaw("CONCAT_WS(' ', first_name, middle_name, last_name) LIKE ?", ["%{$query}%"])
        ->limit(10)
        ->get();

    $students->transform(function ($s) {
        // Safely decode currentClass JSON
      $classes = is_array($s->currentClass)
    ? $s->currentClass           // already an array
    : json_decode($s->currentClass ?? '[]', true); // decode JSON string or use empty array

        $s->currentClass = is_array($classes) && count($classes) > 0 ? end($classes) : null;

        // Combine full name
        $s->full_name = trim(
            $s->first_name . ' ' .
            ($s->middle_name ? $s->middle_name . ' ' : '') .
            ($s->last_name ?? '')
        );

        // Optionally hide raw name columns (if not needed)
        unset($s->first_name, $s->middle_name, $s->last_name);

        return $s;
    });

    return response()->json($students);
}



public function uploadExcelFees(Request $request)
{
    $request->validate([
        'file' => 'required|mimes:xlsx,xls',
    ]);

    try {
        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getPathName());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray(null, true, true, true);

        $isFirst = true;
        $inserted = 0;

        DB::beginTransaction();

        foreach ($rows as $row) {
            // Skip header row
            if ($isFirst) { 
                $isFirst = false;
                continue;
            }

            $studentId = trim($row['A'] ?? '');
            if (empty($studentId)) continue;

            $student = add_student::where('student_id', $studentId)->first();
            if (!$student) continue;

            // ✅ Extract current academic data
            $data = $this->extractLatestStudentData($student);
            $className = $data['class'];

            if (!$className) continue;

            // ✅ Fetch class fee structure
            $feesStructure = FeesStructure::where('class_name', $className)->first();
            if (!$feesStructure) continue;

            $classFees = $feesStructure->fees ?? [];
            if (is_string($classFees)) {
                $classFees = json_decode($classFees, true);
            }
            $totalClassFee = $feesStructure->total ?? array_sum($classFees);

            // ✅ Apply discount if any
            $discountAmount = 0;
            if (!empty($data['discount_id'])) {
                $discount = DB::table('discounts')->where('id', $data['discount_id'])->first();
                if ($discount && isset($classFees['tuitionFee'])) {
                    $discountAmount = round(($classFees['tuitionFee'] * $discount->percentage) / 100, 2);
                    $classFees['tuitionFee'] -= $discountAmount;
                }
                $totalClassFee = array_sum($classFees);
            }

            // ✅ Fetch or create FeesCollection
            $collection = FeesCollection::firstOrNew(['student_id' => $student->student_id]);
            if ($collection->status === 'Paid') continue;

            // ✅ Prepare new receipt
            $receiptNo = 'RCPT-' . now()->format('YmdHis') . '-' . rand(1000, 9999);
            $amountPaid = (float)($row['D'] ?? 0);
            if ($amountPaid <= 0) continue;

            $paymentType = trim($row['E'] ?? 'Cash');

            $paymentData = [
                'receipt_no'   => $receiptNo,
                'fees'         => ['Total Paid' => $amountPaid],
                'amount'       => $amountPaid,
                'payment_type' => $paymentType,
                'date'         => now()->toDateString(),
            ];

            // ✅ Merge receipts safely
            $existingReceipts = is_array($collection->receipts) ? $collection->receipts : json_decode($collection->receipts ?? '[]', true);
            $existingReceipts[] = $paymentData;

            // ✅ Update totals
            $totalPaid = ($collection->total_paid ?? 0) + $amountPaid;
            $yetToPay  = max(0, $totalClassFee - $totalPaid);
            $status    = $yetToPay === 0 ? 'Paid' : 'Pending';

            // ✅ Save updated record
            $collection->fill([
                'student_name' => trim(
                    $student->first_name . ' ' .
                    ($student->middle_name ? $student->middle_name . ' ' : '') .
                    ($student->last_name ?? '')
                ),
                'class_name'   => $className,
                'receipt_no'   => $receiptNo,
                'receipts'     => $existingReceipts,
                'total_paid'   => $totalPaid,
                'yet_to_pay'   => $yetToPay,
                'payment_type' => $paymentType,
                'status'       => $status,
            ])->save();

            $inserted++;
        }

        DB::commit();

        return response()->json([
            'message' => "✅ {$inserted} payments uploaded successfully.",
        ], 200);

    } catch (\Exception $e) {
        DB::rollBack();
        return response()->json([
            'error' => 'Import failed',
            'message' => $e->getMessage(),
        ], 500);
    }
}


public function getStudentFees($id)
{
    try {
        
        if (is_numeric($id)) {
            $student = DB::table('add_students')->where('id', $id)->first();
            if ($student) {
                $id = $student->student_id;
            }
        }

        
        $year = request()->query('year');

       
        $fees = DB::table('fees_collections')
            ->where('student_id', $id)
            ->when($year, function ($q) use ($year) {
                return $q->where('academic_year', $year);
            })
            ->orderBy('id', 'asc')
            ->get();

        if ($fees->isEmpty()) {
            return response()->json([
                'total_paid' => 0,
                'yet_to_pay' => 0,
                'details' => []
            ]);
        }

        
        $totalPaid = $fees->sum('total_paid');
        $pending = $fees->last()->yet_to_pay ?? 0;

        return response()->json([
            'total_paid' => $totalPaid,
            'yet_to_pay' => $pending,
            'details' => $fees
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Error fetching fees',
            'error' => $e->getMessage()
        ], 500);
    }
}





// public function getStudentFees($id)
// {
//     try {
//         // Convert internal ID → student_id
//         if (is_numeric($id)) {
//             $student = DB::table('add_students')->where('id', $id)->first();
//             if ($student) $id = $student->student_id;
//         }

//         $year = request()->query('year'); // "2025-26"

//         // Fetch the fees row
//         $fees = DB::table('fees_collections')
//                     ->where('student_id', $id)
//                     ->first();

//         if (!$fees) {
//             return response()->json([
//                 'total_paid' => 0,
//                 'yet_to_pay' => 0,
//                 'details' => []
//             ]);
//         }

//         // Decode arrays
//         $years       = json_decode($fees->academic_year, true);
//         $classes     = json_decode($fees->class_name, true);
//         $paidList    = json_decode($fees->total_paid, true);
//         $pendingList = json_decode($fees->yet_to_pay, true);

//         // Find correct index
//         $index = array_search($year, $years);

//         if ($index === false) {
//             return response()->json([
//                 'total_paid' => 0,
//                 'yet_to_pay' => 0,
//                 'details' => []
//             ]);
//         }

//         return response()->json([
//             'total_paid' => $paidList[$index] ?? 0,
//             'yet_to_pay' => $pendingList[$index] ?? 0,
//             'class_name' => $classes[$index] ?? '-',
//             'details'    => $fees
//         ]);

//     } catch (\Exception $e) {
//         return response()->json([
//             'message' => 'Error fetching fees',
//             'error' => $e->getMessage()
//         ], 500);
//     }
// }


}
