import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import {
  CssBaseline,
  ThemeProvider,
  createTheme,
  useMediaQuery,
  Box,
  Typography,
  useTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import { Settings } from './pages/Pages';
import Dashboard from './pages/Dashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentAdmissionForm from './pages/StudentAdmission';
import StudentList from './pages/StudentList';
import Login from './pages/Login';
import TeacherList from './pages/TeacherList';
import StudentAttendance from './pages/StudentAttendance';
import AttendanceSheet from './pages/AttendanceSheet';
import ViewStudentFees from './pages/StudentFeeView';
import FeeStructure from './pages/FeeStructure';
import FeeCollection from './pages/FeeCollection';
import FeeCollectionReport from './pages/FeeReports';
// import TeacherAttendanceSheet from './pages/TeacherAttendance';
import { FaWpforms } from "react-icons/fa";
import SubjectManagement from './pages/CreateSubject';
import PeriodManagement from './pages/PeriodManagement';
import AddNewClassForm from './pages/AddClass';
import EditClassForm from './pages/EditClass';
import ClassSectionGrid from './pages/ViewAllClasses';
import AddAssignSubjectForm from './pages/AddAssignSubject';
import SubjectCards from './pages/SubjectMarksCards';
import MarkAttendance from './pages/MarkAttendance';
import AttendanceReport from './pages/AttendanceReport';
import EditAssignSubjectForm from './pages/EditSubject';
import EditStudentAdmission from './pages/EditStudentAdmission';
import StudentView from './pages/StudentView';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';
import EmployeeList from './pages/EmployeeList';
import AddBook from './pages/AddBook';
import TotalBooks from './pages/TotalBooks';
import IssueBooks from './pages/IssueBooks';
import ViewIssue from './pages/ViewIssue';
import EditTeacher from './pages/EditTeacher';
import ReturnBooks from './pages/ReturnBooks';
import Reports from './pages/Reports';
import Timetable from './pages/TimeTable';
import ViewTimeTable from './pages/ViewTimeTable';
import EmployeeAttendance from './pages/EmployeeAttendance';
import EmployeeAttendanceReport from './pages/EmployeeAttendanceReport';
import AddExpense from './pages/AddExpense';
import ViewExpense from './pages/ViewExpense';

import AddExamSchedule from './pages/AddExamSchedule';
import ExamScheduleTable from './pages/ExamScheduleTable';
import MarkFormPage from './pages/MarkFormPage';
// import MarkSheetView from './pages/MarkSheetView';
// import EditExamSchedule from './pages/EditExamSchedule';
import ExamConfig from './pages/ExamConfig';
import ViewExamConfig from './pages/ViewExamConfig';
import ForgotPasswordForm from './components/ForgotPasswordForm';
import AddEvent from './pages/AddEvent';
import StudentIDCards from './pages/StudentIDCards';
import ViewStudentID from './pages/ViewStudentID';
import AddForm from './pages/Admission';
import AddDiscount from './pages/AddDiscount';
import { MdOutlinePostAdd } from "react-icons/md";
import AddInstallment from './pages/FeesInstallments'
import PickupPoint from './pages/PickupPoint';
import Busroutes from './pages/routes';
import Vehicle from './pages/Vehicle';
import VehicleAssign from './pages/vehicleAssign'
import PettyCash from './pages/pettyCash';
import RouteVehicleTable from './pages/RouteVehicleTable';
import StudentCertificates from './pages/StudentCertificates';
import StudentIDCardGenerator from './pages/StudentIDCardGenerator';
import ViewTimeTableTeacher from './pages/ViewTimeTableTeacher';
import EditTimetable from './pages/EditTimetable';
//reports
import ClassSectionReport from './pages/ClassSectionReport';
import StudentsReport from './pages/StudentsReport';
import StudentReport from './pages/StudentReport';
import GuardianReport from './pages/GuardianReport';
import HomeworkManagementPage from './pages/HoweWork';
import StudentListPromotion from './pages/StudentListPromotion';
import CoCurricularActivities from './pages/CoCurricularActivities';
import GradePointScale from './pages/GradePointScale';
import EditStudentMarks from './pages/EditStudentMarks';
import CurricularActivityForm from './pages/CurricularActivityForm';
import StudentCurricularActivityList from './pages/StudentCurricularActivityList';
import ProfileView from './pages/ProfileView';
import AddTestSchedule from './pages/TestSchedule';
import TestMarksFormPage from './pages/TestMarks';
import EditStudentTestMarks from './pages/EditTestMarks';
import ViewTestSchedule from './pages/ViewTestSchedule';
import TeacherDashboard1 from './pages/ParentDashboard';
import FeeDistributionChart from './pages/check';
import FeesOfReport from './pages/ParentFeesReport';
import VisualGridDesign from './pages/ParentSubjectList1';



import {
  FaHome,
  FaBoxOpen,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaChalkboardTeacher,
  FaClipboardList,
  FaCalendarCheck,
} from 'react-icons/fa';
import { IoLibrary } from "react-icons/io5";
import { FaMoneyCheck, FaBookJournalWhills } from "react-icons/fa6";
import { FaRupeeSign, FaSearchDollar } from 'react-icons/fa';
import { TbReportSearch } from "react-icons/tb";

// Page title component
const pageTitles = {
  '/dashboard': { title: 'Dashboard', icon: <FaHome /> },
  '/Teacherdashboard': { title: 'Teacher Dashboard', icon: <FaHome /> },
   '/parent-dashboard': { title: 'Parent Dashboard', icon: <FaHome /> },
  '/StudentAdmission': { title: 'Student Admission', icon: <FaWpforms /> },
  '/StudentList': { title: 'Student List', icon: <FaClipboardList /> },
  '/StudentListPromotion': { title: 'Student List Promotion', icon: <FaClipboardList /> },
  '/TeacherList': { title: 'Teachers List', icon: <FaClipboardList /> },
  '/StudentAttendance': { title: 'Student Attendance', icon: <FaCalendarCheck /> },
  '/AttendanceSheet': { title: 'Attendance She  et', icon: <FaCalendarCheck /> },
  '/ViewStudentFees': { title: 'View Student Fees', icon: <FaSearchDollar /> },
  '/FeeStructure': { title: 'Fee Structure ', icon: <FaMoneyCheck /> },
  '/FeeCollection': { title: 'Fee Collection ', icon: <FaRupeeSign /> },
  '/FeeCollectionReport': { title: 'Fee Collection Report', icon: <TbReportSearch /> },
  // '/TeacherAttendanceSheet': { title: 'Teacher AttendanceSheet', icon: <FaCog /> },
  '/SubjectManagement': { title: 'Subject Management', icon: <FaCog /> },
  '/PeriodManagement': { title: 'Period Management', icon: <FaCog /> },
  '/settings': { title: 'Settings', icon: <FaCog /> },
  '/AddNewClassForm': { title: 'Add Classes', icon: <FaSignOutAlt /> },
  '/EditClassForm': { title: 'Edit Class Form', icon: <FaSignOutAlt /> },
  '/ClassSectionGrid': { title: 'View All Class', icon: <FaSignOutAlt /> },
  '/EditSubject': { title: 'EditAssignSubjectForm', icon: <FaSignOutAlt /> },
  '/logout': { title: 'Logout', icon: <FaSignOutAlt /> },
  '/SubjectCards': { title: 'Subject Cards', icon: <FaSignOutAlt /> },
  '/AddAssignSubjectForm': { title: ' Add and Assign Subjects', icon: <FaSignOutAlt /> },
  '/AddEmployee': { title: 'Add Employee', icon: <FaClipboardList /> },
  '/EditEmployee': { title: 'Edit Employee', icon: <FaClipboardList /> },
  '/EditTeacher': { title: 'EditTeacher', icon: <FaClipboardList /> },
  '/EmployeeList': { title: 'Employee List', icon: <FaClipboardList /> },
  '/AddBook': { title: 'Add Books', icon: <IoLibrary /> },
  '/TotalBooks': { title: 'Total Books', icon: <IoLibrary /> },
  '/IssueBooks': { title: 'Issue Books', icon: <IoLibrary /> },
  '/ViewIssue': { title: 'View Issue/Overdue', icon: <IoLibrary /> },
  '/ReturnBooks': { title: 'Return Books', icon: <IoLibrary /> },
  '/Reports': { title: 'Library Reports (Issued / Returned / Overdue)', icon: <IoLibrary /> },
  '/Timetable': { title: 'Time Table', icon: <FaBookJournalWhills /> },
  '/ViewTimeTable': { title: 'View Time Table', icon: <FaBookJournalWhills /> },

  '/MarkAttendance': { title: 'Mark Student Attendance', icon: <FaCalendarCheck /> },
  '/AttendanceReport': { title: 'Attendance Report', icon: <FaCalendarCheck /> },
  '/EmployeeAttendance': { title: 'Employee Attendance', icon: <FaCalendarCheck /> },
  '/EmployeeAttendanceReport': { title: 'Employee Attendance Report', icon: <FaCalendarCheck /> },
  '/AddExpense': { title: 'Add Expense', icon: <FaCalendarCheck /> },
  '/ViewExpense': { title: 'View Expense', icon: <FaCalendarCheck /> },
  '/EditStudentAdmission': { title: 'Edit Student Admission', icon: <IoLibrary /> },
  '/AddEvent': { title: 'Add Event', icon: <IoLibrary /> },
  '/AddExamSchedule': { title: 'Add Exam Schedule', icon: <IoLibrary /> },
  '/ExamScheduleTable': { title: 'Exam Schedule Table', icon: <IoLibrary /> },
  '/MarkSheetView': { title: 'Mark Sheet View', icon: <IoLibrary /> },
  '/MarkFormPage': { title: 'Mark Form Page', icon: <IoLibrary /> },
  '/EditExamSchedule': { title: 'Edit Exam Schedule', icon: <IoLibrary /> },
  '/ViewExamConfig': { title: 'View Exam Config', icon: <IoLibrary /> },
  '/ExamConfig': { title: 'Exam And Test Configuartion', icon: <IoLibrary /> },
  '/StudentIDCard': { title: 'Student ID Cards', icon: <IoLibrary /> },
  '/ViewStudentID': { title: 'Student ID Cards', icon: <IoLibrary /> },
  '/FeesInstallments': { title: 'Fees Installments', icon: <IoLibrary /> },
  '/AddDiscount': { title: 'Fees Discount', icon: <IoLibrary /> },
  '/Admission': { title: 'Generate ID', icon: <IoLibrary /> },
  '/StudentIDCardGenerator': { title: 'Generate ID Card', icon: <IoLibrary /> },
  '/PickupPoint': { title: 'Pickup Point', icon: <IoLibrary /> },
  '/Busroutes': { title: 'Bus Routes', icon: <IoLibrary /> },
  '/Vehicle': { title: 'Vehicle', icon: <IoLibrary /> },
  '/VehicleAssign': { title: 'Vehicle Assign', icon: <IoLibrary /> },
  '/PettyCash': { title: 'Petty Cash', icon: <IoLibrary /> },
  '/RouteVehicleTable': { title: 'Route Vehicle Table', icon: <IoLibrary /> },
  '/StudentCertificates': { title: 'Student Certificates', icon: <IoLibrary /> },
  './StudentIDCardGenerator': { title: 'Vehicle', icon: <IoLibrary /> },
  '/EditTimetable/:classId': { title: 'Edit Time table', icon: <IoLibrary /> },
  '/ViewTimeTableTeacher': { title: 'View Time Table Teacher', icon: <IoLibrary /> },
   '/StudentView/:id': { title: 'View Student Data', icon: <IoLibrary /> },
  //reports
  '/ClassSectionReport': { title: 'Class Section Report', icon: <IoLibrary /> },
  '/StudentsReport': { title: 'Students Report', icon: <IoLibrary /> },
  '/StudentReport': { title: 'Student Report', icon: <IoLibrary /> },
  '/GuardianReport': { title: 'Guardian Report', icon: <IoLibrary /> },
  '/HomeworkManagementPage': { title: 'Homework Management Page', icon: <IoLibrary /> },
  '/CoCurricularActivities': { title: 'Co Curricular Activities', icon: <IoLibrary /> },
  '/GradePointScale': { title: 'GradePointScale', icon: <IoLibrary /> },
  '/EditStudentMarks': { title: 'EditStudentMarks', icon: <IoLibrary /> },
  '/CurricularActivityForm': { title: 'CurricularActivityForm', icon: <IoLibrary /> },
  '/StudentCurricularActivityList': { title: 'StudentCurricularActivityList', icon: <IoLibrary /> },
   '/ProfileView': { title: 'View Profile', icon: <IoLibrary /> },
    '/TestSchedule': { title: 'Add Test Schedule', icon: <IoLibrary /> },
     '/TestMarks': { title: 'Test Marks', icon: <IoLibrary /> },
      '/EditTestMarks': { title: 'Edit Test Marks', icon: <IoLibrary /> },
       '/ViewTestSchedule': { title: 'view Test Schedule', icon: <IoLibrary /> },
         '/parentfeesreport': { title: 'Fees Report', icon: <IoLibrary /> },
         '/ParentSubjectList':{ title : 'Parent Subject List', icon:<IoLibrary/>},

};

function PageTitle() {
  const location = useLocation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const pathname = location.pathname;

  // match dynamic routes like /EditTimetable/12
  const matchedKey = Object.keys(pageTitles).find(key => 
    pathname.startsWith(key.replace(/:\w+/g, ""))
  );

  const current = pageTitles[matchedKey];

  const backgroundGradient = isDark
    ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
    : 'linear-gradient(90deg, #382350 0%, #6B4DCA 100%)';

  const iconWrapperBg = isDark ? '#4a3d72' : '#ffffff';
  const iconColor = isDark ? '#ffffff' : '#5f4b8b';
  const titleColor = '#ffffff';

  return current ? (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Box
        sx={{
          background: backgroundGradient,
          padding: '6px 20px',
          borderRadius: '14px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          boxShadow: '0px 4px 12px rgba(0,0,0,0.12)',
        }}
      >
        <Box
          sx={{
            backgroundColor: iconWrapperBg,
            padding: '10px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0px 2px 6px rgba(0,0,0,0.2)',
          }}
        >
          <Box
            component="span"
            sx={{
              color: iconColor,
              fontSize: '1.2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {current.icon}
          </Box>
        </Box>
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ color: titleColor, fontFamily: 'Open Sans, sans-serif' }}
        >
          {current.title}
        </Typography>
      </Box>
    </motion.div>
  ) : null;
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const isMobile = useMediaQuery('(max-width:600px)');
  const [issuedBooks, setIssuedBooks] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    const storedBooks = localStorage.getItem("issuedBooks");
    if (storedBooks) {
      setIssuedBooks(JSON.parse(storedBooks));
    }
  }, []);


  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  useEffect(() => {
    const token =
      localStorage.getItem('authToken') ||
      sessionStorage.getItem('authToken');
    setAuthenticated(!!token);
  }, []);

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
    },
    typography: {
      fontFamily: 'Open Sans, sans-serif',
    },
  });

  const isDark = theme.palette.mode === 'dark'; // ✅ Add this

  return (
    <Router>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {authenticated ? (
          <>
            <Header
              onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              darkMode={darkMode}
              toggleDarkMode={() => setDarkMode(!darkMode)}
              sidebarOpen={sidebarOpen}
              setAuthenticated={setAuthenticated}
            />
            <Sidebar
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              variant={isMobile ? 'temporary' : 'persistent'}
            />
            <main
              style={{
                marginLeft: !isMobile && sidebarOpen ? 258 : 0,
                padding: isMobile ? '72px 16px 16px' : '88px 24px 24px',
                transition: 'margin-left 0.3s ease',
                backgroundColor: isDark ? '#1C1C1E' : '#F3F4FF',
                minHeight: '100vh',
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                <PageTitle />
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/Teacherdashboard" element={<TeacherDashboard/>} />
                    <Route path="/parent-dashboard" element={<TeacherDashboard1/>} />

                  <Route path="/StudentList" element={<StudentList darkMode={darkMode} />} />
                  <Route path="/StudentListPromotion" element={<StudentListPromotion darkMode={darkMode} />} />
                  <Route path="/StudentAdmission" element={<StudentAdmissionForm darkMode={darkMode} />} />
                  <Route path="/StudentView/:id" element={<StudentView darkMode={darkMode} />} />
                  <Route path="/EditStudentAdmission" element={<EditStudentAdmission darkMode={darkMode} />} />
                  <Route path="/StudentList" element={<StudentList darkMode={darkMode} />} />
                  <Route path="/TeacherList" element={<TeacherList darkMode={darkMode} />} />
                  <Route path="/StudentAttendance" element={<StudentAttendance darkMode={darkMode} />} />
                  <Route path="/AttendanceSheet" element={<AttendanceSheet darkMode={darkMode} />} />
                  <Route path="/ViewStudentFees" element={<ViewStudentFees darkMode={darkMode} />} />
                  <Route path="/FeeStructure" element={<FeeStructure darkMode={darkMode} />} />
                  <Route path="/FeeCollection" element={<FeeCollection darkMode={darkMode} />} />
                  <Route path="/FeeCollectionReport" element={<FeeCollectionReport darkMode={darkMode} />} />
                  {/* <Route path="/TeacherAttendanceSheet" element={<TeacherAttendanceSheet/>} /> */}
                  <Route path="/SubjectManagement" element={<SubjectManagement />} />
                  <Route path="/PeriodManagement" element={<PeriodManagement darkMode={darkMode} />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/SubjectCards" element={<SubjectCards />} />
                  <Route path="/AddAssignSubjectForm" element={< AddAssignSubjectForm />} />
                  <Route path="/EditSubject" element={< EditAssignSubjectForm />} />
                  <Route path="/AddNewClassForm" element={<AddNewClassForm />} />
                  <Route path="/EditClassForm" element={<EditClassForm />} />
                  <Route path="/ClassSectionGrid" element={<ClassSectionGrid />} />
                  <Route path="/AttendanceReport" element={<AttendanceReport />} />
                  <Route path="/MarkAttendance" element={<MarkAttendance />} />

                  <Route path="/AddEmployee" element={<AddEmployee darkMode={darkMode} />} />
                  <Route path="/EditEmployee" element={<EditEmployee darkMode={darkMode} />} />
                  <Route path="/EditTeacher" element={<EditTeacher darkMode={darkMode} />} />
                  <Route path="/EmployeeList" element={<EmployeeList darkMode={darkMode} />} />
                  <Route path="/AddBook" element={<AddBook darkMode={darkMode} />} />
                  <Route path="/TotalBooks" element={<TotalBooks darkMode={darkMode} />} />
                  <Route path="/IssueBooks" element={<IssueBooks darkMode={darkMode} />} />
                  <Route path="/ViewIssue" element={<ViewIssue darkMode={darkMode} />} />
                  <Route path="/ReturnBooks" element={<ReturnBooks darkMode={darkMode} />} />
                  <Route path="/Reports" element={<Reports darkMode={darkMode} />} />
                  <Route path="/Timetable" element={<Timetable darkMode={darkMode} />} />
                  <Route path="/ViewTimeTable" element={<ViewTimeTable darkMode={darkMode} />} />
                  <Route path="/EmployeeAttendance" element={<EmployeeAttendance darkMode={darkMode} />} />
                  <Route path="/EmployeeAttendanceReport" element={<EmployeeAttendanceReport darkMode={darkMode} />} />
                  <Route path="/AddExpense" element={<AddExpense />} />
                  <Route path="/ViewExpense" element={<ViewExpense />} />
                  <Route path="/AddExamSchedule" element={<AddExamSchedule darkMode={darkMode} />} />
                  <Route path="/ExamScheduleTable" element={<ExamScheduleTable darkMode={darkMode} />} />
                  <Route path="/AddEvent" element={<AddEvent darkMode={darkMode} />} />
                  <Route path="/AddExamSchedule" element={<AddExamSchedule darkMode={darkMode} />} />
                  <Route path="/ExamScheduleTable" element={<ExamScheduleTable darkMode={darkMode} />} />
                  <Route path="/MarkFormPage" element={<MarkFormPage darkMode={darkMode} />} />
                  <Route path="/ExamConfig" element={<ExamConfig darkMode={darkMode} />} />
                  <Route path="/ViewExamConfig" element={<ViewExamConfig darkMode={darkMode} />} />
                  <Route path="/StudentIDCard" element={<StudentIDCards darkMode={darkMode} />} />
                  <Route path="/ViewStudentID" element={<ViewStudentID darkMode={darkMode} />} />
                  <Route path="/Admission" element={<AddForm darkMode={darkMode} />} />
                  <Route path="/AddDiscount" element={<AddDiscount darkMode={darkMode} />} />
                  <Route path="/FeesInstallments" element={<AddInstallment darkMode={darkMode} />} />
                  <Route path="/PickupPoint" element={<PickupPoint darkMode={darkMode} />} />
                  <Route path="/Busroutes" element={<Busroutes darkMode={darkMode} />} />
                  <Route path="/Vehicle" element={<Vehicle darkMode={darkMode} />} />
                  <Route path="/VehicleAssign" element={<VehicleAssign darkMode={darkMode} />} />
                  <Route path="/PettyCash" element={<PettyCash darkMode={darkMode} />} />
                  <Route path="/RouteVehicleTable" element={<RouteVehicleTable darkMode={darkMode} />} />
                  <Route path="/StudentCertificates" element={<StudentCertificates darkMode={darkMode} />} />
                  <Route path="/StudentIDCardGenerator" element={<StudentIDCardGenerator darkMode={darkMode} />} />
                  <Route path="/EditTimetable/:classId" element={<EditTimetable />} />
                  <Route path="/ViewTimeTableTeacher" element={<ViewTimeTableTeacher />} />
                  <Route path="/ClassSectionReport" element={<ClassSectionReport />} />
                  <Route path="/StudentsReport" element={<StudentsReport />} />
                  <Route path="/StudentReport" element={<StudentReport />} />
                  <Route path="/GuardianReport" element={<GuardianReport />} />
                  <Route path="/HomeworkManagementPage" element={<HomeworkManagementPage />} />
                  <Route path="/CoCurricularActivities" element={<CoCurricularActivities />} />
                  <Route path="/GradePointScale" element={<GradePointScale />} />
                  <Route path="/EditStudentMarks" element={<EditStudentMarks />} />
                  <Route path="/CurricularActivityForm" element={<CurricularActivityForm />} />
                  <Route path="/StudentCurricularActivityList" element={<StudentCurricularActivityList />} />
                  <Route path="/ProfileView" element={<ProfileView />} /> 
                <Route path="/TestSchedule" element={<AddTestSchedule />} />
                <Route path="ParentSubjectList" element={<VisualGridDesign/>} />
                  <Route path="/TestMarks" element={<TestMarksFormPage />} />
                  <Route path="/EditTestMarks" element={<EditStudentTestMarks />} />
                  <Route path="/ViewTestSchedule" element={<ViewTestSchedule />} />
                  <Route path="/parentfeesreport" element={<FeesOfReport />} />
                  

                  <Route path="/" element={<AddNewClassForm />} />
                  {/* <Route path="*" element={<Navigate to="/dashboard" />} /> */}
                </Routes>
              </motion.div>
            </main>
          </>
        ) : (
          <Box
            sx={{
              minHeight: '100vh',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: theme.palette.background.default,
              padding: 2,
            }}
          >
            <Routes>
              <Route path="/*" element={<Login setAuthenticated={setAuthenticated} />} />
              <Route path="/forgotPassword" element={<ForgotPasswordForm />} />
            </Routes>
          </Box>
        )}
      </ThemeProvider>

    </Router>
  );
}

export default App;
