<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Register;
use App\Models\add_student;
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


class AuthController extends Controller
{
   
public function register(Request $request){

        $apiKey = $request->header('X-API-KEY');
        $screat_key='h5VGas02juPANW6zj5FLRskWbuIdp3nP4L7BkTWtCuU=';
        if (!$apiKey || $apiKey !== $screat_key) {
            return response()->json([
                'error' => 'Missing API key.',
                
            ], 401);
        }

        $request->validate([
            'name' =>'required',
            'email' => 'required|email',
            'password' => 'required|min:6',
            'address' => 'required',
            'gender' => 'required',
            'role'=>'required',
        ]);

              $data=[
                'name'=>$request->name,
                'email'=>$request->email,
               'password' => bcrypt($request->password),
                'gender'=>$request->gender,
                'address'=>$request->address,
                 'role' => $request->role, 
               ];
        
         $user = User::create($data);

        if (!$user) {
            return response()->json(['error' => 'failed to add data'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'message' => 'data add successfully',
            'token' => $token,
       
        ]);

    }

 public function show($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found.'], 404);
        }

        return response()->json($user);
    }

  
public function update(Request $request, $id)
{
    $user = User::find($id);

    if (!$user) {
        return response()->json(['message' => 'User not found.'], 404);
    }

    
    $validated = $request->validate([
        'name' => 'sometimes|string|max:255',
        'email' => 'sometimes|email',
        'password' => 'sometimes|min:6',
        'gender' => 'sometimes|string',
        'address' => 'sometimes|string',
        'role' => 'sometimes|int',
    ]);


    
    if (isset($validated['password'])) {

        $validated['password'] = bcrypt($validated['password']);
    }

    $user->update($validated);

    return response()->json([
        'message' => 'User updated successfully.',
        'user' => $user,
    ]);
}


   
    public function destroy($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found.'], 404);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully.']);
    }





  public function login(Request $request)
    {
        //  Validate input
        $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        //  Find user
        $user = User::where('email', $request->email)->first();

    //    print_r($user);

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'mfa_required' => false,
                'message' => 'Invalid credentials',
            ], 401);
        }

        
        // $currentIp = $this->getClientIp($request);

       
        // if (!$user->ip_address || $user->ip_address !== $currentIp) {
        //     $otp = rand(100000, 999999);

        
        //     EmailOtp::create([
        //         'user_id' => $user->id,
        //         'otp' => $otp,
        //         'expires_at' => now()->addMinutes(5)
        //     ]);


        //     Mail::to($user->email)->send(new OtpMail($otp));

          
        //     $user->update(['ip_address' => $currentIp]);

        //     return response()->json([
        //         'mfa_required' => true,
        //         'message' => 'New network detected. OTP sent to your email.',
        //         'otp_expires_in' => 5
        //     ], 200);
        // }

       
        $token = $user->createToken('API Token')->plainTextToken;

        return response()->json([
            'mfa_required' => false,
            'message' => 'Login successful',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name ?? trim(($user->firstName ?? '') . ' ' . ($user->lastName ?? '')),
                'email' => $user->email,
                'ip_address' => $user->ip_address,
                'role'=>$user->role,
            ]
        ], 200);
    }


public function mfaVerify(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required'
        ]);

        $user = User::where('email', $request->email)->firstOrFail();

        $record = EmailOtp::where('user_id', $user->id)
            ->where('otp', $request->otp)
            ->where('expires_at', '>', now())
            ->first();

        if (! $record) {
            return response()->json(['message' => 'Invalid or expired OTP'], 400);
        }

 
        $user->update(['last_login_at' => now()]);
        $record->delete();

   
        $token = $user->createToken('API Token')->plainTextToken;

    return response()->json([
        'mfa_required' => false,
        'message' => 'OTP verified. Login successful.',
        'token' => $token,
        'token_type' => 'Bearer',

        'user' => [
            'id' => $user->id,
            'name' => $user->name ?? trim(($user->firstName ?? '') . ' ' . ($user->lastName ?? '')),
            'email' => $user->email,
            'ip_address' => $user->ip_address,
            'role' => $user->role,
        ]
    ], 200);
    }
    
public function getClientIp(Request $request)
{

    if ($request->server('HTTP_X_FORWARDED_FOR')) {
        $ipList = explode(',', $request->server('HTTP_X_FORWARDED_FOR'));
        return trim($ipList[0]);
    }

    $ip = $request->ip();


    if ($ip === '127.0.0.1') {
        $ip = getHostByName(getHostName());
    }

    return $ip;
}

