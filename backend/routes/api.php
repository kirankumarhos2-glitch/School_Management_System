<?php

use App\Http\Controllers\EmployeeAttendanceController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\TimetableCreateAssignController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\RoleController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\FeeStructureController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\ClassRoomController;
use App\Http\Controllers\AdminAttendanceController;
use App\Http\Controllers\ClassSubjectController;
use App\Http\Controllers\LibraryController;
use App\Http\Controllers\ExamController;
use App\Http\Controllers\FeesCollectionController;
use App\Http\Controllers\FeesStructureController;
use App\Http\Controllers\ForgotPasswordController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TeacherDashboardController;
use App\Http\Controllers\ParentDashboardController;
use App\Http\Controllers\IdGenerate;
use App\Http\Controllers\DiscountController;
use App\Http\Controllers\Installment;
use App\Http\Controllers\PickupPointController;
use App\Http\Controllers\RouteController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\VehicleAssignController;
use App\Http\Controllers\PettyCashController;
use App\Http\Controllers\HomeworkController;
use App\Http\Controllers\HomeworkEvaluationController;
use App\Http\Controllers\CoCurricularActivities;
use App\Http\Controllers\GradeCalculateController;




Route::apiResource('roles', RoleController::class);
Route::get('/roles', [EmployeeController::class, 'roles']); 
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware('auth:sanctum')->get('/check-session', function (Request $request) {
    return response()->json(['logged_in' => true]);
});

