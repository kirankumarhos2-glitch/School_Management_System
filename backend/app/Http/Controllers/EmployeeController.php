<?php

namespace App\Http\Controllers;
use App\Models\employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;


class EmployeeController extends Controller
{
public function AddEmployees(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string',
        'email' => 'required|email|unique:users,email',
        'dob' => 'nullable|date',
        'doj' => 'nullable|date',
        'contact' => 'nullable|string',
        'qualification' => 'nullable|string',
        'gender' => 'nullable|string',
        'experience' => 'nullable|string',
        'address' => 'nullable|string',
        'level_of_education' => 'nullable|string',
        'salary'=>'nullable|string',
        'nationalId'=>'nullable|string',
        'role'=>'required',
        'fatherHusbandName'=>'nullable|string',
        'bloodGroup'=>'nullable|string',
        'documents' => 'nullable|array',
        'documents.*.name' => 'nullable|string',
        'documents.*.file' => 'nullable|file',
    ]);

    $role = $validated['role'];
     DB::beginTransaction();

    try {
        $path = null;


        if ($request->hasFile('picture')) {
        $path = $request->file('picture')->store('employee', 'public');
        $validated['picture'] = $path;
       } else {
         $validated['picture'] = null; 
       }


       
        $validated['picture'] = null;
        if ($request->hasFile('picture') && $request->file('picture')->isValid()) {
                 $photo = $request->file('picture');
                 $photoName = time() . '_' . $photo->getClientOriginalName();
                 $photo->move(public_path('employee'), $photoName);
                 $validated['picture'] = 'employee/' . $photoName;
        }


          $allDocuments = [];
              if ($request->has('documents')) {
               foreach ($request->documents as $doc) {
               if (!empty($doc['file']) && $doc['file']->isValid()) {
            $file = $doc['file'];
            $fileName = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('employee_documents'), $fileName);
            $allDocuments[] = [
                'name' => $doc['name'],
                'file' => 'employee_documents/' . $fileName,
            ];
           }
         }
        }
  
          
        $validated['documents'] = $allDocuments;

        $pattern = DB::table('ids_patterns')->where('userType', 'Employee')->first();
        if (!$pattern) {
            throw new Exception('Employee ID pattern not found.');
        }

        $prefix = $pattern->prefix;
        $length = $pattern->length;

        $lastEmployee = DB::table('employees')
            ->where('employee_id', 'like', "{$prefix}%")
            ->orderBy('employee_id', 'desc')
            ->first();

        $lastIdNum = 0;
        if ($lastEmployee && preg_match('/\d+$/', $lastEmployee->employee_id, $m)) {
            $lastIdNum = (int)$m[0];
        }

        $EmployeeId = $prefix . str_pad($lastIdNum + 1, $length, '0', STR_PAD_LEFT);



       
        $Employee = employee::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'employee_id' => $EmployeeId,
            'employee_role' => $validated['role'],
            'DOB' => $validated['dob'],
            'DOJ' => $validated['doj'],
            'contact' => $validated['contact'],
            'salary' => $validated['salary'],
            'qualification' => $validated['qualification'],
            'gender' => $validated['gender'],
            'experience' => $validated['experience'],
            'address' => $validated['address'],
            // 'level_of_education' => $validated['level_of_education'],
            'nationality' => $validated['nationalId'],
            'role' => $validated['role'],
            'guardian_name' => $validated['fatherHusbandName'] ?? null,
            'Blood_group' => $validated['bloodGroup'],
            'profile'=>$path,
            'documents' => $validated['documents'] ?? null,
        ]);

    
        $defaultPassword = bcrypt('Employee@123');

          if($role == 2 || $role == 5  || $role== 6){

    
           DB::table('users')->insert([
            'name'       => $validated['name'],
            'email'      => $validated['email'],
            'password'   => $defaultPassword,
            'role'  => $validated['role'],
            'created_at' => now(),
            'updated_at' => now(),
           ]);

        }
        DB::commit();

        return response()->json([
            'message' => 'Employee and login created successfully',
            'Employee' => $Employee,
            'login' => [
                'email' => $validated['email'],
                'default_password' => 'Employee@123'
            ]
        ], 201);

    } catch (\Exception $e) {
        DB::rollBack();

        return response()->json([
            'message' => 'Failed to add Employee: ' . $e->getMessage()
        ], 500);
    }
}

    
public function EmployeesList()
{

        $employees = employee::join('roles', 'employees.employee_role', '=', 'roles.role')
        ->where('employee_role', '!=', 2)
        ->orderBy('employee_role', 'desc')
        ->select('employees.*', 'roles.role_name')
        ->get();

 
    $employees->transform(function ($employees) {
        $employees->profile = $employees->profile 
        ? url($employees->profile)
        : null;

 
    if (is_string($employees->documents)) {
        $employees->documents = json_decode($employees->documents, true);
    }

    if (is_array($employees->documents)) {
        $employees->documents = array_map(function ($doc) {
            return [
                'name' => $doc['name'] ?? null,
                'file' => isset($doc['file']) ? url($doc['file']) : null,
            ];
         }, $employees->documents);
    } else {
        $employees->documents = [];
    }

     return $employees;
    });
    return response()->json([
        'Employee' => $employees
    ]);
}


