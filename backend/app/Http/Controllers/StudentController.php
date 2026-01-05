<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Register;
use App\Models\add_student;
use App\Models\student_additional_details;
use App\Models\student_medical_info;
use App\Models\admin;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\LoginLog;
use App\Models\EmailOtp;
use App\Mail\OtpMail;
use Illuminate\Support\Facades\Mail;
use Stevebauman\Location\Facades\Location;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Storage;
use App\Models\StudentIDCard;
use App\Models\StudentCertificate;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Schema;



class StudentController extends Controller
{

    public function Add_student(Request $request)
    {
        $validated = $request->validate([
            'firstName' => 'nullable|string',
            'middleName' => 'nullable|string',
            'lastName' => 'nullable|string',
            'dob' => 'nullable|date',
            'gender' => 'nullable|string',
            'nationality' => 'nullable|string',
            'bloodGroup' => 'nullable|string',
            'religion' => 'nullable|string',
            'category' => 'nullable|string',
            'city' => 'nullable|string',
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
            'fatherName' => 'nullable|string',
            'motherName' => 'nullable|string',
            'parentContact' => 'nullable|string',
            'parentsEmail' => 'nullable|string',
            'state' => 'nullable|string',
            'address' => 'nullable|string',
            'admissionDate' => 'nullable|date',
            'rollNumber' => 'nullable|string',
            'academicYear' => 'nullable|string',
            'previousSchool' => 'nullable|string',
            'currentClass' => 'nullable|string',
            'section' => 'nullable|string',
            'admissionType' => 'nullable|string',
            'transferCertificate' => 'nullable|string',
            'photo' => 'nullable|file|image|max:2048',
            'discount' => 'nullable|integer',
        ]);

        DB::beginTransaction();

        try {

            /** ✅ Helper to safely encode JSON */
            $safeJson = function ($value) {
                if (is_array($value))
                    return json_encode($value);
                if ($value === null || $value === '')
                    return json_encode([]);
                return json_encode([$value]);
            };

            /** ✅ Determine proper academic year (YYYY-YY format) */
            $currentYear = now()->year;
            $nextYearShort = substr($currentYear + 1, -2); // example: 2025 → "26"
            $academicYear = "{$currentYear}-{$nextYearShort}";

            /** ✅ Photo Upload */
            if ($request->hasFile('photo')) {
                $path = $request->file('photo')->store('students', 'public');
                $validated['photo'] = $path;
            }

            /** ✅ Generate Student ID */
            $lastStudent = DB::table('add_students')->orderBy('student_id', 'desc')->first();
            $lastId = $lastStudent ? intval(substr($lastStudent->student_id, -4)) : 0;
            $nextIdStr = str_pad($lastId + 1, 5, '0', STR_PAD_LEFT);
            $year = now()->year;
            $studentId = "STU{$year}{$nextIdStr}";

            /** ✅ Insert into add_students with JSON columns */
            $student_id_in_db = DB::table('add_students')->insertGetId([
                'student_id' => $studentId,
                'first_name' => $validated['firstName'],
                'middle_name' => $validated['middleName'],
                'last_name' => $validated['lastName'],
                'role' => 3,
                'DOB' => $validated['dob'],
                'Gender' => $validated['gender'],
                'phone' => $validated['phone'],
                'email' => $validated['email'],
                // 👇 store these as JSON arrays
                'admissionDate' => $safeJson($validated['admissionDate']),
                // 'academicYear'    => $safeJson($validated['academicYear']),   
                'academicYear' => $safeJson($academicYear),
                'currentClass' => $safeJson($validated['currentClass']),
                'section' => $safeJson($validated['section']),
                'discount_in_fee' => $safeJson($request->feeDiscount ?? ($validated['discount'] ?? null)),
                'photo' => $validated['photo'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            /** ✅ Insert into student_additional_details */
            DB::table('student_additional_details')->insert([
                'student_id' => $student_id_in_db,
                'Nationality' => $validated['nationality'],
                'Blood_group' => $validated['bloodGroup'],
                'religion' => $validated['religion'],
                'category' => $validated['category'],
                'fatherName' => $validated['fatherName'],
                'motherName' => $validated['motherName'],
                // 'parentContact'       => $validated['parentContact'],
                'parentEmail' => $validated['parentsEmail'],
                'address' => $validated['address'],
                'city' => $validated['city'],
                'state' => $validated['state'],
                'previousSchool' => $validated['previousSchool'],
                'admissionType' => $validated['admissionType'],
                // 'transferCertificate' => $validated['transferCertificate'],
            ]);

            // ✅ Medical Info
            DB::table('student_medical_infos')->insert([
                'student_id' => $student_id_in_db,
                'bloodGroup' => $validated['bloodGroup'] ?? null,
                'height' => $validated['height'] ?? null,
                'weight' => $validated['weight'] ?? null,
                'MedicalCondition' => $validated['hasMedicalCondition'] ?? null,
                'medicalConditionType' => $validated['medicalConditions'] ?? null,
                'physicallyHandicapped' => $validated['physicallyHandicapped'] ?? null,
                'disabilityType' => $validated['disabilityType'] ?? null,
            ]);


            /** ✅ Create parent user login */
            DB::table('users')->insert([
                'name' => $validated['fatherName'] ."-". $studentId ?? 'Parent of ' . $studentId,
                'email' => $validated['parentsEmail'],
                'password' => bcrypt('parent@123'),
                'role' => 4,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            /** ✅ If student belongs to Class2–Class10 */
            $className = strtolower(trim($validated['currentClass'] ?? ''));
            if (preg_match('/^class([2-9]|10)$/', $className)) {
                $tableName = $className; // e.g. "class2"

                $feeStructure = \App\Models\FeesStructure::where('class_name', $validated['currentClass'])->first();

                $feeDetails = $feeStructure ? $feeStructure->fees : [];
                $totalFee = $feeStructure ? $feeStructure->total : 0;

                $fullName = trim(($validated['firstName'] ?? '') . ' ' . ($validated['middleName'] ?? '') . ' ' . ($validated['lastName'] ?? ''));

                DB::table($tableName)->insert([
                    'student_id' => $studentId,
                    'name' => $fullName,
                    'class' => $validated['currentClass'],
                    'section' => $validated['section'],
                    'fees_details' => json_encode(['breakdown' => $feeDetails, 'total' => $totalFee]),
                    'academic_year' => $academicYear,
                    'discount_in_fee' => $validated['discount'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Student and parent accounts created successfully!',
                'student_id' => $studentId,
                // 'academic_year' => $academicYear
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error' => 'Unexpected error: ' . $e->getMessage()
            ], 500);
        }
    }

    // public function Add_student(Request $request)
// {
//     $validated = $request->validate([
//         'firstName' => 'nullable|string',
//         'middleName' => 'nullable|string',
//         'lastName' => 'nullable|string',
//         'dob' => 'nullable|date',
//         'gender' => 'nullable|string',
//         'nationality' => 'nullable|string',
//         'religion' => 'nullable|string',
//         'category' => 'nullable|string',
//         'city' => 'nullable|string',
//         'phone' => 'nullable|string',
//         'email' => 'nullable|email',
//         'fatherName' => 'nullable|string',
//         'motherName' => 'nullable|string',
//         'guardianName' => 'nullable|string',
//         'FatherContact' => 'nullable|string',
//         'MotherContact' => 'nullable|string',
//         'GuardianContact' => 'nullable|string',
//         'parentsEmail' => 'nullable|string|unique:student_additional_details,parentEmail',
//         'state' => 'nullable|string',
//         'address' => 'nullable|string',
//         'admissionDate' => 'nullable|date',
//         'academicYear' => 'nullable|string',
//         'previousSchool' => 'nullable|string',
//         'currentClass' => 'nullable|string',
//         'section' => 'nullable|string',
//         'admissionType' => 'nullable|string',
//         'photo' => 'nullable|file|image|max:2048',
//         'feeDiscount' => 'nullable|string',
//         'bloodGroup' => 'nullable|string',
//         'height' => 'nullable|numeric',
//         'weight' => 'nullable|numeric',
//         'hasMedicalCondition' => 'nullable|string',
//         'medicalConditions' => 'nullable|string',
//         'physicallyHandicapped' => 'nullable|string',
//         'disabilityType' => 'nullable|string',
//         'RTE' => 'nullable|string',
//         'RTEnumber' => 'nullable|string',
//         'documents' => 'nullable|array',
//         'documents.*.name' => 'nullable|string',
//         'documents.*.file' => 'nullable|file',
//         'transportation' => 'nullable|string',
//     ]);

    //     DB::beginTransaction();

    //     try {


    //            $validated['photo'] = null;
//           if ($request->hasFile('photo') && $request->file('photo')->isValid()) {
//                  $photo = $request->file('photo');
//                  $photoName = time() . '_' . $photo->getClientOriginalName();
//                  $photo->move(public_path('students'), $photoName);
//                  $validated['photo'] = 'students/' . $photoName;
//              }

    // // Documents
//            $allDocuments = [];
//               if ($request->has('documents')) {
//                foreach ($request->documents as $doc) {
//                if (!empty($doc['file']) && $doc['file']->isValid()) {
//             $file = $doc['file'];
//             $fileName = time() . '_' . $file->getClientOriginalName();
//             $file->move(public_path('documents'), $fileName);
//             $allDocuments[] = [
//                 'name' => $doc['name'],
//                 'file' => 'documents/' . $fileName,
//             ];
//         }
//     }
// }


    //         $validated['documents'] = json_encode($allDocuments);


    //         // ✅ Generate student ID
//         $pattern = DB::table('ids_patterns')->where('userType', 'student')->first();
//         if (!$pattern) {
//             throw new Exception('Student ID pattern not found.');
//         }

    //         $prefix = $pattern->prefix;
//         $length = $pattern->length;

    //         $lastStudent = DB::table('add_students')
//             ->where('student_id', 'like', "{$prefix}%")
//             ->orderBy('student_id', 'desc')
//             ->first();

    //         $lastIdNum = 0;
//         if ($lastStudent && preg_match('/\d+$/', $lastStudent->student_id, $m)) {
//             $lastIdNum = (int)$m[0];
//         }

    //         $studentId = $prefix . str_pad($lastIdNum + 1, $length, '0', STR_PAD_LEFT);

    //         // ✅ Insert student
//         $student_id_in_db = DB::table('add_students')->insertGetId([
//             'student_id'      => $studentId,
//             'first_name'      => $validated['firstName'],
//             'middle_name'     => $validated['middleName'],
//             'last_name'       => $validated['lastName']?? null,
//             'role'            => 3,
//             'DOB'             => $validated['dob'],
//             'Gender'          => $validated['gender'],
//             'phone'           => $validated['phone'],
//             'email'           => $validated['email'],
//             'admissionDate'   => $validated['admissionDate'],
//             'academicYear'    => $validated['academicYear'] ?? date('Y'),
//             'currentClass'    => $validated['currentClass'],
//             'section'         => $validated['section'],
//             'discount_in_fee' => $validated['feeDiscount'] ?? null,
//             'photo'           => $validated['photo'] ?? null,
//             'RTE'             => $validated['RTE'] ?? null,
//             'RTE_no'          => $validated['RTEnumber'] ?? null,
//             'created_at'      => now(),
//             'updated_at'      => now(),
//         ]);


    //         DB::table('student_additional_details')->insert([
//             'student_id'      => $student_id_in_db,
//             'Nationality'     => $validated['nationality'] ?? null,
//             'Blood_group'     => $validated['bloodGroup'] ?? null ,
//             'religion'        => $validated['religion'] ?? null,
//             'category'        => $validated['category'] ?? null,
//             'fatherName'      => $validated['fatherName'] ?? null,
//             'motherName'      => $validated['motherName'] ?? null,
//             'guardianName'    => $validated['guardianName'] ?? null,
//             'FatherContact'   => $validated['FatherContact']  ?? null,
//             'MotherContact'   => $validated['MotherContact']  ?? null,
//             'guardianContact' => $validated['GuardianContact']  ?? null,
//             'parentEmail'     => $validated['parentsEmail']  ?? null,
//             'address'         => $validated['address'] ?? null,
//             'city'            => $validated['city'] ?? null,
//             'state'           => $validated['state'] ?? null,
//             'previousSchool'  => $validated['previousSchool'] ?? null,
//             'admissionType'   => $validated['admissionType'] ?? null,
//             'documents'       => $validated['documents'] ?? null,
//             'transportation'       => $validated['transportation'] ?? null,
//         ]);

    //         // ✅ Medical Info
//         DB::table('student_medical_infos')->insert([
//             'student_id'            => $student_id_in_db,
//             'bloodGroup'            => $validated['bloodGroup'] ?? null,
//             'height'                => $validated['height']  ?? null,
//             'weight'                => $validated['weight']  ?? null,
//             'MedicalCondition'      => $validated['hasMedicalCondition']  ?? null,
//             'medicalConditionType'  => $validated['medicalConditions']  ?? null,
//             'physicallyHandicapped' => $validated['physicallyHandicapped']  ?? null,
//             'disabilityType'        => $validated['disabilityType']  ?? null,
//         ]);


    //         DB::table('users')->insert([
//             'name'       => $validated['fatherName'] ?? ('Parent of ' . $studentId),
//             'email'      => $validated['parentsEmail'],
//             'password'   => bcrypt('parent@123'),
//             'role'       => 4,
//             'created_at' => now(),
//             'updated_at' => now(),
//         ]);

    //         DB::commit();

    //         return response()->json([
//             'message' => 'Student and parent accounts created successfully!',
//             'student_id' => $studentId,
//         ], 201);

    //     } catch (\Exception $e) {
//         DB::rollBack();
//         return response()->json([
//             'error' => 'Unexpected error: ' . $e->getMessage()
//         ], 500);
//     }
// }
// public function StudentList()
// {
//     $students = add_student::orderBy('id', 'desc')->get();

    //     $students->transform(function ($student) {
//         // Photo URL (from public folder)
//         $student->photo_url = $student->photo 
//             ? url($student->photo)
//             : null;

    //         // Documents URL (from public folder)
//         $student->documents = $student->documents
//             ? url($student->documents)
//             : null;

    //         return $student;
//     });

    //     return response()->json([
//         'students' => $students
//     ], 200, [
//         'Content-Type' => 'application/json',
//         'Cache-Control' => 'no-cache, no-store, must-revalidate',
//         'Pragma' => 'no-cache',
//         'Expires' => '0',
//         'Access-Control-Allow-Origin' => '*'
//     ]);
// }


    public function logout(Request $request)
    {
        // Revoke current token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully.'
        ]);
    }


    // public function StudentsUpdate(Request $request, $student_id)
// {
//     DB::beginTransaction();

    //     try {
//         // ✅ Get student record first
//         $student = DB::table('add_students')
//             ->where('student_id', $student_id)
//             ->first();

    //         if (!$student) {
//             return response()->json(['message' => 'Student not found'], 404);
//         }


    // $photoPath = $student->photo; // Keep old photo by default
// if ($request->hasFile('photo') && $request->file('photo')->isValid()) {
//     $photoFile = $request->file('photo');
//     $photoName = time() . '_' . $photoFile->getClientOriginalName();

    //     // Move to public/students folder
//     $photoFile->move(public_path('students'), $photoName);

    //     // Save relative path to DB
//     $photoPath = 'students/' . $photoName;
// }

    // $documents = [];

    // if ($request->has('documents')) {
//     foreach ($request->documents as $doc) {
//         $docName = $doc['name'] ?? null;
//         $filePath = null;

    //         // ✅ If a new file was uploaded
//         if (isset($doc['file']) && $doc['file'] instanceof \Illuminate\Http\UploadedFile) {
//             $filePath = 'documents/' . time() . '_' . $doc['file']->getClientOriginalName();
//             $doc['file']->move(public_path('documents'), $filePath);
//         } 
//         // ✅ If old file URL exists (keep it)
//         elseif (!empty($doc['file_url'])) {
//             $filePath = str_replace(url('/')."/", "", $doc['file_url']);
//         }

    //         if ($docName && $filePath) {
//             $documents[] = [
//                 'name' => $docName,
//                 'file' => $filePath,
//                 'file_url' => url($filePath),
//             ];
//         }
//     }
// }

    // // $student->documents = json_encode($documents);


    //         // ✅ Update add_students table
//         $updateStudentData = [
//             'first_name'      => $request->input('firstName'),
//             'middle_name'     => $request->input('middleName'),
//             'last_name'       => $request->input('lastName'),
//             'DOB'             => $request->input('dob'),
//             'Gender'          => $request->input('gender'),
//             'phone'           => $request->input('phone'),
//             'email'           => $request->input('email'),
//             'admissionDate'   => $request->input('admissionDate'),
//             'academicYear'    => $request->input('academicYear'),
//             'currentClass'    => $request->input('currentClass'),
//             'section'         => $request->input('section'),
//             'discount_in_fee' => $request->input('feeDiscount'),
//             'RTE'             => $request->input('RTE'),
//             'RTE_no'          => $request->input('RTEnumber'),
//             'photo'           => $photoPath, // ✅ updated photo path
//             'updated_at'      => now(),
//         ];

    //         DB::table('add_students')
//             ->where('student_id', $student_id)
//             ->update($updateStudentData);

    //         // ✅ Update student_additional_details (with documents)
//         $updateAdditionalData = [
//             'nationality'     => $request->input('nationality'),
//             'religion'        => $request->input('religion'),
//             'category'        => $request->input('category'),
//             'fatherName'      => $request->input('fatherName'),
//             'motherName'      => $request->input('motherName'),
//             'FatherContact'   => $request->input('FatherContact'),
//             'MotherContact'   => $request->input('MotherContact'),
//             'guardianContact' => $request->input('GuradianContact'),
//             'parentEmail'     => $request->input('parentsEmail'),
//             'address'         => $request->input('address'),
//             'city'            => $request->input('city'),
//             'state'           => $request->input('state'),
//             'previousSchool'  => $request->input('previousSchool'),
//             'admissionType'   => $request->input('admissionType'),
//             'transportation'   => $request->input('transportation'),
//             'documents'       => json_encode($documents),
//             'updated_at'      => now(),
//         ];

    //         DB::table('student_additional_details')
//             ->where('student_id', $student->id)
//             ->update($updateAdditionalData);

    //         // ✅ Update student medical info
//         $updateMedicalInfo = [
//             'bloodGroup'            => $request->input('bloodGroup'),
//             'height'                => $request->input('height'),
//             'weight'                => $request->input('weight'),
//             'MedicalCondition'      => $request->input('hasMedicalCondition'),
//             'medicalConditionType'  => $request->input('medicalConditions'),
//             'physicallyHandicapped' => $request->input('physicallyHandicapped'),
//             'disabilityType'        => $request->input('disabilityType'),
//         ];

    //         DB::table('student_medical_infos')
//             ->where('student_id', $student->id)
//             ->update($updateMedicalInfo);

    //         DB::commit();

    //         return response()->json([
//             'message' => 'Student updated successfully!',
//             'photo'   => $photoPath,
//         ]);
//     } catch (\Exception $e) {
//         DB::rollBack();
//         return response()->json([
//             'message' => 'Failed to update student: ' . $e->getMessage()
//         ], 500);
//     }
// }


    public function nextStudentId()
    {

        $pattern = DB::table('ids_patterns')->where("userType", "student")->first();
        if (!$pattern) {
            return response()->json(['error' => 'No student ID pattern found'], 400);
        }

        $prefix = $pattern->prefix;
        $length = $pattern->length;


        $lastStudent = add_student::where('student_id', 'like', $prefix . '%')
            ->orderBy('student_id', 'desc')
            ->first();


        if ($lastStudent) {
            $lastIdNum = intval(substr($lastStudent->student_id, strlen($prefix)));
        } else {
            $lastIdNum = 0;
        }

        $nextIdNum = $lastIdNum + 1;

        // Pad with zeros according to length
        $nextIdStr = str_pad($nextIdNum, $length, '0', STR_PAD_LEFT);

        $nextStudentId = $prefix . $nextIdStr;

        return response()->json([
            'nextStudentId' => $nextStudentId,
        ]);
    }


    public function ViewStudent($id)
    {
        $student = DB::table('add_students')
            ->leftJoin('student_additional_details', 'add_students.id', '=', 'student_additional_details.student_id')
            ->leftJoin('student_medical_infos', 'add_students.id', '=', 'student_medical_infos.student_id')
            ->where('add_students.id', $id)
            ->select(
                'add_students.*',
                'student_additional_details.*',
                'student_medical_infos.BloodGroup',
                'student_medical_infos.height',
                'student_medical_infos.weight',
                'student_medical_infos.MedicalCondition',
                'student_medical_infos.MedicalConditionType',
                'student_medical_infos.physicallyHandicapped',
                'student_medical_infos.disabilityType'
            )
            ->first();

        if (!$student) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        // ✅ Add full photo URL (if exists)
        $student->photo_url = $student->photo
            ? url($student->photo)
            : null;

        // ✅ Decode and update document URLs
        $documents = [];
        if (!empty($student->documents)) {
            $decodedDocs = json_decode($student->documents, true);

            if (is_array($decodedDocs)) {
                foreach ($decodedDocs as $doc) {
                    $documents[] = [
                        'name' => $doc['name'] ?? '',
                        'file' => $doc['file'] ?? '',
                        'file_url' => !empty($doc['file']) ? url($doc['file']) : null,
                    ];
                }
            }
        }
        $student->documents = $documents;

        return response()->json([
            'student' => $student
        ]);
    }


    public function StudentsDelete($id)
    {
        try {

            student_additional_details::where('student_id', $id)->delete();


            student_medical_info::where('student_id', $id)->delete();


            $student = add_student::where('id', $id)->firstOrFail();
            $student->delete();

            return response()->json([
                'success' => true,
                'message' => 'Student and related details deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete student',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    public function storeAttendance(Request $request)
    {
        $attendanceData = $request->input('attendance');

        if (!$attendanceData || !is_array($attendanceData)) {
            return response()->json(['message' => 'Invalid data format.'], 400);
        }

        foreach ($attendanceData as $entry) {
            if (!isset($entry['student_id']) || !isset($entry['status']) || !isset($entry['class'])) {
                continue;
            }

            $existing = DB::table('attendance')
                ->where('student_id', $entry['student_id'])
                ->where('class', $entry['class'])
                ->whereDate('date', now()->format('Y-m-d'))
                ->first();

            if ($existing) {
                // Update existing
                DB::table('attendance')
                    ->where('id', $existing->id)
                    ->update([
                        'status' => $entry['status'],
                        'updated_at' => now(),
                    ]);
            } else {
                // Insert new
                DB::table('attendance')->insert([
                    'student_id' => $entry['student_id'],
                    'class' => $entry['class'],
                    'date' => now()->format('Y-m-d'),
                    'status' => $entry['status'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        return response()->json(['message' => 'Attendance submitted successfully.'], 200);


    }

    // attendance

    public function students_attendance()
    {
        $students = add_student::select('id', 'first_name', 'last_name', 'currentClass', 'student_id as admission_no')
            ->get()
            ->map(function ($student) {
                return [
                    'id' => $student->id,
                    'name' => trim($student->first_name . ' ' . $student->last_name),
                    'admission_no' => $student->admission_no,
                    'cls' => $student->currentClass,
                ];
            });

        return response()->json(['students' => $students]);
    }


    public function getAttendanceReport()
    {
        $attendance = DB::table('attendance')->orderBy('date', 'desc')->get();

        if ($attendance->isEmpty()) {
            return response()->json(['message' => 'No attendance found.'], 404);
        }

        return response()->json(['attendance' => $attendance], 200);
    }

    // public function studentsEdit($id)
// {
//     $student = DB::table('add_students')
//         ->leftJoin('student_additional_details', 'add_students.id', '=', 'student_additional_details.student_id')
//         ->leftJoin('student_medical_infos', 'add_students.id', '=', 'student_medical_infos.student_id')
//         ->where('add_students.id', $id)
//         ->select(
//             'add_students.id as student_table_id',
//             'add_students.student_id',
//             'add_students.role',
//             'add_students.first_name',
//             'add_students.middle_name',
//             'add_students.last_name',
//             'add_students.DOB',
//             'add_students.Gender',
//             'add_students.discount_in_fee',
//             'add_students.photo',
//             'add_students.phone',
//             'add_students.email',
//             'add_students.admissionDate',
//             'add_students.academicYear',
//             'add_students.currentClass',
//             'add_students.section',
//             'add_students.RTE',
//             'add_students.RTE_no',

    //             // Additional details
//             'student_additional_details.id as additional_table_id',
//             'student_additional_details.Nationality',
//             'student_additional_details.Blood_group',
//             'student_additional_details.religion',
//             'student_additional_details.category',
//             'student_additional_details.fatherName',
//             'student_additional_details.motherName',
//             'student_additional_details.guardianName',
//             'student_additional_details.FatherContact',
//             'student_additional_details.MotherContact',
//             'student_additional_details.guardianContact',
//             'student_additional_details.address',
//             'student_additional_details.city',
//             'student_additional_details.state',
//             'student_additional_details.previousSchool',
//             'student_additional_details.admissionType',
//             'student_additional_details.parentEmail',
//             'student_additional_details.documents',
//             'student_additional_details.transportation',

    //             // Medical info
//             'student_medical_infos.BloodGroup',
//             'student_medical_infos.height',
//             'student_medical_infos.weight',
//             'student_medical_infos.MedicalCondition',
//             'student_medical_infos.MedicalConditionType',
//             'student_medical_infos.physicallyHandicapped',
//             'student_medical_infos.disabilityType',
//         )
//         ->first();

    //     if (!$student) {
//         return response()->json(['message' => 'Student not found'], 404);
//     }

    //     // ✅ Add full photo URL (if exists)
//     $student->photo_url = $student->photo
//         ? url($student->photo)
//         : null;

    //     // ✅ Decode and update document URLs
//     $documents = [];
//     if (!empty($student->documents)) {
//         $decodedDocs = json_decode($student->documents, true);

    //         if (is_array($decodedDocs)) {
//             foreach ($decodedDocs as $doc) {
//                 $documents[] = [
//                     'name' => $doc['name'] ?? '',
//                     'file' => $doc['file'] ?? '',
//                     'file_url' => !empty($doc['file']) ? url($doc['file']) : null,
//                 ];
//             }
//         }
//     }
//     $student->documents = $documents;

    //     return response()->json([
//         'student' => $student
//     ]);
// }

    public function studentsEdit($id)
    {
        $student = DB::table('add_students')
            ->leftJoin('student_additional_details', 'add_students.id', '=', 'student_additional_details.student_id')
            ->leftJoin('student_medical_infos', 'add_students.id', '=', 'student_medical_infos.student_id')
            ->where('add_students.id', $id)
            ->select(
                'add_students.id as student_table_id',
                'add_students.student_id',
                'add_students.role',
                'add_students.first_name',
                'add_students.middle_name',
                'add_students.last_name',
                'add_students.DOB',
                'add_students.Gender',
                'add_students.discount_in_fee',
                'add_students.photo',
                'add_students.phone',
                'add_students.email',
                'add_students.admissionDate',
                'add_students.academicYear',
                'add_students.currentClass',
                'add_students.section',
                'add_students.RTE',
                'add_students.RTE_no',

                // Additional details
                'student_additional_details.id as additional_table_id',
                'student_additional_details.Nationality',
                'student_additional_details.Blood_group',
                'student_additional_details.religion',
                'student_additional_details.category',
                'student_additional_details.fatherName',
                'student_additional_details.motherName',
                'student_additional_details.guardianName',
                'student_additional_details.FatherContact',
                'student_additional_details.MotherContact',
                'student_additional_details.guardianContact',
                'student_additional_details.address',
                'student_additional_details.city',
                'student_additional_details.state',
                'student_additional_details.previousSchool',
                'student_additional_details.admissionType',
                'student_additional_details.parentEmail',
                'student_additional_details.documents',
                'student_additional_details.transportation',

                // Medical info
                'student_medical_infos.BloodGroup',
                'student_medical_infos.height',
                'student_medical_infos.weight',
                'student_medical_infos.MedicalCondition',
                'student_medical_infos.MedicalConditionType',
                'student_medical_infos.physicallyHandicapped',
                'student_medical_infos.disabilityType'
            )
            ->first();

        if (!$student) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        // ✅ Decode JSON fields and separate full history + latest value
        $jsonFields = ['admissionDate', 'academicYear', 'currentClass', 'section', 'discount_in_fee'];
        $decodedHistory = [];

        foreach ($jsonFields as $field) {
            $decoded = [];

            // Safely decode JSON field (avoid errors if already array or invalid)
            if (!empty($student->$field)) {
                if (is_string($student->$field)) {
                    $decoded = json_decode($student->$field, true);
                } elseif (is_array($student->$field)) {
                    $decoded = $student->$field;
                }
            }

            // If valid array, store both history and latest value
            if (is_array($decoded)) {
                $decodedHistory[$field] = $decoded;
                $student->$field = end($decoded); // latest value
            } else {
                $student->$field = $student->$field; // leave as-is
            }
        }

        // ✅ Add full photo URL (if exists)
        $student->photo_url = $student->photo ? url('storage/' . $student->photo) : null;

        // ✅ Decode and update document URLs
        $documents = [];
        if (!empty($student->documents)) {
            $decodedDocs = json_decode($student->documents, true);
            if (is_array($decodedDocs)) {
                foreach ($decodedDocs as $doc) {
                    $documents[] = [
                        'name' => $doc['name'] ?? '',
                        'file' => $doc['file'] ?? '',
                        'file_url' => !empty($doc['file']) ? url('storage/' . $doc['file']) : null,
                    ];
                }
            }
        }
        $student->documents = $documents;

        // ✅ Return both current data and full JSON history
        return response()->json([
            'student' => $student,
            'history' => $decodedHistory
        ]);
    }

    public function StudentsUpdate(Request $request, $student_id)
    {
        DB::beginTransaction();

        try {
            // ✅ Get student record
            $student = DB::table('add_students')
                ->where('student_id', $student_id)
                ->first();

            if (!$student) {
                return response()->json(['message' => 'Student not found'], 404);
            }

            /** ---------------------------
             * ✅ Handle Photo Upload
             * --------------------------- */
            $photoPath = $student->photo;
            if ($request->hasFile('photo') && $request->file('photo')->isValid()) {
                $photoFile = $request->file('photo');
                $photoName = time() . '_' . $photoFile->getClientOriginalName();
                $photoFile->move(public_path('students'), $photoName);
                $photoPath = 'students/' . $photoName;
            }

            /** ---------------------------
             * ✅ Handle Documents Upload
             * --------------------------- */
            $documents = [];
            if ($request->has('documents')) {
                foreach ($request->documents as $doc) {
                    $docName = $doc['name'] ?? null;
                    $filePath = null;

                    if (isset($doc['file']) && $doc['file'] instanceof \Illuminate\Http\UploadedFile) {
                        $filePath = 'documents/' . time() . '_' . $doc['file']->getClientOriginalName();
                        $doc['file']->move(public_path('documents'), $filePath);
                    } elseif (!empty($doc['file_url'])) {
                        $filePath = str_replace(url('/') . "/", "", $doc['file_url']);
                    }

                    if ($docName && $filePath) {
                        $documents[] = [
                            'name' => $docName,
                            'file' => $filePath,
                            'file_url' => url($filePath),
                        ];
                    }
                }
            }

            /** ---------------------------
             * ✅ Decode existing JSON fields
             * --------------------------- */
            $existingAdmission = json_decode($student->admissionDate ?? '[]', true);
            $existingAcademic = json_decode($student->academicYear ?? '[]', true);
            $existingClass = json_decode($student->currentClass ?? '[]', true);
            $existingSection = json_decode($student->section ?? '[]', true);
            $existingDiscount = json_decode($student->discount_in_fee ?? '[]', true);

            if (!is_array($existingAdmission))
                $existingAdmission = [];
            if (!is_array($existingAcademic))
                $existingAcademic = [];
            if (!is_array($existingClass))
                $existingClass = [];
            if (!is_array($existingSection))
                $existingSection = [];
            if (!is_array($existingDiscount))
                $existingDiscount = [];

            /** ---------------------------
             * ✅ Identify which index to update
             * --------------------------- */
            $targetAdmission = $request->input('admissionDate'); // e.g. "2025-11-13"
            // $indexToUpdate = array_search($targetAdmission, $existingAdmission);

            // // If not found, use last index
            // if ($indexToUpdate === false) {
            //     $indexToUpdate = count($existingAdmission) - 1;
            // }
            $indexToUpdate = $request->input('index', count($existingAdmission) - 1);

            // Ensure index is valid
            if ($indexToUpdate < 0 || $indexToUpdate >= count($existingAdmission)) {
                $indexToUpdate = count($existingAdmission) - 1;
            }


            /** ---------------------------
             * ✅ Ensure academic year format
             * --------------------------- */
            $year = now()->year;
            $nextAcademicYear = $year . '-' . substr(($year + 1), -2); // e.g. 2025-26

            /** ---------------------------
             * ✅ Update values by index
             * --------------------------- */
            $existingAdmission[$indexToUpdate] = $targetAdmission;
            // $existingAcademic[$indexToUpdate] = $nextAcademicYear;
            $existingClass[$indexToUpdate] = $request->input('currentClass');
            $existingSection[$indexToUpdate] = $request->input('section');
            $existingDiscount[$indexToUpdate] = $request->input('feeDiscount');

            $submittedAcademicYear = $request->input('academicYear');

            if ($submittedAcademicYear !== $existingAcademic[$indexToUpdate]) {
                $existingAcademic[$indexToUpdate] = $submittedAcademicYear;
            }


            /** ---------------------------
             * ✅ Update add_students
             * --------------------------- */
            $updateStudentData = [
                'first_name' => $request->input('firstName'),
                'middle_name' => $request->input('middleName'),
                'last_name' => $request->input('lastName'),
                'DOB' => $request->input('dob'),
                'Gender' => $request->input('gender'),
                'phone' => $request->input('phone'),
                'email' => $request->input('email'),
                'admissionDate' => json_encode($existingAdmission, JSON_UNESCAPED_SLASHES),
                'academicYear' => json_encode($existingAcademic, JSON_UNESCAPED_SLASHES),
                'currentClass' => json_encode($existingClass, JSON_UNESCAPED_SLASHES),
                'section' => json_encode($existingSection, JSON_UNESCAPED_SLASHES),
                'discount_in_fee' => json_encode($existingDiscount, JSON_UNESCAPED_SLASHES),
                'RTE' => $request->input('RTE'),
                'RTE_no' => $request->input('RTEnumber'),
                'photo' => $photoPath,
                'updated_at' => now(),
            ];

            DB::table('add_students')
                ->where('student_id', $student_id)
                ->update($updateStudentData);

            /** ---------------------------
             * ✅ Update additional details
             * --------------------------- */
            $updateAdditionalData = [
                'nationality' => $request->input('nationality'),
                'religion' => $request->input('religion'),
                'category' => $request->input('category'),
                'fatherName' => $request->input('fatherName'),
                'motherName' => $request->input('motherName'),
                'FatherContact' => $request->input('FatherContact'),
                'MotherContact' => $request->input('MotherContact'),
                'guardianContact' => $request->input('GuradianContact'),
                'parentEmail' => $request->input('parentsEmail'),
                'address' => $request->input('address'),
                'city' => $request->input('city'),
                'state' => $request->input('state'),
                'previousSchool' => $request->input('previousSchool'),
                'admissionType' => $request->input('admissionType'),
                'transportation' => $request->input('transportation'),
                'documents' => json_encode($documents),
                'updated_at' => now(),
            ];

            DB::table('student_additional_details')
                ->where('student_id', $student->id)
                ->update($updateAdditionalData);

            /** ---------------------------
             * ✅ Update medical info
             * --------------------------- */
            $updateMedicalInfo = [
                'bloodGroup' => $request->input('bloodGroup'),
                'height' => $request->input('height'),
                'weight' => $request->input('weight'),
                'MedicalCondition' => $request->input('hasMedicalCondition'),
                'medicalConditionType' => $request->input('medicalConditions'),
                'physicallyHandicapped' => $request->input('physicallyHandicapped'),
                'disabilityType' => $request->input('disabilityType'),
            ];

            DB::table('student_medical_infos')
                ->where('student_id', $student->id)
                ->update($updateMedicalInfo);

            DB::commit();

            return response()->json([
                'message' => 'Student updated successfully!',
                'photo' => $photoPath,
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to update student: ' . $e->getMessage(),
            ], 500);
        }
    }




    public function checkEmail(Request $request)
    {
        $email = $request->email;

        $studentEmailExists = DB::table('add_students')
            ->where('email', $email)
            ->exists();

        $parentEmailExists = DB::table('student_additional_details')
            ->where('parentEmail', $email)
            ->exists();

        return response()->json([
            'exists' => $studentEmailExists || $parentEmailExists
        ]);
    }
    // public function getAllStudentIDCards()
// {
//     // 1️⃣ Fetch all students with details
//     $students = DB::table('add_students as s')
//         ->leftJoin('student_additional_details as a', 's.id', '=', 'a.student_id')
//         ->select(
//             's.id',
//             's.student_id',
//             's.first_name',
//             's.middle_name',
//             's.last_name',
//             's.currentClass as class_name',
//             's.section',
//             's.academicYear',
//             's.dob',
//             'a.address',
//             'a.Blood_group',
//             'a.fatherName',
//             'a.motherName',
//             's.phone',
//             's.photo'
//         )
//         ->get();

    //     // 2️⃣ Default school info
//     $defaultSchoolName = 'My School Name';
//     $defaultSchoolAddress = '123, School Street, City, State - 12345';

    //     // 3️⃣ Keep track of valid student_ids
//     $validStudentIds = [];

    //     foreach ($students as $stu) {
//         $validStudentIds[] = $stu->student_id;

    //         $cardData = [
//             'student_id'    => $stu->student_id,
//             'name'          => trim($stu->first_name . ' ' . ($stu->middle_name ?? '') . ' ' . ($stu->last_name ?? '')),
//             'class_name'    => $stu->class_name ?? '-',
//             'section'       => $stu->section ?? '-',
//             'academic_year' => $stu->academicYear ?? '-',
//             'dob'           => $stu->dob ?? null,
//             'address'       => $stu->address ?? '-',
//             'blood_group'   => $stu->Blood_group ?? '-',
//             'father_name'   => $stu->fatherName ?? '-',
//             'mother_name'   => $stu->motherName ?? '-',
//             'phone'         => $stu->phone ?? '-',
//             'photo'         => !empty($stu->photo)
//                 ? asset('students/' . basename($stu->photo))
//                 : asset('students/default_student.avif'),
//             'generated_at'  => now(),
//             'school_name'   => $defaultSchoolName,
//             'school_address'=> $defaultSchoolAddress,
//         ];

    //         // 4️⃣ Update if exists, else insert new
//         // $existing = DB::table('student_id_cards')->where('student_id', $stu->student_id)->first();

    //         // if ($existing) {
//         //     DB::table('student_id_cards')
//         //         ->where('student_id', $stu->student_id)
//         //         ->update($cardData);
//         // } else {
//         //     DB::table('student_id_cards')->insert($cardData);
//         // }

    //     }

    //     // 5️⃣ Optional: delete old records not in add_students anymore
//     // DB::table('student_id_cards')
//     //     ->whereNotIn('student_id', $validStudentIds)
//     //     ->delete();

    //     // // 6️⃣ Return refreshed card list
//     // $cards = DB::table('student_id_cards')->get();

    //     return response()->json([
//         'success' => true,
//         'message' => 'Student ID cards synced successfully!',
//         'data' => $cards,
//     ]);
// }
    public function getAllStudentIDCards()
    {
        $cards = DB::table('add_students as s')
            ->leftJoin('student_additional_details as a', 's.id', '=', 'a.student_id')
            ->selectRaw("
            s.student_id,
            CONCAT(s.first_name, ' ',
                   COALESCE(s.middle_name,''), ' ',
                   COALESCE(s.last_name,'')) AS name,
            s.currentClass as class_name,
            s.section,
            s.academicYear as academic_year,
            s.dob,
            COALESCE(a.address, '-') as address,
            COALESCE(a.Blood_group, '-') as blood_group,
            COALESCE(a.fatherName, '-') as father_name,
            COALESCE(a.motherName, '-') as mother_name,
            COALESCE(s.phone, '-') as phone,
            CASE 
                WHEN s.photo IS NOT NULL AND s.photo <> '' 
                THEN CONCAT('" . asset('students') . "/', SUBSTRING_INDEX(s.photo, '/', -1))
                ELSE '" . asset('students/default_student.avif') . "'
            END AS photo
        ")
            ->orderBy('s.student_id')
            ->get();

        return response()->json([
            'success' => true,
            'count' => $cards->count(),
            'data' => $cards,
        ]);
    }


    public function getStudentById($student_id)
    {
        // 1️⃣ Fetch student details from both tables
        $student = DB::table('add_students as s')
            ->leftJoin('student_additional_details as a', 's.id', '=', 'a.student_id')
            ->select(
                's.id',
                's.student_id',
                's.first_name',
                's.middle_name',
                's.last_name',
                's.currentClass as class_name',
                's.section',
                's.academicYear',
                's.dob',
                'a.address',
                'a.Blood_group',
                'a.fatherName',
                'a.motherName',
                's.phone',
                's.photo'
            )
            ->where('s.student_id', $student_id)
            ->first();

        // 2️⃣ Handle not found
        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found'
            ], 404);
        }

        // 3️⃣ Default school info
        $defaultSchoolName = 'My School Name';
        $defaultSchoolAddress = '123, School Street, City, State - 12345';

        // 4️⃣ Prepare ID card data
        $cardData = [
            'student_id' => $student->student_id,
            'name' => trim($student->first_name . ' ' . ($student->middle_name ?? '') . ' ' . ($student->last_name ?? '')),
            'class_name' => $student->class_name ?? '-',
            'section' => $student->section ?? '-',
            'academic_year' => $student->academicYear ?? '-',
            'dob' => $student->dob ?? null,
            'address' => $student->address ?? '-',
            'blood_group' => $student->Blood_group ?? '-',
            'father_name' => $student->fatherName ?? '-',
            'mother_name' => $student->motherName ?? '-',
            'phone' => $student->phone ?? '-',
            'photo' => !empty($student->photo)
                ? asset('students/' . basename($student->photo))
                : asset('students/default_student.avif'),
            'generated_at' => now(),
            'school_name' => $defaultSchoolName,
            'school_address' => $defaultSchoolAddress,
        ];

        // 5️⃣ Update or insert in `student_id_cards`
        $existing = DB::table('student_id_cards')->where('student_id', $student->student_id)->first();

        if ($existing) {
            DB::table('student_id_cards')
                ->where('student_id', $student->student_id)
                ->update($cardData);
        } else {
            DB::table('student_id_cards')->insert($cardData);
        }

        // 6️⃣ Fetch the latest card data
        $finalCard = DB::table('student_id_cards')->where('student_id', $student->student_id)->first();

        // 7️⃣ Return the result
        return response()->json([
            'success' => true,
            'message' => 'Student ID card fetched successfully',
            'data' => $finalCard,
        ]);
    }


    // ✅ Update student ID card
    public function update(Request $request, $id)
    {
        $student = DB::table('student_id_cards')->where('id', $id)->first();
        if (!$student) {
            return response()->json(['message' => 'Student not found.'], 404);
        }

        $fields = [
            'name',
            'student_id',
            'class_name',
            'section',
            'academic_year',
            'dob',
            'address',
            'blood_group',
            'father_name',
            'mother_name',
            'phone',
            'school_name',
            'school_address',
        ];

        $updateData = [];

        // Get all input including empty strings
        $input = $request->all();

        foreach ($fields as $field) {
            if (array_key_exists($field, $input)) {
                $updateData[$field] = $input[$field]; // even if empty string
            }
        }

        // Handle photo file upload
        if ($request->hasFile('photo')) {
            $file = $request->file('photo');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('students'), $filename);
            $updateData['photo'] = 'students/' . $filename;
        }

        if (empty($updateData)) {
            return response()->json([
                'message' => 'No fields to update.'
            ], 400);
        }

        DB::table('student_id_cards')->where('id', $id)->update($updateData);

        $updated = DB::table('student_id_cards')->where('id', $id)->first();

        return response()->json([
            'message' => 'Student updated successfully',
            'data' => $updated,
        ]);
    }

    // ✅ Hard delete student ID card
    public function destroy($id)
    {
        $student = StudentIDCard::find($id);

        if (!$student) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        $student->forceDelete(); // Use forceDelete to bypass SoftDeletes
        // $student->delete(); // only if you want soft delete

        return response()->json([
            'message' => 'Student deleted successfully'
        ]);
    }

    // public function getStudentBasicDetails($studentId)
    // {
    //     try {
    //         // Fetch only required fields from add_students
    //         $student = DB::table('add_students')
    //             ->select(
    //                 'student_id',
    //                 DB::raw("CONCAT_WS(' ', first_name, middle_name, last_name) as student_name"),
    //                 'currentClass as class_name',
    //                 'dob',
    //                 'section',
    //                 'gender',
    //                 'admissionDate',
    //                 'father_name',
    //                 'address',
    //                 'academic_year'
    //             )
    //             ->where('student_id', $studentId)
    //             ->first();

    //         if (!$student) {
    //             return response()->json(['message' => 'Student not found'], 404);
    //         }

    //         return response()->json($student);
    //     } catch (\Exception $e) {
    //         return response()->json(['error' => $e->getMessage()], 500);
    //     }
    // }
//certificate
    public function getStudentBasicDetails($studentId)
    {
        try {
            // Join add_students and student_additional_details
            $student = DB::table('add_students AS s')
                ->leftJoin('student_additional_details AS a', 'a.student_id', '=', 's.id')
                ->select(
                    's.student_id',
                    //WS stands for “With Separator”.
                    DB::raw("CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) as student_name"),
                    //JSON_UNQUOTE converts it from JSON string to normal string.
                    DB::raw("JSON_UNQUOTE(JSON_EXTRACT(s.currentClass, CONCAT('$[', JSON_LENGTH(s.currentClass)-1, ']'))) as class_name"), // latest class
                    's.dob', // normal column
                    's.section',
                    's.Gender as gender',
                    //JSON_EXTRACT(..., CONCAT(...)) extracts that last element dynamically.
                    DB::raw("JSON_UNQUOTE(JSON_EXTRACT(s.admissionDate, '$[0]')) as admission_date"), // first admission date
                    'a.fatherName',
                    'a.address',
                    DB::raw("JSON_UNQUOTE(JSON_EXTRACT(s.academicYear, '$[0]')) as academicYear") // current academic year
                )
                ->where('s.student_id', $studentId)
                ->first();

            if (!$student) {
                return response()->json(['message' => 'Student not found'], 404);
            }

            return response()->json($student);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }




    public function storeCertificate(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|string',
            'student_name' => 'required|string',
            'class_name' => 'nullable|string',
            'section' => 'nullable|string',
            'gender' => 'nullable|string',
            'certificate_type' => 'required|string',
            'certificate_body' => 'required|string',
        ]);

        // Add today's date
        $validated['date'] = Carbon::now()->format('Y-m-d'); // or 'Y-m-d H:i:s' if datetime

        $certificate = StudentCertificate::create($validated);

        return response()->json([
            'message' => 'Certificate created successfully!',
            'data' => $certificate,
        ], 201);
    }


    // 🔹 Fetch all certificates
    public function getCertificates()
    {
        $certificates = StudentCertificate::select(
            'id',
            'student_id',
            'student_name',
            'certificate_type',
            'date'
        )->get();

        return response()->json($certificates);
    }

    public function counts(Request $request)
    {
        $query = DB::table('add_students')
            ->select(
                'currentClass',
                'section',
                DB::raw('COUNT(*) as student_count'),
                DB::raw('GROUP_CONCAT(student_id) as student_ids')
            )
            ->groupBy('currentClass', 'section');

        if (!empty($request->class)) {
            $query->where('currentClass', $request->class);
        }
        if (!empty($request->section)) {
            $query->where('section', $request->section);
        }

        return response()->json($query->get());
    }



    public function getClassSectionLists(Request $request)
    {
        $className = $request->query('class');
        $classes = DB::table('classes')
            ->select('name')
            ->distinct()
            ->pluck('name')
            ->filter()
            ->values();
        $sections = [];
        if ($className) {
            $sections = DB::table('classes')
                ->where('name', $className)
                ->select('section')
                ->distinct()
                ->pluck('section')
                ->filter()
                ->values();
        }
        return response()->json([
            'classes' => $classes,
            'sections' => $sections
        ]);
    }
    private function normalizeStudentHistoryValue($value)
    {
        if (is_array($value)) {
            return array_map('strval', $value);
        }
        if (is_string($value)) {

            $decoded = json_decode($value, true);
            if (is_array($decoded)) {
                return array_map('strval', $decoded);
            }

            return [trim($value)];
        }
        if (is_numeric($value)) {
            return [strval($value)];
        }
        return [];
    }


    //classSectionReport
    public function getStudentsCountByClassSection(Request $request)
    {
        $class = (string) $request->query('class', '');
        $section = (string) $request->query('section', '');
        $academicYear = (string) $request->query('academicYear', '');


        if ($class === '' || $section === '' || $academicYear === '') {
            return response()->json([]);
        }


        $filteredStudents = add_student::all()->filter(function ($student) use ($class, $section, $academicYear) {


            $years = $this->normalizeStudentHistoryValue($student->academicYear);
            $classes = $this->normalizeStudentHistoryValue($student->currentClass);
            $sections = $this->normalizeStudentHistoryValue($student->section);

            $classes = array_values(array_filter(array_map('trim', $classes), fn($v) => $v !== ''));
            $years = array_values(array_filter(array_map('trim', $years), fn($v) => $v !== ''));
            $sections = array_values(array_filter(array_map('trim', $sections), fn($v) => $v !== ''));


            $max = min(count($classes), count($years), count($sections));


            for ($i = 0; $i < $max; $i++) {
                if (
                    ($years[$i] === $academicYear) &&
                    ($classes[$i] === $class) &&
                    ($sections[$i] === $section)
                ) {

                    return true;
                }
            }

            return false;
        });

        $studentCount = $filteredStudents->count();

        return response()->json([
            [
                'currentClass' => $class,
                'section' => $section,
                'studentCount' => $studentCount,
                'academicYear' => $academicYear,
            ]
        ]);
    }


    //GuardianReport
    public function getGuardianReport($class, $section, Request $request)
    {
        $academicYear = (string) $request->query('academicYear', '');


        $className = DB::table('classes')->where('id', $class)->value('name');

        if (!$className || $academicYear === '') {
            return response()->json([]);
        }


        $students = \App\Models\add_student::all()->filter(function ($student) use ($className, $section, $academicYear) {
            $classes = $student->currentClass ?? [];
            $years = $student->academicYear ?? [];
            $sections = $student->section ?? [];


            $normalize = function ($value) {
                if (is_array($value))
                    return array_map('strval', $value);
                if (is_string($value)) {
                    $decoded = json_decode($value, true);
                    if (is_array($decoded))
                        return array_map('strval', $decoded);
                    return [trim($value)];
                }
                if (is_numeric($value))
                    return [strval($value)];
                return [];
            };

            $classes = $normalize($classes);
            $years = $normalize($years);
            $sections = $normalize($sections);


            $classes = array_values(array_filter(array_map('trim', $classes), fn($v) => $v !== ''));
            $years = array_values(array_filter(array_map('trim', $years), fn($v) => $v !== ''));
            $sections = array_values(array_filter(array_map('trim', $sections), fn($v) => $v !== ''));


            if (count($classes) === 1 && count($years) === 1 && count($sections) === 1) {
                return (
                    $years[0] === $academicYear &&
                    $classes[0] === $className &&
                    $sections[0] === $section
                );
            }

            $max = min(count($classes), count($years), count($sections));
            for ($i = 0; $i < $max; $i++) {
                if (
                    $years[$i] === $academicYear &&
                    $classes[$i] === $className &&
                    $sections[$i] === $section
                ) {
                    $student->matched_index = $i;
                    return true;
                }
            }

            return false;
        })
            ->map(function ($student) {
                $data = $student->toArray();

                $i = $student->matched_index ?? null;

                $normalize = function ($value) {
                    if (is_array($value))
                        return array_map('strval', $value);
                    if (is_string($value)) {
                        $decoded = json_decode($value, true);
                        if (is_array($decoded))
                            return array_map('strval', $decoded);
                        return [trim($value)];
                    }
                    if (is_numeric($value))
                        return [strval($value)];
                    return [];
                };

                $years = $normalize($student->academicYear);
                $classes = $normalize($student->currentClass);
                $sections = $normalize($student->section);

                if ($i !== null) {
                    $data['academicYear'] = $years[$i] ?? null;
                    $data['currentClass'] = $classes[$i] ?? null;
                    $data['section'] = $sections[$i] ?? null;
                } else {
                    $data['academicYear'] = end($years);
                    $data['currentClass'] = end($classes);
                    $data['section'] = end($sections);
                }


                $details = DB::table('student_additional_details')->where('student_id', $student->id)->first();

                $data['father_name'] = $details->fatherName ?? null;
                $data['mother_name'] = $details->motherName ?? null;
                $data['guardian_name'] = $details->guardianName ?? null;
                $data['father_phone'] = $details->FatherContact ?? null;
                $data['mother_phone'] = $details->MotherContact ?? null;
                $data['guardian_phone'] = $details->guardianContact ?? null;

                return [
                    'class_name' => $data['currentClass'],
                    'section' => $data['section'],
                    'admission_no' => $data['student_id'],
                    'student_name' => trim(($data['first_name'] ?? '') . ' ' . ($data['last_name'] ?? '')),
                    'mobile' => $data['phone'] ?? null,
                    'guardian_name' => $data['guardian_name'],
                    'guardian_phone' => $data['guardian_phone'],
                    'father_name' => $data['father_name'],
                    'father_phone' => $data['father_phone'],
                    'mother_name' => $data['mother_name'],
                    'mother_phone' => $data['mother_phone'],
                ];
            })
            ->values();

        return response()->json($students);
    }


    public function searchStudents(Request $request)
    {

        $filters = $request->only(['academicYear', 'class', 'section', 'category', 'gender', 'rte']);


        $students = \App\Models\add_student::all();

        $targetYear = $filters['academicYear'] ?? null;
        $targetClass = $filters['class'] ?? null;
        $targetSection = $filters['section'] ?? null;


        if (!empty($targetYear) || !empty($targetClass) || !empty($targetSection)) {

            $students = $students->filter(function ($student) use ($targetYear, $targetClass, $targetSection) {


                $years = $this->normalizeStudentHistoryValue($student->academicYear);
                $classes = $this->normalizeStudentHistoryValue($student->currentClass);
                $sections = $this->normalizeStudentHistoryValue($student->section);


                $classes = array_values(array_filter(array_map('trim', $classes), fn($v) => $v !== ''));
                $years = array_values(array_filter(array_map('trim', $years), fn($v) => $v !== ''));
                $sections = array_values(array_filter(array_map('trim', $sections), fn($v) => $v !== ''));

                $max = min(count($classes), count($years), count($sections));

                for ($i = 0; $i < $max; $i++) {
                    $yearMatch = empty($targetYear) || ($years[$i] === $targetYear);
                    $classMatch = empty($targetClass) || ($classes[$i] === $targetClass);
                    $sectionMatch = empty($targetSection) || ($sections[$i] === $targetSection);

                    if ($yearMatch && $classMatch && $sectionMatch) {
                        $student->matched_index = $i;
                        return true;
                    }
                }
                return false;
            });
        }


        $students = $students->map(function ($student) use ($filters) {
            $data = $student->toArray();
            $i = $student->matched_index ?? null;


            if ($i !== null) {
                $years = $this->normalizeStudentHistoryValue($student->academicYear);
                $classes = $this->normalizeStudentHistoryValue($student->currentClass);
                $sections = $this->normalizeStudentHistoryValue($student->section);

                $data['academicYear'] = $years[$i] ?? null;
                $data['currentClass'] = $classes[$i] ?? null;
                $data['section'] = $sections[$i] ?? null;
            } else {

                $data['academicYear'] = end($this->normalizeStudentHistoryValue($student->academicYear)) ?: null;
                $data['currentClass'] = end($this->normalizeStudentHistoryValue($student->currentClass)) ?: null;
                $data['section'] = end($this->normalizeStudentHistoryValue($student->section)) ?: null;
            }


            $additionalDetails = DB::table('student_additional_details')
                ->where('student_id', $student->id)
                ->first();


            $data['Gender'] = $student->Gender ?? null;


            $data['category'] = $additionalDetails->category ?? null;
            $data['fatherName'] = $additionalDetails->fatherName ?? null;
            $data['RTE'] = $student->RTE ?? null;
            $data['admission_no'] = $student->student_id;



            if (!empty($filters['category']) && strtolower($data['category'] ?? '') !== strtolower($filters['category'])) {
                return null;
            }


            if (!empty($filters['gender']) && strtolower($data['Gender'] ?? '') !== strtolower($filters['gender'])) {
                return null;
            }

            if (!empty($filters['rte']) && strtolower($data['RTE'] ?? '') !== strtolower($filters['rte'])) {
                return null;
            }

            return $data;
        })->filter()->values();

        return response()->json([
            'success' => true,
            'data' => $students,
        ]);
    }


    public function getClassAndSection(): JsonResponse
    {
        try {
            $results = DB::table('classes')
                ->select('name', 'section')
                ->distinct()
                ->orderBy('name')
                ->orderBy('section')
                ->get();

            return response()->json($results, 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch class and section metadata',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function promoteStudents(Request $request)
    {
        $fromClass = (int) $request->input('from_class');
        $studentIds = $request->input('student_ids', []);

        if (empty($studentIds)) {
            return response()->json(['message' => 'No students selected'], 400);
        }

        $alreadyPromoted = [];

        foreach ($studentIds as $id) {
            $student = \App\Models\add_student::find($id);
            if (!$student)
                continue;

            // ✅ Safe decode helper
            $decodeSafe = function ($value) {
                if (is_array($value))
                    return $value;
                if (is_string($value) && $value !== '') {
                    $decoded = json_decode($value, true);
                    return is_array($decoded) ? $decoded : [$value];
                }
                return [];
            };

            $currentClasses = $decodeSafe($student->currentClass);
            $sections = $decodeSafe($student->section);
            $academicYears = $decodeSafe($student->academicYear);
            $admissionDates = $decodeSafe($student->admissionDate);
            $discounts = $decodeSafe($student->discount_in_fee);

            $lastClass = (int) end($currentClasses);

            // ✅ Skip if already promoted or not matching fromClass
            if ($lastClass !== $fromClass) {
                $alreadyPromoted[] = $student->first_name . ' ' . $student->last_name;
                continue;
            }

            $nextClass = $lastClass + 1;
            if ($nextClass > 10)
                continue; // stop after class 10

            // ✅ Calculate next academic year in format YYYY-YY (e.g., 2025-26)
            if (!empty($academicYears)) {
                $lastYear = end($academicYears);
                if (strpos($lastYear, '-') !== false) {
                    [$start, $end] = explode('-', $lastYear);
                    $nextStart = (int) $end + ((int) $end < 100 ? 2000 : 0); // handle 2-digit or 4-digit year
                    $nextEndShort = substr((string) ($nextStart + 1), -2);   // get last 2 digits
                    $nextYear = "{$nextStart}-{$nextEndShort}";
                } else {
                    $start = now()->year;
                    $nextYear = "{$start}-" . substr((string) ($start + 1), -2);
                }
            } else {
                $start = now()->year;
                $nextYear = "{$start}-" . substr((string) ($start + 1), -2);
            }

            // ✅ Append new promotion data
            $currentClasses[] = $nextClass;
            $sections[] = end($sections) ?: 'A';
            $academicYears[] = $nextYear;
            $admissionDates[] = now()->format('Y-m-d');
            $discounts[] = 'No Discount';

            // ✅ Store arrays (no double JSON encoding)
            $student->currentClass = $currentClasses;
            $student->section = $sections;
            $student->academicYear = $academicYears;
            $student->admissionDate = $admissionDates;
            $student->discount_in_fee = $discounts;

            $student->save();
        }

        if (!empty($alreadyPromoted)) {
            return response()->json([
                'message' => 'students were already promoted.',
                'skipped_students' => $alreadyPromoted
            ], 200);
        }

        return response()->json(['message' => 'Selected students promoted successfully']);
    }



    // public function promoteStudents(Request $request)
// {
//     $fromClass = (int)$request->input('from_class');
//     $studentIds = $request->input('student_ids', []);

    //     if (empty($studentIds)) {
//         return response()->json(['message' => 'No students selected'], 400);
//     }

    //     $alreadyPromoted = []; 

    //     foreach ($studentIds as $id) {
//         $student = \App\Models\add_student::find($id);
//         if (!$student) continue;

    //         $currentClasses  = $student->currentClass ?? [];
//         $sections        = $student->section ?? [];
//         $academicYears   = $student->academicYear ?? [];
//         $admissionDates  = $student->admissionDate ?? [];
//         $currentClasses  = is_array($currentClasses) ? $currentClasses : (json_decode($currentClasses, true) ?? [$currentClasses]);
//         $sections        = is_array($sections) ? $sections : (json_decode($sections, true) ?? [$sections]);
//         $academicYears   = is_array($academicYears) ? $academicYears : (json_decode($academicYears, true) ?? [$academicYears]);
//         $admissionDates  = is_array($admissionDates) ? $admissionDates : (json_decode($admissionDates, true) ?? [$admissionDates]);
//         $lastClass = (int)end($currentClasses);

    //         if ($lastClass !== $fromClass) {
//             $alreadyPromoted[] = $student->first_name . ' ' . $student->last_name;
//             continue;
//         }
//         $nextClass = $lastClass + 1;
//         if ($nextClass > 10) continue; 

    //         if (!empty($academicYears)) {
//             $lastYear = end($academicYears); 
//             if (strpos($lastYear, '-') !== false) {
//                 [$start, $end] = explode('-', $lastYear);
//                 $nextStart = (int)$end;
//                 $nextEnd = $nextStart + 1;
//                 $nextYear = "{$nextStart}-{$nextEnd}";
//             } else {
//                 $nextYear = now()->year . '-' . (now()->year + 1);
//             }
//         } else {
//             $nextYear = now()->year . '-' . (now()->year + 1);
//         }

    //         $currentClasses[]  = $nextClass;
//         $sections[]        = end($sections) ?: 'A';
//         $academicYears[]   = $nextYear;
//         $admissionDates[]  = now()->format('Y-m-d');

    //         $student->currentClass   = $currentClasses;
//         $student->section        = $sections;
//         $student->academicYear   = $academicYears;
//         $student->admissionDate  = $admissionDates;
//         $student->save();
//     }


    //     if (!empty($alreadyPromoted)) {
//         return response()->json([
//             'message' => 'Some students were already promoted and skipped.',
//             'skipped_students' => $alreadyPromoted
//         ], 200);
//     }

    //     return response()->json(['message' => 'Selected students promoted successfully']);
// }

    // public function promoteStudents(Request $request)
// {
//     $fromClass = (int)$request->input('from_class');
//     $studentIds = $request->input('student_ids', []);

    //     if (empty($studentIds)) {
//         return response()->json(['message' => 'No students selected'], 400);
//     }

    //     foreach ($studentIds as $id) {
//         $student = \App\Models\add_student::find($id);
//         if (!$student) continue;

    //         // Laravel will automatically cast JSON columns into arrays
//         $currentClasses  = $student->currentClass ?? [];
//         $sections        = $student->section ?? [];
//         $academicYears   = $student->academicYear ?? [];
//         $admissionDates  = $student->admissionDate ?? [];

    //         // Make sure arrays are actually arrays (not null or string)
//         $currentClasses  = is_array($currentClasses) ? $currentClasses : [$currentClasses];
//         $sections        = is_array($sections) ? $sections : [$sections];
//         $academicYears   = is_array($academicYears) ? $academicYears : [$academicYears];
//         $admissionDates  = is_array($admissionDates) ? $admissionDates : [$admissionDates];

    //         $lastClass = (int)end($currentClasses);

    //         // Only promote those in selected class
//         if ($lastClass !== $fromClass) continue;

    //         // Calculate next class
//         $nextClass = $lastClass + 1;
//         if ($nextClass > 10) continue; // stop at class 10

    //         //Academic year increment
//         // if (!empty($academicYears)) {
//         //     $lastYear = end($academicYears); // e.g. "2024-2025"
//         //     if (strpos($lastYear, '-') !== false) {
//         //         [$start, $end] = explode('-', $lastYear);
//         //         $nextStart = (int)$end;
//         //         $nextEnd = $nextStart + 1;
//         //         $nextYear = "{$nextStart}-{$nextEnd}";
//         //     } else {
//         //         $nextYear = now()->year . '-' . (now()->year + 1);
//         //     }
//         // } else {
//         //     $nextYear = now()->year . '-' . (now()->year + 1);
//         // }
//         if (!empty($academicYears)) {
//     $lastYear = end($academicYears); // e.g. "2025-26" or "2025-2026"
//     if (strpos($lastYear, '-') !== false) {
//         [$start, $end] = explode('-', $lastYear);

    //         // normalize start and end to numbers
//         $start = strlen($start) === 2 ? '20' . $start : $start;
//         $end   = strlen($end) === 2 ? '20' . $end : $end;

    //         // next year start is the current end
//         $nextStart = (int)$end;
//         $nextEnd   = substr($nextStart + 1, 2); // last 2 digits for YY
//         $nextYear  = "{$nextStart}-{$nextEnd}";
//     } else {
//         $nextYear = now()->year . '-' . substr(now()->year + 1, 2);
//     }
// } else {
//     $nextYear = now()->year . '-' . substr(now()->year + 1, 2);
// }

    //         // Push new data
//         $currentClasses[]  = $nextClass;
//         $sections[]        = end($sections) ?: 'A';
//         $academicYears[]   = $nextYear;
//         $admissionDates[]  = now()->format('Y-m-d');

    //         // Save (no need to json_encode anymore)
//         $student->currentClass   = $currentClasses;
//         $student->section        = $sections;
//         $student->academicYear   = $academicYears;
//         $student->admissionDate  = $admissionDates;
//         $student->save();
//     }

    //     return response()->json(['message' => 'Selected students promoted successfully']);
// }



    // public function getStudentsByClass(Request $request)
// {
//     $class = $request->query('class');
//     if (!$class) {
//         return response()->json(['students' => []]);
//     }

    //     $students = \App\Models\add_student::all()->filter(function ($student) use ($class) {
//         $classes = $student->currentClass ?? [];
//         $classes = is_array($classes) ? $classes : [$classes];
//         return !empty($classes) && end($classes) == $class;
//     })->values();

    //     return response()->json(['students' => $students]);
// }

    public function StudentList()
    {
        $students = DB::table('add_students')->get()->flatMap(function ($student) {

            // Decode safely
            $years = json_decode($student->academicYear, true);
            $classes = json_decode($student->currentClass, true);
            $sections = json_decode($student->section, true);
            $dates = json_decode($student->admissionDate, true);

            // If decode failed → treat as plain string
            if (!is_array($years))
                $years = [$student->academicYear];
            if (!is_array($classes))
                $classes = [$student->currentClass];
            if (!is_array($sections))
                $sections = [$student->section];
            if (!is_array($dates))
                $dates = [$student->admissionDate];

            $clean = function ($value) {
                if (is_array($value)) {
                    $value = $value[0]; // take first index
                }
                // remove [" "] type extra characters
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
                    // 'photo' => $student->photo,
                    'photo_url' => $student->photo
    ? url($student->photo)  // NOT storage/
    : null,
                    'DOB' => $student->DOB,
                ];
            }

            return $records;
        });

        $students = $students->values();

        return response()->json([
            'students' => $students,
            'classes' => $students->pluck('currentClass')->filter()->unique()->values(),
            'academicYears' => $students->pluck('academicYear')->filter()->unique()->values(),
            'sections' => $students->pluck('section')->filter()->unique()->values(),
        ]);
    }


    public function getDistinctAcademicYears()
    {
        $allYears = \App\Models\add_student::pluck('academicYear')
            ->filter()
            ->flatMap(function ($years) {

                $years = is_array($years) ? $years : (json_decode($years, true) ?? []);
                return $years;
            })
            ->filter()
            ->unique()
            ->sort()
            ->values();

        return response()->json(['academicYears' => $allYears]);
    }

    public function getStudentsByClass(Request $request)
    {
        $class = (string) $request->query('class', '');
        $academicYear = (string) $request->query('academicYear', '');

        if ($class === '' || $academicYear === '') {
            return response()->json(['students' => []]);
        }

        $students = \App\Models\add_student::all()->filter(function ($student) use ($class, $academicYear) {
            $classes = $student->currentClass ?? [];
            $years = $student->academicYear ?? [];

            // Normalize safely
            $normalize = function ($value) {
                if (is_array($value))
                    return array_map('strval', $value);
                if (is_string($value)) {
                    $decoded = json_decode($value, true);
                    if (is_array($decoded))
                        return array_map('strval', $decoded);
                    return [trim($value)];
                }
                if (is_numeric($value))
                    return [strval($value)];
                return [];
            };

            $classes = $normalize($classes);
            $years = $normalize($years);


            $classes = array_values(array_filter(array_map('trim', $classes), fn($v) => $v !== ''));
            $years = array_values(array_filter(array_map('trim', $years), fn($v) => $v !== ''));

            if (count($classes) === 1 && count($years) === 1) {
                return $years[0] === $academicYear && $classes[0] === $class;
            }

            $max = min(count($classes), count($years));
            for ($i = 0; $i < $max; $i++) {
                if ($years[$i] === $academicYear && $classes[$i] === $class) {
                    $student->matched_index = $i;
                    return true;
                }
            }
            return false;
        })
            ->map(function ($student) {
                $data = $student->toArray();

                $i = $student->matched_index ?? null;

                $normalize = function ($value) {
                    if (is_array($value))
                        return array_map('strval', $value);
                    if (is_string($value)) {
                        $decoded = json_decode($value, true);
                        if (is_array($decoded))
                            return array_map('strval', $decoded);
                        return [trim($value)];
                    }
                    if (is_numeric($value))
                        return [strval($value)];
                    return [];
                };

                $years = $normalize($student->academicYear);
                $classes = $normalize($student->currentClass);

                if ($i !== null) {
                    $data['academicYear'] = $years[$i] ?? null;
                    $data['currentClass'] = $classes[$i] ?? null;
                } else {
                    $data['academicYear'] = end($years);
                    $data['currentClass'] = end($classes);
                }

                return $data;
            })
            ->values();

        return response()->json(['students' => $students]);
    }



    public function getPromotedStudents(Request $request)
    {
        $studentIds = $request->input('student_ids', []);

        if (empty($studentIds)) {
            return response()->json(['message' => 'No students selected'], 400);
        }

        $students = add_student::whereIn('id', $studentIds)->get();

        foreach ($students as $student) {
            $student->update([
                'class' => $student->class + 1,
                'acedemic_year' => '2025-26',
                'created_by' => 'System',
            ]);
        }

        return response()->json(['message' => 'Students promoted successfully!']);
    }


    private function getCurrentAcademicYear()
    {
        $year = date('Y');
        $month = date('m');

        // If June or later → academic year starts this year
        if ($month >= 6) {
            $start = $year;
            $end = $year + 1;
        }
        // If before June → academic year started last year
        else {
            $start = $year - 1;
            $end = $year;
        }

        return $start . '-' . $end;
    }

    private function toArraySafe($value)
    {
        if (empty($value))
            return [];

        if (is_array($value))
            return $value;

        $decoded = json_decode($value, true);

        return is_array($decoded) ? $decoded : [];
    }

    //     public function index()
// {
//     $students = DB::table('add_students')
//         ->leftJoin(
//             'student_additional_details',
//             'add_students.id',                               // match with primary id
//             '=',
//             'student_additional_details.student_id'          // additional table student_id
//         )
//         ->select(
//             // ⚡ Keep all existing columns exactly same
//             'add_students.student_id',
//             'add_students.first_name',
//             'add_students.middle_name',
//             'add_students.last_name',
//             'add_students.currentClass',
//             'add_students.section',
//             'add_students.academicYear',
//             'add_students.DOB',
//             'add_students.phone',
//             'add_students.photo',

    //             // ⚡ Add additional details (same column names, not changing anything)
//             'student_additional_details.fatherName',
//             'student_additional_details.motherName',
//             'student_additional_details.FatherContact',
//             'student_additional_details.address',
//             'student_additional_details.city',
//             'student_additional_details.state'
//         )
//         ->get();

    //     return response()->json($students);
// }

    public function index()
    {
        // Helper to format photo path
        $formatPhoto = function ($photo) {
            if (!$photo || trim($photo) === '') {
                return asset('students/default_student.avif');   // default image
            }

            $fileName = basename($photo);   // remove ../uploads/students/
            return asset("students/$fileName");
        };

        $students = DB::table('add_students')
            ->leftJoin(
                'student_additional_details',
                'add_students.id',
                '=',
                'student_additional_details.student_id'
            )
            ->select(
                'add_students.student_id',
                'add_students.first_name',
                'add_students.middle_name',
                'add_students.last_name',
                'add_students.currentClass',
                'add_students.section',
                'add_students.academicYear',
                'add_students.DOB',
                'add_students.phone',
                'add_students.photo',
                'student_additional_details.fatherName',
                'student_additional_details.motherName',
                'student_additional_details.FatherContact',
                'student_additional_details.address',
                'student_additional_details.city',
                'student_additional_details.state'
            )
            ->get();

        // 🔥 Apply photo formatter + decode JSON
        $students = $students->map(function ($s) use ($formatPhoto) {

            $s->photo = $formatPhoto($s->photo);  // ⭐ FIX: important

            $s->academicYear = json_decode($s->academicYear, true) ?? [];
            $s->currentClass = json_decode($s->currentClass, true) ?? [];
            $s->section = json_decode($s->section, true) ?? [];

            return $s;
        });

        return response()->json($students);
    }


    public function showByStudentID($student_id, $year)
    {
        // 🖼️ Same photo formatting helper used in index()
        $formatPhoto = function ($photo) {
            if (!$photo || trim($photo) === '') {
                return asset('students/default_student.avif');   // default image
            }

            $fileName = basename($photo);
            return asset("students/$fileName");
        };

        $student = DB::table('add_students')
            ->leftJoin(
                'student_additional_details',
                'add_students.id',
                '=',
                'student_additional_details.student_id'
            )
            ->select(
                'add_students.student_id',
                'add_students.first_name',
                'add_students.last_name',
                'add_students.currentClass',
                'add_students.section',
                'add_students.academicYear',
                'add_students.Gender',
                'add_students.DOB',
                'add_students.email',
                'add_students.phone',
                'student_additional_details.Nationality',
                'student_additional_details.Blood_group',
                'student_additional_details.religion',
                'student_additional_details.category',
                'student_additional_details.fatherName',
                'student_additional_details.motherName',
                'student_additional_details.parentEmail',
                'student_additional_details.address',
                'student_additional_details.city',
                'student_additional_details.state',
                'add_students.photo'
            )
            ->where('add_students.student_id', $student_id)
            ->first();

        if (!$student) {
            return response()->json(["message" => "Student not found"], 404);
        }

        // 📌 Format the photo URL
        $student->photo = $formatPhoto($student->photo);

        // 🧮 Convert fields that contain arrays
        $years = json_decode($student->academicYear);
        $classes = json_decode($student->currentClass);
        $sections = json_decode($student->section);

        $index = array_search($year, $years);

        if ($index === false) {
            return response()->json(["message" => "Year not found"], 404);
        }

        // 📝 Set values for selected academic year
        $student->academicYear = $years[$index];
        $student->currentClass = $classes[$index] ?? null;
        $student->section = $sections[$index] ?? null;

        return response()->json($student);
    }


    public function additionalDetails()
    {
        $details = DB::table('student_additional_details')
            ->select(
                'student_id',
                'fatherName',
                'motherName',
                'FatherContact',
                'address',
                'city',
                'state'
            )
            ->get();

        return response()->json($details);
    }

    // public function showByStudentID($student_id, $year)
// {
//     $student = DB::table('add_students')
//         ->leftJoin(
//             'student_additional_details',
//             'add_students.id',
//             '=',
//             'student_additional_details.student_id'
//         )
//         ->select(
//             'add_students.student_id',
//             'add_students.first_name',
//             'add_students.last_name',
//             'add_students.currentClass',
//             'add_students.section',
//             'add_students.academicYear',
//             'add_students.Gender',
//             'add_students.DOB',
//             'add_students.email',
//             'add_students.phone',
//             'student_additional_details.Nationality',
//             'student_additional_details.Blood_group',
//             'student_additional_details.religion',
//             'student_additional_details.category',
//             'student_additional_details.fatherName',
//             'student_additional_details.motherName',
//             'student_additional_details.parentEmail',
//             'student_additional_details.address',
//             'student_additional_details.city',
//             'student_additional_details.state'
//         )
//         ->where('add_students.student_id', $student_id)
//         ->first();

    //     if (!$student) {
//         return response()->json(["message" => "Student not found"], 404);
//     }

    //     // Convert JSON strings into arrays
//     $years    = json_decode($student->academicYear);
//     $classes  = json_decode($student->currentClass);
//     $sections = json_decode($student->section);

    //     // Find index of requested year
//     $index = array_search($year, $years);

    //     if ($index === false) {
//         return response()->json(["message" => "Year not found"], 404);
//     }

    //     // Replace arrays with only matched values
//     $student->academicYear = $years[$index];
//     $student->currentClass = $classes[$index] ?? null;
//     $student->section      = $sections[$index] ?? null;

    //     return response()->json($student);
// }

public function getDocuments($student_id)
{
    $details = DB::table('student_additional_details')
        ->where('student_id', $student_id)
        ->first();

    if (!$details || !$details->documents) {
        return response()->json([
            "documents" => []
        ]);
    }

    // First decode (because DB stores JSON as a string)
    $level1 = json_decode($details->documents, true);

    // If level1 is still a string → decode again
    if (is_string($level1)) {
        $documents = json_decode($level1, true);
    } else {
        $documents = $level1;
    }

    return response()->json([
        "documents" => $documents
    ]);
}

public function getStudentAttendance($id)
{
    // 1. Fetch student (support both numeric id and student_id)
    if (is_numeric($id)) {
        $student = DB::table('add_students')->where('id', $id)->first();
    } else {
        $student = DB::table('add_students')->where('student_id', $id)->first();
    }

    if (!$student) {
        return response()->json(['error' => 'Student not found'], 404);
    }

    $student_id = $student->student_id;

    // ===== Step 2: Academic Year filter =====
    $academicYear = request()->query('year'); // e.g. "2025-26"

    $years    = json_decode($student->academicYear, true);
    $classes  = json_decode($student->currentClass, true);
    $sections = json_decode($student->section, true);

    // defensive
    if (!is_array($years) || !is_array($classes) || !is_array($sections)) {
        return response()->json([
            'overall_present'    => 0,
            'overall_absent'     => 0,
            'overall_percentage' => 0,
            'month_present'      => 0,
            'month_absent'       => 0,
            'month_percentage'   => 0,
        ]);
    }

    $index = array_search($academicYear, $years);

    if ($index === false || !isset($classes[$index]) || !isset($sections[$index])) {
        return response()->json([
            'overall_present'    => 0,
            'overall_absent'     => 0,
            'overall_percentage' => 0,
            'month_present'      => 0,
            'month_absent'       => 0,
            'month_percentage'   => 0,
        ]);
    }

    // IMPORTANT: here we use CLASS NAME + SECTION (not class_id)
    $className = (string) $classes[$index];  // e.g. "6"
    $section   = (string) $sections[$index]; // e.g. "A" or "B"

    // ===== Step 3: Academic year date range =====
    // "2025-26"  => from 2025-06-01 to 2026-05-31
    [$startYear, $endYearShort] = explode('-', $academicYear);
    $startYear = (int) $startYear;
    $endYear   = (int) ('20' . $endYearShort); // "26" -> 2026

    $yearStart = $startYear . "-06-01";
    $yearEnd   = $endYear   . "-05-31";

    // ===== Step 4: Find ALL attendance submission dates in academic year =====
    $yearDates = DB::table('attendance_submissions')
        ->where('class_name', $className)   // <--- KEY CHANGE
        ->where('section', $section)
        ->whereBetween('submitted_date', [$yearStart, $yearEnd])
        ->pluck('submitted_date')
        ->toArray();

    // ===== Step 5: Find current-month attendance dates =====
    $now         = now();
    $currentMonth = $now->format('m');
    $currentYear  = $now->format('Y');

    $monthDates = DB::table('attendance_submissions')
        ->where('class_name', $className)   // <--- SAME
        ->where('section', $section)
        ->whereMonth('submitted_date', $currentMonth)
        ->whereYear('submitted_date', $currentYear)
        ->whereBetween('submitted_date', [$yearStart, $yearEnd])
        ->pluck('submitted_date')
        ->toArray();

    // ===== Step 6: Fetch student's absence record =====
    $att = DB::table('attendance_absences')
        ->where('student_id', $student_id)
        ->first();

    // Helper: Check ABSENT (0) for given date
    $checkAbsent = function ($date) use ($att) {
        // If no absence record at all → never absent
        if (!$att) return false;

        $monthKey  = strtolower(date('M', strtotime($date))); // "Nov" -> "nov"
        $shortDate = date('d-m-Y', strtotime($date));         // "17-11-2025"

        if (!property_exists($att, $monthKey) || empty($att->$monthKey)) {
            return false;
        }

        $entries = json_decode($att->$monthKey, true) ?: [];

        foreach ($entries as $entry) {
            // Only ABSENT stored as "DATE=0"
            if (str_contains($entry, $shortDate) && str_contains($entry, '=0')) {
                return true; // ABSENT
            }
        }

        return false; // PRESENT
    };

    // ===== Step 7: Calculate FULL YEAR attendance =====
    $overall_present = 0;
    $overall_absent  = 0;

    foreach ($yearDates as $date) {
        if ($checkAbsent($date)) {
            $overall_absent++;
        } else {
            $overall_present++;
        }
    }

    $overall_total = $overall_present + $overall_absent;
    $overall_percentage =
        $overall_total > 0 ? round(($overall_present / $overall_total) * 100, 2) : 0;

    // ===== Step 8: Calculate MONTH attendance =====
    $month_present = 0;
    $month_absent  = 0;

    foreach ($monthDates as $date) {
        if ($checkAbsent($date)) {
            $month_absent++;
        } else {
            $month_present++;
        }
    }

    $month_total = $month_present + $month_absent;
    $month_percentage =
        $month_total > 0 ? round(($month_present / $month_total) * 100, 2) : 0;

    // ===== Step 9: Return both results =====
    return response()->json([
        'overall_present'    => $overall_present,
        'overall_absent'     => $overall_absent,
        'overall_percentage' => $overall_percentage,

        'month_present'      => $month_present,
        'month_absent'       => $month_absent,
        'month_percentage'   => $month_percentage,
    ]);
}

// public function getStudentAttendance($id)
// {
//     // 1. Fetch student
//     $student = DB::table('add_students')->where('id', $id)->first();
//     if (!$student) return response()->json(['error' => 'Student not found'], 404);

//     $student_id = $student->student_id;

//     // ===== Step 2: Academic Year filter =====
//     $academicYear = request()->query('year');

//     $years    = json_decode($student->academicYear, true);
//     $classes  = json_decode($student->currentClass, true);
//     $sections = json_decode($student->section, true);

//     $index = array_search($academicYear, $years);

//     if ($index === false) {
//         return response()->json([
//             'overall_present' => 0,
//             'overall_absent' => 0,
//             'overall_percentage' => 0,
//             'month_present' => 0,
//             'month_absent' => 0,
//             'month_percentage' => 0
//         ]);
//     }

//     // ✅ Correct: class_name must be used (NOT class_id)
//     $class_name = $classes[$index]; 
//     $section    = $sections[$index];

//     // ===== Step 3: Academic year date range =====
//     [$startYear, $endYear] = explode('-', $academicYear);
//     $yearStart = $startYear . "-06-01";
//     $yearEnd   = "20$endYear" . "-05-31";

//     // ===== Step 4: Fetch ALL attendance submitted dates =====
//     $yearDates = DB::table('attendance_submissions')
//         ->where('class_name', $class_name)   // ✔ FIXED
//         ->where('section', $section)         // ✔ FIXED
//         ->whereBetween('submitted_date', [$yearStart, $yearEnd])
//         ->pluck('submitted_date')
//         ->toArray();

//     // ===== Step 5: Fetch MONTH dates =====
//     $currentMonth = now()->format('m');
//     $currentYear  = now()->format('Y');

//     $monthDates = DB::table('attendance_submissions')
//         ->where('class_name', $class_name)   // ✔ FIXED
//         ->where('section', $section)         // ✔ FIXED
//         ->whereMonth('submitted_date', $currentMonth)
//         ->whereYear('submitted_date', $currentYear)
//         ->whereBetween('submitted_date', [$yearStart, $yearEnd])
//         ->pluck('submitted_date')
//         ->toArray();

//     // ===== Step 6: Student absence record =====
//     $att = DB::table('attendance_absences')
//         ->where('student_id', $student_id)
//         ->where('class_id', $student->class_id) // optional
//         ->first();

//     $checkAbsent = function($date) use ($att) {
//         if (!$att) return false;
//         $monthKey = strtolower(date('M', strtotime($date)));
//         $shortDate = date('d-m-Y', strtotime($date));

//         $entries = json_decode($att->$monthKey, true) ?? [];

//         foreach ($entries as $entry) {
//             if (str_contains($entry, $shortDate) && str_contains($entry, '=0')) {
//                 return true;
//             }
//         }
//         return false;
//     };

//     // ===== Year =====
//     $overall_present = 0;
//     $overall_absent  = 0;

//     foreach ($yearDates as $d) {
//         if ($checkAbsent($d)) $overall_absent++;
//         else $overall_present++;
//     }

//     $overall_total = $overall_present + $overall_absent;
//     $overall_percentage = $overall_total > 0 ?
//         round(($overall_present / $overall_total) * 100, 2) : 0;

//     // ===== Month =====
//     $month_present = 0;
//     $month_absent  = 0;

//     foreach ($monthDates as $d) {
//         if ($checkAbsent($d)) $month_absent++;
//         else $month_present++;
//     }

//     $month_total = $month_present + $month_absent;
//     $month_percentage = $month_total > 0 ?
//         round(($month_present / $month_total) * 100, 2) : 0;

//     return response()->json([
//         'overall_present'     => $overall_present,
//         'overall_absent'      => $overall_absent,
//         'overall_percentage'  => $overall_percentage,
//         'month_present'       => $month_present,
//         'month_absent'        => $month_absent,
//         'month_percentage'    => $month_percentage
//     ]);
// }


public function getProfile(Request $request, $id)
{
    // 1) Fetch student base data
    $student = DB::table('add_students')
        ->leftJoin('student_additional_details', 'add_students.id', '=', 'student_additional_details.student_id')
        ->select(
            'add_students.student_id',
            'add_students.first_name',
            'add_students.last_name',
            'add_students.currentClass',
            'add_students.section',
            'add_students.academicYear',
            'add_students.Gender',
            'add_students.DOB',
            'add_students.email',
            'add_students.phone',
            'add_students.photo',
            'student_additional_details.Nationality',
            'student_additional_details.Blood_group',
            'student_additional_details.religion',
            'student_additional_details.category',
            'student_additional_details.fatherName',
            'student_additional_details.motherName',
            'student_additional_details.parentEmail',
            'student_additional_details.address',
            'student_additional_details.city',
            'student_additional_details.state'
        )
        ->where('add_students.id', $id)
        ->first();

    if (!$student) {
        return response()->json(["message" => "Student not found"], 404);
    }

    // 2) Decode JSON values
    $years    = json_decode($student->academicYear, true) ?? [];
    $classes  = json_decode($student->currentClass, true) ?? [];
    $sections = json_decode($student->section, true) ?? [];

    // Ensure arrays
    $years    = is_array($years) ? $years : [$years];
    $classes  = is_array($classes) ? $classes : [$classes];
    $sections = is_array($sections) ? $sections : [$sections];

    // 3) Get requested year from FE
    $requestedYear = $request->query('year');

    // 4) Find correct index
    $index = array_search($requestedYear, $years);

    if ($index === false) {
        $index = 0; // fallback to first year
    }

    // 5) Add matched values to returned object
    $student->matchedYear    = $years[$index] ?? null;
    $student->matchedClass   = $classes[$index] ?? null;
    $student->matchedSection = $sections[$index] ?? null;

    // 6) Return formatted profile
    return response()->json($student);
}

    // public function promoteStudents(Request $request)
// {
//     $fromClass = (int)$request->input('from_class');
//     $studentIds = $request->input('student_ids', []);

    //     if (empty($studentIds)) {
//         return response()->json(['message' => 'No students selected'], 400);
//     }

    //     $alreadyPromoted = []; 

    //     foreach ($studentIds as $id) {
//         $student = \App\Models\add_student::find($id);
//         if (!$student) continue;

    //         $currentClasses  = $student->currentClass ?? [];
//         $sections        = $student->section ?? [];
//         $academicYears   = $student->academicYear ?? [];
//         $admissionDates  = $student->admissionDate ?? [];
//         $currentClasses  = is_array($currentClasses) ? $currentClasses : (json_decode($currentClasses, true) ?? [$currentClasses]);
//         $sections        = is_array($sections) ? $sections : (json_decode($sections, true) ?? [$sections]);
//         $academicYears   = is_array($academicYears) ? $academicYears : (json_decode($academicYears, true) ?? [$academicYears]);
//         $admissionDates  = is_array($admissionDates) ? $admissionDates : (json_decode($admissionDates, true) ?? [$admissionDates]);
//         $lastClass = (int)end($currentClasses);

    //         if ($lastClass !== $fromClass) {
//             $alreadyPromoted[] = $student->first_name . ' ' . $student->last_name;
//             continue;
//         }
//         $nextClass = $lastClass + 1;
//         if ($nextClass > 10) continue; 

    //         if (!empty($academicYears)) {
//             $lastYear = end($academicYears); 
//             if (strpos($lastYear, '-') !== false) {
//                 [$start, $end] = explode('-', $lastYear);
//                 $nextStart = (int)$end;
//                 $nextEnd = $nextStart + 1;
//                 $nextYear = "{$nextStart}-{$nextEnd}";
//             } else {
//                 $nextYear = now()->year . '-' . (now()->year + 1);
//             }
//         } else {
//             $nextYear = now()->year . '-' . (now()->year + 1);
//         }

    //         $currentClasses[]  = $nextClass;
//         $sections[]        = end($sections) ?: 'A';
//         $academicYears[]   = $nextYear;
//         $admissionDates[]  = now()->format('Y-m-d');

    //         $student->currentClass   = $currentClasses;
//         $student->section        = $sections;
//         $student->academicYear   = $academicYears;
//         $student->admissionDate  = $admissionDates;
//         $student->save();
//     }


    //     if (!empty($alreadyPromoted)) {
//         return response()->json([
//             'message' => 'Some students were already promoted and skipped.',
//             'skipped_students' => $alreadyPromoted
//         ], 200);
//     }

    //     return response()->json(['message' => 'Selected students promoted successfully']);
// }

    // public function getStudentsByClass(Request $request)
// {
//     $classNumber = (int) $request->input('class_number'); // cast to int

    //     if (!$classNumber) {
//         return response()->json(['message' => 'Class number is required'], 400);
//     }

    //    if ($classNumber === 1) {
//     // Fetch students directly from add_students table
//     $students = add_student::where('currentClass', $classNumber)
//         ->select([
//             'id',
//             'student_id',
//             'role',
//             'first_name',
//             'middle_name',
//             'last_name',
//             'DOB',
//             'Gender',
//             'discount_in_fee',
//             'photo',
//             'phone',
//             'email',
//             'admissionDate',
//             'academicYear',
//             'currentClass as class',
//             'section',
//             'RTE',
//             'RTE_no'
//         ])
//         ->orderBy('id')
//         ->get();
// }


    //     if ($classNumber === 2) {
//         // Fetch students from add_students joined with class2 table
//         $students = add_student::join('class2', 'add_students.student_id', '=', 'class2.student_id') // join on student_id
//             ->select([
//                 'add_students.*',  
//                 'class2.student_id as class2_student_id',
//                 'class2.name as class2_name',
//                 'class2.class as class',
//                 'class2.section as section',
//                 'class2.fees_details as fees',
//                 'class2.academic_year as class2_acedemic_year',
//                 'class2.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();

    //     } elseif ($classNumber == 3) {
//          $students = add_student::join('class3', 'add_students.student_id', '=', 'class3.student_id')
//             ->select([
//                 'add_students.*',
//                 'class3.student_id as class3_student_id',
//                 'class3.name as class3_name',
//                 'class3.class as class',
//                 'class3.section as section',
//                 'class3.fees_details as fees',
//                 'class3.academic_year as class3_acedemic_year',
//                 'class3.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//      elseif ($classNumber == 4) {
//         $students = add_student::join('class4', 'add_students.student_id', '=', 'class4.student_id')
//             ->select([
//                 'add_students.*',
//                 'class4.student_id as class4_student_id',
//                 'class4.name as class4_name',
//                 'class4.class as class',
//                 'class4.section as class4_section',
//                 'class4.fees_details as fees',
//                 'class4.academic_year as class4_acedemic_year',
//                 'class4.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//     elseif ($classNumber == 5) {
//         $students = add_student::join('class5', 'add_students.student_id', '=', 'class5.student_id')
//             ->select([
//                 'add_students.*',
//                 'class5.student_id as class5_student_id',
//                 'class5.name as class5_name',
//                 'class5.class as class',
//                 'class5.section as class5_section',
//                 'class5.fees_details as fees',
//                 'class5.academic_year as class5_acedemic_year',
//                 'class5.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//     elseif ($classNumber == 6) {
//         $students = add_student::join('class6', 'add_students.student_id', '=', 'class6.student_id')
//             ->select([
//                 'add_students.*',
//                 'class6.student_id as class6_student_id',
//                 'class6.name as class6_name',
//                 'class6.class as class',
//                 'class6.section as class6_section',
//                 'class6.fees_details as fees',
//                 'class6.academic_year as class6_acedemic_year',
//                 'class6.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//     elseif ($classNumber == 7) {
//         $students = add_student::join('class7', 'add_students.student_id', '=', 'class7.student_id')
//             ->select([
//                 'add_students.*',
//                 'class7.student_id as class7_student_id',
//                 'class7.name as class7_name',
//                 'class7.class as class',
//                 'class7.section as class7_section',
//                 'class7.fees_details as fees',
//                 'class7.academic_year as class7_acedemic_year',
//                 'class7.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//     elseif ($classNumber == 8) {
//         $students = add_student::join('class8', 'add_students.student_id', '=', 'class8.student_id')
//             ->select([
//                 'add_students.*',
//                 'class8.student_id as class8_student_id',
//                 'class8.name as class8_name',
//                 'class8.class as class',
//                 'class8.section as class8_section',
//                 'class8.fees_details as fees',
//                 'class8.academic_year as class8_acedemic_year',
//                 'class8.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//     elseif ($classNumber == 9) {
//         $students = add_student::join('class9', 'add_students.student_id', '=', 'class9.student_id')
//             ->select([
//                 'add_students.*',
//                 'class9.student_id as class9_student_id',
//                 'class9.name as class9_name',
//                 'class9.class as class',
//                 'class9.section as class9_section',
//                 'class9.fees_details as fees',
//                 'class9.academic_year as class9_acedemic_year',
//                 'class9.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     } 
//     elseif ($classNumber == 10) {
//         $students = add_student::join('class10', 'add_students.student_id', '=', 'class10.student_id')
//             ->select([
//                 'add_students.*',
//                 'class10.student_id as class10_student_id',
//                 'class10.name as class10_name',
//                 'class10.class as class',
//                 'class10.section as class10_section',
//                 'class10.fees_details as fees',
//                 'class10.academic_year as class10_acedemic_year',
//                 'class10.discount_details as discount'
//             ])
//             ->orderBy('add_students.id')
//             ->get();
//     }

    //    return response()->json([
//         'students' => $students  
//     ]
//     );
// }









}