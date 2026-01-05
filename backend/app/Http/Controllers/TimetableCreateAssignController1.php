<?php

namespace App\Http\Controllers;

use App\Models\ClassRoom;
use App\Models\ClassTimetable;
use App\Models\ClassSubject;
use Illuminate\Http\Request;

class TimetableCreateAssignController extends Controller
{
    
    public function createOrUpdate(Request $request)
{
    // Step 1: Basic validation for fields frontend sends
    $data = $request->validate([
        'className'     => 'required|string',
        'section'       => 'nullable|string',
        'dayWiseSlots'  => 'required|array',
        'slotsPerDay'   => 'required|array',
    ]);

    // Step 2: Convert frontend structure → backend structure
    $days = array_keys($data['dayWiseSlots']);
    $dayWiseSlots = $data['dayWiseSlots'];

    $allSlots = [];

    // Loop through each day (Monday → Saturday)
    foreach ($dayWiseSlots as $day => $slots) {
        // Skip Sunday (Holiday)
        if (strtolower($day) === 'sunday') {
            $allSlots[$day] = [];
            continue;
        }

        $daySlots = [];
        foreach ($slots as $index => $slot) {
            if (!$slot) continue;
            $daySlots[] = [
                'label'      => $day . ' Period ' . ($index + 1),
                'start_time' => $slot['start']
                    ? \Carbon\Carbon::createFromFormat('h:i A', $slot['start'])->format('h:i A')
                    : null,
                'end_time'   => $slot['end']
                    ? \Carbon\Carbon::createFromFormat('h:i A', $slot['end'])->format('h:i A')
                    : null,
                'order'      => $index + 1,
            ];
        }

        $allSlots[$day] = $daySlots;
    }

    // Build grid (day → subjects)
    $grid = [];
    foreach ($dayWiseSlots as $day => $cells) {
        // Skip Sunday → Holiday
        if (strtolower($day) === 'sunday') {
            $grid[$day] = [];
            continue;
        }

        $grid[$day] = [];
        foreach ($cells as $index => $cell) {
            if (!$cell) continue;
            $grid[$day][] = [
                'slot_order'   => $index + 1,
                'subject_name' => $cell['subject'] ?? null,
            ];
        }
    }

    // Step 3: Find class row
    $class = $this->findClass($data['className'], $data['section'] ?? null);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    // Step 4: Build final timetable JSON
    $json = [
        'days'  => $days,
        'slots' => $allSlots, // now contains each day separately
        'grid'  => $grid,
    ];

    $row = ClassTimetable::updateOrCreate(
        ['class_id' => $class->id],
        [
            'timetable_json' => $json,
            'effective_from' => now()->toDateString()
        ]
    );

    return response()->json(['message' => 'Timetable saved', 'data' => $row], 201);
}

public function index()
{
    $rows = ClassTimetable::with('classRoom')->get();

    $data = $rows->map(function ($row) {
        return [
            'class_name' => $row->classRoom?->name,     // null-safe
            'section'    => $row->classRoom?->section,  // null-safe
        ];
    })->filter(function ($item) {
        // remove rows where class_name is null (bad data)
        return !is_null($item['class_name']);
    })->unique(function ($item) {
        // unique combination of class + section
        return $item['class_name'] . '-' . $item['section'];
    })->values();

    return response()->json($data);
}


// get timetable of a specific class + section
public function view($class_name, $section = null)
{
    $class = $this->findClass($class_name, $section);
    if (!$class) {
        return response()->json(['message' => 'Class not found'], 404);
    }

    $row = ClassTimetable::where('class_id', $class->id)->first();
    if (!$row) {
        return response()->json(['message' => 'No timetable found for this class'], 404);
    }

    $timetable = $row->timetable_json; // contains days, slots, grid

    $dayWiseSlots = [];
    foreach ($timetable['days'] as $day) {
        // Skip Sunday (holiday)
        if (strtolower($day) === 'sunday') {
            $dayWiseSlots[$day] = [];
            continue;
        }

        // Pick correct day’s slots
        $slots = collect($timetable['slots'][$day] ?? [])->keyBy('order');

        // Map grid subjects with slot timings
        $dayWiseSlots[$day] = collect($timetable['grid'][$day] ?? [])->map(function ($slot) use ($slots) {
            $slotInfo = $slots->get($slot['slot_order']);
            return [
                'start'   => $slotInfo['start_time'] ?? null,
                'end'     => $slotInfo['end_time'] ?? null,
                'label'   => $slotInfo['label'] ?? null,
                'subject' => $slot['subject_name'] ?? null,
            ];
        })->values();
    }

    // Calculate max slots
    $slotsPerDay = collect($dayWiseSlots)->map(fn($s) => count($s))->max() ?? 0;

    return response()->json([
        'dayWiseSlots' => $dayWiseSlots,
        'slotsPerDay'  => $slotsPerDay,
    ]);
}




    /**
     * Edit (same body as create; idempotent upsert)
     * PUT /api/timetable/edit
     */
    public function edit(Request $request)
    {
        return $this->createOrUpdate($request);
    }

    /**
     * Delete
     * DELETE /api/timetable/delete?class_name=&section=
     */
   public function delete($class_name, $section = null)
{
    $class = $this->findClass($class_name, $section);
    if (!$class) return response()->json(['message' => 'Class not found'], 404);

    $row = ClassTimetable::where('class_id', $class->id)->first();
    if (!$row) return response()->json(['message' => 'Nothing to delete'], 404);

    $row->delete();
    return response()->json(['message' => 'Timetable deleted']);
}


    /**
     * Subjects dropdown for "Create & Assign" screen.
     * GET /api/timetable/subjects?class_name=
     * (section intentionally ignored).
     * Returns: [{uid,name,teacher_name}, ...]
     */
    public function subjectsForClass(Request $request)
    {
        $request->validate(['class_name' => 'required|string']);
        [$byUid] = $this->buildSubjectMapsForClassName($request->class_name);
        return response()->json(array_values($byUid));
    }

    // ---------- helpers ----------

    private function findClass(string $name, ?string $section): ?ClassRoom
    {
        $q = ClassRoom::where('name', $name);
        if ($section === null || $section === '') $q->whereNull('section'); else $q->where('section', $section);
        return $q->first();
    }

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

}