public function TeachersList()
{
    $employees = employee::join('roles', 'employees.employee_role', '=', 'roles.role')
        ->where('employee_role', 2)
        ->orderBy('employees.id', 'desc')
        ->select('employees.*', 'roles.role_name') 
        ->get();

   $employees->transform(function ($employees) {
     $employees->profile = $employees->profile 
        ? url($employees->profile)
        : null;

    // Decode JSON if stored as text
    if (is_string($employees->documents)) {
        $employees->documents = json_decode($employees->documents, true);
    }

    if (is_array($employees->documents)) {
        $employees->documents = array_map(function ($doc) {
            return [
                'name' => $doc['name'] ?? null,
                'file' => isset($doc['file']) ? url($doc['file']) : null,
            ];
        }, $employees->documents);
    } else {
        $employees->documents = [];
    }

    return $employees;
});
    return response()->json([
        'Employee' => $employees
    ]);
}

public function roles()
{
    $roles = DB::table('roles')
        ->select('role as value', 'role_name as label')
        ->whereNotIn('role', [0, 4, 3]) 
        ->get();

    return response()->json($roles);
}



public function EmployeesUpdate(Request $request, $id)
{
    $validated = $request->validate([
        'name'  => 'sometimes|required|string',
        'email' => 'sometimes|required|email',
        'roleId'  => 'sometimes|required|string',
        'dob' => 'nullable|date',
        'DOJ' => 'nullable|date',
        'contact' => 'nullable|string',
        'qualification' => 'nullable|string',
        'gender' => 'nullable|string',
        'experience' => 'nullable|string',
        'address' => 'nullable|string',
        'salary' => 'nullable|string',
        'nationalId' => 'nullable|string',
        'picture' => 'nullable|file|image|max:2048',
        'bloodGroup'=>'nullable|string',
        'fatherHusbandName'=>'nullable|string',
         'documents' => 'nullable|array',
        'documents.*.name' => 'nullable|string',
        'documents.*.file' => 'nullable|file',
    ]);

    try {
        $employee = Employee::findOrFail($id);

     
  
        $validated['picture'] = null;
        if ($request->hasFile('picture') && $request->file('picture')->isValid()) {
                 $photo = $request->file('picture');
                 $photoName = time() . '_' . $photo->getClientOriginalName();
                 $photo->move(public_path('employee'), $photoName);
                 $validated['picture'] = 'employee/' . $photoName;
         }

    // ✅ Merge documents (keep old + add new)
        $existingDocs = is_array($employee->documents)
            ? $employee->documents
            : (json_decode($employee->documents, true) ?? []);

        if ($request->has('documents')) {
            foreach ($request->documents as $doc) {
                $docName = $doc['name'] ?? null;
                $filePath = null;

                // Handle new file uploads
                if (isset($doc['file']) && $doc['file'] instanceof \Illuminate\Http\UploadedFile) {
                    $filePath = 'employee_documents/' . time() . '_' . $doc['file']->getClientOriginalName();
                    $doc['file']->move(public_path('employee_documents'), $filePath);
                }
                // Handle existing file URLs
                elseif (!empty($doc['file_url'])) {
                    $filePath = str_replace(url('/') . "/", "", $doc['file_url']);
                }

                if ($docName && $filePath) {
                    $existingDocs[] = [
                        'name' => $docName,
                        'file' => $filePath,
                        'file_url' => url($filePath),
                    ];
                }
            }
        }

        $validated['documents'] = $existingDocs;


        $employee->update([
            'name' => $validated['name'] ?? $employee->name,
            'email' => $validated['email'] ?? $employee->email,
            'employee_role' => $validated['roleId'] ?? $employee->employee_role,
            'DOB' => $validated['dob'] ?? $employee->DOB,
            'DOJ' => $validated['DOJ'] ?? $employee->DOJ,
            'contact' => $validated['contact'] ?? $employee->contact,
            'salary' => $validated['salary'] ?? $employee->salary,
            'qualification' => $validated['qualification'] ?? $employee->qualification,
            'gender' => $validated['gender'] ?? $employee->gender,
            'experience' => $validated['experience'] ?? $employee->experience,
            'address' => $validated['address'] ?? $employee->address,
            'nationality' => $validated['nationalId'] ?? $employee->nationality,
            'picture' => $validated['picture'] ?? $employee->picture,
            'Blood_group' => $validated['bloodGroup'] ?? $employee->Blood_group,
            'guardian_name' => $validated['fatherHusbandName'] ?? null,
            'documents' => $validated['documents'],
            
        ]);

        return response()->json([
            'message' => 'Employee updated successfully',
            'employee' => $employee,
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Failed to update employee: ' . $e->getMessage(),
        ], 500);
    }
}



