<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Exam;
use App\Models\add_student;
use App\Models\ClassSubject;
use App\Models\ClassRoom;
use App\Models\student_exams_marks;
use App\Models\exam_schedule;
use App\Models\ExamTestConfiguration;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class ExamController extends Controller
{
public function ExamConfig(Request $request)
{
    // Validate input
    $validator = Validator::make($request->all(), [
        'class_id' => 'required|integer',
        'exam_type' => 'required',
        'exam_name' => 'required',
        'subjects_with_marks' => 'required',
    ]);

    if ($validator->fails()) {
        return response()->json(['errors' => $validator->errors()], 422);
    }

    $classId = $request->class_id;

    // Ensure arrays
    $examType = (array) $request->exam_type;
    $examName = (array) $request->exam_name;
    $subjectsWithMarks = (array) $request->subjects_with_marks;


    $config = ExamTestConfiguration::where('class_id', $classId)->first();

    if ($config) {
        // Merge existing arrays with new input
        $mergedExamTypes = array_merge($config->exam_type ?? [], $examType);
        $mergedExamNames = array_merge($config->exam_name ?? [], $examName);
        $mergedSubjects  = array_merge($config->subjects_with_marks ?? [], $subjectsWithMarks);

        $config->update([
            'exam_type' => $mergedExamTypes,
            'exam_name' => $mergedExamNames,
            'subjects_with_marks' => $mergedSubjects,
        ]);

    } else {
        // Create new record
        $config = ExamTestConfiguration::create([
            'class_id' => $classId,
            'exam_type' => $examType,
            'exam_name' => $examName,
            'subjects_with_marks' => $subjectsWithMarks,
        ]);
    }

    return response()->json([
        'message' => 'Exam/Test configuration saved successfully',
        'data' => $config
    ], 201);
}



public function getSubjects($class_id)
    {
        $exam = ClassSubject::where('class_id', $class_id)->first();

        if (!$exam) {
            return response()->json([
                'success' => false,
                'message' => 'No subjects found for this class.'
            ], 200);
        }

        return response()->json([
            'success' => true,
            'class_id' => $exam->class_id,
            'subjects' => $exam->subject_names, 
            
           
        ]);
    }


    
public function getExamSchedules(Request $request)
{
    $examType = $request->query('examType');
    $examName = $request->query('examName');
    $classId  = $request->query('classId');

    if (!$examType || !$examName || !$classId) {
        return response()->json(['allotments' => []], 400);
    }

    // Step 1: Filter at database level (only get relevant class rows)
    $records = DB::table('exam_test_configurations')
        ->where('class_id', $classId)
        ->get(['id', 'class_id', 'exam_type', 'exam_name', 'subjects_with_marks']);

    $filteredRows = [];

    // Step 2: Process JSON data only for matching records
    foreach ($records as $record) {
        $types = json_decode($record->exam_type, true);
        $names = json_decode($record->exam_name, true);
        $subjects = json_decode($record->subjects_with_marks, true);

        if (!is_array($types) || !is_array($names) || !is_array($subjects)) {
            continue;
        }

        foreach ($types as $index => $type) {
            // Match by both examType and examName
            if (
                strcasecmp(trim($type), trim($examType)) === 0 &&
                isset($names[$index]) &&
                strcasecmp(trim($names[$index]), trim($examName)) === 0
            ) {
                $subjectSet = $subjects[$index] ?? [];

                foreach ($subjectSet as $sub) {
                    $filteredRows[] = [
                        'subject' => $sub['subject_id'] ?? '',
                        'min' => $sub['min'] ?? '',
                        'max' => $sub['max'] ?? '',
                        'total' => $sub['max'] ?? '',
                        'passing' => $sub['min'] ?? '',
                        'examType' => $type,
                        'examName' => $names[$index],
                        'classId' => $record->class_id,
                    ];
                }
            }
        }
    }

    return response()->json(['allotments' => $filteredRows]);
}
public function ExamTimeDateSchedule(Request $request)
{
    $request->validate([
        'className'   => 'required|integer',
        'examType'    => 'required|string|max:255',
        'exam'    => 'required|string|max:255',
        'examName'    => 'required|string|max:255',
        'year'        => 'required',
        'month'       => 'required|string',
        'subjects'    => 'required|array|min:1',
        'subjects.*.subject'      => 'required|string',
        'subjects.*.date'         => 'required|date',
        'subjects.*.start_time'   => 'required|string',
        'subjects.*.end_time'     => 'required|string',
        'subjects.*.totalMarks'   => 'required|numeric|min:0',
        'subjects.*.passingMarks' => 'required|numeric|min:0',
    ]);

    // Format subject schedule data
    $scheduleData = collect($request->subjects)->map(function ($subject) {
        return [
            'subject'       => $subject['subject'],
            'date'          => $subject['date'],
            'start_time'    => $subject['start_time'],
            'end_time'      => $subject['end_time'],
            'total_marks'   => $subject['totalMarks'],
            'passing_marks' => $subject['passingMarks'],
        ];
    })->values()->toArray();

   

$existing = exam_schedule::where('class_id', $request->className)->first();

if ($existing) {

    $examTypes = is_string($existing->exam_type) ? json_decode($existing->exam_type, true) : (array)$existing->exam_type;
    $exams     = is_string($existing->exam) ? json_decode($existing->exam, true) : (array)$existing->exam;
    $examNames = is_string($existing->exam_name) ? json_decode($existing->exam_name, true) : (array)$existing->exam_name;
    $schedules = is_string($existing->schedule) ? json_decode($existing->schedule, true) : (array)$existing->schedule;
    $dates     = is_string($existing->date) ? json_decode($existing->date, true) : (array)$existing->date;
    $starts    = is_string($existing->start_time) ? json_decode($existing->start_time, true) : (array)$existing->start_time;
    $ends      = is_string($existing->end_time) ? json_decode($existing->end_time, true) : (array)$existing->end_time;
    $years     = is_string($existing->year) ? json_decode($existing->year, true) : (array)$existing->year;
    $months    = is_string($existing->month) ? json_decode($existing->month, true) : (array)$existing->month;

    // ✅ Append properly
    $examTypes[] = $request->examType;
    $examNames[] = $request->examName;
    $exams[]     = $request->exam;
    $schedules[] = $scheduleData;
    $dates[]     = collect($request->subjects)->pluck('date')->toArray();
    $starts[]    = collect($request->subjects)->pluck('start_time')->toArray();
    $ends[]      = collect($request->subjects)->pluck('end_time')->toArray();
    $years[]     = $request->year;
    $months[]    = $request->month;

    $existing->update([
        'exam_type'  => $examTypes,
        'exam_name'  => $examNames,
        'exam'       => $exams,
        'schedule'   => $schedules,
        'date'       => $dates,
        'start_time' => $starts,
        'end_time'   => $ends,
        'year'       => $years,
        'month'      => $months,
        'updated_at' => now(),
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Exam schedule appended successfully!',
        'exam'    => $existing
    ]);
}
 else {

    $exam = exam_schedule::create([
    'class_id'   => $request->className,
    'exam_type'  => [$request->examType],
    'exam'       => [$request->exam],
    'exam_name'  => [$request->examName],
    'schedule'   => [$scheduleData],
    'date'       => [collect($request->subjects)->pluck('date')->toArray()],
    'start_time' => [collect($request->subjects)->pluck('start_time')->toArray()],
    'end_time'   => [collect($request->subjects)->pluck('end_time')->toArray()],
    'year'       => [$request->year],
    'month'      => [$request->month],
]);

        return response()->json([
            'success' => true,
            'message' => 'Exam schedule created successfully!',
            'exam'    => $exam
        ], 201);
    }
}

 public function getTimeTable($class_id)
    {
        $exams = Exam::where('class_id', $class_id)->get();

        if ($exams->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No exams found for this class.'
            ], 404);
        }

        $timetable = [];

        foreach ($exams as $exam) {
            $subjects    = $exam->subject;
            $startTimes  = $exam->start_time;
            $endTimes    = $exam->end_time;

            foreach ($subjects as $index => $subject) {
                $timetable[] = [
                    'exam_id'    => $exam->id,
                    'exam_type'  => $exam->exam_type,
                    'exam_name'  => $exam->exam_name,
                    'class_id'   => $exam->class_id,
                    'month '     => $exam->month,
                    'subject'    => $subject,
                    'start_time' => $startTimes[$index] ?? null,
                    'end_time'   => $endTimes[$index] ?? null,
                    'date'       => $exam->date,
                ];
            }
        }

        return response()->json([
            'success'   => true,
            'class_id'  => $class_id,
            'timetable' => $timetable
        ]);
}

