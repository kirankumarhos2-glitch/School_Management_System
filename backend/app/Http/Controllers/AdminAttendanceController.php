<?php

// app/Http/Controllers/AdminAttendanceController.php
namespace App\Http\Controllers;

use App\Models\AttendanceSubmission;
use App\Models\AttendanceAbsence;
use App\Models\add_student;
use App\Models\student_additional_details; 
use App\Models\ClassRoom;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail; // ✅ for emails
use App\Mail\AttendanceMarkedMail; 

class AdminAttendanceController extends Controller
{
    // ======= Dropdowns =======

    // All classes for admin dropdown
  public function classes_list()
    {
        $list = ClassRoom::select('id', 'name', 'section')
            ->orderBy('name')->orderBy('section')
            ->get()
            ->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'section' => $c->section,
                'label' => $c->name . ($c->section ? ' - ' . $c->section : '')
            ]);

        return response()->json($list);
    }

    // ======= Step 1: Load students for class+date (for marking attendance) =======
public function students_list(Request $request)
{
    $data = $request->validate([
        'className' => 'required|string',
        'section'   => 'nullable|string',
        'date'      => 'required|string',
    ]);

    [$dd, $mm, $yy, $key, $col] = $this->parseAndKey($data['date']);

    // 🔹 Determine current academic year based on month
    $month = now()->month;
    $year = now()->year;
    $academicYear = ($month >= 4)
        ? "{$year}-" . ($year + 1)    // April–Dec → current-next
        : ($year - 1) . "-{$year}";   // Jan–Mar → prev-current

    // 🔹 Find the class & section
    $class = $this->findClass($data['className'], $data['section'] ?? null);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // 🔹 Fetch all students
    $students = \App\Models\add_student::select(
        'student_id',
        'first_name',
        'middle_name',
        'last_name',
        'academicYear',
        'currentClass',
        'section'
    )
        ->orderBy('first_name')
        ->orderBy('last_name')
        ->get()
        ->filter(function ($s) use ($class, $academicYear) {
            $years = $s->academicYear ?? '[]';
            $classes = $s->currentClass ?? '[]';
            $sections = $s->section ?? '[]';

            // Ensure all are arrays
            if (!is_array($years)) $years = [];
            if (!is_array($classes)) $classes = [];
            if (!is_array($sections)) $sections = [];

            // Find index for the detected academic year
            $index = array_search($academicYear, $years);

            // Get the corresponding class and section
            $currentClass = $classes[$index] ?? null;
            $currentSection = $sections[$index] ?? null;

            // Match with selected class and section
            $classMatch = $currentClass === $class->name;
            $sectionMatch = $class->section ? ($currentSection === $class->section) : true;

            return $classMatch && $sectionMatch;
        })
        ->values();

    if ($students->isEmpty()) {
        return response()->json([
            'message' => "No students found for class {$data['className']} (section {$data['section']}) in academic year {$academicYear}.",
            'data' => [],
        ]);
    }

    // 🔹 Load attendance data
    $attendanceMap = \App\Models\AttendanceAbsence::whereIn('student_id', $students->pluck('student_id'))
        ->get()
        ->keyBy('student_id');

    $rows = [];
    foreach ($students as $stu) {
        $status = 1;
        $attendance = $attendanceMap->get($stu->student_id);

        if ($attendance && is_array($attendance->{$col})) {
            $map = $this->toAssoc($attendance->{$col});
            if (isset($map[$key]) && (int)$map[$key] === 0) {
                $status = 0;
            }
        }

        $fullName = trim(collect([$stu->first_name, $stu->middle_name, $stu->last_name])
            ->filter()
            ->join(' '));

        $rows[] = [
            'student_id' => $stu->student_id,
            'name'       => $fullName,
            'date'       => $key,
            'status'     => $status,
        ];
    }

    return response()->json([
        'message' => 'Student list loaded successfully.',
        'class'   => $class->name,
        'section' => $class->section,
        'academic_year' => $academicYear,
        'date'    => $key,
        'data'    => $rows,
    ]);
}


   public function submit_attendance(Request $request)
{
    $data = $request->validate([
        'className'            => 'required|string',
        'section'              => 'nullable|string',
        'date'                 => 'required|string',
        'absent_student_ids'   => 'sometimes|array',
        'absent_student_ids.*' => 'string',
        'admin_name'           => 'required|string',
    ]);

    [$dd, $mm, $yy, $key, $col] = $this->parseAndKey($data['date']);
    $class = $this->findClass($data['className'], $data['section'] ?? null);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // 🔹 Auto-detect current academic year (April–March cycle)
    $month = now()->month;
    $year = now()->year;
    $academicYear = ($month >= 4)
        ? "{$year}-" . ($year + 1)
        : ($year - 1) . "-{$year}";

    // 🔹 Record admin submission
    $submission = AttendanceSubmission::updateOrCreate(
        [
            'class_id' => $class->id,
            'submitted_date' => Carbon::createFromFormat('d-m-Y', $key)->format('Y-m-d'),
        ],
        [
            'class_name'   => $class->name,
            'section'      => $class->section,
            'submitted_by' => $data['admin_name'],
        ]
    );

    $absentIds = collect($data['absent_student_ids'] ?? [])->unique()->values();

    // 🔹 Fetch students for this academic year, class, and section
    $students = \App\Models\add_student::select(
        'student_id', 'first_name', 'middle_name', 'last_name',
        'email', 'academicYear', 'currentClass', 'section'
    )
        ->get()
        ->filter(function ($s) use ($class, $academicYear) {
            $years =$s->academicYear ?? '[]';
            $classes = $s->currentClass ?? '[]';
            $sections = $s->section ?? '[]';

            if (!is_array($years)) $years = [];
            if (!is_array($classes)) $classes = [];
            if (!is_array($sections)) $sections = [];

            // Find index for this academic year
            $index = array_search($academicYear, $years);

            // Extract matching class & section
            $currentClass = $classes[$index] ?? null;
            $currentSection = $sections[$index] ?? null;

            // Match by class and section
            $classMatch = $currentClass === $class->name;
            $sectionMatch = $class->section ? ($currentSection === $class->section) : true;

            return $classMatch && $sectionMatch;
        })
        ->keyBy('student_id');

    if ($students->isEmpty()) {
        return response()->json([
            'message' => "No students found for class {$class->name} in academic year {$academicYear}.",
        ], 404);
    }

    DB::beginTransaction();
    try {
        // ✅ Remove attendance for students now present
        $prevRecords = AttendanceAbsence::whereIn('student_id', $students->keys())->get();
        foreach ($prevRecords as $rec) {
            $map = $this->toAssoc($rec->{$col} ?? []);
            if (array_key_exists($key, $map) && !$absentIds->contains($rec->student_id)) {
                unset($map[$key]);
                $rec->{$col} = $this->toList($map);
                $rec->save();
            }
        }

        // ✅ Mark absentees for the current academic year
        foreach ($absentIds as $sid) {
            if (!$students->has($sid)) continue;
            $stu = $students->get($sid);
            $fullName = trim(collect([$stu->first_name, $stu->middle_name, $stu->last_name])
                ->filter()
                ->join(' '));

            $abs = AttendanceAbsence::firstOrNew(['student_id' => $sid]);
            if (!$abs->exists) {
                $abs->student_name = $fullName;
                $abs->class_id = $class->id;
            } else {
                if (empty($abs->student_name)) $abs->student_name = $fullName;
                if (!$abs->class_id) $abs->class_id = $class->id;
            }

            $map = $this->toAssoc($abs->{$col} ?? []);
            $map[$key] = 0;
            $abs->{$col} = $this->toList($map);
            $abs->save();
        }

        DB::commit();

        // ✅ Send email notifications to absentees
        foreach ($absentIds as $sid) {
            if (!$students->has($sid)) continue;
            $stu = $students->get($sid);

            $studentEmail = $stu->email;
            $parentEmail = \App\Models\student_additional_details::where('student_id', $sid)->value('parentEmail');
            $emails = array_filter([$studentEmail, $parentEmail]);

            if (!empty($emails)) {
                Mail::raw(
                    "Dear {$stu->first_name},\n\nYou were marked ABSENT on {$key}.\n\n
                    If this is an error, please contact your class teacher.\n\nRegards,\nSchool Administration",
                    function ($message) use ($emails, $key) {
                        $message->to($emails)
                            ->subject("Absence Notification - {$key}");
                    }
                );
            }
        }

    } catch (\Throwable $e) {
        DB::rollBack();
        return response()->json([
            'message' => 'Failed to submit attendance',
            'error' => $e->getMessage()
        ], 500);
    }

    return response()->json([
        'message' => "Attendance submitted successfully for academic year {$academicYear}. Notifications sent to absentees.",
        'submission' => $submission,
        'absent_ids' => $absentIds,
    ], 201);
}


    // ======= Other methods remain same =======

  public function update_attendance(Request $request, int $id)
{
    $submission = AttendanceSubmission::findOrFail($id);

    $data = $request->validate([
        'admin_name'            => 'required|string',
        'absent_student_ids'    => 'sometimes|array',
        'absent_student_ids.*'  => 'string',
    ]);

    $class = $submission->classRoom;
    [$dd, $mm, $yy, $key, $col] = $this->parseAndKey(
        $submission->submitted_date->format('d-m-Y')
    );

    // 🔹 Auto-detect current academic year (April–March)
    $month = now()->month;
    $year = now()->year;
    $academicYear = ($month >= 4)
        ? "{$year}-" . ($year + 1)
        : ($year - 1) . "-{$year}";

    // 🔹 Fetch students for the correct academic year/class/section
    $students = \App\Models\add_student::select(
        'student_id', 'first_name', 'middle_name', 'last_name',
        'academicYear', 'currentClass', 'section'
    )
        ->get()
        ->filter(function ($s) use ($class, $academicYear) {
            $years = json_decode($s->academicYear ?? '[]', true);
            $classes = json_decode($s->currentClass ?? '[]', true);
            $sections = json_decode($s->section ?? '[]', true);

            if (!is_array($years)) $years = [];
            if (!is_array($classes)) $classes = [];
            if (!is_array($sections)) $sections = [];

            // Find matching academic year index
            $index = array_search($academicYear, $years);

            $currentClass = $classes[$index] ?? null;
            $currentSection = $sections[$index] ?? null;

            $classMatch = $currentClass === $class->name;
            $sectionMatch = $class->section ? ($currentSection === $class->section) : true;

            return $classMatch && $sectionMatch;
        })
        ->keyBy('student_id');

    if ($students->isEmpty()) {
        return response()->json([
            'message' => "No students found for class {$class->name} in academic year {$academicYear}.",
        ], 404);
    }

    $newAbsent = collect($data['absent_student_ids'] ?? [])->unique()->values();

    DB::beginTransaction();
    try {
        // ✅ Fetch existing absence data for these students
        $current = \App\Models\AttendanceAbsence::whereIn('student_id', $students->keys())->get();
        $currentAbsentIds = [];

        foreach ($current as $rec) {
            $map = $this->toAssoc($rec->{$col} ?? []);
            if (array_key_exists($key, $map)) {
                $currentAbsentIds[] = $rec->student_id;
            }
        }

        $currentAbsent = collect($currentAbsentIds);
        $toRemove = $currentAbsent->diff($newAbsent);
        $toAdd = $newAbsent->diff($currentAbsent);

        // ✅ Remove attendance marks for students now present
        foreach ($current as $rec) {
            if (!$toRemove->contains($rec->student_id)) continue;
            $map = $this->toAssoc($rec->{$col} ?? []);
            if (array_key_exists($key, $map)) {
                unset($map[$key]);
                $rec->{$col} = $this->toList($map);
                $rec->save();
            }
        }

        // ✅ Add new absentees
        foreach ($toAdd as $sid) {
            if (!$students->has($sid)) continue;
            $stu = $students->get($sid);
            $fullName = trim(collect([$stu->first_name, $stu->middle_name, $stu->last_name])
                ->filter()
                ->join(' '));

            $abs = \App\Models\AttendanceAbsence::firstOrNew(['student_id' => $sid]);
            if (!$abs->exists) {
                $abs->student_name = $fullName;
                $abs->class_id = $class->id;
            }

            $map = $this->toAssoc($abs->{$col} ?? []);
            $map[$key] = 0;
            $abs->{$col} = $this->toList($map);
            $abs->save();
        }

        // ✅ Update submission metadata
        $submission->submitted_by = $data['admin_name'];
        $submission->save();

        DB::commit();

    } catch (\Throwable $e) {
        DB::rollBack();
        return response()->json([
            'message' => 'Failed to update attendance',
            'error'   => $e->getMessage(),
        ], 500);
    }

    return response()->json([
        'message' => "Attendance updated successfully for academic year {$academicYear}.",
    ]);
}


   public function delete_attendance(int $id)
{
    $submission = AttendanceSubmission::findOrFail($id);
    $class = $submission->classRoom;
    [$dd, $mm, $yy, $key, $col] = $this->parseAndKey($submission->submitted_date->format('d-m-Y'));

    // 🔹 Auto-detect current academic year (April–March)
    $month = now()->month;
    $year = now()->year;
    $academicYear = ($month >= 4)
        ? "{$year}-" . ($year + 1)
        : ($year - 1) . "-{$year}";

    DB::beginTransaction();
    try {
        // ✅ Fetch students matching class, section, and current academic year
        $students = \App\Models\add_student::select('student_id', 'academicYear', 'currentClass', 'section')
            ->get()
            ->filter(function ($s) use ($class, $academicYear) {
                $years = json_decode($s->academicYear ?? '[]', true);
                $classes = json_decode($s->currentClass ?? '[]', true);
                $sections = json_decode($s->section ?? '[]', true);

                if (!is_array($years)) $years = [];
                if (!is_array($classes)) $classes = [];
                if (!is_array($sections)) $sections = [];

                // Find index of current academic year
                $index = array_search($academicYear, $years);
                $currentClass = $classes[$index] ?? null;
                $currentSection = $sections[$index] ?? null;

                $classMatch = $currentClass === $class->name;
                $sectionMatch = $class->section ? ($currentSection === $class->section) : true;

                return $classMatch && $sectionMatch;
            })
            ->pluck('student_id');

        if ($students->isEmpty()) {
            return response()->json([
                'message' => "No students found for class {$class->name} in academic year {$academicYear}.",
            ], 404);
        }

        // ✅ Get absences for those students
        $absences = \App\Models\AttendanceAbsence::whereIn('student_id', $students)->get();

        // ✅ Remove the attendance record for that date
        foreach ($absences as $rec) {
            $map = $this->toAssoc($rec->{$col} ?? []);
            if (array_key_exists($key, $map)) {
                unset($map[$key]);
                $rec->{$col} = $this->toList($map);
                $rec->save();
            }
        }

        // ✅ Delete the submission entry itself
        $submission->delete();

        DB::commit();

    } catch (\Throwable $e) {
        DB::rollBack();
        return response()->json([
            'message' => 'Failed to delete attendance record',
            'error'   => $e->getMessage(),
        ], 500);
    }

    return response()->json([
        'message' => "Attendance record for class {$class->name} ({$academicYear}) deleted successfully."
    ]);
}



    // ======= Reports =======

