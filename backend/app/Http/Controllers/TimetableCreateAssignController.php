<?php

namespace App\Http\Controllers;

use App\Models\ClassRoom;
use App\Models\ClassTimetable;
use App\Models\ClassSubject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TimetableCreateAssignController extends Controller
{

public function index()
{
    $rows = ClassTimetable::with('classRoom')->get();

    $data = $rows->map(function ($row) {
        return [
            'class_id'   => $row->classRoom?->id,      // ✅ Add the class ID
            'class_name' => $row->classRoom?->name,    // Class name (e.g. "1st Standard")
            'section'    => $row->classRoom?->section, // Section (e.g. "A")
        ];
    })->filter(function ($item) {
        return !is_null($item['class_name']);
    })->unique(function ($item) {
        return $item['class_id'] . '-' . $item['section'];
    })->values();

    return response()->json($data);
}


public function createOrUpdate(Request $request)
{
    try {
        // 1️⃣ Validate request
        $data = $request->validate([
            'class'       => 'required|integer',
            'section'     => 'nullable',
            'start_time'  => 'required|string',  
            'duration'    => 'required|integer',  
            'interval_time'    => 'nullable|integer',  // minutes between periods
            'timetable'   => 'required|array',
        ]);

        $classId    = $data['class'];
        $section    = $data['section'] ?? null;
        $startTime  = $data['start_time'];
        $duration   = $data['duration'];
        $interval   = $data['interval_time'];
        $timetable  = $data['timetable'];

        $days = [];
        $jsonTimetable = [];

        // 2️⃣ Loop through each day in the frontend payload
        foreach ($timetable as $dayData) {
            $day = $dayData['day'];
            $days[] = $day;
            $jsonTimetable[$day] = [];

            foreach ($dayData['periods'] as $period) {
                // Extract teacher ID if formatted like "Preethi (13)"
                $teacherId = null;
                $teacherName = $period['teacher'] ?? null;

                if ($teacherName && preg_match('/\((\d+)\)/', $teacherName, $matches)) {
                    $teacherId = $matches[1];
                    $teacherName = trim(preg_replace('/\(\d+\)/', '', $teacherName));
                }

                // Build row for each period
                $jsonTimetable[$day][] = [
                    'subject'     => $period['subject'] ?? null,
                    'teacher'     => $teacherName,
                    'teacher_id'  => $teacherId,
                    'start_time'  => $period['start_time'] ?? null,
                    'end_time'    => $period['end_time'] ?? null,
                    'class_room'  => $period['room'] ?? null,
                ];
            }
        }

        // 3️⃣ Build final JSON structure
        $json = [
            'start_time'   => $startTime,
            'duration'     => $duration,
            'interval_time'=> $interval,
            'days'         => $days,
            'timetable'    => $jsonTimetable,
        ];

        // 4️⃣ Save or update in DB
        $row = ClassTimetable::updateOrCreate(
            [
                'class_id'  => $classId,
            
            ],
            [
                'timetable_json' => $json,
                'effective_from' => now()->toDateString(),
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Timetable saved successfully',
            'data' => $row,
        ], 201);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error saving timetable',
            'error' => $e->getMessage(),
        ], 500);
    }
}



