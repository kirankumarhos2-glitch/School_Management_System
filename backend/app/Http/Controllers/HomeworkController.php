<?php

namespace App\Http\Controllers;
use App\Models\Homework;
use App\Models\HomeworkEvaluation;
use App\Models\add_student;
use App\Models\student_additional_details;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class HomeworkController extends Controller
{
    /**
     * Store (create or append) a homework entry for class+section+subject.
     * POST /api/homework
     */
public function store(Request $request)
{
    $request->validate([
        'class' => 'required|string',
        'section' => 'required|string',
        'subject' => 'required|string',
        'homeworkdate' => 'required|date',
        'submissiondate' => 'required|date|after_or_equal:homeworkdate',
        'maxmarks' => 'required|integer|min:0',
        'description' => 'nullable|string',
     'file' => 'nullable|array',
    'file.*' => 'file|max:15360', // 15 MB
    ]);

    
$fileMeta = [];

if ($request->hasFile('file')) {
    foreach ($request->file('file') as $f) {
        $filename = time().'_'.Str::random(6).'_'.preg_replace('/\s+/', '_', $f->getClientOriginalName());
        $path = 'homework_files/' . $filename;

        // Move to /public/homework_files
        $f->move(public_path('homework_files'), $filename);

        // ✅ Generate the correct public URL
       $publicUrl = url($path);


        $fileMeta[] = [
            'name' => $f->getClientOriginalName(),
            'path' => $path,
            'url'  => $publicUrl,
        ];
    }
}


    $homework = Homework::firstOrNew([
        'class' => $request->class,
        'section' => $request->section,
        'subject' => $request->subject,
    ]);

    // decode arrays or create new ones
    $data = [
        'homeworkdate'   => $homework->homeworkdate ? (array) $homework->homeworkdate : [],
        'submissiondate' => $homework->submissiondate ? (array) $homework->submissiondate : [],
        'maxmarks'       => $homework->maxmarks ? (array) $homework->maxmarks : [],
        'description'    => $homework->description ? (array) $homework->description : [],
        'file'           => $homework->file ? (array) $homework->file : [],
    ];

    $data['homeworkdate'][]   = $request->homeworkdate;
    $data['submissiondate'][] = $request->submissiondate;
    $data['maxmarks'][]       = $request->maxmarks;
    $data['description'][]    = $request->description ?? null;
    $data['file'][]           = $fileMeta;

    // reassign arrays
    $homework->homeworkdate   = $data['homeworkdate'];
    $homework->submissiondate = $data['submissiondate'];
    $homework->maxmarks       = $data['maxmarks'];
    $homework->description    = $data['description'];
    $homework->file           = $data['file'];

    $homework->save();

    return response()->json([
        'message' => 'Homework stored successfully',
        'homework_id' => $homework->id,
        'entry_index' => count($homework->homeworkdate) - 1,
        'homework' => $homework
    ], 201);
}


    /**
     * Show grouped homework row by class/section/subject
     * GET /api/homework/{class}/{section}/{subject}
     */
    public function show($class, $section, $subject)
    {
        $homework = Homework::where('class', $class)
            ->where('section', $section)
            ->where('subject', $subject)
            ->first();
         

        if (! $homework) {
            return response()->json(null, 404);
        }

        return response()->json($homework);
    }

    /**
     * Update specific entry inside the JSON arrays
     * PUT /api/homework/{id}/{index}
     */
    public function updateEntry(Request $request, $id, $index)
    {
        $request->validate([
            'homeworkdate' => 'nullable|date',
            'submissiondate' => 'nullable|date',
            'maxmarks' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
            'file' => 'nullable|file|max:15360'
        ]);

        $homework = Homework::findOrFail($id);

        // ensure index exists
        $index = (int)$index;
        $count = count($homework->homeworkdate ?? []);
        if ($index < 0 || $index >= $count) {
            return response()->json(['message' => 'Invalid entry index'], 422);
        }

        // update values if provided
        if ($request->filled('homeworkdate')) {
            $arr = $homework->homeworkdate;
            $arr[$index] = $request->homeworkdate;
            $homework->homeworkdate = array_values($arr);
        }

        if ($request->filled('submissiondate')) {
            $arr = $homework->submissiondate;
            $arr[$index] = $request->submissiondate;
            $homework->submissiondate = array_values($arr);
        }

        if ($request->filled('maxmarks')) {
            $arr = $homework->maxmarks;
            $arr[$index] = (int)$request->maxmarks;
            $homework->maxmarks = array_values($arr);
        }

        if ($request->has('description')) {
            $arr = $homework->description;
            $arr[$index] = $request->description;
            $homework->description = array_values($arr);
        }

        // file replacement
        if ($request->hasFile('file')) {
            // delete old file if existed
            $files = $homework->file ?? [];
            $old = $files[$index] ?? null;
            if ($old && isset($old['path']) && Storage::exists($old['path'])) {
                Storage::delete($old['path']);
            }

            $file = $request->file('file');
            $filename = time() . '_' . Str::random(6) . '_' . preg_replace('/\s+/', '_', $file->getClientOriginalName());
            $path = $file->storeAs('public/homework_files', $filename);
            $publicUrl = Storage::url(str_replace('public/','',$path));

            $files[$index] = [
                'name' => $file->getClientOriginalName(),
                'path' => $path,
                'url'  => $publicUrl,
            ];

            $homework->file = array_values($files);
        }

        $homework->save();

        return response()->json(['message' => 'Homework entry updated', 'homework' => $homework]);
    }

    /**
     * Delete a specific entry. Also delete linked evaluations for that homework_id + entry_index.
     * DELETE /api/homework/{id}/{index}
     */
    public function deleteEntry(Request $request, $id, $index)
    {
        $homework = Homework::findOrFail($id);
        $index = (int)$index;

        foreach (['homeworkdate','submissiondate','maxmarks','description','file'] as $col) {
            $arr = $homework->$col ?? [];
            if (array_key_exists($index, $arr)) {
                // if file, delete from storage
                if ($col === 'file' && !empty($arr[$index]) && isset($arr[$index]['path']) && Storage::exists($arr[$index]['path'])) {
                    Storage::delete($arr[$index]['path']);
                }
                unset($arr[$index]);
            }
            $homework->$col = array_values($arr);
        }

        $homework->save();

        // delete any evaluations linked to that entry_index
        HomeworkEvaluation::where('homework_id', $id)->where('entry_index', $index)->delete();

        return response()->json(['message' => 'Homework entry deleted']);
    }

    /**
     * Save evaluations in bulk for an entry.
     * POST /api/homework/evaluation
     *
     * Body JSON:
     * {
     *   "homework_id": 5,
     *   "entry_index": 0,
     *   "evaluations": [
     *      { "student_id":"S001","status":1,"marks":18,"remarks":"Good" },
     *      ...
     *   ]
     * }
     */
    // public function saveEvaluations(Request $request)
    // {
    //     $request->validate([
    //         'homework_id' => 'required|integer|exists:homeworks,id',
    //         'entry_index' => 'required|integer|min:0',
    //         'evaluations' => 'required|array|min:1',
    //         'evaluations.*.student_id' => 'required',
    //         'evaluations.*.status' => 'required|in:0,1',
    //         'evaluations.*.marks' => 'nullable|numeric|min:0',
    //         'evaluations.*.remarks' => 'nullable|string',
    //     ]);

    //     $homeworkId = $request->homework_id;
    //     $entryIndex = (int)$request->entry_index;

    //     $created = [];
    //     foreach ($request->evaluations as $ev) {
    //         $row = HomeworkEvaluation::updateOrCreate(
    //             [
    //                 'homework_id' => $homeworkId,
    //                 'entry_index' => $entryIndex,
    //                 'student_id'  => $ev['student_id'],
    //             ],
    //             [
    //                 'status' => $ev['status'],
    //                 'marks' => isset($ev['marks']) ? (int)$ev['marks'] : null,
    //                 'remarks' => $ev['remarks'] ?? null,
    //             ]
    //         );

    //         $created[] = $row;

    //         // send email to student + parent
    //         $this->notifyEvaluated($row);
    //     }

    //     return response()->json(['message' => 'Evaluations saved', 'evaluations' => $created]);
    // }

    // /**
    //  * Get evaluations for a homework id (all entries)
    //  * GET /api/homework/evaluation/{homework_id}
    //  */
    // public function getEvaluations($homework_id)
    // {
    //     $evals = HomeworkEvaluation::where('homework_id', $homework_id)->get();
    //     return response()->json($evals);
    // }

    // /**
    //  * Update a single evaluation row
    //  * PUT /api/homework/evaluation/{id}
    //  */
    // public function updateEvaluation(Request $request, $id)
    // {
    //     $request->validate([
    //         'status' => 'nullable|in:0,1',
    //         'marks' => 'nullable|numeric|min:0',
    //         'remarks' => 'nullable|string',
    //     ]);

    //     $ev = HomeworkEvaluation::findOrFail($id);
    //     if ($request->has('status')) $ev->status = $request->status;
    //     if ($request->has('marks')) $ev->marks = $request->marks;
    //     if ($request->has('remarks')) $ev->remarks = $request->remarks;
    //     $ev->save();

    //     // optionally notify again on update
    //     $this->notifyEvaluated($ev);

    //     return response()->json(['message' => 'Evaluation updated', 'evaluation' => $ev]);
    // }

    // /**
    //  * Delete an evaluation row
    //  * DELETE /api/homework/evaluation/{id}
    //  */
    // public function deleteEvaluation($id)
    // {
    //     $ev = HomeworkEvaluation::findOrFail($id);
    //     $ev->delete();
    //     return response()->json(['message' => 'Evaluation deleted']);
    // }

    // /* ----------------------
    //    Helper email functions
    //    ---------------------- */

    // protected function notifyAssigned(Homework $homework, int $entryIndex)
    // {
    //     // Collect student emails and parent emails
    //     $students = add_student::where('currentClass', $homework->class)
    //         ->where('section', $homework->section)
    //         ->get();

    //     // build details for email
    //     $hwDate = $homework->homeworkdate[$entryIndex] ?? null;
    //     $subDate = $homework->submissiondate[$entryIndex] ?? null;
    //     $maxMarks = $homework->maxmarks[$entryIndex] ?? null;
    //     $desc = $homework->description[$entryIndex] ?? null;
    //     $fileMeta = $homework->file[$entryIndex] ?? null;
    //     $fileUrl = $fileMeta['url'] ?? null;

    //     $subject = "New Homework Assigned: {$homework->subject}";

    //     foreach ($students as $stu) {
    //         $to = $stu->email ?? null;
    //         $parent = student_additional_details::where('student_id', $stu->student_id)->first();
    //         $parentEmail = $parent->parentEmail ?? null;

    //         $body = "Class: {$homework->class} Section: {$homework->section}\n";
    //         $body .= "Subject: {$homework->subject}\n";
    //         $body .= "Homework Date: {$hwDate}\nSubmission Date: {$subDate}\nMax Marks: {$maxMarks}\n";
    //         $body .= "Description: " . ($desc ?? '') . "\n";
    //         if ($fileUrl) $body .= "Attachment: " . url($fileUrl) . "\n";

    //         if ($to) {
    //             try {
    //                 Mail::raw($body, function ($m) use ($to, $subject) {
    //                     $m->to($to)->subject($subject);
    //                 });
    //             } catch (\Exception $e) {
    //                 \Log::error("Failed to send homework email to student {$to}: ".$e->getMessage());
    //             }
    //         }

    //         if ($parentEmail) {
    //             try {
    //                 Mail::raw($body, function ($m) use ($parentEmail, $subject) {
    //                     $m->to($parentEmail)->subject($subject);
    //                 });
    //             } catch (\Exception $e) {
    //                 \Log::error("Failed to send homework email to parent {$parentEmail}: ".$e->getMessage());
    //             }
    //         }
    //     }
    // }

    // protected function notifyEvaluated(HomeworkEvaluation $ev)
    // {
    //     $student = add_student::where('student_id', $ev->student_id)->first();
    //     $parent = $student ? student_additional_details::where('student_id', $student->student_id)->first() : null;
    //     $subject = "Homework Evaluated";

    //     $body = "Your homework (ID: {$ev->homework_id}, entry: {$ev->entry_index}) has been evaluated.\n";
    //     $body .= "Marks: " . ($ev->marks ?? 'N/A') . "\n";
    //     $body .= "Remarks: " . ($ev->remarks ?? '') . "\n";
    //     $body .= "Status: " . ($ev->status ? 'Done' : 'Not done') . "\n";

    //     if ($student && $student->email) {
    //         try {
    //             Mail::raw($body, function ($m) use ($student, $subject) {
    //                 $m->to($student->email)->subject($subject);
    //             });
    //         } catch (\Exception $e) {
    //             \Log::error("Failed to send evaluated email to student {$student->email}: ".$e->getMessage());
    //         }
    //     }

    //     if ($parent && $parent->parentEmail) {
    //         try {
    //             Mail::raw($body, function ($m) use ($parent, $subject) {
    //                 $m->to($parent->parentEmail)->subject($subject);
    //             });
    //         } catch (\Exception $e) {
    //             \Log::error("Failed to send evaluated email to parent {$parent->parentEmail}: ".$e->getMessage());
    //         }
    //     }
    // }
public function getStudentsForEvaluation(Request $request)
{
    $request->validate([
        'class' => 'required|string',
        'section' => 'required|string',
    ]);

    // Normalize and standardize inputs
    $classInput = trim($request->class);
    $sectionInput = trim($request->section);

    // If user sends just "1", convert to "Class 1"
    if (!str_starts_with(strtolower($classInput), 'class')) {
        $classInput = 'Class ' . $classInput;
    }

    // ✅ Handle both JSON and plain string formats
    $students = add_student::where(function ($q) use ($classInput) {
            $q->whereJsonContains('currentClass', $classInput)
              ->orWhereRaw('LOWER(TRIM(currentClass)) = ?', [strtolower($classInput)]);
        })
        ->where(function ($q) use ($sectionInput) {
            $q->whereJsonContains('section', $sectionInput)
              ->orWhereRaw('LOWER(TRIM(section)) = ?', [strtolower($sectionInput)]);
        })
        ->get(['id', 'student_id', 'first_name', 'middle_name', 'last_name', 'email']);

    // No results
    if ($students->isEmpty()) {
        return response()->json([
            'message' => 'No students found for the specified class and section.'
        ], 404);
    }

    // Add full name
    $students->transform(function ($student) {
        $student->full_name = trim($student->first_name . ' ' . $student->middle_name . ' ' . $student->last_name);
        return $student;
    });

    return response()->json([
        'class' => $classInput,
        'section' => $sectionInput,
        'count' => $students->count(),
        'students' => $students,
    ], 200);
}



}