public function dayReport(Request $request)
{
    // ✅ Normalize field names (frontend flexibility)
    $request->merge([
        'class_name' => $request->input('class_name') ?? $request->input('className'),
        'date'       => $request->input('date'),
    ]);

    $data = $request->validate([
        'class_name' => 'required|string',
        'section'    => 'nullable|string',
        'date'       => 'required|string',
    ]);

    // ✅ Find class details
    $class = $this->findClass($data['class_name'], $data['section'] ?? null);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // ✅ Auto-detect current academic year (April–March)
    $month = now()->month;
    $year = now()->year;
    $academicYear = ($month >= 4)
        ? "{$year}-" . ($year + 1)
        : ($year - 1) . "-{$year}";

    // ✅ Parse date safely
    [$dd, $mm, $yy, $key, $col] = $this->parseAndKey($data['date']);
    $dateFormatted = Carbon::createFromFormat('d-m-Y', $key)->format('Y-m-d');

    // ✅ Check if attendance was marked
    $submitted = \App\Models\AttendanceSubmission::where('class_id', $class->id)
        ->whereDate('submitted_date', $dateFormatted)
        ->exists();

    if (!$submitted) {
        return response()->json([
            'message' => 'Attendance not marked for this date',
            'class'   => $class->name,
            'section' => $class->section,
            'date'    => $key,
            'data'    => [],
        ], 404);
    }

    // ✅ Fetch students for the current academic year, class, and section
    $students = \App\Models\add_student::select(
            'student_id', 'first_name', 'middle_name', 'last_name', 
            'academicYear', 'currentClass', 'section'
        )
        ->get()
        ->filter(function ($s) use ($class, $academicYear) {
            $years = $s->academicYear ?? '[]';
            $classes =$s->currentClass ?? '[]';
            $sections = $s->section ?? '[]';

            if (!is_array($years)) $years = [];
            if (!is_array($classes)) $classes = [];
            if (!is_array($sections)) $sections = [];

            // Find index for the current academic year
            $index = array_search($academicYear, $years);
            $currentClass = $classes[$index] ?? null;
            $currentSection = $sections[$index] ?? null;

            $classMatch = $currentClass === $class->name;
            $sectionMatch = $class->section ? ($currentSection === $class->section) : true;

            return $classMatch && $sectionMatch;
        })
        ->values();

    if ($students->isEmpty()) {
        return response()->json([
            'message' => "No students found for class {$class->name} ({$academicYear}).",
            'class'   => $class->name,
            'section' => $class->section,
            'date'    => $key,
            'data'    => [],
        ], 404);
    }

    // ✅ Map attendance data
    $studentIds = $students->pluck('student_id')->all();
    $absMap = \App\Models\AttendanceAbsence::whereIn('student_id', $studentIds)->get()->keyBy('student_id');

    $rows = [];
    foreach ($students as $stu) {
        $status = 'Present'; // default
        $abs = $absMap->get($stu->student_id);

        if ($abs && is_array($abs->{$col})) {
            $map = $this->toAssoc($abs->{$col});
            if (array_key_exists($key, $map) && (int)$map[$key] === 0) {
                $status = 'Absent';
            }
        }

        $fullName = trim(collect([$stu->first_name, $stu->middle_name, $stu->last_name])
            ->filter()
            ->join(' '));

        $rows[] = [
            'student_id' => $stu->student_id,
            'name'       => $fullName,
            'date'       => $key,
            'status'     => $status,
        ];
    }

    return response()->json([
        'message' => 'Attendance report loaded successfully.',
        'class'   => $class->name,
        'section' => $class->section,
        'academic_year' => $academicYear,
        'date'    => $key,
        'data'    => $rows,
    ]);
}