Route::post('/login', [AuthController::class, 'login'])->middleware('checkApiKey');
Route::post('/mfa-verify', [AuthController::class, 'mfaVerify']);
Route::get('/check-login', [AuthController::class, 'checkLogin']);
Route::post('/register', [AuthController::class, 'register']);
Route::get('/registerDataEdit/{id}', [AuthController::class, 'show']);
Route::put('/registerDataUpdate/{id}', [AuthController::class, 'update']);
Route::delete('/registerDataDelete/{id}', [AuthController::class, 'destroy']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

//student
Route::post('/student-admission', [StudentController::class, 'Add_student']);
Route::get('/StudentList', [StudentController::class, 'StudentList']);
Route::get('/view-student/{id}', [StudentController::class, 'ViewStudent']);
Route::put('/studentsUpdate/{id}', [StudentController::class, 'studentsUpdate']);
Route::delete('/studentsDelete/{id}', [StudentController::class, 'StudentsDelete']);
Route::get('/next-student-id', [StudentController::class, 'nextStudentId']);
Route::get('/studentsEdit/{id}', [StudentController::class, 'studentsEdit']);
Route::post('/check-email', [StudentController::class, 'checkEmail']);
Route::post('/studentAdmission', [AuthController::class, 'uploadExcelStudents']);

// Admin Attendance API
Route::get('/admin/attendance/classes-list', [AdminAttendanceController::class, 'classes_list']);
// Step 1: list students for class+date
Route::get('/admin/attendance/students-list', [AdminAttendanceController::class, 'students_list']); // ?class_name=&section=&date=YYYY-MM-DD

// Step 2: submit attendance (absent ids only)
Route::post('/admin/attendance/submit-attendance', [AdminAttendanceController::class, 'submit_attendance']);

// Update / delete a submission
Route::put('/admin/attendance/update-attendance/{id}', [AdminAttendanceController::class, 'update_attendance']);
Route::delete('/admin/attendance/delete-attendance/{id}', [AdminAttendanceController::class, 'delete_attendance']);

// Reports
Route::get('/admin/attendance/day',[AdminAttendanceController::class, 'dayReport']);         // class/date
Route::get('/admin/attendance/date-range',  [AdminAttendanceController::class, 'dateRangeReport']);   // class, start, end
Route::get('/admin/attendance/student/{student_id}', [AdminAttendanceController::class, 'studentMonthReport']); // ?month=YYYY-MM
Route::get('/admin/attendance/class-month', [AdminAttendanceController::class, 'classMonthReport']);  // class/month

// Employee Attendance
Route::get('/admin/employee-attendance/employees-list', [EmployeeAttendanceController::class, 'employees_list']);
Route::post('/admin/employee-attendance/submit-attendance', [EmployeeAttendanceController::class, 'submit_attendance']);
Route::put('/admin/employee-attendance/update-attendance/{id}', [EmployeeAttendanceController::class, 'update_attendance']);
Route::delete('/admin/employee-attendance/delete/{id}', [EmployeeAttendanceController::class, 'delete_attendance']);
Route::get('/admin/employee-attendance/day', [EmployeeAttendanceController::class, 'daywise_report']);
Route::get('/admin/employee-attendance/range-report',[EmployeeAttendanceController::class, 'range_report']);

//
Route::get('/employees', [EmployeeController::class, 'EmployeesList']);
Route::get('/teachers-list', [EmployeeController::class, 'TeachersList']);
Route::post('/addEmployee', [EmployeeController::class, 'AddEmployees']);
Route::put('/updateEmployee/{id}', [EmployeeController::class, 'EmployeesUpdate']);
Route::delete('/EmployeeDelete/{id}', [EmployeeController::class, 'EmployeesDelete']);
Route::get('/next-employee-id', [EmployeeController::class, 'nextEmployeesId']);

// Routes For FeeCollection......................
// Route::post('/fees-collection',[FeesCollectionController::class,'fees_collection']);
// Route::get('/fees-collection-list',[FeesCollectionController::class,'fees_collection_list']);

// // Routes For Fees Structure...........
// Route::get('/studentFee/{studentId}', [FeesCollectionController::class, 'studentFee']);
// Route::get('/fees-structure-list',[FeeStructureController::class,'index']);
// Route::post('/fees-structure-store',[FeeStructureController::class,'fees_structure_store']);
// Route::put('/fees-structure-update/{id}', [FeeStructureController::class, 'fees_structure_update']);
// Route::delete('/fees-structure-delete/{id}', [FeeStructureController::class, 'fees_structure_destroy']);

// API for Fees Structure.................
Route::get('/fees-structures-all', [FeesStructureController::class, 'fees_structures_all']);
Route::get('/fees-structures/{id}', [FeesStructureController::class, 'show']);
Route::post('/fees-structures-store', [FeesStructureController::class, 'fees_structures_store']);
Route::put('/fees-structures-update/{id}', [FeesStructureController::class, 'fees_structures_update']);
Route::delete('/fees-structures-delete/{id}', [FeesStructureController::class, 'fees_structures_delete']);
Route::post('/fees-collection-store', [FeesCollectionController::class, 'store']);
Route::get('/fees-collection-list', [FeesCollectionController::class, 'index']);
Route::get('/fees-collection-single', [FeesCollectionController::class, 'show']);
Route::get('/fees-pending', [FeesCollectionController::class, 'pending']);
Route::get('/fees-collection/student/{student_id}', [FeesCollectionController::class, 'getStudentFeesData']);
Route::get('/fees-collection/reports', [FeesCollectionController::class, 'getReports']);
Route::get('/fees-collection/pending', [FeesCollectionController::class, 'getPending']);
Route::get('/fees-collection/student-make-payment/{studentId}', [FeesCollectionController::class, 'getStudentStatus']);
Route::get('/autocompleteByName', [FeesCollectionController::class, 'autocompleteByName']);
Route::get('/autocompleteById', [FeesCollectionController::class, 'autocompleteById']);
Route::post('/StudentfeesExcel', [FeesCollectionController::class, 'uploadExcelFees']);

//classes
Route::get('/classes-list',[ClassRoomController::class, 'index']);       
Route::post('/classes-insert',[ClassRoomController::class, 'class_insert']);        
Route::put('/classes-update/{id}', [ClassRoomController::class, 'class_update']);       
Route::delete('/classes-delete/{id}',[ClassRoomController::class, 'class_delete']);      
Route::delete('/classes-delete/{id}',   [ClassRoomController::class, 'class_delete']);
Route::get('/employees/search',  [ClassRoomController::class, 'searchEmployees']);   

Route::get('/admin/attendance/classes-list', [AdminAttendanceController::class, 'classes_list']);
// Step 1: list students for class+date
Route::get('/admin/attendance/students-list', [AdminAttendanceController::class, 'students_list']); // ?class_name=&section=&date=YYYY-MM-DD

// Step 2: submit attendance (absent ids only)
Route::post('/admin/attendance/submit-attendance', [AdminAttendanceController::class, 'submit_attendance']);

// Update / delete a submission
Route::put('/admin/attendance/update-attendance/{id}', [AdminAttendanceController::class, 'update_attendance']);
Route::delete('/admin/attendance/delete-attendance/{id}', [AdminAttendanceController::class, 'delete_attendance']);

// Reports
Route::get('/admin/attendance/day',         [AdminAttendanceController::class, 'dayReport']);         // class/date
Route::get('/admin/attendance/date-range',  [AdminAttendanceController::class, 'dateRangeReport']);   // class, start, end
Route::get('/admin/attendance/student/{student_id}', [AdminAttendanceController::class, 'studentMonthReport']); // ?month=YYYY-MM
Route::get('/admin/attendance/class-month', [AdminAttendanceController::class, 'classMonthReport']);  // class/month

// new subject adding api
Route::get('/class-subjects-list', [ClassSubjectController::class, 'class_subjects_list']);
Route::get('/class-subjects-single/{class_id}', [ClassSubjectController::class, 'class_subjects_single']);
Route::post('/class-subjects-insert', [ClassSubjectController::class, 'class_subjects_insert']);
Route::put('/class-subjects-update/{class_id}', [ClassSubjectController::class, 'class_subjects_update']);
Route::delete('/class-subjects-delete/{class_id}', [ClassSubjectController::class, 'class_subjects_delete']);
Route::get('/classes-stats', [ClassRoomController::class, 'stats']);

//Library
Route::post('/addBooks', [LibraryController::class, 'addBook']);
Route::put('/edit-book/{id}', [LibraryController::class, 'updateBook']);
Route::delete('/delete-book/{id}', [LibraryController::class, 'deleteBook']);
Route::get('/get-books', [LibraryController::class, 'getBooks']);
Route::post('/issue-book', [LibraryController::class, 'issueBook']);
Route::delete('/delete-issued-book/{id}', [LibraryController::class, 'deleteIssuedBook']);
Route::put('/edit-issued-book/{id}', [LibraryController::class, 'editIssuedBook']);
Route::get('/issued-books', [LibraryController::class, 'getIssueBooks']);
//to get book_id in return form
Route::get('/issued-book/{user_id}', [LibraryController::class, 'getIssuedBooks']);
Route::post('/return-book', [LibraryController::class, 'returnBook']);
Route::get('/reports', [LibraryController::class, 'getReports']);
Route::get('/library/books-by-student/{student_id}', [LibraryController::class, 'getBooksByStudentId']);
Route::get('/check-user/{id}', [LibraryController::class, 'checkUser']);


//exam
Route::get('/exam-subjects/{class_id}', [ExamController::class, 'getSubjects']);
Route::post('/ExamTimeSchedule', [ExamController::class, 'ExamTimeSchedule']);
Route::get('/exam-timetable/{class_id}', [ExamController::class, 'getTimeTable']);

//time table
// Route::post('/timetable/create-assign', [TimetableCreateAssignController::class, 'createOrUpdate']);
// Route::put('/timetable/edit', [TimetableCreateAssignController::class, 'edit']);
// Route::get('/timetable/view/{class_name}/{section?}', [TimetableCreateAssignController::class, 'view']);
// Route::get('/timetable', [TimetableCreateAssignController::class, 'index']); 
// Route::delete('/timetable/delete/{class_name}/{section?}', [TimetableCreateAssignController::class, 'delete']); 
// Route::get('/timetable/subjects', [TimetableCreateAssignController::class, 'subjectsForClass']);

Route::get('/timetable/subjects', [TimetableCreateAssignController::class, 'subjectsForClass']);

Route::get('/timetable/view/{class_name}', [TimetableCreateAssignController::class, 'view']);
Route::get('/timetable', [TimetableCreateAssignController::class, 'index']); 
Route::delete('/timetable/delete/{class_name}', [TimetableCreateAssignController::class, 'delete']); 
Route::get('/subjects-teachers/{id}', [TimetableCreateAssignController::class, 'subjectsTeachers']);
Route::post('/create-assign', [TimetableCreateAssignController::class, 'createOrUpdate']);
Route::get('/sections/{class_id}', [TimetableCreateAssignController::class, 'sections']);
Route::get('/teachers', [TimetableCreateAssignController::class, 'teachers']);
Route::get('/timetable/teacher/{teacher}', [TimetableCreateAssignController::class, 'viewForTeacher']);

// expenses api 
Route::get('/expenses-list',[ExpenseController::class,'expenses_list']);
Route::post('/expenses-store',[ExpenseController::class,'expenses_store']);
Route::put('/expenses-update/{id}',[ExpenseController::class,'expenses_update']);
Route::delete('/expenses-delete/{id}',[ExpenseController::class,'expenses_delete']);

Route::get('/exam-subjects/{class_id}', [ExamController::class, 'getSubjects']);
Route::post('/ExamTimeSchedule', [ExamController::class, 'ExamTimeSchedule']);
Route::get('/exam-timetable/{class_id}', [ExamController::class, 'getTimeTable']);
Route::get('/exam-timetable-filters', [ExamController::class, 'examTimetableFilters']);
Route::get('/exam-names', [ExamController::class, 'getExamNames']);
// Route::get('/exam-schedules', [ExamController::class, 'getExamSchedules']);
// Route::put('/exam-schedules-delete/{id}', [ExamController::class, 'deleteExamSchedule']);
Route::put('/exam-schedules-update/{id}', [ExamController::class, 'ExamschedulesUpdate']);
Route::delete('/exam-schedules-delete/{id}', [ExamController::class, 'ExamschedulesDelete']);

//forget password

Route::post('/forgot-password', [ForgotPasswordController::class, 'sendOtp']);
Route::post('/reset-password', [ForgotPasswordController::class, 'resetPassword']);

//Dashboard
Route::get('/stats', [DashboardController::class, 'stats']);
Route::get('/fees', [DashboardController::class, 'fees']);
Route::get('/expenses', [DashboardController::class, 'getYearlyExpenses']);
Route::get('/events', [DashboardController::class, 'getEvents']);
Route::post('/add-event', [DashboardController::class, 'add_events']);
Route::get('/fees', [DashboardController::class, 'getMonthlyFees']);
// Route::get('/fees-summary', [FeesCollectionController::class, 'getFeeSummary']);

Route::get('/exam-subjects/{class_id}', [ExamController::class, 'getSubjects']);
Route::post('/ExamSchedule', [ExamController::class, 'ExamTimeDateSchedule']);
Route::get('/exam-timetable/{class_id}', [ExamController::class, 'getTimeTable']);
Route::get('/exam-timetable-filters', [ExamController::class, 'examTimetableFilters']);
Route::get('/examName', [ExamController::class, 'examName']);
Route::get('/classes', [ExamController::class, 'classes']);
Route::put('/exam-schedules-update/{id}', [ExamController::class, 'ExamschedulesUpdate']);
Route::delete('/exam-schedules-delete/{id}', [ExamController::class, 'ExamschedulesDelete']);
Route::post('/exam-config', [ExamController::class, 'ExamConfig']);
Route::delete('/deleteExamConfig/{class_id}', [ExamController::class, 'DeleteExamConfig']);
Route::get('/EditExamConfig/{class_id}', [ExamController::class, 'EditExamConfig']);
Route::get('/exam-names-autocomplete', [ExamController::class, 'examNamesAutocomplete']);
Route::put('/updateExamConfig/{classId}', [ExamController::class, 'UpdateExamConfig']);
Route::get('/exam-schedule-filter', [ExamController::class, 'ExamScheduleFilter']);
Route::get('/exam-config/{class_id}', [ExamController::class, 'getExamConfig']);
Route::get('ExamMarksFilter', [ExamController::class, 'ExamMarksFilter']);

//marksform api

Route::get('studentsList/{id}/{section_id}/{year}', [ExamController::class, 'getStudentsByClass']);
Route::post('/exam-subjects', [ExamController::class, 'getExamSubjects']);
Route::post('/save-marks', [ExamController::class, 'saveMarks']);
Route::get('/sections', [ExamController::class, 'getSections']);

Route::get('/exams', [ExamController::class, 'exams']);
Route::get('/marksAllotments', [ExamController::class, 'getMarksAllotments']);
Route::get('/getExamSchedules', [ExamController::class, 'getExamSchedules']);
Route::get('/exam-schedules-year', [ExamController::class, 'examScheduleYear']);
Route::delete('/exam-schedules-delete', [ExamController::class, 'deleteExamSchedule']);


//ID card
Route::get('/studentsID', [StudentController::class, 'getAllStudentIDCards']);
Route::get('/viewStudentID', [StudentController::class, 'getAllStudentIDCards']);
Route::put('/studentsID/{id}', [StudentController::class, 'update']);
Route::delete('/studentsID/{id}', [StudentController::class, 'destroy']);
Route::get('/studentID/{student_id}', [StudentController::class, 'getStudentById']);

//certificate
Route::get('/student-details/{studentId}', [StudentController::class, 'getStudentBasicDetails']);
Route::post('/certificates', [StudentController::class, 'storeCertificate']);
Route::get('/student-certificates', [StudentController::class, 'getCertificates']);

//discount
Route::get('/discounts-list',[DiscountController::class,'discounts_list']);
Route::post('/discounts-store',[DiscountController::class,'discounts_store']);
Route::put('/discounts-update/{id}',[DiscountController::class,'discounts_update']);
Route::delete('/discounts-delete/{id}',[DiscountController::class,'discounts_delete']);

//Id generate
Route::get('/id-pattern-list',[IdGenerate::class,'id_pattern_list']);
Route::post('/id-pattern',[IdGenerate::class,'Id_pattern']);
Route::put('/id-pattern/{id}',[IdGenerate::class,'id_pattern_update']);
Route::delete('/id-pattern-delete/{id}',[IdGenerate::class,'id_pattern_delete']);

//installment
Route::get('/installments-list',[Installment::class,'installment_list']);
Route::post('/add-installments',[Installment::class,'add_installments']);
Route::put('/update-installment/{id}',[Installment::class,'update_installment']);
Route::delete('/installment-delete/{id}',[Installment::class,'installment_delete']);
Route::get('/installments',[Installment::class,'installment']);

//transport
Route::get('/pickup-points', [PickupPointController::class, 'pickup_points_list']);
Route::post('/add-pickup-points', [PickupPointController::class, 'add_pickup_points']);
Route::put('/pickup-point-update/{id}', [PickupPointController::class, 'update_pickup_point']);
Route::delete('/pickup-point-delete/{id}', [PickupPointController::class, 'delete_pickup_point']);
Route::post('/vehicle-assignments', [RouteController::class, 'fetchroute']);
Route::post('/routes-store', [RouteController::class, 'add_routes']);
Route::put('/routes-update/{d}', [RouteController::class, 'routes_update']);
Route::delete('/routes-delete/{id}', [RouteController::class, 'routes_delete']);
Route::get('/routes-list', [RouteController::class, 'routes_list']);
Route::get('/vehicles', [VehicleController::class, 'fetchvehicle']);
Route::get('/vehicles-list', [VehicleController::class, 'Vehicle_list']);
Route::post('/add-vehicles', [VehicleController::class, 'add_vehicles']);
Route::put('/update-vehicle/{id}', [VehicleController::class, 'update_vehicle']);
Route::delete('/delete-vehicle/{id}', [VehicleController::class, 'delete_vehicle']);
Route::get('/drivers', [VehicleController::class, 'getDrivers']);
Route::get('/vehicleroutes', [RouteController::class, 'fetchroute']);
Route::get('/vehicles', [VehicleController::class, 'fetchvehicle']);
Route::get('/vehicle-assign-list', [VehicleAssignController::class, 'vehicle_assign_list']);
Route::post('/vehicle-assign', [VehicleAssignController::class, 'vehicle_assign']);
Route::put('/update-vehicle-assign/{id}', [VehicleAssignController::class, 'update_vehicle_assign']);
Route::delete('/delete-vehicle-assign/{id}', [VehicleAssignController::class, 'delete_vehicle_assign']);
Route::get('/route-vehicle-list', [VehicleAssignController::class, 'routeVehicleList']);

//PettyCash
Route::get('pettycash-list', [PettyCashController::class, 'index']);
Route::get('pettycash-balance', [PettyCashController::class, 'petty_cash_balance']);
Route::post('pettycash-store', [PettyCashController::class, 'store']); 
Route::put('pettycash-update/{id}', [PettyCashController::class, 'update']);
Route::delete('pettycash-delete/{id}', [PettyCashController::class, 'destroy']);

// reports
Route::get('/students/counts', [StudentController::class, 'counts']);
Route::get('/students/class-section-lists', [StudentController::class, 'getClassSectionLists']);
Route::get('/classes/metadata', [StudentController::class, 'getClassAndSection']);
Route::get('/students/search', [StudentController::class, 'searchStudents']);
Route::get('/guardian-report/{class}/{section}', [StudentController::class, 'getGuardianReport']);

// Homework 
Route::post('/homework-store', [HomeworkController::class, 'store']);                       // create / append
Route::get('/homework-list/{class}/{section}/{subject}', [HomeworkController::class, 'show']); // get grouped row
Route::put('/homework-edit/{id}/{index}', [HomeworkController::class, 'updateEntry']);    // update specific entry
Route::delete('/homework-delete/{id}/{index}', [HomeworkController::class, 'deleteEntry']); // delete specific entry
Route::get('/homework/evaluations-students-list', [HomeworkController::class, 'getStudentsForEvaluation']);
Route::post('/homework/evaluations/store', [HomeworkEvaluationController::class, 'storeOrUpdateEvaluation']);
Route::get('/homework/evaluations/merged-students', [HomeworkEvaluationController::class, 'getStudentsForEvaluationMerged']);


Route::post('/students/promote', [StudentController::class, 'promoteStudents']);
Route::get('/students-by-class', [StudentController::class, 'getStudentsByClass']);

Route::controller(StudentController::class)->group(function () {
    Route::get('/distinct-academic-years', 'getDistinctAcademicYears'); 
    Route::get('/students-by-class', 'getStudentsByClass'); 
    Route::post('/students/promote', 'promoteStudents'); 
    Route::delete('/studentsDelete/{id}', 'StudentsDelete');
    Route::get('/promoted-students','getPromotedStudents');
});

Route::get('/distinct-academic-years', [StudentController::class, 'getDistinctAcademicYears']);
Route::get('/students/class-section-lists', [StudentController::class, 'getClassSectionLists']);
Route::get('/students/counts', [StudentController::class, 'getStudentsCountByClassSection']);

// CoCurricularActivities
Route::get('/activities-list',[CoCurricularActivities::class,'activities_list']);
Route::post('/Add-activities',[CoCurricularActivities::class,'Add_activities']);
Route::put('/update-activities/{id}',[CoCurricularActivities::class,'update_activities']);
Route::delete('/delete-activities/{id}',[CoCurricularActivities::class,'delete_activities']);

// Add-grade
Route::get('/grade-list',[GradeCalculateController::class,'grade_list']);
Route::post('/Add-grade',[GradeCalculateController::class,'Add_grade']);
Route::put('/update-grade/{id}',[GradeCalculateController::class,'update_grade']);
Route::delete('/delete-grade/{id}',[GradeCalculateController::class,'delete_grade']);
Route::get('/students', [StudentController::class, 'index']);
Route::get('/student_additional_details', [StudentController::class, 'additionalDetails']);
Route::get('/studentsID/{id}/{year}', [StudentController::class, 'showByStudentID']);
Route::get('/student/profile/{id}', [StudentController::class, 'getProfile']);
Route::get('/attendance/student/{id}', [StudentController::class, 'getStudentAttendance']);
Route::get('/fees/student/{id}', [FeesCollectionController::class, 'getStudentFees']);


Route::get('/activities-list',[CoCurricularActivities::class,'activities_list']);
Route::post('/Add-activities',[CoCurricularActivities::class,'Add_activities']);
Route::put('/update-activities/{id}',[CoCurricularActivities::class,'update_activities']);
Route::delete('/delete-activities/{id}',[CoCurricularActivities::class,'delete_activities']);
Route::post('/store-grade', [CoCurricularActivities::class, 'store']);
Route::get('/fetch-activities-grades', [CoCurricularActivities::class, 'fetch_existing_grades']);
Route::get('/co-curricular-activities/list', [CoCurricularActivities::class, 'activities_list']);
Route::post('/co-curricular-activities/store', [CoCurricularActivities::class, 'store']);
Route::get('/co-curricular-activities/fetch-existing-grades', [CoCurricularActivities::class, 'fetch_existing_grades']);


Route::get('/student-exam-marks', [ExamController::class, 'getStudentMarksForSchedule']);
Route::get('/classes-from-marks', [ExamController::class, 'getClassesFromMarksTable']);
Route::get('/marks-class-list', [ExamController::class, 'getMarksClassList']);
Route::get('/marks-filters', [ExamController::class, 'getMarksFilters']);
Route::get('/marks-exam-name', [ExamController::class, 'getMarksExamName']);

Route::get('/student-documents/{id}', [StudentController::class, 'getDocuments']);


// Route::get('/tests/student/{id}', [ExamController::class, 'getStudentTestResults']);
Route::get('/fees/student/{id}', [FeesCollectionController::class, 'getStudentFees']);





//Teacher Dashboard

Route::post('/teacher-stats', [TeacherDashboardController::class, 'teacherStats']);
Route::post('/teachers(student-attendance)', [TeacherDashboardController::class, 'getStudentAttendanceStats']);
Route::post('/teacher-my-students', [TeacherDashboardController::class, 'getTeacherStudents']);
Route::post('/teacher-my-classes', [TeacherDashboardController::class, 'getTeacherClassesStats']);
Route::post('/teacher-my-subjects', [TeacherDashboardController::class, 'getTeacherSubjects']);
Route::post('/teacher-my-subjects', [TeacherDashboardController::class, 'getTeacherSubjectsList']);
Route::post('/teacher-monthly-attendance', [TeacherDashboardController::class, 'getTeacherMonthlyAttendance']);
// Route::get('/profile/{id}', [EmployeeController::class, 'getEmployeeProfile']);
// Route::put('/profile/update/{id}', [EmployeeController::class, 'updateEmployeeProfile']);

Route::post('/teacher-classes-for-exam', [TeacherDashboardController::class, 'getTeacherClassesForExam']);
Route::post('/teacher-subjects-for-exam', [TeacherDashboardController::class, 'getTeacherSubjectsForExam']);
Route::post('/schedule-test', [TeacherDashboardController::class, 'scheduleTest']);

    Route::post('/get-exam-names', [TeacherDashboardController::class, 'getExamNames']);
    Route::post('/get-schedule-details', [TeacherDashboardController::class, 'getScheduleDetails']);
    Route::post('/save-marks', [TeacherDashboardController::class, 'saveMarks']);
    Route::get('/TeststudentsList', [TeacherDashboardController::class, 'getStudentsList']);

    Route::post('/student-exam-marks', [TeacherDashboardController::class, 'getStudentExamMarks']);
Route::post('/update-marks', [TeacherDashboardController::class, 'updateStudentMarks']);
Route::get('/teacher-test-schedules', [TeacherDashboardController::class, 'getTeacherScheduleList']);
Route::put('/teacher-schedule-update/{classId}', [TeacherDashboardController::class, 'updateTeacherTestSchedule']);
Route::delete('/teacher-schedule-delete/{classId}', [TeacherDashboardController::class, 'deleteTeacherTestSchedule']);

// Route::middleware('auth:sanctum')->get('/parent/student-details', [ParentDashboardController::class, 'getParentStudentInfo']);
// Route::post('/parent-dashboard-stats', [ParentDashboardController::class, 'stats']);
//   Route::post('/parent/my-children', [ParentDashboardController::class, 'getMyChildren']);
//     Route::post('/parent/child-stats', [ParentDashboardController::class, 'getChildStats']);

Route::middleware('auth:sanctum')->group(function () {
    // ... existing routes
    Route::post('/parent-stats', [ParentDashboardController::class, 'getParentStats']);
});
Route::post('/parent-yearly-attendance', [ParentDashboardController::class, 'getYearlyAttendance']);
Route::post('/parent-fees', [ParentDashboardController::class, 'getParentFees']);
Route::post('/get-parent-student', [ParentDashboardController::class, 'getParentStudent']);

 Route::get('/exams/student/{id}', [ExamController::class, 'getStudentExamReport']);
//  Route::get('/exams/student/{id}', [ExamController::class, 'getStudentExamReport']);
Route::get('/tests/student/{id}', [ExamController::class, 'getStudentTestResults']);

// Route::prefix('parent')->group(function () {
    Route::post('/student-subjects', [ParentDashboardController::class, 'getStudentSubjectsList']);