public function classes()
{
    return response()->json(
        ClassRoom::query()
            ->selectRaw('MIN(id) as id, name,section')
            ->groupBy('name','section')
            ->orderBy('id', 'asc')
            ->get()
    );
}


public function examTimetableFilters()
{
    $data = \DB::table('exam_schedules')
        ->join('classes', 'classes.id', '=', 'exam_schedules.class_id')
        ->select(
            'exam_schedules.class_id',
            'classes.name',
            'exam_schedules.year',
            'exam_schedules.exam_type',
            'exam_schedules.exam',
            'exam_schedules.exam_name'
        )
        ->get();


    $uniqueClasses = $data->map(function ($item) {
        return [
            'id'   => $item->class_id,
            'name' => $item->name,
        ];
    })->unique('id')->values();


    $decodedYears = $data->pluck('year')->flatMap(function ($year) {
        $decoded = json_decode($year, true);
        return is_array($decoded) ? $decoded : [$decoded];
    })->filter()->unique()->values();

    $decodedExamTypes = $data->pluck('exam_type')->flatMap(function ($type) {
        $decoded = json_decode($type, true);
        return is_array($decoded) ? $decoded : [$decoded];
    })->filter()->unique()->values();

    $decodedExamNames = $data->pluck('exam_name')->flatMap(function ($name) {
        $decoded = json_decode($name, true);
        return is_array($decoded) ? $decoded : [$decoded];
    })->filter()->unique()->values();

    $decodedExam = $data->pluck('exam')->flatMap(function ($exam) {
        $decoded = json_decode($exam, true);
        return is_array($decoded) ? $decoded : [$decoded];
    })->filter()->unique()->values();



    return response()->json([
        'classes'   => $uniqueClasses,
        'years'     => $decodedYears,
        'examTypes' => $decodedExamTypes,
        'examNames' => $decodedExamNames,
        'exam'      => $decodedExam,
    ]);
}

// public function getExamNames(Request $request)
// {
//     $examType = $request->query('type');
//     $query = \DB::table('exam_test_configurations')
//         ->where('exam_type', $examType);

//         $names = $query->pluck('exam_name')->filter()->unique()->values();
 

//     return response()->json([
//         'success' => true,
//         'names' => $names,
//     ]);
// // }
// public function getExamNames(Request $request)
// {
//     $examType = $request->query('exam_type');

//     if (!$examType) {
//         return response()->json([
//             'success' => false,
//             'message' => 'Exam type is required'
//         ], 400);
//     }

//     // Fetch only rows that contain the given exam type inside JSON array
//     $records = DB::table('exam_test_configurations')
//         ->whereJsonContains('exam_type', $examType)
//         ->get();

//     $examNames = [];

//     foreach ($records as $record) {
//         $types = json_decode($record->exam_type, true);
//         $names = json_decode($record->exam_name, true);

//         if (is_array($types) && is_array($names)) {
//             foreach ($types as $i => $type) {
//                 if (trim($type) === trim($examType) && isset($names[$i])) {
//                     $examNames[] = $names[$i];
//                 }
//             }
//         }
//     }

//    return response()->json([
//         'success' => true,
//         'names' => array_values(array_unique($examNames)),
//     ]);
// }




public function examName(Request $request)
{
    $examType = $request->query('type');

    if (!$examType) {
        return response()->json([
            'success' => false,
            'message' => 'Exam type is required'
        ], 400);
    }

    // Fetch only rows that contain the given exam type inside JSON array
    $records = DB::table('exam_test_configurations')
        ->whereJsonContains('exam_type', $examType)
        ->get();

    $examNames = [];

    foreach ($records as $record) {
        $types = json_decode($record->exam_type, true);
        $names = json_decode($record->exam_name, true);

        if (is_array($types) && is_array($names)) {
            foreach ($types as $i => $type) {
                if (trim($type) === trim($examType) && isset($names[$i])) {
                    $examNames[] = $names[$i];
                }
            }
        }
    }

    $examNames = array_values(array_unique(array_filter($examNames)));

    return response()->json([
        'success' => true,
        'names' => $examNames,
    ]);
}

// public function deleteExamSchedule(Request $request, $id)
// {
//     $exam = Exam::findOrFail($id);

//     $exam->update([
//         'subject'    => $request->subject,
//         'start_time' => $request->start_time,
//         'end_time'   => $request->end_time,
//         'date'       => $request->date,
//     ]);

//     return response()->json([
//         'success' => true,
//         'message' => 'Exam updated successfully',
//         'exam'    => $exam
//     ]);
// }


// public function ExamschedulesUpdate(Request $request, $id)
// {
//     // Validate input
//     $request->validate([
//         'class_id'   => 'required|integer',
//         'date'       => 'required|date',
//         'subjects'   => 'required|array',
//         'start_time' => 'required|array',
//         'end_time'   => 'required|array',
//     ]);

//     try {
//         $schedule = Exam::findOrFail($id);

//         $schedule->class_id   = $request->class_id;
//         $schedule->date       = $request->date;

//         // ✅ Store as JSON arrays
//         $schedule->subject   = json_encode($request->subjects, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
//         $schedule->start_time = json_encode($request->start_time, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
//         $schedule->end_time   = json_encode($request->end_time, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

//         $schedule->save();

//         return response()->json([
//             'success' => true,
//             'data'    => $schedule
//         ]);
//     } catch (\Exception $e) {
//         return response()->json([
//             'success' => false,
//             'message' => 'Failed to update schedule',
//             'error'   => $e->getMessage()
//         ], 500);
//     }
// }

