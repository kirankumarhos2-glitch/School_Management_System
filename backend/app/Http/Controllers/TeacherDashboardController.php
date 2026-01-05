<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use App\Models\User;
use App\Models\add_student;
use App\Models\employee;
use App\Models\Test_marks;
use App\Models\Event;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\ClassSubject;

use Illuminate\Http\Request;

class TeacherDashboardController extends Controller
{
    //

    public function teacherStats(Request $request)
{
    $userId = $request->teacher_id;

    // 1. Get User and Employee
    $user = \App\Models\User::find($userId);
    if (!$user) return response()->json([]);

    $employee = \App\Models\employee::where('email', $user->email)->first();
    if (!$employee) return response()->json([]);

    $teacherId = (string) $employee->id;

    // 2. Fetch all Timetables
    $timetables = \Illuminate\Support\Facades\DB::table('class_timetables')->select('class_id', 'timetable_json')->get();

    $assignedClassIds = [];
    $assignedSubjects = []; // ✅ NEW: Array to store unique subjects

    // 3. Parse JSON
    foreach ($timetables as $tt) {
        $json = json_decode($tt->timetable_json, true);

        if (!isset($json['timetable']) || !is_array($json['timetable'])) {
            continue;
        }

        // Loop through ALL Days and Periods (Do not break early!)
        foreach ($json['timetable'] as $day => $periods) {
            if (!is_array($periods)) continue;

            foreach ($periods as $period) {
                // Check if teacher matches
                if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                    
                    // A. Collect Class ID
                    $assignedClassIds[] = $tt->class_id;

                    // B. Collect Subject (Unique Key: ClassID + SubjectName)
                    if (isset($period['subject']) && !empty($period['subject'])) {
                        // e.g., "10_Maths", "10_Science"
                        $assignedSubjects[] = $tt->class_id . '_' . $period['subject'];
                    }
                }
            }
        }
    }

    // 4. Calculate Counts
    $assignedClassIds = array_unique($assignedClassIds); // Unique Classes
    $assignedSubjects = array_unique($assignedSubjects); // Unique Subjects per Class
    
    $totalClasses = count($assignedClassIds);
    $totalSubjects = count($assignedSubjects); // ✅ NEW Count

    // 5. Calculate Total Students (Existing Logic)
    if (empty($assignedClassIds)) {
        $totalStudents = 0;
    } else {
        $classDetails = \Illuminate\Support\Facades\DB::table('classes')
            ->whereIn('id', $assignedClassIds)
            ->select('name', 'section')
            ->get();

        $totalStudents = \App\Models\add_student::where(function ($query) use ($classDetails) {
            foreach ($classDetails as $class) {
                $query->orWhere(function ($subQuery) use ($class) {
                    $subQuery->whereJsonContains('currentClass', (string)$class->name)
                             ->whereJsonContains('section', (string)$class->section);
                });
            }
        })->count();
    }

 
    return response()->json([
        ['label' => 'My Students', 'value' => $totalStudents],
        ['label' => 'Assigned Classes', 'value' => $totalClasses],
        ['label' => 'Assigned Subjects', 'value' => $totalSubjects] 
    ]);
}