public function uploadExcelStudents(Request $request)
{
    $request->validate([
        'file' => 'required|file|mimes:xlsx,xls',
    ]);

    try {
        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getPathName());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray(null, true, true, true);

        $isFirst = true;
        $inserted = 0;
if (!function_exists('parseExcelDate')) {
    function parseExcelDate($value)
    {
        if (empty($value)) {
            return null;
        }

        // Case 1: Excel numeric serial (e.g. 45220)
        if (is_numeric($value)) {
            $unixDate = ($value - 25569) * 86400;
            return gmdate('Y-m-d', $unixDate);
        }

        // Case 2: Localized formats like "2001年12月2日"
        if (preg_match('/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/', $value, $matches)) {
            $year  = $matches[1];
            $month = str_pad($matches[2], 2, '0', STR_PAD_LEFT);
            $day   = str_pad($matches[3], 2, '0', STR_PAD_LEFT);
            return "$year-$month-$day";
        }

        // Case 3: Strings like "10/30/2025" or "30-10-2025"
        $clean = str_replace(['.', '/', '\\'], '-', trim($value));
        $timestamp = strtotime($clean);

        if ($timestamp !== false) {
            return date('Y-m-d', $timestamp);
        }

        return null;
    }
}

        DB::beginTransaction();
    
        foreach ($rows as $row) {
            if ($isFirst) { 
                $isFirst = false; 
                continue; 
            }

            if (empty($row['A'])) continue;
    
       
        $pattern = DB::table('ids_patterns')->where('userType', 'student')->first();
        if (!$pattern) {
            throw new Exception('Student ID pattern not found.');
        }

        $prefix = $pattern->prefix;
        $length = $pattern->length;

        $lastStudent = DB::table('add_students')
            ->where('student_id', 'like', "{$prefix}%")
            ->orderBy('student_id', 'desc')
            ->first();

        $lastIdNum = 0;
        if ($lastStudent && preg_match('/\d+$/', $lastStudent->student_id, $m)) {
            $lastIdNum = (int)$m[0];
        }

        $studentId = $prefix . str_pad($lastIdNum + 1, $length, '0', STR_PAD_LEFT);

        $admissionDate = parseExcelDate($row['D'] ?? null);
            $dobDate = parseExcelDate($row['I'] ?? null); 

            $studentIdInDB = DB::table('add_students')->insertGetId([
                'student_id'      => $studentId,
                'role'            => 3,
                'first_name'      => $row['A'] ?? null,
                'middle_name'     => $row['B'] ?? null,
                'last_name'       => $row['C'] ?? null,
                'admissionDate'   => $admissionDate ? json_encode([$admissionDate]) : json_encode([]),
                'academicYear'    => isset($row['E']) ? json_encode([$row['E']]) : json_encode([]),
                'discount_in_fee' => isset($row['F']) ? json_encode([$row['F']]) : json_encode([]),
                'currentClass'    => isset($row['G']) ? json_encode([$row['G']]) : json_encode([]),
                'section'         => isset($row['H']) ? json_encode((array)$row['H']) : json_encode([]),
                'DOB'             => $dobDate,
                'RTE'             => $row['J'] ?? null,
                'RTE_no'          => $row['K'] ?? null,
                'Gender'          => $row['L'] ?? null,
                'phone'           => $row['M'] ?? null,
                'email'           => $row['N'] ?? null,
                'photo'           => null,
                'created_at'      => now(),
                'updated_at'      => now(),
            ]);

        
            DB::table('student_additional_details')->insert([
                'student_id'        => $studentIdInDB,
                'Nationality'       => $row['O'] ?? null,
                'Blood_group'       => $row['P'] ?? null,
                'religion'          => $row['Q'] ?? null,
                'category'          => $row['R'] ?? null,
                'fatherName'        => $row['S'] ?? null,
                'motherName'        => $row['T'] ?? null,
                'guardianName'      => $row['U'] ?? null,
                'FatherContact'     => $row['V'] ?? null,
                'MotherContact'     => $row['W'] ?? null,
                'guardianContact'   => $row['X'] ?? null,
                'parentEmail'       => $row['Y'] ?? null,
                'address'           => $row['Z'] ?? null,
                'city'              => $row['AA'] ?? null,
                'state'             => $row['AB'] ?? null,
                'previousSchool'    => $row['AC'] ?? null,
                'admissionType'     => $row['AD'] ?? null,
                'transportation'     => $row['AE'] ?? null,
                'documents'         => null,
                'created_at'        => now(),
                'updated_at'        => now(),
            ]);

            // Insert medical info
            DB::table('student_medical_infos')->insert([
                'student_id'            => $studentIdInDB,
                'BloodGroup'            => $row['AF'] ?? null,
                'height'                => $row['AG'] ?? null,
                'weight'                => $row['AH'] ?? null,
                'MedicalCondition'      => $row['AI'] ?? null,
                'MedicalConditionType'  => $row['AJ'] ?? null,
                'physicallyHandicapped' => $row['AK'] ?? null,
                'disabilityType'        => $row['AL'] ?? null,
                'created_at'            => now(),
                'updated_at'            => now(),
            ]);

            $inserted++;
        }

        DB::commit();

        return response()->json([
            'message' => "✅ $inserted students imported successfully.",
        ]);

    } catch (\Exception $e) {
        DB::rollBack();
        return response()->json([
            'error' => 'Upload failed: ' . $e->getMessage(),
        ], 500);
    }
}