public function ExamschedulesUpdate(Request $request, $id)
{
    $request->validate([
        'examType' => 'required|string',
        'examName' => 'required|string',
        'subjects' => 'required|array', 
    ]);

    try {
        // 1. Find the record for this Class
        $exam = exam_schedule::where('class_id', $id)->first();

        if (!$exam) {
            return response()->json([
                'success' => false,
                'message' => 'No matching schedule found for this class'
            ]);
        }

        // 2. Decode existing JSON columns into PHP Arrays
        // We use specific checks to ensure they are arrays
        $examTypes = is_string($exam->exam_type) ? json_decode($exam->exam_type, true) : (array)$exam->exam_type;
        $examNames = is_string($exam->exam_name) ? json_decode($exam->exam_name, true) : (array)$exam->exam_name;
        
        // These are Arrays of Arrays (e.g. [ ["9:00"], ["10:00"] ])
        $dates      = is_string($exam->date) ? json_decode($exam->date, true) : (array)$exam->date;
        $startTimes = is_string($exam->start_time) ? json_decode($exam->start_time, true) : (array)$exam->start_time;
        $endTimes   = is_string($exam->end_time) ? json_decode($exam->end_time, true) : (array)$exam->end_time;
        $schedules  = is_string($exam->schedule) ? json_decode($exam->schedule, true) : (array)$exam->schedule;

        // 3. Find the Index of the exam we are updating
        $targetIndex = -1;
        foreach ($examNames as $index => $name) {
            // Check both Name and Type to be precise
            if (
                strcasecmp(trim($name), trim($request->examName)) === 0 && 
                strcasecmp(trim($examTypes[$index] ?? ''), trim($request->examType)) === 0
            ) {
                $targetIndex = $index;
                break;
            }
        }

        if ($targetIndex === -1) {
            return response()->json([
                'success' => false, 
                'message' => 'Exam Name/Type not found in this schedule'
            ]);
        }

        // 4. Prepare the New Data Arrays
        $newDateArray = [];
        $newStartArray = [];
        $newEndArray = [];
        $newScheduleArray = [];

        foreach ($request->subjects as $sub) {
            $newDateArray[]  = $sub['date'] ?? '';
            // Check for camelCase (frontend) OR snake_case keys
            $newStartArray[] = $sub['fromTime'] ?? $sub['start_time'] ?? '';
            $newEndArray[]   = $sub['toTime'] ?? $sub['end_time'] ?? '';

            // Rebuild the schedule object to keep data consistent
            $newScheduleArray[] = [
                'subject'       => $sub['subject'],
                'date'          => $sub['date'] ?? '',
                'start_time'    => $sub['fromTime'] ?? $sub['start_time'] ?? '',
                'end_time'      => $sub['toTime'] ?? $sub['end_time'] ?? '',
                'total_marks'   => $sub['totalMarks'] ?? $sub['total_marks'] ?? 0,
                'passing_marks' => $sub['passingMarks'] ?? $sub['passing_marks'] ?? 0,
            ];
        }

        // 5. Update ONLY the specific index
        $dates[$targetIndex]      = $newDateArray;
        $startTimes[$targetIndex] = $newStartArray;
        $endTimes[$targetIndex]   = $newEndArray;
        $schedules[$targetIndex]  = $newScheduleArray;

        // 6. Save back to Database
        $exam->update([
            'date'       => $dates,
            'start_time' => $startTimes,
            'end_time'   => $endTimes,
            'schedule'   => $schedules, // Important: Update the full object structure too
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Exam schedule updated successfully'
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Update failed',
            'error'   => $e->getMessage(),
        ]);
    }
}

public function ExamschedulesDelete(Request $request, $id)
{
    $request->validate([
        'examType' => 'required|string',
        'examName' => 'required|string',
    ]);

    try {
        $exam = exam_schedule::where('class_id', $id)
            ->whereJsonContains('exam_type', $request->examType)
            ->whereJsonContains('exam_name', $request->examName)
            ->first();

        if (!$exam) {
            return response()->json([
                'success' => false,
                'message' => 'No matching exam found'
            ]);
        }

        // Convert JSON fields to arrays
        $examTypes = (array) $exam->exam_type;
        $exams     = (array) $exam->exam;
        $examNames = (array) $exam->exam_name;
        $schedules = (array) $exam->schedule;
        $dates     = (array) $exam->date;
        $starts    = (array) $exam->start_time;
        $ends      = (array) $exam->end_time;
        $years     = (array) $exam->year;
        $months    = (array) $exam->month;

        // Find index of the exam to delete
        $deleteIndex = null;
        foreach ($examNames as $i => $name) {
            if (strcasecmp($name, $request->examName) === 0 && 
                strcasecmp($examTypes[$i] ?? '', $request->examType) === 0) {
                $deleteIndex = $i;
                break;
            }
        }

        if ($deleteIndex === null) {
            return response()->json([
                'success' => false,
                'message' => 'Exam not found in schedule'
            ]);
        }

        // Remove corresponding elements from all arrays
        array_splice($examTypes, $deleteIndex, 1);
        array_splice($exams, $deleteIndex, 1);
        array_splice($examNames, $deleteIndex, 1);
        array_splice($schedules, $deleteIndex, 1);
        array_splice($dates, $deleteIndex, 1);
        array_splice($starts, $deleteIndex, 1);
        array_splice($ends, $deleteIndex, 1);
        array_splice($years, $deleteIndex, 1);
        array_splice($months, $deleteIndex, 1);

        // Save updated data
        $exam->update([
            'exam_type'  => $examTypes,
            'exam'       => $exams,
            'exam_name'  => $examNames,
            'schedule'   => $schedules,
            'date'       => $dates,
            'start_time' => $starts,
            'end_time'   => $ends,
            'year'       => $years,
            'month'      => $months,
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Exam schedule deleted successfully'
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Delete failed',
            'error'   => $e->getMessage(),
        ]);
    }
}


// public function ExamschedulesDelete($id)
// {
//     try {
//         $exam = Exam::findOrFail($id);

//         $exam->delete();

//         return response()->json([
//             'success' => true,
//             'message' => 'Exam schedule deleted successfully!'
//         ], 200);

//     } catch (\Exception $e) {
//         return response()->json([
//             'success' => false,
//             'message' => 'Failed to delete exam schedule',
//             'error'   => $e->getMessage()
//         ], 500);
//     }
// }


public function ExamMarksFilter()
{
    $data = \DB::table('exam_test_configurations')
        ->join('classes', 'classes.id', '=', 'exam_test_configurations.class_id')
        ->select(
            'exam_test_configurations.class_id',
            'classes.name',
            'exam_test_configurations.exam_type',
            'exam_test_configurations.exam_name',
            'exam_test_configurations.subjects_with_marks',
            
        )
        ->get();

    // Group by class
    $grouped = $data->groupBy('class_id')->map(function ($items) {
        return [
            'class_id'   => $items->first()->class_id,
            'class_name' => $items->first()->name,
            'exam_types' => $items->pluck('exam_type')->unique()->values(),
            'exam_names' => $items->pluck('exam_name')->unique()->values(),
            'subjects_with_marks' => $items->pluck('subjects_with_marks')->values(),
        ];
    })->values();

    return response()->json($grouped);
}

public function DeleteExamConfig($id)
{

        try {
        $exam = ExamTestConfiguration::where("class_id",$id)->firstOrfail();
        $exam->delete();

        return response()->json([
            'success' => true,
            'message' => 'Exam schedule deleted successfully!'
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Failed to delete exam schedule',
            'error'   => $e->getMessage()
        ], 500);
    }

}


public function examNamesAutocomplete()
{
    $query = \DB::table('exam_test_configurations');
    $names = $query->pluck('exam_name')->filter()->unique()->values();
 

    return response()->json([
        'success' => true,
        'names' => $names,
    ]);
}