public function getStudentAttendanceStats(Request $request)
{
    $userId = $request->teacher_id;
    $submissionDate = date('Y-m-d'); 
    
    // Absence Table (JSON) uses DD-MM-YYYY (e.g., 25-11-2025=0)
    $jsonDateString = date('d-m-Y') . '=0'; 
    $currentMonthCol = strtolower(date('M')); // e.g., "nov"

    // 2. Identify Teacher
    $user = \App\Models\User::find($userId);
    if (!$user) return response()->json([]);
    $employee = \App\Models\employee::where('email', $user->email)->first();
    if (!$employee) return response()->json([]);
    $teacherId = (string) $employee->id;

    // 3. Get Assigned Classes (from Timetable)
    $timetables = DB::table('class_timetables')->select('class_id', 'timetable_json')->get();
    $assignedClassIds = [];

    foreach ($timetables as $tt) {
        $json = json_decode($tt->timetable_json, true);
        if (!isset($json['timetable']) || !is_array($json['timetable'])) continue;

        foreach ($json['timetable'] as $day => $periods) {
            if (!is_array($periods)) continue;
            foreach ($periods as $period) {
                if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                    $assignedClassIds[] = $tt->class_id;
                }
            }
        }
    }
    $assignedClassIds = array_unique($assignedClassIds);

    // 4. Calculate Attendance
    $chartData = [];
    
    // Ensure the month column exists in the absences table
    $absenceTable = 'attendance_absences'; 
    $columnExists = Schema::hasColumn($absenceTable, $currentMonthCol);

    if (!empty($assignedClassIds)) {
        $classes = DB::table('classes')
            ->whereIn('id', $assignedClassIds)
            ->select('id', 'name', 'section')
            ->get();

        foreach ($classes as $class) {
            $className = $class->name . ' ' . $class->section;

            // Step A: Check if attendance was submitted TODAY
            $isSubmitted = DB::table('attendance_submissions')
                ->where('class_id', $class->id)
                ->where('submitted_date', $submissionDate)
                ->exists();

            // Step B: Get Total Students
            $totalStudents = \App\Models\add_student::whereJsonContains('currentClass', (string)$class->name)
                ->whereJsonContains('section', (string)$class->section)
                ->count();

            if ($totalStudents == 0) continue;

            // Step C: Calculate Present/Absent
            if (!$isSubmitted) {
                // Case 1: Attendance NOT taken yet today
                // We can either show 0/0 or assume full attendance. 
                // Usually, it's better to show 0 or mark as "Pending" in UI.
                // For the graph, let's return 0 to indicate no data for today.
                $presentCount = 0;
                $absentCount = 0;
            } else {
                // Case 2: Attendance WAS taken. Check Absences.
                $absentCount = 0;
                if ($columnExists) {
                    $absentCount = DB::table($absenceTable)
                        ->where('class_id', $class->id)
                        ->where($currentMonthCol, 'LIKE', "%$jsonDateString%") // Checks for "25-11-2025=0"
                        ->count();
                }
                // Everyone else is Present
                $presentCount = max(0, $totalStudents - $absentCount);
            }

            $chartData[] = [
                'class_name' => $className,
                'Present'    => $presentCount,
                'Absent'     => $absentCount,
                'Status'     => $isSubmitted ? 'Submitted' : 'Pending' // Optional: Use in Frontend
            ];
        }
    }

    return response()->json($chartData);
}

    
public function getTeacherStudents(Request $request)
    {
        $userId = $request->teacher_id;

        // 1. Identify Teacher
        $user = User::find($userId);
        if (!$user) return response()->json(['students' => []]);
        
        $employee = employee::where('email', $user->email)->first();
        if (!$employee) return response()->json(['students' => []]);
        
        $teacherId = (string) $employee->id;

        // 2. Get Assigned Classes from Timetable
        $timetables = DB::table('class_timetables')->select('class_id', 'timetable_json')->get();
        $assignedClassIds = [];

        foreach ($timetables as $tt) {
            $json = json_decode($tt->timetable_json, true);
            if (!isset($json['timetable'])) continue;

            foreach ($json['timetable'] as $days) {
                if (!is_array($days)) continue;
                foreach ($days as $period) {
                    if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                        $assignedClassIds[] = $tt->class_id;
                    }
                }
            }
        }
        $assignedClassIds = array_unique($assignedClassIds);

        if (empty($assignedClassIds)) return response()->json(['students' => []]);

        // 3. Get Teacher's Classes (Name & Section)
        // Note: We force them to strings to match your clean() function logic
        $assignedClasses = DB::table('classes')
            ->whereIn('id', $assignedClassIds)
            ->select('name', 'section')
            ->get();

        // 4. Fetch All Students & Use YOUR Exact Logic
        $students = DB::table('add_students')->get()->flatMap(function ($student) {

            // --- YOUR EXISTING LOGIC START ---
            $years = json_decode($student->academicYear, true);
            $classes = json_decode($student->currentClass, true);
            $sections = json_decode($student->section, true);
            $dates = json_decode($student->admissionDate, true);

            if (!is_array($years)) $years = [$student->academicYear];
            if (!is_array($classes)) $classes = [$student->currentClass];
            if (!is_array($sections)) $sections = [$student->section];
            if (!is_array($dates)) $dates = [$student->admissionDate];

            $clean = function ($value) {
                if (is_array($value)) {
                    $value = $value[0]; 
                }
                return trim($value, "[]\" ");
            };

            $records = [];
            foreach ($years as $i => $year) {
                $records[] = [
                    'id' => $student->id,
                    'student_id' => $student->student_id,
                    'first_name' => $student->first_name,
                    'last_name' => $student->last_name,
                    'academicYear' => $clean($year),
                    'currentClass' => isset($classes[$i]) ? $clean($classes[$i]) : null,
                    'section' => isset($sections[$i]) ? $clean($sections[$i]) : null,
                    'admissionDate' => $dates[$i] ?? null,
                    'email' => $student->email,
                    'phone' => $student->phone,
                    'photo_url' => $student->photo ? url($student->photo) : null,
                    'DOB' => $student->DOB,
                ];
            }
            // --- YOUR EXISTING LOGIC END ---

            return $records;
        });

        // 5. Filter the expanded list for Teacher's Classes
        $filteredStudents = $students->filter(function ($student) use ($assignedClasses) {
            foreach ($assignedClasses as $assigned) {
                // Loose comparison (==) allows matching "1" (string) with 1 (int) if needed
                // Also handles your cleaned values like "1" matching DB "1"
                if ($student['currentClass'] == $assigned->name && $student['section'] == $assigned->section) {
                    return true;
                }
            }
            return false;
        })->values(); // Reset array keys

        return response()->json([
            'students' => $filteredStudents,
            'classes' => $filteredStudents->pluck('currentClass')->filter()->unique()->values(),
            'academicYears' => $filteredStudents->pluck('academicYear')->filter()->unique()->values(),
            'sections' => $filteredStudents->pluck('section')->filter()->unique()->values(),
        ]);
    }


    public function getTeacherClassesStats(Request $request)
{
    $userId = $request->teacher_id;

    // 1. Identify Teacher
    $user = User::find($userId);
    if (!$user) return response()->json(['data' => []]);
    $employee = employee::where('email', $user->email)->first();
    if (!$employee) return response()->json(['data' => []]);
    $teacherId = (string) $employee->id;

    // 2. Get Assigned Classes from Timetable
    $timetables = DB::table('class_timetables')->select('class_id', 'timetable_json')->get();
    $assignedClassIds = [];

    foreach ($timetables as $tt) {
        $json = json_decode($tt->timetable_json, true);
        if (!isset($json['timetable'])) continue;
        foreach ($json['timetable'] as $days) {
            if (!is_array($days)) continue;
            foreach ($days as $period) {
                if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                    $assignedClassIds[] = $tt->class_id;
                }
            }
        }
    }
    $assignedClassIds = array_unique($assignedClassIds);

    if (empty($assignedClassIds)) return response()->json(['data' => []]);

    // 3. Get Class Details
    $classes = DB::table('classes')
        ->whereIn('id', $assignedClassIds)
        ->select('id', 'name', 'section', 'class_teacher_name')
        ->get();

    $result = [];

    // 4. Calculate Stats for each class (Boys vs Girls)
    foreach ($classes as $class) {
        
        // Helper to check JSON array for current class
        $isInClass = function($query) use ($class) {
            $query->whereJsonContains('currentClass', (string)$class->name)
                  ->whereJsonContains('section', (string)$class->section);
        };

        $boys = add_student::where($isInClass)
            ->where(function($q) { $q->where('gender', 'Male')->orWhere('gender', 'male'); })
            ->count();

        $girls = add_student::where($isInClass)
            ->where(function($q) { $q->where('gender', 'Female')->orWhere('gender', 'female'); })
            ->count();

        $total = $boys + $girls;

        $result[] = [
            'id'      => $class->id,
            'class'   => $class->name,
            'section' => $class->section,
            'teacher' => $class->class_teacher_name ?? 'N/A',
            'boys'    => $boys,
            'girls'   => $girls,
            'total'   => $total
        ];
    }

    return response()->json(['data' => $result]);
}