public function EmployeesDelete($id) {
    $student = employee::findOrFail($id);
    $student->delete();
    return response()->json(['message' => 'Employee deleted successfully']);
}


public function nextEmployeesId()
{
    $pattern = DB::table('ids_patterns')->where("userType","Employee")->first(); 
    if (!$pattern) {
        return response()->json(['error' => 'No Employee ID pattern found'], 400);
    }

    $prefix = $pattern->prefix;     
    $length = $pattern->length;     

    
    $lastEmployee = employee::where('employee_id', 'like', $prefix . '%')
                    ->orderBy('employee_id', 'desc')
                    ->first();


    if ($lastEmployee) {
        $lastIdNum = intval(substr($lastEmployee->employee_id, strlen($prefix)));
    } else {
        $lastIdNum = 0;
    }

    $nextIdNum = $lastIdNum + 1;

    // Pad with zeros according to length
    $nextIdStr = str_pad($nextIdNum, $length, '0', STR_PAD_LEFT);

    $nextEmployeeId = $prefix . $nextIdStr;

 
    return response()->json([
        'nextEmployeeId' => $nextEmployeeId,
    ]);
}




public function getEmployeeProfile($id)
{
    // 1. Get User from Users table to check Role and Email
    $user = DB::table('users')->where('id', $id)->first();

    if (!$user) {
        return response()->json(['message' => 'User account not found'], 404);
    }

    $userEmail = $user->email;
    $userRole  = $user->role; 

    // 2. Define Role Names
    $roleMap = [
        1 => 'Admin', 
        2 => 'Teacher', 
        4 => 'Parent', 
        5 => 'Librarian', 
        6 => 'Lab Technician', 
        7 => 'Bus Driver'
    ];
    
    $roleName = $roleMap[$userRole] ?? 'Staff';

    // 3. Search ONLY the 'employees' table
    $profileData = DB::table('employees')
                    ->where('email', $userEmail)
                    ->first();

    if (!$profileData) {
        return response()->json(['message' => "Profile not found in employees table"], 404);
    }

    // --- Department Logic ---
    $departmentName = 'General'; // Default

    // If Admin, Teacher, Librarian, or Lab Tech -> Faculty
    if (in_array($userRole, [1, 2, 5, 6])) {
        $departmentName = 'Faculty';
    } 
    // If Driver -> Transportation
    elseif ($userRole == 7) {
        $departmentName = 'Transportation';
    }

    // --- IMAGE LOGIC (The Fix) ---
  $avatarUrl = null;

if (!empty($profileData->profile)) {
    // DB already contains: "employee/xxxx.jpg"
    $avatarUrl = asset('storage/' . $profileData->profile);
}


    // --- Response ---
    $response = [
        'id'            => $profileData->employee_id ?? $profileData->id, 
        'name'          => $profileData->name,
        'role'          => $roleName,
        'email'         => $profileData->email,

        // Use the calculated variable
        'avatar'        => $avatarUrl,
        
        'contact'       => $profileData->contact ?? 'N/A',
        'gender'        => $profileData->gender ?? 'N/A',
        'dob'           => $profileData->DOB ? Carbon::parse($profileData->DOB)->format('Y-m-d') : 'N/A',
        'qualification' => $profileData->qualification ?? 'N/A',
        'dept'          => $departmentName, 
        'experience'    => $profileData->experience ?? 0,
    ];

    return response()->json($response);
}

public function updateEmployeeProfile(Request $request, $id)
{
    
    $user = DB::table('users')->where('id', $id)->first();
    
    if (!$user) {
        return response()->json(['message' => 'User not found'], 404);
    }

    $email = $user->email;

    $table = 'employees'; 

    $updated = DB::table($table)
        ->where('email', $email)
        ->update([
            'contact'       => $request->input('contact'),
            'qualification' => $request->input('qualification'),
            'gender'        => $request->input('gender'),
            'DOB'           => $request->input('dob'),
        ]);

    if ($updated) {
        return response()->json(['message' => 'Employee profile updated successfully']);
    } else {
        return response()->json(['message' => 'No changes made or Employee not found'], 404);
    }
}







    
}