public function ExamScheduleFilter()
{
    $data = \DB::table('exam_test_configurations')
        ->join('classes', 'classes.id', '=', 'exam_test_configurations.class_id')
        ->select(
            'exam_test_configurations.class_id',
            'classes.name',
            'exam_test_configurations.exam_type',
            'exam_test_configurations.exam_name'
        )
        ->get();

    $uniqueClasses = $data->map(function ($item) {
        return [
            'id'   => $item->class_id,
            'name' => $item->name,
        ];
    })->unique('id')->values();

   
    $examTypes = $data->flatMap(function ($item) {
        return json_decode($item->exam_type, true) ?? [];
    })->unique()->values();

    $examNames = $data->flatMap(function ($item) {
        return json_decode($item->exam_name, true) ?? [];
    })->unique()->values();

    return response()->json([
        'classes'   => $uniqueClasses,
        'examTypes' => $examTypes,
        'examNames' => $examNames,
    ]);
}


public function getExamConfig($class_id)
{
    $examConfig = ExamTestConfiguration::where('class_id', $class_id)->first();

    if (!$examConfig) {
        return response()->json([
            'success' => false,
            'message' => 'No exam configuration found for this class.'
        ], 200);
    }

    // Decode JSON column
    $subjects = json_decode($examConfig->subjects_with_marks, true);

    return response()->json([
        'success' => true,
        'class_id' => $examConfig->class_id,
        'exam_type' => $examConfig->exam_type,   
        'exam_name' => $examConfig->exam_name,  
        'subjects'  => $subjects,              
    ]);
}

public function exams(Request $request)
    {
        $examType = $request->query('exam_type');

        if (!$examType) {
            return response()->json([], 400);
        }

        // Fetch all records
        $records = DB::table('exam_schedules')->get();

        $examNames = [];

        foreach ($records as $record) {
            $types = json_decode($record->exam_type, true);
            $names = json_decode($record->exam, true);

            // Make sure both are arrays and aligned
            if (is_array($types) && is_array($names)) {
                foreach ($types as $index => $type) {
                    if (trim($type) === trim($examType) && isset($names[$index])) {
                        $examNames[] = $names[$index];
                    }
                }
            }
        }

        // Remove duplicates and empty values
        $examNames = array_values(array_unique(array_filter($examNames)));

        return response()->json($examNames);
    }


public function examScheduleYear(Request $request)
{
    $classId = $request->query('className');
    $year = $request->query('year');
    $examType = $request->query('examType');
    $examName = $request->query('examName');

    if (!$year || !$classId) {
        return response()->json(['allotments' => []], 400);
    }

    $records = DB::table('exam_schedules')
        ->where('class_id', $classId)
        ->get([
            'id',
            'class_id',
            'exam_type',
            'exam_name',
            'schedule',
            'year',
            'month',
            'start_time',
            'end_time',
            'date'
        ]);

    $grouped = [];

    foreach ($records as $record) {
        $types = json_decode($record->exam_type, true) ?: [];
        $names = json_decode($record->exam_name, true) ?: [];
        $subjects = json_decode($record->schedule, true) ?: [];
        $years = json_decode($record->year, true) ?: [$record->year];
        $months = json_decode($record->month, true) ?: [];
        $startTimes = json_decode($record->start_time, true) ?: [];
        $endTimes = json_decode($record->end_time, true) ?: [];
        $dates = json_decode($record->date, true) ?: [];

        foreach ($types as $index => $type) {
            $recordYear = $years[$index] ?? null;
            if ($recordYear != $year) continue;

            if ($examType && strcasecmp(trim($type), trim($examType)) !== 0) continue;
            if ($examName && isset($names[$index]) && strcasecmp(trim($names[$index]), trim($examName)) !== 0) continue;

            $examKey = $record->class_id . '|' . $type . '|' . ($names[$index] ?? '') . '|' . $recordYear;

            if (!isset($grouped[$examKey])) {
                $grouped[$examKey] = [
                    'examType' => $type,
                    'examName' => $names[$index] ?? '',
                    'classId' => $record->class_id,
                    'year' => $recordYear,
                    'month' => $months[$index] ?? '',
                    'subjects' => []
                ];
            }

            // Safely extract date/time (in case they’re arrays)
            $examDate = is_array($dates[$index] ?? null) ? ($dates[$index][0] ?? '') : ($dates[$index] ?? '');
            $examStart = is_array($startTimes[$index] ?? null) ? ($startTimes[$index][0] ?? '') : ($startTimes[$index] ?? '');
            $examEnd = is_array($endTimes[$index] ?? null) ? ($endTimes[$index][0] ?? '') : ($endTimes[$index] ?? '');

            // Add each subject with its time/date info
           foreach (($subjects[$index] ?? []) as $sub) {
    $grouped[$examKey]['subjects'][] = [
        'subject' => $sub['subject'] ?? '',
        'min' => $sub['passing_marks'] ?? '',
        'max' => $sub['total_marks'] ?? '',
        'total' => $sub['total_marks'] ?? '',
        'passing' => $sub['passing_marks'] ?? '',
        
        // ✅ FIX: Check if specific subject date exists, else use global
        'date' => $sub['date'] ?? $examDate, 

        // ✅ FIX: Check if specific subject time exists, else use global
        'start_time' => $sub['start_time'] ?? $sub['fromTime'] ?? $examStart,
        'end_time'   => $sub['end_time'] ?? $sub['toTime'] ?? $examEnd,
    ];
}
        }
    }

    return response()->json(['allotments' => array_values($grouped)]);
}


public function deleteExamSchedule(Request $request)
{
    $classId = $request->input('classId');
    $examType = $request->input('examType');
    $examName = $request->input('examName');

    $schedules = exam_schedule::where('class_id', $classId)
        ->where('exam_type', $examType)
        ->get();

    $deletedAny = false;

    foreach ($schedules as $sched) {
        $exams = json_decode($sched->exam, true); // ["Exam","Test",...]
        $examNames = json_decode($sched->exam_name, true); // ["Midterm","Unit Test 1",...]
        $dates = json_decode($sched->date, true); // [["2025-10-07"],...]

        // Find all indexes that match the examName
        $indexesToRemove = [];
        foreach ($examNames as $index => $name) {
            if ($name === $examName) {
                $indexesToRemove[] = $index;
            }
        }

        if (!empty($indexesToRemove)) {
            // Remove all matching indexes from all related arrays
            foreach ($indexesToRemove as $i) {
                unset($exams[$i], $examNames[$i], $dates[$i]);
                // similarly unset schedule, start_time, end_time if needed
            }

            // Reindex arrays
            $sched->exam = json_encode(array_values($exams));
            $sched->exam_name = json_encode(array_values($examNames));
            $sched->date = json_encode(array_values($dates));
            $sched->save();
            $deletedAny = true;
        }
    }

    if ($deletedAny) {
        return response()->json(['success' => true, 'message' => 'Exam deleted from schedule']);
    }

    return response()->json(['success' => false, 'message' => 'No matching exam found']);
}