public function getTeacherSubjectsList(Request $request)
{
    $userId = $request->teacher_id;

    // 1. Identify Teacher
    $user = User::find($userId);
    if (!$user) return response()->json(['data' => []]);
    $employee = employee::where('email', $user->email)->first();
    if (!$employee) return response()->json(['data' => []]);
    $teacherId = (string) $employee->id;

    // 2. Fetch Timetables
    $timetables = DB::table('class_timetables')->select('class_id', 'timetable_json')->get();

    // Temporary storage to group subjects by class
    // Structure: [class_id => ['name' => '10-A', 'subjects' => ['Maths'], 'teachers' => ['20']]]
    $classGroups = [];

    foreach ($timetables as $tt) {
        $json = json_decode($tt->timetable_json, true);
        if (!isset($json['timetable']) || !is_array($json['timetable'])) continue;

        // Loop through days and periods
        foreach ($json['timetable'] as $day => $periods) {
            if (!is_array($periods)) continue;

            foreach ($periods as $period) {
                // Check if this teacher is teaching this period
                if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                    
                    $classId = $tt->class_id;
                    $subjectName = $period['subject'] ?? 'Unknown';

                    // Initialize class group if not exists
                    if (!isset($classGroups[$classId])) {
                        // Get Class Info (Name + Section)
                        $classInfo = DB::table('classes')->where('id', $classId)->select('name', 'section')->first();
                        if (!$classInfo) continue;

                        $classGroups[$classId] = [
                            'class_id' => $classId,
                            'class_name' => $classInfo->name . ' ' . ($classInfo->section ?? ''),
                            'subject_names' => [],
                            'subject_teachers' => [],
                            'teacher_names' => []
                        ];
                    }

                    // Add Subject (Avoid Duplicates)
                    if (!in_array($subjectName, $classGroups[$classId]['subject_names'])) {
                        $classGroups[$classId]['subject_names'][] = $subjectName;
                        $classGroups[$classId]['subject_teachers'][] = $teacherId;
                        $classGroups[$classId]['teacher_names'][] = $user->name; // "Chotu"
                    }
                }
            }
        }
    }
       $formattedResults = [];
    foreach ($classGroups as $group) {
        // Create a dummy object structure to mimic Eloquent model response
        $obj = new \stdClass();
        $obj->class_id = $group['class_id'];
        $obj->class_name = $group['class_name']; // Direct access for simpler frontends
        
        // Mimic the relation: item.school_class.name
        $obj->school_class = new \stdClass();
        $obj->school_class->name = $group['class_name'];

        $obj->subject_names = $group['subject_names'];
        $obj->subject_teachers = $group['subject_teachers'];
        $obj->teacher_names = $group['teacher_names'];
        $obj->created_at = now(); // dummy
        $obj->updated_at = now(); // dummy

        $formattedResults[] = $obj;
    }

    return response()->json(['data' => array_values($formattedResults)]);
}