//  public function store(Request $request)
// {
//     $validated = $request->validate([
//         'studentId' => 'nullable|string',
//         'firstName' => 'nullable|string',
//         'middleName' => 'nullable|string',
//         'lastName' => 'nullable|string',
//         'dob' => 'nullable|date',
//         'gender' => 'nullable|string',
//         'nationality' => 'nullable|string',
//         'bloodGroup' => 'nullable|string',
//         'religion' => 'nullable|string',
//         'category' => 'nullable|string',
//         'city' => 'nullable|string',
//         'phone' => 'nullable|string',
//         'email' => 'nullable|email',
//         'fatherName' => 'nullable|string',
//         'motherName' => 'nullable|string',
//         'parentContact' => 'nullable|string',
//         'state' => 'nullable|string',
//         'address' => 'nullable|string',
//         'admissionDate' => 'nullable|date',
//         'rollNumber' => 'nullable|string',
//         'academicYear' => 'nullable|string',
//         'previousSchool' => 'nullable|string',
//         'currentClass' => 'nullable|string',
//         'section' => 'nullable|string',
//         'admissionType' => 'nullable|string',
//         'transferCertificate' => 'nullable|string',
//         'photo' => 'nullable|file|image|max:2048'
//     ]);

//  $validated['role'] = 1; 

//     if ($request->hasFile('photo')) {
//         $path = $request->file('photo')->store('students', 'public');
//         $validated['photo'] = $path;
//     }

//     $lastStudent = \DB::table('add_students')->orderBy('id', 'desc')->first();
//     $nextId = $lastStudent ? $lastStudent->id + 1 : 1;

//     $year = date('Y');
//     $studentId = 'STU' . $year . str_pad($nextId, 5, '0', STR_PAD_LEFT);


//     \DB::table('add_students')->insert([
//         'student_id'         => $studentId,
//         'first_name'         => $validated['firstName'],
//         'middle_name'        => $validated['middleName'],
//         'last_name'          => $validated['lastName'],
//         'role'               => $validated['role'],
//         'DOB'                => $validated['dob'],
//         'Gender'             => $validated['gender'],
//         'Nationality'        => $validated['nationality'],
//         'Blood_group'        => $validated['bloodGroup'],
//         'religion'           => $validated['religion'],
//         'category'           => $validated['category'],
//         'city'               => $validated['city'],
//         'phone'              => $validated['phone'],
//         'email'              => $validated['email'],
//         'fatherName'         => $validated['fatherName'],
//         'motherName'         => $validated['motherName'],
//         'parentContact'      => $validated['parentContact'],
//         'state'              => $validated['state'],
//         'address'            => $validated['address'],
//         'admissionDate'      => $validated['admissionDate'],
//         'academicYear'       => $validated['academicYear'],
//         'previousSchool'     => $validated['previousSchool'],
//         'currentClass'       => $validated['currentClass'],
//         'section'            => $validated['section'],
//         'admissionType'      => $validated['admissionType'],
//         'transferCertificate'=> $validated['transferCertificate'],
//         'photo'              => $validated['photo'] ?? null,
//         'created_at' => now(),
//         'updated_at' => now(),

//     ]);

//     return response()->json([
//         'message' => 'Student added successfully!',
//         'student_id' => $studentId
//     ]);
// }



}