public function getMarksAllotments()
{
    $records = DB::table('exam_test_configurations')->get();

    $allotments = $records->flatMap(function ($record) {
        $types = json_decode($record->exam_type, true) ?: [];
        $names = json_decode($record->exam_name, true) ?: [];
        $subjectsArray = json_decode($record->subjects_with_marks, true) ?: [];

        return collect($types)->map(function ($type, $i) use ($names, $subjectsArray, $record) {
            $examName = $names[$i] ?? '';
            $subjects = $subjectsArray[$i] ?? [];

            return collect($subjects)->map(function ($sub) use ($type, $examName, $record) {
                return [
                    'classId' => $record->class_id,
                    'examType' => $type,
                    'examName' => $examName,
                    'subject' => $sub['subject_id'] ?? '',
                    'min' => $sub['min'] ?? '',
                    'max' => $sub['max'] ?? '',
                    'total' => $sub['max'] ?? '',
                    'passing' => $sub['min'] ?? '',
                ];
            });
        })->flatten(1); // flatten inner subjects
    });

    return response()->json([
        'success' => true,
        'data' => $allotments->values(), // reset keys
    ]);
}

// --------------------------------------------------------------------------------------------------------------------


// public function getStudentsByClass($classId,$section,$year)
// {
//     try {
//         // Step 1: Fetch class name using the ID
//         $class = DB::table('classes')->where('id', $classId)->value('name');

//         if (!$class) {
//             return response()->json(['message' => 'Class not found'], 404);
//         }

//         // Step 2: Fetch students by class name
//         $students = DB::table('add_students')
//             ->where('currentClass', $class) 
//             ->where('section', $section) 
//             ->select('id', 'student_id', 'first_name', 'middle_name', 'last_name')
//             ->get();

//         if ($students->isEmpty()) {
//             return response()->json(['message' => 'No students found for this class'], 404);
//         }

//         return response()->json([
//             'class_name' => $class,
//             'students' => $students,
//         ], 200);
//     } catch (\Exception $e) {
//         return response()->json([
//             'error' => 'Server error',
//             'message' => $e->getMessage(),
//         ], 500);
//     }
// }

public function getStudentsByClass($classId, $section, $year)
{
    try {
        // Step 1: Fetch class name using the ID
        $class = DB::table('classes')->where('id', $classId)->value('name');

        if (!$class) {
            return response()->json(['message' => 'Class not found'], 404);
        }

        // Step 2: Fetch students that *may* contain the given year
        $students = DB::table('add_students')
            ->select('id', 'student_id', 'first_name', 'middle_name', 'last_name', 'academicYear', 'currentClass', 'section')
            ->whereJsonContains('academicYear', $year)
            ->get();

        // Step 3: Filter by matching index position in PHP
        $filtered = $students->filter(function ($student) use ($class, $section, $year) {
            $years = json_decode($student->academicYear ?? '[]', true);
            $classes = json_decode($student->currentClass ?? '[]', true);
            $sections = json_decode($student->section ?? '[]', true);

            foreach ($years as $i => $y) {
                if (
                    $y === $year &&
                    isset($classes[$i]) && $classes[$i] == $class &&
                    isset($sections[$i]) && $sections[$i] == $section
                ) {
                    return true;
                }
            }
            return false;
        })->values();

        if ($filtered->isEmpty()) {
            return response()->json(['message' => 'No students found for this class/year/section'], 404);
        }

        return response()->json([
            'class_name' => $class,
            'students' => $filtered->map(function ($s) {
                return [
                    'id' => $s->id,
                    'student_id' => $s->student_id,
                    'first_name' => $s->first_name,
                    'middle_name' => $s->middle_name,
                    'last_name' => $s->last_name,
                ];
            }),
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Server error',
            'message' => $e->getMessage(),
        ], 500);
    }
}


public function getExamSubjects(Request $request)
{
    $request->validate([
        'class_id'   => 'required',
        'exam_type'  => 'required',
        'exam_name'  => 'required',
        'exam'       => 'required',
    ]);

    $classId  = $request->class_id;
    $examType = $request->exam_type;
    $examName = $request->exam_name;
    $exam     = $request->exam;

    $record = DB::table('exam_schedules')
        ->where('class_id', $classId)
        ->first();

    if (!$record) {
        return response()->json(['subjects' => []]);
    }

    // Decode all JSON columns
    $examTypes = json_decode($record->exam_type, true) ?? [];
    $examNames = json_decode($record->exam_name, true) ?? [];
    $exams     = json_decode($record->exam, true) ?? [];
    $schedules = json_decode($record->schedule, true) ?? [];

    // Find matching index
    $matchedIndex = null;
    foreach ($examTypes as $index => $type) {
        if (
            ($type === $examType) &&
            (isset($examNames[$index]) && $examNames[$index] === $examName) &&
            (isset($exams[$index]) && $exams[$index] === $exam)
        ) {
            $matchedIndex = $index;
            break;
        }
    }

    if ($matchedIndex === null) {
        return response()->json(['subjects' => []]);
    }

    // Get only the subjects for the matched schedule
    $selectedSchedule = $schedules[$matchedIndex] ?? [];
    $subjects = [];

    foreach ($selectedSchedule as $item) {
        if (isset($item['subject'])) {
            $subjects[] = [
                'subject'       => $item['subject'],
                'date'          => $item['date'] ?? null,
                'start_time'    => $item['start_time'] ?? null,
                'end_time'      => $item['end_time'] ?? null,
                'total_marks'   => $item['total_marks'] ?? null,
                'passing_marks' => $item['passing_marks'] ?? null,
            ];
        }
    }

    return response()->json(['subjects' => $subjects]);
}

// public function saveMarks(Request $request)
// {
//     // ✅ Validate input
//     $validated = $request->validate([
//         '*.student_id' => 'required|exists:add_students,student_id',
//         '*.class_id' => 'required|integer',
//         '*.exam_type' => 'required|string',
//         '*.exam_name' => 'required|string',
//         '*.exam' => 'nullable|string',
//         '*.subject_marks_obtained' => 'required|array',
//     ]);

//     $savedRecords = [];

//     foreach ($validated as $data) {
//         $studentId = $data['student_id'];
//         $classId   = $data['class_id'];
//         $examType  = $data['exam_type'];
//         $examName  = $data['exam_name'];
//         $exam      = $data['exam'] ?? null;
//         $marks     = $data['subject_marks_obtained'];

  
//         $existing = student_exams_marks::where('student_id', $studentId)
//             ->where('class_id', $classId)
//             ->first();

//         if ($existing) {
           
//             $examTypes = $existing->exam_type ?? [];
//             $examNames = $existing->exam_name ?? [];
//             $exams     = $existing->exam ?? [];
//             $marksList = $existing->subject_marks_obtained ?? [];

       
//             $examTypes[] = $examType;
//             $examNames[] = $examName;
//             $exams[]     = $exam;
//             $marksList[] = $marks;

          
//             $existing->update([
//                 'exam_type' => $examTypes,
//                 'exam_name' => $examNames,
//                 'exam'      => $exams,
//                 'subject_marks_obtained' => $marksList,
//                 'updated_at' => now(),
//             ]);

//             $savedRecords[] = $existing;
//         } else {
//             // ✅ Create new record
//             $savedRecords[] = student_exams_marks::create([
//                 'student_id' => $studentId,
//                 'class_id'   => $classId,
//                 'exam_type'  => [$examType],
//                 'exam_name'  => [$examName],
//                 'exam'       => [$exam],
//                 'subject_marks_obtained' => [$marks],
//                 'created_at' => now(),
//                 'updated_at' => now(),
//             ]);
//         }
//     }