// Date-range class report (summary per date: counts + absent ids)
// GET /admin/attendance/date-range?class_name=&section=&start=YYYY-MM-DD&end=YYYY-MM-DD
public function dateRangeReport(Request $request)
{
    $data = $request->validate([
        'class_name' => 'required|string',
        'section'    => 'nullable|string',
        'start'      => 'required|date_format:Y-m-d',
        'end'        => 'required|date_format:Y-m-d|after_or_equal:start',
    ]);

    // ✅ Find the class
    $class = $this->findClass($data['class_name'], $data['section'] ?? null);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // ✅ Determine current academic year (April → March)
    $month = now()->month;
    $year = now()->year;
    $academicYear = ($month >= 4)
        ? "{$year}-" . ($year + 1)
        : ($year - 1) . "-{$year}";

    // ✅ Fetch all students belonging to that class/section in the current academic year
    $students = \App\Models\add_student::select('student_id', 'academicYear', 'currentClass', 'section')
        ->get()
        ->filter(function ($s) use ($class, $academicYear) {
            $years = json_decode($s->academicYear ?? '[]', true);
            $classes = json_decode($s->currentClass ?? '[]', true);
            $sections = json_decode($s->section ?? '[]', true);

            if (!is_array($years)) $years = [];
            if (!is_array($classes)) $classes = [];
            if (!is_array($sections)) $sections = [];

            // Find index for current academic year
            $index = array_search($academicYear, $years);
            $currentClass = $classes[$index] ?? null;
            $currentSection = $sections[$index] ?? null;

            $classMatch = $currentClass === $class->name;
            $sectionMatch = $class->section ? ($currentSection === $class->section) : true;

            return $classMatch && $sectionMatch;
        })
        ->values();

    if ($students->isEmpty()) {
        return response()->json([
            'message' => "No students found for class {$class->name} ({$academicYear}).",
            'class'   => $class->name,
            'section' => $class->section,
            'academic_year' => $academicYear,
            'start'   => $data['start'],
            'end'     => $data['end'],
            'days'    => [],
        ]);
    }

    $ids = $students->pluck('student_id')->all();

    $start = Carbon::createFromFormat('Y-m-d', $data['start']);
    $end   = Carbon::createFromFormat('Y-m-d', $data['end']);
    $days  = $end->diffInDays($start) + 1;

    // ✅ Preload absences
    $absMap = \App\Models\AttendanceAbsence::whereIn('student_id', $ids)->get()->keyBy('student_id');

    $out = [];
    for ($i = 0; $i < $days; $i++) {
        $d = $start->copy()->addDays($i);
        [$dd, $mm, $yy, $key, $col] = $this->parseAndKey($d->format('Y-m-d'));

        // ✅ Check if attendance exists
        $isMarked = \App\Models\AttendanceSubmission::where('class_id', $class->id)
            ->whereDate('submitted_date', $d->format('Y-m-d'))
            ->exists();

        if (!$isMarked) {
            $out[] = [
                'date'               => $key,
                'message'            => 'Attendance not marked for this date.',
                'total_students'     => count($ids),
                'absent_count'       => 0,
                'present_count'      => 0,
                'absent_student_ids' => [],
            ];
            continue;
        }

        // ✅ Collect absentees
        $absent = [];
        foreach ($ids as $sid) {
            $rec = $absMap->get($sid);
            if ($rec && is_array($rec->{$col})) {
                $map = $this->toAssoc($rec->{$col});
                if (array_key_exists($key, $map) && (int)$map[$key] === 0) {
                    $absent[] = $sid;
                }
            }
        }

        $out[] = [
            'date'               => $key,
            'total_students'     => count($ids),
            'absent_count'       => count($absent),
            'present_count'      => count($ids) - count($absent),
            'absent_student_ids' => $absent,
        ];
    }

    return response()->json([
        'message' => 'Attendance report generated successfully.',
        'class'   => $class->name,
        'section' => $class->section,
        'academic_year' => $academicYear,
        'start'   => $data['start'],
        'end'     => $data['end'],
        'days'    => $out,
    ]);
}