public function subjectsTeachers($id)
{
    try {
    
        $subjectData = DB::table('class_subjects')
            ->where('class_id', $id)
            ->first();

 
        if (!$subjectData) {
            return response()->json([
                'success' => false,
                'message' => 'No subjects found for this class.'
            ], 404);
        }

        // Decode all JSON fields
        $subjectNames = json_decode($subjectData->subject_names, true);
        $teacherIds   = json_decode($subjectData->subject_teachers, true);
        $subjectId  = $subjectData->id ;

        // Fetch teacher details
        $teachers = DB::table('employees')
            ->whereIn('id', $teacherIds)
            ->select('id', 'name')
            ->get()
            ->keyBy('id');

        // Combine subject, teacher, and subject_id
        $combinedData = [];
        foreach ($subjectNames as $index => $subjectName) {
            $teacherId = $teacherIds[$index] ?? null;
          

            $combinedData[] = [
                'subject_id'     => $subjectId,
                'subject'        => $subjectName,
                'teacher_id'     => $teacherId,
                'teacher'        => $teachers[$teacherId]->name ?? 'N/A',
                'teacher_email'  => $teachers[$teacherId]->email ?? null,
                'designation'    => $teachers[$teacherId]->designation ?? null,
            ];
        }

        return response()->json([
            'success'  => true,
            'class_id' => $id,
            'subjects' => $combinedData,
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error fetching subject-teacher data',
            'error'   => $e->getMessage(),
        ], 500);
    }
}


  public function delete($id)
{
    $row = ClassTimetable::where('class_id',$id)->first();
    if (!$row) return response()->json(['message' => 'Nothing to delete'], 404);

    $row->delete();
    return response()->json(['message' => 'Timetable deleted']);
}

public function view($id)
{
    try {
       
        $row = ClassTimetable::where('class_id', $id)->first();
        if (!$row) {
            return response()->json(['message' => 'No timetable found for this class'], 404);
        }

        $timetable = $row->timetable_json;
        $startTimeStr = $timetable['start_time'] ?? '9:00 AM';
        $duration = intval($timetable['duration'] ?? 50); // in minutes
        $interval = intval($timetable['interval_time'] ?? 0);

        $dayWiseSlots = [];

        foreach ($timetable['days'] ?? [] as $day) {
            if (strtolower($day) === 'sunday') {
                $dayWiseSlots[$day] = [];
                continue;
            }

            $periods = $timetable['timetable'][$day] ?? [];
            $daySlots = [];

            foreach ($periods as $period) {
                $daySlots[] = [
                    'subject'    => $period['subject'] ?? null,
                    'teacher'    => $period['teacher'] ?? null,
                    'teacher_id' => $period['teacher_id'] ?? null,
                    'start'      => $period['start_time'] ?? null,
                    'end'        => $period['end_time'] ?? null,
                    'class_room' => $period['class_room'] ?? null,
                ];
            }

            $dayWiseSlots[$day] = $daySlots;
        }

        // 3️⃣ Generate all unique grid slots (using stored start/end times)
        $allTimes = [];
        foreach ($dayWiseSlots as $slots) {
            foreach ($slots as $s) {
                if (!empty($s['start'])) $allTimes[] = $s['start'];
                if (!empty($s['end'])) $allTimes[] = $s['end'];
            }
        }

        $allTimes = array_unique($allTimes);
        sort($allTimes);
        $allSlots = [];
        for ($i = 0; $i < count($allTimes) - 1; $i++) {
            if (strtotime($allTimes[$i]) < strtotime($allTimes[$i + 1])) {
                $allSlots[] = ['start' => $allTimes[$i], 'end' => $allTimes[$i + 1]];
            }

        }

            $classTiming = [
            'start_time' => $startTimeStr,
            'duration'   => $duration,
            'interval'   => $interval,
        ];


        return response()->json([
            'dayWiseSlots' => $dayWiseSlots,
            'allSlots'     => $allSlots,
            'classTiming'  => $classTiming,
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Error fetching timetable',
            'error'   => $e->getMessage(),
        ], 500);
    }
}