//     return response()->json([
//         'success' => true,
//         'message' => 'Marks saved successfully!',
//         'data' => $savedRecords
//     ]);
// }


public function saveMarks(Request $request)
{
    // ✅ Validate input
    $validated = $request->validate([
        '*.student_id' => 'required|exists:add_students,student_id',
        '*.class_id' => 'required|integer',
        '*.year' => 'required|string',
        '*.exam_type' => 'required|string',
        '*.exam_name' => 'required|string',
        '*.exam' => 'nullable|string',
        '*.subject_marks_obtained' => 'required|array',
    ]);

    $savedRecords = [];

    foreach ($validated as $data) {
        $studentId = $data['student_id'];
        $classId   = $data['class_id'];
        $year      = $data['year'];  // ✅ New
        $examType  = $data['exam_type'];
        $examName  = $data['exam_name'];
        $exam      = $data['exam'] ?? null;
        $marks     = $data['subject_marks_obtained'];

        // 🔍 Check existing record for this student/class
        $existing = student_exams_marks::where('student_id', $studentId)
            ->where('class_id', $classId)
            ->first();

        if ($existing) {
            // Decode existing JSON fields safely
            $years      = $existing->year ?? [];
            $examTypes  = $existing->exam_type ?? [];
            $examNames  = $existing->exam_name ?? [];
            $exams      = $existing->exam ?? [];
            $marksList  = $existing->subject_marks_obtained ?? [];

            // Convert from JSON string if needed
            $years      = is_string($years) ? json_decode($years, true) : $years;
            $examTypes  = is_string($examTypes) ? json_decode($examTypes, true) : $examTypes;
            $examNames  = is_string($examNames) ? json_decode($examNames, true) : $examNames;
            $exams      = is_string($exams) ? json_decode($exams, true) : $exams;
            $marksList  = is_string($marksList) ? json_decode($marksList, true) : $marksList;

            // Append new data
            $years[]     = $year;
            $examTypes[] = $examType;
            $examNames[] = $examName;
            $exams[]     = $exam;
            $marksList[] = $marks;

            // Update record
            $existing->update([
                'year' => $years,
                'exam_type' => $examTypes,
                'exam_name' => $examNames,
                'exam' => $exams,
                'subject_marks_obtained' => $marksList,
                'updated_at' => now(),
            ]);

            $savedRecords[] = $existing;
        } else {
            // ✅ Create new record
            $savedRecords[] = student_exams_marks::create([
                'student_id' => $studentId,
                'class_id'   => $classId,
                'year'       => [$year],
                'exam_type'  => [$examType],
                'exam_name'  => [$examName],
                'exam'       => [$exam],
                'subject_marks_obtained' => [$marks],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    return response()->json([
        'success' => true,
        'message' => 'Marks saved successfully!',
        'data' => $savedRecords
    ]);
}

public function getMarksClassList()
{
    $classRecords = DB::table('student_exams_marks')
        ->select('class_id')
        ->distinct()
        ->orderBy('class_id', 'asc')
        ->get();

    $classIds = $classRecords->pluck('class_id')->toArray();
    
    // Fetch names and sections from the 'classes' table
    $classesWithNames = DB::table('classes')
        ->whereIn('id', $classIds)
        ->select('id', 'name', 'section') 
        ->get()
        ->map(function ($class) {
            return [
                'id' => $class->id,
                'name' => $class->name . ($class->section ? ' (' . $class->section . ')' : '')
            ];
        });

    return response()->json([
        'success' => true,
        'classes' => $classesWithNames->values()
    ]);
}

public function getMarksFilters()
{
    // Querying student_exams_marks exclusively
    $data = DB::table('student_exams_marks')
        ->select(
            'class_id',
            'year',
            'exam_type',
            'exam',
            'exam_name'
        )
        ->get();

    $decoder = $this->safeDecode(...);

    $decodedYears = $data->pluck('year')->flatMap(function ($year) use ($decoder) {
        $decoded = $decoder($year);
        return is_array($decoded) ? $decoded : [$decoded];
    })->filter()->unique()->values();

    $decodedExamTypes = $data->pluck('exam_type')->flatMap(function ($type) use ($decoder) {
        return $decoder($type) ?? [];
    })->filter()->unique()->values();

    $decodedExamNames = $data->pluck('exam_name')->flatMap(function ($name) use ($decoder) {
        return $decoder($name) ?? [];
    })->filter()->unique()->values();

    $decodedExam = $data->pluck('exam')->flatMap(function ($exam) use ($decoder) {
        return $decoder($exam) ?? [];
    })->filter()->unique()->values();


    return response()->json([
        'years' => $decodedYears,
        'examTypes' => $decodedExamTypes,
        'examNames' => $decodedExamNames,
        'exam' => $decodedExam,
    ]);
}


public function getMarksExamName(Request $request)
{
    $examType = $request->query('type'); 

    if (!$examType) {
        return response()->json([
            'success' => false,
            'message' => 'Exam type is required'
        ], 400);
    }
    
    $examNames = [];

    try {
        // Querying student_exams_marks exclusively
        $records = DB::table('student_exams_marks')
            ->whereJsonContains('exam_type', $examType)
            ->get(['exam_type', 'exam_name']);

        $decoder = $this->safeDecode(...);

        foreach ($records as $record) {
            $types = $decoder($record->exam_type);
            $names = $decoder($record->exam_name);

            if (is_array($types) && is_array($names)) {
                foreach ($types as $i => $type) {
                    if (trim($type) === trim($examType) && isset($names[$i])) {
                        $examNames[] = $names[$i];
                    }
                }
            }
        }

        $examNames = array_values(array_unique(array_filter($examNames)));

        return response()->json([
            'success' => true,
            'names' => $examNames,
        ]);
        
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Server error fetching exam names due to a backend issue.',
            'error' => $e->getMessage(),
        ], 500);
    }
}
public function getClassesFromMarksTable()
{
    // Step 1: Fetch unique class_id values from the student_exams_marks table
    $classRecords = DB::table('student_exams_marks')
        ->select('class_id')
        ->distinct()
        ->orderBy('class_id', 'asc')
        ->get();

    $classIds = $classRecords->pluck('class_id')->toArray();
    
    // Step 2: Use the class IDs to fetch names and IDs from the 'classes' table
    $classesWithNames = DB::table('classes')
        ->whereIn('id', $classIds)
        ->select('id', 'name', 'section') // Include section if available/needed
        ->get()
        ->map(function ($class) {
            return [
                'id' => $class->id,
                'name' => $class->name . ($class->section ? ' (' . $class->section . ')' : '')
            ];
        });

    return response()->json([
        'success' => true,
        'classes' => $classesWithNames->values()
    ]);
}

// ... (safeDecode, ExamConfig, etc., methods below) ...
  public function getStudentMarksForSchedule(Request $request)
    {
        // Validate required query parameters
        $request->validate([
            'class_id'   => 'required|integer',
            'exam_type'  => 'required|string',
            'exam_name'  => 'required|string',
        ]);

        $classId   = $request->query('class_id');
        $examType  = $request->query('exam_type');
        $examName  = $request->query('exam_name');

        // Fetch all student marks records for the given class
        $records = DB::table('student_exams_marks')
            ->where('class_id', $classId)
            ->get();

        $processedMarks = [];
        $subjectsInExam = [];
        $decoder = $this->safeDecode(...);

        foreach ($records as $record) {
            $examTypes = $decoder($record->exam_type) ?? [];
            $examNames = $decoder($record->exam_name) ?? [];
            $exams = $decoder($record->exam) ?? []; 
            $marksList = $decoder($record->subject_marks_obtained) ?? [];

            // Find the index that matches the requested examType and examName
            $matchedIndex = -1;
            foreach ($examTypes as $index => $type) {
                if (
                    strcasecmp(trim($type), trim($examType)) === 0 &&
                    isset($examNames[$index]) &&
                    strcasecmp(trim($examNames[$index]), trim($examName)) === 0
                ) {
                    $matchedIndex = $index;
                    break;
                }
            }

            if ($matchedIndex !== -1 && isset($marksList[$matchedIndex])) {
                $studentMarks = $marksList[$matchedIndex];
                
                $studentData = [
                    'student_id' => $record->student_id,
                    'student_name' => 'Student ' . substr($record->student_id, -3), 
                    'class_id' => $classId,
                    'exam_type' => $examType,
                    'exam_name' => $examName,
                    'exam' => $exams[$matchedIndex] ?? null,
                    'marks' => [],
                ];

                foreach ($studentMarks as $subjectMark) {
                    $subjectName = $subjectMark['subject_name'] ?? 'Unknown';
                    $totalMarks = $subjectMark['total_marks'] ?? 100;

                    $subjectsInExam[$subjectName] = $totalMarks;

                    $studentData['marks'][$subjectName] = [
                        'marks_obtained' => $subjectMark['marks_obtained'] ?? 0,
                        'total_marks' => $totalMarks,
                    ];
                }
                $processedMarks[] = $studentData;
            }
        }
        
        usort($processedMarks, function($a, $b) {
            return strcmp($a['student_id'], $b['student_id']);
        });

        return response()->json([
            'success' => true,
            'students' => $processedMarks,
            'subjects' => $subjectsInExam, 
        ]);
    }
    // Helper function for safe JSON decoding
    private function safeDecode($value)
    {
        // If it's a string, decode it; otherwise, assume it's already an array/object or null
        return is_string($value) ? (json_decode($value, true) ?? []) : ($value ?? []);
    }

// public function getStudentTestResults($id)
// {
//     try {
//         // 1. Convert numeric ID → student_id (STU000...)
//         if (is_numeric($id)) {
//             $student = DB::table('add_students')->where('id', $id)->first();
//             if ($student) {
//                 $id = $student->student_id;
//             }
//         }

//         // 2. Get year from URL
//         $year = request()->query('year');

//         // 3. Fetch exam record (no year filtering here)
//         $record = DB::table('student_exams_marks')
//             ->where('student_id', $id)
//             ->first();

//         if (!$record) {
//             return response()->json(['tests' => []], 200);
//         }

//         // 4. Decode JSON columns
//         $years      = json_decode($record->year, true);
//         $examNames  = json_decode($record->exam_name, true);
//         $allMarks   = json_decode($record->subject_marks_obtained, true);

//         $formatted = [];

//         // 5. Loop through all exam entries
//         foreach ($years as $i => $examYear) {

//             // Only process exams matching selected academic year
//             if ($examYear != $year) {
//                 continue;
//             }

//             $testName = $examNames[$i] ?? 'Test';
//             $subjects = $allMarks[$i] ?? [];

//             $obtained = 0;
//             $total    = 0;

//             foreach ($subjects as $sub) {
//                 $obtained += (float) ($sub['marks_obtained'] ?? 0);
//                 $total    += (float) ($sub['total_marks'] ?? 0);
//             }

//             $percentage = $total > 0 
//                 ? round(($obtained / $total) * 100, 1)
//                 : 0;

//             $formatted[] = [
//                 'test_name'      => $testName,
//                 'obtained_marks' => $obtained,
//                 'total_marks'    => $total,
//                 'percentage'     => $percentage,
//             ];
//         }

//         return response()->json(['tests' => $formatted], 200);

//     } catch (\Exception $e) {
//         return response()->json(['error' => $e->getMessage()], 500);
//     }
// }



// public function getStudentExamReport(Request $request, $id)
//     {
//         // 1. Get the Academic Year from parameters
//         $requestedYear = $request->query('year'); // e.g., "2025-26"

//         if (!$requestedYear) {
//             return response()->json([
//                 'error' => 'Academic Year is required parameter',
//                 'exams' => []
//             ], 400);
//         }

//         try {
            

//             if (is_numeric($id)) {
//                 $studentRecord = DB::table('add_students')->where('id', $id)->first();
//                 if ($studentRecord) {
//                     $targetStudentId = $studentRecord->student_id; // Becomes "STU000001"
//                 }
//             }

//             // 2. Fetch Exam Rows using the CORRECT String ID
//             $rows = DB::table('student_exams_marks')
//                 ->where('student_id', $targetStudentId) 
//                 ->get();

//             $filteredExams = [];

//             foreach ($rows as $row) {
//                 // 3. Decode JSON Arrays
//                 $yearsArr = json_decode($row->year, true) ?? [];
//                 $examNamesArr = json_decode($row->exam_name, true) ?? [];
//                 $examTypesArr = json_decode($row->exam_type, true) ?? [];
//                 // Marks is an array of arrays (Exams -> Subjects)
//                 $marksArr = json_decode($row->subject_marks_obtained, true) ?? [];

//                 // 4. Iterate and Filter by Year
//                 foreach ($yearsArr as $index => $examYear) {
                    
//                     // STRICT CHECK: Does "2025-26" match "2025-26"?
//                     if ($examYear === $requestedYear) {
                        
//                         $subjectsList = $marksArr[$index] ?? [];
                        
//                         // 5. Calculate Total & Obtained Marks
//                         $totalMaxMarks = 0;
//                         $totalObtainedMarks = 0;

//                         if (is_array($subjectsList)) {
//                             foreach ($subjectsList as $subject) {
//                                 // Ensure values are treated as numbers
//                                 $max = isset($subject['total_marks']) ? (float)$subject['total_marks'] : 0;
//                                 $obtained = isset($subject['marks_obtained']) ? (float)$subject['marks_obtained'] : 0;

//                                 $totalMaxMarks += $max;
//                                 $totalObtainedMarks += $obtained;
//                             }
//                         }

//                         // Calculate Percentage (Prevent Division by Zero)
//                         $percentage = ($totalMaxMarks > 0) 
//                             ? round(($totalObtainedMarks / $totalMaxMarks) * 100, 2) 
//                             : 0;

//                         // 6. Push to Result
//                         $filteredExams[] = [
//                             'name' => $examNamesArr[$index] ?? 'Unknown Exam',
//                             'type' => $examTypesArr[$index] ?? 'Exam',
//                             'year' => $examYear,
//                             'total_marks' => $totalMaxMarks,
//                             'obtained_marks' => $totalObtainedMarks,
//                             'percentage' => $percentage,
//                         ];
//                     }
//                 }
//             }

//             return response()->json([
//                 'status' => 'success',
//                 'student_id_sent' => $id,
//                 'student_id_used' => $targetStudentId, // Useful for debugging
//                 'academic_year' => $requestedYear,
//                 'exams' => $filteredExams
//             ], 200);

//         } catch (\Exception $e) {
//             return response()->json([
//                 'error' => 'Server Error',
//                 'message' => $e->getMessage()
//             ], 500);
//         }
//     }


public function getStudentExamReport(Request $request, $id)
{
    // 1. Get the Academic Year from parameters
    $requestedYear = $request->query('year'); // e.g., "2025-26"

    if (!$requestedYear) {
        return response()->json([
            'error' => 'Academic Year is required parameter',
            'exams' => []
        ], 400);
    }

    try {
        // 2. Convert numeric ID → student_id
        $targetStudentId = $id; // default if already string
        if (is_numeric($id)) {
            $studentRecord = DB::table('add_students')->where('id', $id)->first();
            if ($studentRecord) {
                $targetStudentId = $studentRecord->student_id; // e.g., "STU000001"
            }
        }

        // 3. Fetch all exam/test records for the student
        $rows = DB::table('student_exams_marks')
            ->where('student_id', $targetStudentId)
            ->get();

        $filteredExams = [];

        foreach ($rows as $row) {
            // Decode JSON columns
            $yearsArr = json_decode($row->year, true) ?? [];
            $examTypeArr = json_decode($row->exam_type, true) ?? [];
            $examNameArr = json_decode($row->exam_name, true) ?? [];
            $marksArr = json_decode($row->subject_marks_obtained, true) ?? [];

            foreach ($yearsArr as $index => $examYear) {
                // Filter by selected academic year AND Exam type
                if ($examYear === $requestedYear && ($examTypeArr[$index] ?? '') === "Exam") {
                    $subjectsList = $marksArr[$index] ?? [];
                    $totalMarks = 0;
                    $obtainedMarks = 0;

                    // Calculate total & obtained marks
                    foreach ($subjectsList as $subject) {
                        $totalMarks += (float)($subject['total_marks'] ?? 0);
                        $obtainedMarks += (float)($subject['marks_obtained'] ?? 0);
                    }

                    $percentage = $totalMarks > 0
                        ? round(($obtainedMarks / $totalMarks) * 100, 2)
                        : 0;

                    $filteredExams[] = [
                        'name' => $examNameArr[$index] ?? 'Unknown Exam',
                        'year' => $examYear,
                        'total_marks' => $totalMarks,
                        'obtained_marks' => $obtainedMarks,
                        'percentage' => $percentage,
                    ];
                }
            }
        }

        return response()->json([
            'status' => 'success',
            'student_id_sent' => $id,
            'student_id_used' => $targetStudentId,
            'academic_year' => $requestedYear,
            'exams' => $filteredExams
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Server Error',
            'message' => $e->getMessage()
        ], 500);
    }
}


// public function getStudentTestResults($id)
// {
//     try {
//         // Check if numeric, then get actual student_id
//         $studentId = $id; // default
//         if (is_numeric($id)) {
//             $studentRecord = DB::table('add_students')->where('id', $id)->first();
//             if ($studentRecord) {
//                 $studentId = $studentRecord->student_id; // e.g., "STU000001"
//             }
//         }

//         $year = request()->query('year'); // Optional: filter by academic year

//         // Fetch all records as a collection
//         $records = DB::table('test_marks')
//             ->where('student_id', $studentId)
//             ->get();

//         if ($records->isEmpty()) {
//             return response()->json(['tests' => []], 200);
//         }

//         $result = [];

//         // Loop through each record
//         foreach ($records as $record) {
//             $years = json_decode($record->year, true);
//             $tests = json_decode($record->test, true);
//             $subjectMarks = json_decode($record->subject_marks, true);

//             foreach ($years as $index => $examYear) {
//                 if ($year && $examYear !== $year) continue; // filter by year if provided

//                 $testName = $tests[$index] ?? "Unknown Test";
//                 $subjects = $subjectMarks[$index] ?? [];

//                 $totalObtained = 0;
//                 $totalMax = 0;
//                 $subjectDetails = [];

//                 foreach ($subjects as $sub) {
//                     $obtained = isset($sub['obtained_marks']) ? floatval($sub['obtained_marks']) : 0;
//                     $max = isset($sub['total_marks']) ? floatval($sub['total_marks']) : 0;

//                     $totalObtained += $obtained;
//                     $totalMax += $max;

//                     $subjectDetails[] = [
//                         'subject' => $sub['subject'] ?? 'Unknown',
//                         'obtained_marks' => $obtained,
//                         'total_marks' => $max,
//                         'percentage' => $max > 0 ? round(($obtained / $max) * 100, 1) : 0
//                     ];
//                 }

//                 $result[] = [
//                     'test_name' => $testName,
//                     'total_obtained' => $totalObtained,
//                     'total_marks' => $totalMax,
//                     'percentage' => $totalMax > 0 ? round(($totalObtained / $totalMax) * 100, 1) : 0,
//                     'subjects' => $subjectDetails
//                 ];
//             }
//         }

//         return response()->json(['tests' => $result], 200);

//     } catch (\Exception $e) {
//         return response()->json(['error' => $e->getMessage()], 500);
//     }
// }

public function getStudentTestResults(Request $request, $id)
{
    // 1. Get the Academic Year from parameters
    $requestedYear = $request->query('year'); // e.g., "2025-26"

    if (!$requestedYear) {
        return response()->json([
            'error' => 'Academic Year is required parameter',
            'tests' => []
        ], 400);
    }

    try {
        // 2. Convert numeric ID → student_id
        $targetStudentId = $id; // default if already string
        if (is_numeric($id)) {
            $studentRecord = DB::table('add_students')->where('id', $id)->first();
            if ($studentRecord) {
                $targetStudentId = $studentRecord->student_id; // e.g., "STU000001"
            }
        }

        // 3. Fetch all exam/test records for the student
        $rows = DB::table('student_exams_marks')
            ->where('student_id', $targetStudentId)
            ->get();

        $filteredTests = [];

        foreach ($rows as $row) {
            // Decode JSON columns
            $yearsArr = json_decode($row->year, true) ?? [];
            $examTypeArr = json_decode($row->exam_type, true) ?? [];
            $examNameArr = json_decode($row->exam_name, true) ?? [];
            $marksArr = json_decode($row->subject_marks_obtained, true) ?? [];

            foreach ($yearsArr as $index => $examYear) {
                // Filter by selected academic year AND Test type
                if ($examYear === $requestedYear && ($examTypeArr[$index] ?? '') === "Test") {
                    $subjectsList = $marksArr[$index] ?? [];
                    $totalMarks = 0;
                    $obtainedMarks = 0;

                    // Calculate total & obtained marks
                    foreach ($subjectsList as $subject) {
                        $totalMarks += (float)($subject['total_marks'] ?? 0);
                        $obtainedMarks += (float)($subject['marks_obtained'] ?? 0);
                    }

                    $percentage = $totalMarks > 0
                        ? round(($obtainedMarks / $totalMarks) * 100, 2)
                        : 0;

                    $filteredTests[] = [
                        'name' => $examNameArr[$index] ?? 'Unknown Test',
                        'year' => $examYear,
                        'total_marks' => $totalMarks,
                        'obtained_marks' => $obtainedMarks,
                        'percentage' => $percentage,
                    ];
                }
            }
        }

        return response()->json([
            'status' => 'success',
            'student_id_sent' => $id,
            'student_id_used' => $targetStudentId,
            'academic_year' => $requestedYear,
            'tests' => $filteredTests
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Server Error',
            'message' => $e->getMessage()
        ], 500);
    }
}


}