public function getTeacherMonthlyAttendance(Request $request)
{
    $userId = $request->teacher_id;

    // 1. Identify Teacher
    $user = User::find($userId);
    if (!$user) return response()->json([]);
    $employee = employee::where('email', $user->email)->first();
    if (!$employee) return response()->json([]);
    $teacherId = (string) $employee->id;

    // 2. Get Assigned Classes (Reuse Timetable Logic)
    $timetables = DB::table('class_timetables')->select('class_id', 'timetable_json')->get();
    $assignedClassIds = [];

    foreach ($timetables as $tt) {
        $json = json_decode($tt->timetable_json, true);
        if (!isset($json['timetable'])) continue;
        foreach ($json['timetable'] as $days) {
            if (!is_array($days)) continue;
            foreach ($days as $period) {
                if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                    $assignedClassIds[] = $tt->class_id;
                }
            }
        }
    }
    $assignedClassIds = array_unique($assignedClassIds);

    if (empty($assignedClassIds)) return response()->json([]);

    // 3. Pre-fetch Class Details & Student Counts
    // We calculate student totals once to avoid querying inside the date loop
    $classes = DB::table('classes')
        ->whereIn('id', $assignedClassIds)
        ->select('id', 'name', 'section')
        ->get();

    $classStudentCounts = [];
    foreach ($classes as $class) {
        $count = add_student::whereJsonContains('currentClass', (string)$class->name)
            ->whereJsonContains('section', (string)$class->section)
            ->count();
        
        // Store count: [class_id => count]
        $classStudentCounts[$class->id] = $count;
    }

    // 4. Generate Dates for Current Month
    $startOfMonth = Carbon::now()->startOfMonth();
    $endOfMonth = Carbon::now()->endOfMonth();
    
    // If you only want up to "today" (don't show future zeros), use:
    // $endOfMonth = Carbon::now(); 

    $currentMonthCol = strtolower(date('M')); // e.g., "nov"
    $absenceTable = 'attendance_absences';
    $columnExists = Schema::hasColumn($absenceTable, $currentMonthCol);

    $chartData = [];

    // 5. Loop through every day of the month
    for ($date = $startOfMonth; $date->lte($endOfMonth); $date->addDay()) {
        
        $dbDate = $date->format('Y-m-d'); // For attendance_submissions (2025-11-25)
        $jsonDateString = $date->format('d-m-Y') . '=0'; // For absences (25-11-2025=0)
        $dayLabel = $date->format('d'); // "01", "02" for X-Axis

        $dailyPresent = 0;
        $dailyAbsent = 0;

        // Aggregate data for all assigned classes for this specific day
        foreach ($classes as $class) {
            $totalStudents = $classStudentCounts[$class->id] ?? 0;
            if ($totalStudents == 0) continue;

            // Step A: Check if attendance was submitted for this Class on this Date
            $isSubmitted = DB::table('attendance_submissions')
                ->where('class_id', $class->id)
                ->where('submitted_date', $dbDate)
                ->exists();

            if ($isSubmitted) {
                // Step B: Count Absents
                $absentCount = 0;
                if ($columnExists) {
                    $absentCount = DB::table($absenceTable)
                        ->where('class_id', $class->id)
                        ->where($currentMonthCol, 'LIKE', "%$jsonDateString%")
                        ->count();
                }

                // Step C: Calculate Present
                $presentCount = max(0, $totalStudents - $absentCount);

                $dailyAbsent += $absentCount;
                $dailyPresent += $presentCount;
            } else {
                // Attendance not taken: Do not add to counts (keeps graph at 0)
                // Or you can assume full attendance if you prefer
            }
        }

        $chartData[] = [
            'day' => $dayLabel,
            'Present' => $dailyPresent,
            'Absent' => $dailyAbsent
        ];
    }

    return response()->json($chartData);
}




 public function getTeacherClassesForExam(Request $request)
    {
        $userId = $request->teacher_id;
        $user = User::find($userId);
        $employee = employee::where('email', $user->email)->first();
        
        if (!$employee) return response()->json(['data' => []]);
        $teacherId = (string) $employee->id;

        // Fetch from Timetable
        $timetables = DB::table('class_timetables')->select('class_id', 'timetable_json')->get();
        $assignedClassIds = [];

        foreach ($timetables as $tt) {
            $json = json_decode($tt->timetable_json, true);
            if (!isset($json['timetable'])) continue;

            foreach ($json['timetable'] as $days) {
                if (!is_array($days)) continue;
                foreach ($days as $period) {
                    if (isset($period['teacher_id']) && (string)$period['teacher_id'] === $teacherId) {
                        $assignedClassIds[] = $tt->class_id;
                    }
                }
            }
        }
        $assignedClassIds = array_unique($assignedClassIds);

        if (empty($assignedClassIds)) return response()->json(['data' => []]);

        $classes = DB::table('classes')
            ->whereIn('id', $assignedClassIds)
            ->select('id', 'name', 'section')
            ->orderBy('name')
            ->get();

        return response()->json($classes);
    }

    // 2. Get Subjects assigned to Teacher
    public function getTeacherSubjectsForExam(Request $request)
    {
        $userId = $request->teacher_id;
        $classId = $request->class_id;

        $user = User::find($userId);
        $employee = employee::where('email', $user->email)->first();
        $teacherId = (string) $employee->id;

        $assignment = DB::table('class_subjects')->where('class_id', $classId)->first();
        
        $mySubjects = [];

        if ($assignment) {
            $subjects = json_decode($assignment->subject_names, true) ?? [];
            $teachers = json_decode($assignment->subject_teachers, true) ?? [];

            foreach ($teachers as $index => $tid) {
                if ((string)$tid === $teacherId) {
                    $mySubjects[] = [
                        'subject' => $subjects[$index] ?? 'Unknown'
                    ];
                }
            }
        }

        return response()->json(['subjects' => $mySubjects]);
    }

    // 3. Store Test Schedule (Updated for new migration)
     public function scheduleTest(Request $request)
    {
        $classId = $request->input('className'); 
        // ✅ Get Teacher ID from request or Auth
        $teacherId = $request->input('teacher_id') ?? auth()->id(); 
        
        $ensureArray = function($val) {
            return is_string($val) ? json_decode($val, true) : $val;
        };

        $record = DB::table('test_schedules')->where('class_id', $classId)->first();

        $newTestName = $request->testName; 
        $newYear     = $request->year;     
        $newScheduleRows = $request->schedule; 
        
        $newStartTimes = array_column($newScheduleRows, 'start_time');
        $newEndTimes   = array_column($newScheduleRows, 'end_time');
        $newDates      = array_column($newScheduleRows, 'date');

        if ($record) {
            // Decode existing
            $tests      = $ensureArray($record->test) ?? [];
            $schedules  = $ensureArray($record->schedule) ?? [];
            $years      = $ensureArray($record->year) ?? [];
            $startTimes = $ensureArray($record->start_time) ?? [];
            $endTimes   = $ensureArray($record->end_time) ?? [];
            $dates      = $ensureArray($record->date) ?? [];
            $creators   = $ensureArray($record->created_by) ?? []; // ✅ New

            // Append
            $tests[]      = $newTestName;
            $schedules[]  = $newScheduleRows;
            $years[]      = $newYear;
            $startTimes[] = $newStartTimes;
            $endTimes[]   = $newEndTimes;
            $dates[]      = $newDates;
            $creators[]   = (string)$teacherId; // ✅ Save Teacher ID

            DB::table('test_schedules')->where('id', $record->id)->update([
                'test'       => json_encode($tests),
                'schedule'   => json_encode($schedules),
                'year'       => json_encode($years),
                'start_time' => json_encode($startTimes),
                'end_time'   => json_encode($endTimes),
                'date'       => json_encode($dates),
                'created_by' => json_encode($creators), // ✅ Update DB
                'updated_at' => now()
            ]);

        } else {
            // Create New
            DB::table('test_schedules')->insert([
                'class_id'   => $classId,
                'test'       => json_encode([$newTestName]),
                'schedule'   => json_encode([$newScheduleRows]),
                'year'       => json_encode([$newYear]),
                'start_time' => json_encode([$newStartTimes]),
                'end_time'   => json_encode([$newEndTimes]),
                'date'       => json_encode([$newDates]),
                'created_by' => json_encode([(string)$teacherId]), // ✅ Insert DB
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }

        return response()->json(['message' => 'Schedule saved successfully']);
    }


 public function getExamNames(Request $request)
    {
        $classId = $request->class_id;
        $year = $request->year; 

        $record = DB::table('test_schedules')->where('class_id', $classId)->first();

        if (!$record) return response()->json(['data' => []]);

        $tests = json_decode($record->test, true) ?? [];
        $years = json_decode($record->year, true) ?? [];

        $availableTests = [];

        foreach ($years as $index => $y) {
            if ($y === $year) {
                $testName = $tests[$index] ?? null;
                if ($testName) {
                    $availableTests[] = ['testName' => $testName];
                }
            }
        }

        // Return unique values
        return response()->json(['data' => array_values(array_unique($availableTests, SORT_REGULAR))]);
    }

    // ==================================================
    // 5. Get Subjects & Max Marks for a Test (Filtered)
    // ==================================================
    public function getScheduleDetails(Request $request)
    {
        $classId = $request->classId;
        $testName = $request->testName;
        $year = $request->year;
        
        // Get Teacher ID
        $user = User::find($request->teacher_id); 
        $employee = employee::where('email', $user->email)->first();
        $teacherId = (string) $employee->id;

        // A. Fetch the Test Schedule
        $record = DB::table('test_schedules')->where('class_id', $classId)->first();
        if (!$record) return response()->json(['subjects' => []]);

        $tests = json_decode($record->test, true) ?? [];
        $years = json_decode($record->year, true) ?? [];
        $schedules = json_decode($record->schedule, true) ?? [];

        $targetSchedule = [];

        // Find the specific test schedule index
        foreach ($years as $index => $y) {
            if ($y === $year && ($tests[$index] ?? '') === $testName) {
                $targetSchedule = $schedules[$index] ?? [];
                break;
            }
        }

        if (empty($targetSchedule)) return response()->json(['subjects' => []]);

        // B. Fetch Teacher's Assigned Subjects
        $assignment = DB::table('class_subjects')->where('class_id', $classId)->first();
        $myAssignedSubjects = [];

        if ($assignment) {
            $subjNames = json_decode($assignment->subject_names, true) ?? [];
            $subjTeachers = json_decode($assignment->subject_teachers, true) ?? [];

            foreach ($subjTeachers as $index => $tid) {
                if ((string)$tid === $teacherId) {
                    $myAssignedSubjects[] = strtolower(trim($subjNames[$index] ?? ''));
                }
            }
        }

        // C. Filter Schedule
        $filteredSubjects = [];
        foreach ($targetSchedule as $item) {
            $subjectName = $item['subject'] ?? '';
            // Check if teacher teaches this subject (case insensitive)
            if (in_array(strtolower(trim($subjectName)), $myAssignedSubjects)) {
                $filteredSubjects[] = [
                    'subject' => $subjectName,
                    // Map frontend 'total_marks' from schedule to 'totalMarks' for UI
                    'totalMarks' => $item['total_marks'] ?? 0 
                ];
            }
        }

        return response()->json(['subjects' => $filteredSubjects]);
    }
    
    // ==================================================
    // 6. Fetch Students List for Marks Entry (Filtered by Class & Year)
    // ==================================================
    public function getStudentsList(Request $request)
    {
        // Expects class (ID) and academicYear query params
        $classId = $request->query('class'); 
        $year = $request->query('academicYear');

        if (!$classId || !$year) {
            return response()->json(['students' => []]);
        }

        // 1. Get Class Name & Section from the ID
        $classInfo = DB::table('classes')->where('id', $classId)->select('name', 'section')->first();
        if (!$classInfo) return response()->json(['students' => []]);

        $targetClassName = (string)$classInfo->name;
        $targetSection = (string)$classInfo->section;

        // 2. Fetch all students and filter manually (due to JSON structure)
        // We need to match students who have this class/section in this academic year
        $allStudents = DB::table('add_students')->get();
        
        $filteredStudents = [];

        foreach ($allStudents as $student) {
            // Helper to clean JSON
            $clean = function($val) {
                if (is_array($val)) return $val;
                $decoded = json_decode($val, true);
                return is_array($decoded) ? $decoded : [$val];
            };

            $years = $clean($student->academicYear);
            $classes = $clean($student->currentClass);
            $sections = $clean($student->section);

            // Find index where year matches
            $index = array_search($year, $years);

            // If found, check if class and section match
            if ($index !== false) {
                $sClass = isset($classes[$index]) ? trim($classes[$index], '"\' ') : '';
                $sSection = isset($sections[$index]) ? trim($sections[$index], '"\' ') : '';

                if ($sClass == $targetClassName && $sSection == $targetSection) {
                     $filteredStudents[] = [
                        'id' => $student->id,
                        'student_id' => $student->student_id,
                        'first_name' => $student->first_name,
                        'last_name' => $student->last_name,
                        // Add other needed fields
                    ];
                }
            }
        }

        return response()->json(['students' => $filteredStudents]);
    }

    // ==================================================
    // 7. Save Student Marks (Appends to JSON)
    // ==================================================
     public function saveMarks(Request $request)
{
    $marksList = $request->all();

    foreach ($marksList as $item) {

        $studentId = $item['student_id'];
        $classId   = $item['class_id'];

        $year = $item['year'];
        $test = $item['test_name'];

        // Accept both formats: "details" (add) or "subject_marks_obtained" (edit)
        $rawMarks = $item['details'] 
                    ?? $item['subject_marks_obtained'] 
                    ?? [];

        // Normalize structure
        $finalMarks = array_map(function($sub) {
            return [
                'subject'        => $sub['subject'] 
                                    ?? $sub['subject_name'] 
                                    ?? '',
                'total_marks'    => $sub['total_marks'] ?? 0,
                
                // Accept both obtained_marks & marks_obtained
                'obtained_marks' => $sub['obtained_marks'] 
                                    ?? $sub['marks_obtained'] 
                                    ?? 0,
            ];
        }, $rawMarks);

        // Fetch existing record
        $record = Test_marks::where('student_id', $studentId)
                            ->where('class_id', $classId)
                            ->first();

        if ($record) {

            $years  = $record->year ?? [];
            $tests  = $record->test ?? [];
            $marks  = $record->subject_marks ?? [];

            // Check if this test already exists → then UPDATE
            $existingIndex = -1;

            foreach ($years as $i => $yr) {
                if ($yr == $year && ($tests[$i] ?? '') == $test) {
                    $existingIndex = $i;
                    break;
                }
            }

            if ($existingIndex > -1) {
                // Update existing record
                $marks[$existingIndex] = $finalMarks;
            } else {
                // Append new test row
                $years[] = $year;
                $tests[] = $test;
                $marks[] = $finalMarks;
            }

            // Save
            $record->year = $years;
            $record->test = $tests;
            $record->subject_marks = $marks;
            $record->save();

        } else {
            // Create new record
            Test_marks::create([
                'student_id'     => $studentId,
                'class_id'       => $classId,
                'year'           => [$year],
                'test'           => [$test],
                'subject_marks'  => [$finalMarks]
            ]);
        }
    }

    return response()->json([
        'success' => true,
        'message' => 'Marks saved successfully'
    ]);
}



    private function safeDecode($value)
    {
        if (is_array($value)) {
            return $value;
        }
        if (is_string($value)) {
            $decoded = json_decode($value, true);
            return is_array($decoded) ? $decoded : [];
        }
        return [];
    }  public function getStudentExamMarks(Request $request)
{
    $classId   = $request->class_id;
    $year      = $request->year;
    $testName  = $request->exam_name;

    // 1. Get Class Name & Section
    $classInfo = DB::table('classes')
        ->where('id', $classId)
        ->select('name', 'section')
        ->first();

    if (!$classInfo) {
        return response()->json([
            'success' => false,
            'students' => [],
            'subjects' => []
        ]);
    }

    $targetClassName = (string)$classInfo->name;
    $targetSection   = (string)$classInfo->section;

    // 2. Build subject + max marks
    $schedule = DB::table('test_schedules')
        ->where('class_id', $classId)
        ->first();

    $examSubjects = [];

    if ($schedule) {
        $tests = $this->safeDecode($schedule->test);
        $years = $this->safeDecode($schedule->year);
        $rows  = $this->safeDecode($schedule->schedule);

        foreach ($years as $i => $y) {
            if ($y == $year && ($tests[$i] ?? '') == $testName) {
                foreach (($rows[$i] ?? []) as $r) {
                    $examSubjects[$r['subject']] = $r['total_marks'] ?? 0;
                }
            }
        }
    }

    // 3. Fetch students EXACTLY LIKE getStudentsList()
    $allStudents = DB::table('add_students')->get();

    $filteredStudents = [];

    foreach ($allStudents as $student) {

        // Helper to decode JSON or string
        $clean = function($val) {
            if (is_array($val)) return $val;
            $decoded = json_decode($val, true);
            return is_array($decoded) ? $decoded : [$val];
        };

        $yearsArr    = $clean($student->academicYear);
        $classesArr  = $clean($student->currentClass);
        $sectionArr  = $clean($student->section);

        // Find index where year matches
        $index = array_search($year, $yearsArr);

        if ($index !== false) {
            $sClass   = trim($classesArr[$index] ?? '');
            $sSection = trim($sectionArr[$index] ?? '');

            if ($sClass == $targetClassName && $sSection == $targetSection) {

                // Get marks if exist
                $markRecord = Test_marks::where('student_id', $student->student_id)
                    ->where('class_id', $classId)
                    ->first();

                $studentMarks = [];

                if ($markRecord) {
                    $mYears = $markRecord->year ?? [];
                    $mTests = $markRecord->test ?? [];
                    $mMarks = $markRecord->subject_marks ?? [];

                    foreach ($mYears as $mi => $my) {
                        if ($my == $year && ($mTests[$mi] ?? '') == $testName) {
                            foreach ($mMarks[$mi] ?? [] as $m) {
                                $subj = $m['subject'] ?? $m['subject_name'] ?? '';
                                $studentMarks[$subj] = [
                                    'marks_obtained' => $m['obtained_marks'] ?? $m['marks_obtained'] ?? 0,
                                    'total_marks'    => $m['total_marks'] ?? 0
                                ];
                            }
                        }
                    }
                }

                $filteredStudents[] = [
                    'student_id'   => $student->student_id,
                    'student_name' => trim($student->first_name . ' ' . $student->last_name),
                    'marks'        => $studentMarks
                ];
            }
        }
    }

    return response()->json([
        'success' => true,
        'subjects' => $examSubjects,
        'students' => array_values($filteredStudents)
    ]);
}

    
    // ==================================================
    // 9. Update Student Marks (For Edit Page)
    // ==================================================
    public function updateStudentMarks(Request $request)
    {
        // Reusing saveMarks logic because it handles "Update Existing Index" logic
        return $this->saveMarks($request);
    }

    public function getTeacherScheduleList(Request $request)
    {
        $userId = $request->teacher_id;
        $className = $request->input('className');
        $year = $request->input('year');
        $testName = $request->input('testName');

        // 1. Identify Teacher
        $user = User::find($userId);
        if (!$user) return response()->json(['data' => []]);
        
        // Get 'employee' ID (used in class_subjects) AND 'user' ID (used in created_by)
        // Assuming scheduleTest saves 'user_id' (the login ID). 
        $loginId = (string)$user->id; 

        $employee = employee::where('email', $user->email)->first();
        $employeeId = $employee ? (string)$employee->id : '';

        // 2. Build Query
        $query = DB::table('test_schedules');
        if ($className) {
            $query->where('class_id', $className);
        }
        $records = $query->get();
        $result = [];

        foreach ($records as $record) {
            $tests = $this->safeDecode($record->test);
            $years = $this->safeDecode($record->year);
            $schedules = $this->safeDecode($record->schedule);
            $creators = $this->safeDecode($record->created_by); // ✅ Get creators

            // Get Class Name
            $classInfo = DB::table('classes')->where('id', $record->class_id)->first();
            $classDisplayName = $classInfo ? ($classInfo->name . ' ' . $classInfo->section) : 'Unknown';

            // Get Assigned Subjects (via Employee ID)
            $allowedSubjects = [];
            if ($employeeId) {
                $assignment = DB::table('class_subjects')->where('class_id', $record->class_id)->first();
                if ($assignment) {
                    $subNames = $this->safeDecode($assignment->subject_names);
                    $subTeachers = $this->safeDecode($assignment->subject_teachers);
                    foreach ($subTeachers as $idx => $tid) {
                        if ((string)$tid === $employeeId) {
                            $allowedSubjects[] = strtolower(trim($subNames[$idx] ?? ''));
                        }
                    }
                }
            }

            // Loop through tests
            foreach ($tests as $index => $tName) {
                $tYear = $years[$index] ?? '';
                $tCreator = (string)($creators[$index] ?? '');

                // Apply Filters
                if ($year && $tYear !== $year) continue;
                if ($testName && $tName !== $testName) continue;

                // ✅ CRITICAL CHECK: 
                // 1. Did I create this test? (Strict Ownership)
                // 2. OR Do I teach any subject in this test? (Shared Schedule)
                
                $isMyTest = ($tCreator === $loginId);
                
                $rawSubjects = $schedules[$index] ?? [];
                $filteredSubjects = [];

                foreach ($rawSubjects as $subj) {
                    $sName = strtolower(trim($subj['subject'] ?? ''));
                    
                    // If I created it, I see ALL subjects.
                    // If I didn't create it, I only see MY subjects.
                    if ($isMyTest || in_array($sName, $allowedSubjects)) {
                        $filteredSubjects[] = $subj;
                    }
                }

                // Add to result if I have access
                if (!empty($filteredSubjects)) {
                    $result[] = [
                        'id' => $record->id,
                        'classId' => $record->class_id,
                        'className' => $classDisplayName,
                        'testName' => $tName,
                        'year' => $tYear,
                        'subjects' => $filteredSubjects,
                        'originalIndex' => $index,
                        'isCreator' => $isMyTest // Helpful for frontend UI (show/hide delete)
                    ];
                }
            }
        }

        return response()->json(['data' => $result]);
    }

    // ==================================================
    // 11. Update Specific Schedule (Edit Row)
    // ==================================================
    public function updateTeacherTestSchedule(Request $request, $classId)
    {
        // The request contains the FULL updated schedule object for a specific test
        // We need to find the record and update the specific index in the JSON arrays
        
        $record = DB::table('test_schedules')->where('class_id', $classId)->first();
        if (!$record) return response()->json(['error' => 'Record not found'], 404);

        $targetTestName = $request->input('testName'); // or 'examName'
        $targetYear = $request->input('year');
        $updatedSubjects = $request->input('subjects'); // The modified array of subjects

        // Decode existing
        $tests = $this->safeDecode($record->test);
        $years = $this->safeDecode($record->year);
        $schedules = $this->safeDecode($record->schedule);
        $startTimes = $this->safeDecode($record->start_time);
        $endTimes = $this->safeDecode($record->end_time);
        $dates = $this->safeDecode($record->date);

        // Find index
        $indexToUpdate = -1;
        foreach ($tests as $idx => $t) {
            if ($t === $targetTestName && ($years[$idx] ?? '') === $targetYear) {
                $indexToUpdate = $idx;
                break;
            }
        }

        if ($indexToUpdate === -1) {
            return response()->json(['error' => 'Test not found'], 404);
        }

        // Update the Schedule Array
        // Note: In a real app, we must be careful not to overwrite other teachers' subjects.
        // Since the frontend sends back the filtered list, we must merge it back carefully.
        // However, for simplicity based on "same manner", we assume the frontend sends the valid state for this teacher.
        // Ideally, we should fetch the full original list, replace ONLY the teacher's subjects, and save.
        
        // Merging logic:
        $originalSubjectList = $schedules[$indexToUpdate];
        $newSubjectList = [];

        // Map updated subjects by name for easy lookup
        $updatedMap = [];
        foreach ($updatedSubjects as $us) {
            $updatedMap[$us['subject']] = $us;
        }

        foreach ($originalSubjectList as $os) {
            $sName = $os['subject'];
            if (isset($updatedMap[$sName])) {
                // This is a subject the teacher edited. Use the new data.
                $newSubjectList[] = $updatedMap[$sName];
            } else {
                // This is another teacher's subject. Keep original.
                $newSubjectList[] = $os;
            }
        }

        // Update arrays
        $schedules[$indexToUpdate] = $newSubjectList;
        
        // Sync separate time/date arrays if your DB structure relies on them separately
        // (Based on your migration, you have separate columns for these, so we should update them too based on the new schedule)
        $newStarts = array_column($newSubjectList, 'start_time');
        $newEnds = array_column($newSubjectList, 'end_time');
        $newDates = array_column($newSubjectList, 'date');

        $startTimes[$indexToUpdate] = $newStarts;
        $endTimes[$indexToUpdate] = $newEnds;
        $dates[$indexToUpdate] = $newDates;

        // Save
        DB::table('test_schedules')->where('id', $record->id)->update([
            'schedule' => json_encode($schedules),
            'start_time' => json_encode($startTimes),
            'end_time' => json_encode($endTimes),
            'date' => json_encode($dates),
            'updated_at' => now()
        ]);

        return response()->json(['success' => true, 'message' => 'Schedule updated']);
    }

    // ==================================================
    // 12. Delete Specific Schedule
    // ==================================================
    public function deleteTeacherTestSchedule(Request $request, $classId)
    {
        $targetTestName = $request->input('testName');
        $targetYear = $request->input('year');

        $record = DB::table('test_schedules')->where('class_id', $classId)->first();
        if (!$record) return response()->json(['error' => 'Record not found'], 404);

        $tests = $this->safeDecode($record->test);
        $years = $this->safeDecode($record->year);
        
        // Arrays to slice
        $dataMap = [
            'test' => $tests,
            'year' => $years,
            'schedule' => $this->safeDecode($record->schedule),
            'start_time' => $this->safeDecode($record->start_time),
            'end_time' => $this->safeDecode($record->end_time),
            'date' => $this->safeDecode($record->date),
            // 'exam_name' => ... if you used it
        ];

        $indexToDelete = -1;
        foreach ($dataMap['test'] as $idx => $t) {
            if ($t === $targetTestName && ($dataMap['year'][$idx] ?? '') === $targetYear) {
                $indexToDelete = $idx;
                break;
            }
        }

        if ($indexToDelete === -1) return response()->json(['error' => 'Test not found'], 404);

        // Remove index from all arrays
        foreach ($dataMap as $key => &$array) {
            if (isset($array[$indexToDelete])) {
                array_splice($array, $indexToDelete, 1);
            }
            $dataMap[$key] = array_values($array); // Reindex
        }

        // Update DB
        DB::table('test_schedules')->where('id', $record->id)->update([
            'test' => json_encode($dataMap['test']),
            'year' => json_encode($dataMap['year']),
            'schedule' => json_encode($dataMap['schedule']),
            'start_time' => json_encode($dataMap['start_time']),
            'end_time' => json_encode($dataMap['end_time']),
            'date' => json_encode($dataMap['date']),
            'updated_at' => now()
        ]);

        return response()->json(['success' => true, 'message' => 'Schedule deleted']);
    }
}