// Student month-wise report (fills missing days as present=1)
// GET /admin/attendance/student/{student_id}?month=YYYY-MM
public function studentMonthReport(Request $request, string $studentId)
{
    $request->validate([
        'month' => 'required|regex:/^\d{4}-\d{2}$/', // e.g. 2025-11
    ]);

    [$y, $m] = array_map('intval', explode('-', $request->month));
    $col = $this->monthColumn($m);
    $daysInMonth = Carbon::create($y, $m, 1)->daysInMonth;

    $student = \App\Models\add_student::where('student_id', $studentId)->first();
    if (!$student) {
        return response()->json(['message' => 'Student not found'], 404);
    }

    $abs = \App\Models\AttendanceAbsence::where('student_id', $studentId)->first();

    // ✅ Determine current academic year (April–March logic)
    $monthNow = now()->month;
    $yearNow  = now()->year;
    $academicYear = ($monthNow >= 4)
        ? "{$yearNow}-" . ($yearNow + 1)
        : ($yearNow - 1) . "-{$yearNow}";

    // ✅ Decode and safely handle JSON fields
    $years    = $student->academicYear ?? '[]';
    $classes  = $student->currentClass ?? '[]';
    $sections = $student->section ?? '[]';

    if (!is_array($years)) $years = [];
    if (!is_array($classes)) $classes = [];
    if (!is_array($sections)) $sections = [];

    // ✅ Find the student’s class/section for the current academic year
    $index = array_search($academicYear, $years);
    $currentClass   = $classes[$index] ?? null;
    $currentSection = $sections[$index] ?? null;

    if (!$currentClass) {
        return response()->json([
            'message' => "Class not found for student in academic year {$academicYear}",
        ], 404);
    }

    // ✅ Get the class record
    $class = $this->findClass($currentClass, $currentSection);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // ✅ Build full student name
    $name = trim(
        collect([$student->first_name, $student->middle_name, $student->last_name])
            ->filter()
            ->join(' ')
    );

    // ✅ Prepare absence map for this month
    $stored = $abs ? $this->toAssoc($abs->{$col} ?? []) : [];

    $data = [];
    for ($d = 1; $d <= $daysInMonth; $d++) {
        $dateObj = Carbon::create($y, $m, $d);
        [$dd, $mm, $yy, $key, $colName] = $this->parseAndKey($dateObj->format('Y-m-d'));

        // ✅ Check if attendance was marked for this class & date
        $isMarked = \App\Models\AttendanceSubmission::where('class_id', $class->id)
            ->whereDate('submitted_date', $dateObj->format('Y-m-d'))
            ->exists();

        if (!$isMarked) {
            // Optional: include unmarked days as "N/A" or skip
            continue;
        }

        $isAbsent = array_key_exists($key, $stored);
        $data[] = [
            'date'   => $key,
            'status' => $isAbsent ? 0 : 1, // 0 = Absent, 1 = Present
        ];
    }

    // ✅ Summaries
    $summary = [
        'total_days_marked' => count($data),
        'days_present'      => collect($data)->where('status', 1)->count(),
        'days_absent'       => collect($data)->where('status', 0)->count(),
        'attendance_rate'   => count($data)
            ? round(collect($data)->where('status', 1)->count() / count($data) * 100, 2) . '%'
            : 'N/A',
    ];

    return response()->json([
        'student_id'    => $studentId,
        'name'          => $name,
        'class'         => $currentClass,
        'section'       => $currentSection,
        'academic_year' => $academicYear,
        'month'         => $request->month,
        'data'          => $data,
        'summary'       => $summary,
    ]);
}



