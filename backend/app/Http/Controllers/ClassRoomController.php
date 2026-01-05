<?php

namespace App\Http\Controllers;

use App\Models\ClassRoom;
use App\Models\employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ClassRoomController extends Controller
{
    // List all classes
    public function index()
    {
        return response()->json(
            ClassRoom::orderBy('name')->orderBy('section')->get()
        );


    }

    // Create a class (teacher_name must exist in employees table)
    public function class_insert(Request $request)
    {
        $data = $request->validate([
            'name'          => ['required','string','max:150'],
            'section'       => ['nullable','string','max:50'],
            'teacher_name'  => ['required','string','max:200', Rule::exists('employees','name')],
        ]);

        // Save snapshot of teacher_name
        $class = ClassRoom::create([
            'name'               => $data['name'],
            'section'            => $data['section'] ?? null,
            'class_teacher_name' => $data['teacher_name'],
        ]);

        return response()->json(['message' => 'Class created', 'data' => $class], 201);
    }

    // Update a class
    public function class_update(Request $request, $id)
    {
        $class = ClassRoom::findOrFail($id);

        $data = $request->validate([
            'name'          => ['required','string','max:150'],
            'section'       => ['nullable','string','max:50'],
            'teacher_name'  => ['required','string','max:200', Rule::exists('employees','name')],
        ]);

        $class->update([
            'name'               => $data['name'],
            'section'            => $data['section'] ?? null,
            'class_teacher_name' => $data['teacher_name'],
        ]);

        return response()->json(['message' => 'Class updated', 'data' => $class]);
    }

    // Delete a class
    public function class_delete($id)
    {
        $class = ClassRoom::findOrFail($id);
        $class->delete();

        return response()->json(['message' => 'Class deleted']);
    }

    // ðŸ”Ž Typeahead search for employees by name (to power your dropdown)
   public function searchEmployees(Request $request)
{
    $q = $request->q;

    $query = Employee::query()
        ->select('employee_id', 'name','id')
        ->where('employee_role',2)
        ->orderBy('name')
        ->limit(50); // optional limit

    if (!empty($q)) {
        $query->where('name', 'like', "%{$q}%");
    }

    return response()->json($query->get());
}
public function stats()
{
    // 1) Auto-detect current academic year: Example => "2025-26"
    $yearStart = now()->year;
    $yearEnd = $yearStart + 1;
    $currentAcademic = $yearStart . '-' . substr($yearEnd, -2);

    // 2) Fetch all classes
    $classes = DB::table('classes')
        ->select('id', 'name', 'section', 'class_teacher_name')
        ->orderBy('name')
        ->orderBy('section')
        ->get();

    $results = [];

    foreach ($classes as $c) {
        
        // 3) Get students whose academicYear JSON contains current academic year
        //    and whose class & section match this class row.
        $students = DB::table('add_students')
            ->whereJsonContains('academicYear', $currentAcademic)
            ->whereJsonContains('currentClass', (string)$c->name)
            ->whereJsonContains('section', $c->section === null ? null : (string)$c->section)
            ->get();

        // 4) Count boys and girls
        $boys = $students->filter(function ($s) {
            return in_array(strtoupper($s->Gender), ['MALE','M','BOY']);
        })->count();

        $girls = $students->filter(function ($s) {
            return in_array(strtoupper($s->Gender), ['FEMALE','F','GIRL']);
        })->count();

        $results[] = [
            'id'      => $c->id,
            'class'   => $c->name,
            'section' => $c->section,
            'teacher' => $c->class_teacher_name,
            'boys'    => $boys,
            'girls'   => $girls,
            'total'   => $boys + $girls,
        ];
    }

    return response()->json([
        'academic_year' => $currentAcademic,
        'data'          => $results
    ]);
}


}