// ---------- helpers ----------


    private function buildSubjectMapsForClassName(string $className): array
    {
        $row = \App\Models\ClassSubject::whereHas('classRoom', function ($q) use ($className) {
                $q->where('name', $className);
            })
            ->orderBy('id')
            ->first();

        if (!$row && \Schema::hasColumn('class_subjects', 'class_name')) {
            $row = \App\Models\ClassSubject::where('class_name', $className)->orderBy('id')->first();
        }

        if (!$row) {
            return [[], []];
        }

        $names    = is_array($row->subject_names)    ? $row->subject_names    : (json_decode($row->subject_names    ?? '[]', true) ?: []);
        $teachers = is_array($row->subject_teachers) ? $row->subject_teachers : (json_decode($row->subject_teachers ?? '[]', true) ?: null);

        $byUid  = [];
        $byName = [];

        if (is_array($names) && isset($names[0]) && is_array($names[0])) {
            foreach ($names as $i => $obj) {
                $name    = $obj['name'] ?? $obj['subject_name'] ?? '';
                $teacher = $obj['teacher_name'] ?? null;
                $uid = 'S'.($i+1);
                $byUid[$uid] = ['uid'=>$uid,'name'=>$name,'teacher_name'=>$teacher];
                $byName[mb_strtolower($name)] = $byUid[$uid];
            }
            return [$byUid, $byName];
        }

        foreach ($names as $i => $name) {
            $uid = 'S'.($i+1);
            $teacher = is_array($teachers) ? ($teachers[$i] ?? null) : null;
            $byUid[$uid] = ['uid'=>$uid,'name'=>(string)$name,'teacher_name'=>$teacher];
            $byName[mb_strtolower((string)$name)] = $byUid[$uid];
        }

        return [$byUid, $byName];
    }



    public function sections($id){

            $sections = DB::table('classes')
            ->where('id', $id)
            ->first();


      return response()->json([
            'sections' => $sections,

        ]);

    }

     public function teachers()
    {
        $teachers = DB::table('employees')
            ->select('id', 'name')
            ->where('employee_role', 2)
            ->orderBy('name')
            ->get();

        return response()->json($teachers);
    }

 public function viewForTeacher($teacherId)
{
    $classes = DB::table('class_subjects as cs')
        ->join('classes as c', 'cs.class_id', '=', 'c.id')
        ->select(
            'cs.class_id',
            'cs.subject_names',
            'cs.subject_teachers',
            'c.name as class_name',
            DB::raw("COALESCE(c.section, '') as section")
        )
        ->get();

    $dayWise = []; // Initialize once

    foreach ($classes as $class) {
        // Decode subjects
        $subjects = [];
        if (!empty($class->subject_names)) {
            $subjects = json_decode($class->subject_names, true);
            if (!is_array($subjects)) {
                $subjects = array_map('trim', explode(',', str_replace(['[',']','"',"'",], '', $class->subject_names)));
            }
        }

        // Decode teachers
        $teachers = [];
        if (!empty($class->subject_teachers)) {
            $teachers = json_decode($class->subject_teachers, true);
            if (!is_array($teachers)) {
                $teachers = array_map('trim', explode(',', str_replace(['[',']','"',"'",], '', $class->subject_teachers)));
            }
        }

        // Find matched indexes for this teacher
        $matchedIndexes = [];
        foreach ($teachers as $idx => $t) {
            if ((int)$t === (int)$teacherId) $matchedIndexes[] = $idx;
        }
        if (empty($matchedIndexes)) continue;

        // Get timetable JSON
        $timetableJson = DB::table('class_timetables')
            ->where('class_id', $class->class_id)
            ->value('timetable_json');
        if (!$timetableJson) continue;

        $decodedTimetable = json_decode($timetableJson, true);
        if (!is_array($decodedTimetable) || empty($decodedTimetable['timetable'])) continue;

        // Format function
        $formatTime = function ($t) {
            if (!$t) return null;
            $ts = strtotime($t);
            return $ts === false ? $t : date('g:i A', $ts);
        };

        // Process each day and slot
        foreach ($decodedTimetable['timetable'] as $day => $slots) {
            foreach ($slots as $slot) {
                $slotSubject = $slot['subject'] ?? null;
                $slotTeacherId = $slot['teacher_id'] ?? null;

                if (!$slotSubject || !$slotTeacherId) continue;

                if ((int)$slotTeacherId === (int)$teacherId) {
                    $dayWise[$day][] = [
                        'start' => $formatTime($slot['start_time'] ?? $slot['start']),
                        'end' => $formatTime($slot['end_time'] ?? $slot['end']),
                        'subject' => $slotSubject,
                        'class_name' => $class->class_name,
                        'section' => $class->section,
                    ];
                }
            }
        }
    }

    return response()->json(['dayWiseSlots' => $dayWise]);
}

}
