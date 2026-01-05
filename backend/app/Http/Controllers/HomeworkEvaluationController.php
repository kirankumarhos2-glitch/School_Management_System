<?php

namespace App\Http\Controllers;

use App\Models\HomeworkEvaluation;
use App\Models\add_student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HomeworkEvaluationController extends Controller
{
    /**
     * Store or update evaluations for a specific homework and entry_index.
     */
    public function storeOrUpdateEvaluation(Request $request)
    {
        

    $data = $request->validate([
    'homework_id' => ['required', 'integer', 'exists:homeworks,id'],
    'entry_index' => ['required', 'integer'],
    'evaluations' => ['required', 'array'],
    'evaluations.*.student_id' => ['required', 'string'],
    'evaluations.*.status' => ['nullable'],
    'evaluations.*.marks' => ['nullable', 'numeric'],
    'evaluations.*.remarks' => ['nullable', 'string'], // ✅ include this
    'evaluations.*.evaluated_at' => ['nullable', 'date'],
]);


        $homeworkId = $data['homework_id'];
        $entryIndex = $data['entry_index'];
        $incoming = $data['evaluations'];

        DB::beginTransaction();

        try {
            $row = HomeworkEvaluation::where('homework_id', $homeworkId)
                ->where('entry_index', $entryIndex)
                ->first();

            $existingMap = [];
            if ($row && is_array($row->evaluations)) {
                foreach ($row->evaluations as $ev) {
                    if (isset($ev['student_id'])) {
                        $existingMap[$ev['student_id']] = $ev;
                    }
                }
            }

            // Merge new data
         foreach ($incoming as $inc) {
    $sid = $inc['student_id'];

    $merged = array_merge(
        $existingMap[$sid] ?? [],
        array_filter([
            'student_id' => $sid,
            'status' => $inc['status'] ?? ($existingMap[$sid]['status'] ?? null),
            'marks' => $inc['marks'] ?? ($existingMap[$sid]['marks'] ?? null),
            'remarks' => $inc['remarks'] ?? ($existingMap[$sid]['remarks'] ?? null), // ✅ Added / confirmed
            'evaluated_at' => $inc['evaluated_at'] ?? now()->toDateTimeString(),
        ], fn($v) => $v !== null)
    );

    $existingMap[$sid] = $merged;
}


            $finalEvaluations = array_values($existingMap);

            if ($row) {
                $row->update(['evaluations' => $finalEvaluations]);
            } else {
                HomeworkEvaluation::create([
                    'homework_id' => $homeworkId,
                    'entry_index' => $entryIndex,
                    'evaluations' => $finalEvaluations,
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Evaluations saved successfully.',
                'evaluations' => $finalEvaluations,
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to save evaluations.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get merged student list with evaluation data.
     */
    public function getStudentsForEvaluationMerged(Request $request)
{
    $request->validate([
        'homework_id' => ['required', 'integer', 'exists:homeworks,id'],
        'entry_index' => ['required', 'integer'],
        'class' => ['required', 'string'],
        'section' => ['required', 'string'],
    ]);

    $homeworkId = $request->homework_id;
    $entryIndex = $request->entry_index;

    // Normalize inputs
    $classInput = trim($request->class);
    $sectionInput = trim($request->section);

    // If user sends just "1", convert to "Class 1"
    if (!str_starts_with(strtolower($classInput), 'class')) {
        $classInput = 'Class ' . $classInput;
    }

    // ✅ Handle both JSON array or plain string in DB
    $students = add_student::where(function ($q) use ($classInput) {
            $q->whereJsonContains('currentClass', $classInput)
              ->orWhereRaw('LOWER(TRIM(currentClass)) = ?', [strtolower($classInput)]);
        })
        ->where(function ($q) use ($sectionInput) {
            $q->whereJsonContains('section', $sectionInput)
              ->orWhereRaw('LOWER(TRIM(section)) = ?', [strtolower($sectionInput)]);
        })
        ->get(['id', 'student_id', 'first_name', 'middle_name', 'last_name', 'email']);

    // Build full name
    $students->transform(function ($s) {
        $s->full_name = trim("{$s->first_name} {$s->middle_name} {$s->last_name}");
        return $s;
    });

    // ✅ Load evaluation data
    $evalRow = HomeworkEvaluation::where('homework_id', $homeworkId)
        ->where('entry_index', $entryIndex)
        ->first();

    $evalMap = [];
    if ($evalRow && is_array($evalRow->evaluations)) {
        foreach ($evalRow->evaluations as $ev) {
            $evalMap[$ev['student_id']] = $ev;
        }
    }

    // ✅ Merge evaluations with student list
    $studentsMerged = $students->map(function ($s) use ($evalMap) {
        $s->evaluation = $evalMap[$s->student_id] ?? null;
        return $s;
    });

    return response()->json([
        'homework_id' => $homeworkId,
        'entry_index' => $entryIndex,
        'class' => $classInput,
        'section' => $sectionInput,
        'count' => $studentsMerged->count(),
        'students' => $studentsMerged,
    ]);
}

}