// Class month summary (counts per day)
// GET /admin/attendance/class-month?class_name=&section=&month=YYYY-MM
public function classMonthReport(Request $request)
{
    $request->validate([
        'class_name' => 'required|string',
        'section'    => 'nullable|string',
        'month'      => 'required|regex:/^\d{4}-\d{2}$/', // e.g. 2025-11
    ]);

    [$y, $m] = array_map('intval', explode('-', $request->month));
    $col = $this->monthColumn($m);
    $daysInMonth = Carbon::create($y, $m, 1)->daysInMonth;

    // ✅ Find class record
    $class = $this->findClass($request->class_name, $request->section ?? null);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // ✅ Determine current academic year (April–March)
    $monthNow = now()->month;
    $yearNow  = now()->year;
    $academicYear = ($monthNow >= 4)
        ? "{$yearNow}-" . ($yearNow + 1)
        : ($yearNow - 1) . "-{$yearNow}";

    // ✅ Decode JSON and filter students safely in PHP
    $students = \App\Models\add_student::select('student_id', 'academicYear', 'currentClass', 'section')
        ->get()
        ->filter(function ($s) use ($class, $academicYear) {
            $years    =  $s->academicYear ?? '[]';
            $classes  =  $s->currentClass ?? '[]';
            $sections =  $s->section ?? '[]';

            if (!is_array($years) || !is_array($classes)) return false;

            $index = array_search($academicYear, $years);
            if ($index === false) return false;

            $currentClass   = $classes[$index] ?? null;
            $currentSection = $sections[$index] ?? null;

            $classMatch = $currentClass == $class->name;
            $sectionMatch = $class->section
                ? ($currentSection == $class->section)
                : true;

            return $classMatch && $sectionMatch;
        })
        ->values();

    $ids = $students->pluck('student_id')->all();

    if (empty($ids)) {
        return response()->json([
            'message' => "No students found for {$class->name} ({$academicYear})",
        ], 404);
    }

    // ✅ Load all absence records for these students
    $absMap = \App\Models\AttendanceAbsence::whereIn('student_id', $ids)
        ->get()
        ->keyBy('student_id');

    $days = [];
    $totalPresent = 0;
    $totalAbsent = 0;
    $totalMarkedDays = 0;

    for ($d = 1; $d <= $daysInMonth; $d++) {
        $dateObj = Carbon::create($y, $m, $d);
        [$dd, $mm, $yy, $key, $colName] = $this->parseAndKey($dateObj->format('Y-m-d'));

        // ✅ Check if attendance was marked for this date
        $isMarked = \App\Models\AttendanceSubmission::where('class_id', $class->id)
            ->whereDate('submitted_date', $dateObj->format('Y-m-d'))
            ->exists();

        if (!$isMarked) {
            $days[] = [
                'date'            => $key,
                'message'         => 'Attendance not marked for this date.',
                'total_students'  => count($ids),
                'absent_count'    => 0,
                'present_count'   => 0,
            ];
            continue;
        }

        $absentCount = 0;
        foreach ($ids as $sid) {
            $row = $absMap->get($sid);
            if ($row && is_array($row->{$colName})) {
                $map = $this->toAssoc($row->{$colName});
                if (array_key_exists($key, $map)) {
                    $absentCount++;
                }
            }
        }

        $presentCount = count($ids) - $absentCount;
        $totalMarkedDays++;
        $totalAbsent += $absentCount;
        $totalPresent += $presentCount;

        $days[] = [
            'date'           => $key,
            'total_students' => count($ids),
            'absent_count'   => $absentCount,
            'present_count'  => $presentCount,
        ];
    }


    $summary = [
        'total_days_marked' => $totalMarkedDays,
        'total_students'    => count($ids),
        'total_present'     => $totalPresent,
        'total_absent'      => $totalAbsent,
        'average_attendance_rate' => $totalMarkedDays > 0
            ? round(($totalPresent / ($totalMarkedDays * count($ids))) * 100, 2) . '%'
            : 'N/A',
    ];

    return response()->json([
        'class'         => $class->name,
        'section'       => $class->section,
        'academic_year' => $academicYear,
        'month'         => $request->month,
        'days'          => $days,
        'summary'       => $summary,
    ]);
}


    // ======= Helpers =======
 private function findClass(string $name, ?string $section): ?ClassRoom
    {
        $q = ClassRoom::where('name', $name);
        if ($section === null || $section === '') $q->whereNull('section');
        else $q->where('section', $section);
        return $q->first();
    }

    private function parseAndKey(string $date): array
    {
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date))
            $c = Carbon::createFromFormat('Y-m-d', $date);
        elseif (preg_match('/^\d{2}-\d{2}-\d{4}$/', $date))
            $c = Carbon::createFromFormat('d-m-Y', $date);
        else abort(422, 'Invalid date format. Use "YYYY-MM-DD" or "DD-MM-YYYY".');

        $dd = sprintf('%02d', $c->day);
        $mm = (int)$c->month;
        $yy = (int)$c->year;
        $key = $dd . '-' . sprintf('%02d', $mm) . '-' . $yy;
        $col = $this->monthColumn($mm);
        return [$dd, $mm, $yy, $key, $col];
    }

    private function monthColumn(int $m): string
    {
        return [1 => 'jan', 2 => 'feb', 3 => 'mar', 4 => 'apr', 5 => 'may', 6 => 'jun', 7 => 'jul', 8 => 'aug', 9 => 'sep', 10 => 'oct', 11 => 'nov', 12 => 'dec'][$m];
    }

    private function toAssoc($list): array
    {
        if (is_array($list) && isset($list[0]) && str_contains($list[0], '=')) {
            $a = [];
            foreach ($list as $item) {
                $p = explode('=', $item);
                if (count($p) === 2) $a[$p[0]] = (int)$p[1];


            }
            ksort($a);
            return $a;
        }
        return (array)$list;
    }

    private function toList(array $assoc): array
    {
        ksort($assoc);
        $out = [];
        foreach ($assoc as $k => $v) {
            $out[] = $k . '=' . (int)$v;
        }
        return $out;
    }
}