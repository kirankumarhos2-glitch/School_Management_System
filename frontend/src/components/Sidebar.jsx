import React, { useState } from 'react';
import { FaRegCalendarAlt } from 'react-icons/fa'; 
import { FaBeer } from 'react-icons/fa'; 
import { MdAlarm } from 'react-icons/md'; 
import { IoAccessibility } from 'react-icons/io5'; 
import { FaListAlt } from 'react-icons/fa';
import { MdList } from 'react-icons/md';
import { AiFillStar } from 'react-icons/ai';
import { MdPerson } from 'react-icons/md';
import { MdOutlineDirectionsBusFilled } from 'react-icons/md';
import DirectionsBus from '@mui/icons-material/DirectionsBus';
import { MdLocationPin } from 'react-icons/md'
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Collapse,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  FaHome,
  FaUser,
  FaChartBar,
  FaBoxOpen,
  FaCog,
  FaSignOutAlt,
  FaChevronDown,
  FaChevronUp,
  FaChalkboardTeacher,
  FaCalendarCheck,
  FaClipboardList,
} from 'react-icons/fa';
import { NavLink } from 'react-router-dom';
import { FaMoneyCheckDollar } from "react-icons/fa6";
import { FaMoneyCheck,FaBookJournalWhills,FaBookBible } from "react-icons/fa6";
import { FaRupeeSign, FaSearchDollar,} from 'react-icons/fa';
import { TbReportSearch } from "react-icons/tb";
import { IoLibrary } from "react-icons/io5";
import { MdOutlinePostAdd ,MdOutlineSportsTennis,MdOutlineSportsScore} from "react-icons/md";
import { GiArmorUpgrade } from "react-icons/gi";
import { PiStudentFill } from "react-icons/pi";
import { PiExamFill } from "react-icons/pi";
import { BsFileEarmarkSpreadsheetFill } from "react-icons/bs";
import { FaUserGraduate } from "react-icons/fa";
import { MdAssignmentAdd } from "react-icons/md";
import { TbReportAnalytics } from "react-icons/tb";
import { MdEditDocument,MdOutlineSportsHandball   } from "react-icons/md";
import { LiaPassportSolid } from "react-icons/lia";
import { MdAddHomeWork,MdMapsHomeWork } from "react-icons/md";
import { IoIosPersonAdd } from "react-icons/io";
import { useEffect } from 'react';
import API from '../api';

const drawerWidth = 260;

export default function Sidebar({ isOpen, onClose, variant }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery('(max-width:600px)');

  // --- STATE VARIABLES ---
  const [classOpen, setClassOpen] = useState(false);
  const [subjectOpen, setSubjectOpen] = useState(false);   
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [studentOpen, setStudentOpen] = useState(false);
  const [feeMgmtOpen, setFeeMgmtOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [attendOpen, setAttendOpen] = useState(false);
  const [libraryOpen , setLibraryOpen] = useState(false);
  const [timetableOpen , setTimetableOpen] = useState(false);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [studentAttendanceOpen, setStudentAttendanceOpen] = useState(false);
  const [employeeAttendanceOpen, setEmployeeAttendanceOpen] = useState(false);
  const [expensesOpen, setExpensesOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [AddEventOpen , setAddEvent] = useState(false);
  const [examConfigOpen , setExamConfig] = useState(false);
  const [examScheduleOpen , setExamschedule] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [masterOpen, setMasterOpen] = useState(false);
  const [transportOpen , setTransport] = useState(false);
  const [reportsallOpen , setReportsallOpen] = useState(false);
  const [hwOpen,setHwOpen]= useState(false);
  const [actyOpen,setActyOpen]= useState(false);
   const [testOpen,setTestOpen]= useState(false);
  //  const [testmarksOpen,setTestMarksOpen]= useState(false);
  
   

  // --- 1. GET USER ROLE ---
const userData = JSON.parse(localStorage.getItem("user") || "{}");
// const studentId = JSON.parse(localStorage.getItem("user"))?.student_id;
const userRole = Number(userData.role);
 // parent linked student
// const academicYear = userData?.academicYear;


  const teacherAllowedSections = [
    'dashboard',
    'student',
    'class',
    'subject',
    'timeTable',
    'attendance',
    'studentAttendance',
    'HomeWork',
    'exam',
    'test',
    'Activity'
  ];
const parentAllowedSections = [
    'dashboard',
    'student',
    'subject',
    'timeTable',
    'fee',
    'attendance',
    'studentAttendance',
    'HomeWork',
    'exam',
    'test',
    
  ];

  //Student View
const [linkedStudentId, setLinkedStudentId] = useState(null);
useEffect(() => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user?.email) {
    API.post("/get-parent-student", { email: user.email })
      .then(res => {
        if (res.data?.student_id) {
          setLinkedStudentId(res.data.student_id);
        }
      })
      .catch(err => console.log(err));
  }
}, []);


  const canAccess = (section) => {

    if (userRole === 0 || userRole === 1) return true;
    

    if (userRole === 2) {
      return teacherAllowedSections.includes(section);
    }
    
   if(userRole === 4){
    return parentAllowedSections.includes(section);
   }
    return false;
  };

  const linkStyle = (isActive) => ({
    textDecoration: 'none',
    color: isActive ? '#fff' : isDark ? '#ccc' : '#333',
  });

  const activeBg = 'linear-gradient(145deg, #bca7f3, #6a3fb3)';
  const hoverBg = isDark ? '#2a2a2a' : 'rgba(0,0,0,0.05)';

  const handleToggleSection = (section) => {
    setClassOpen(section === 'class' ? !classOpen : false);
    setSubjectOpen(section === 'subject' ? !subjectOpen : false);
    setTeacherOpen(section === 'teacher' ? !teacherOpen : false);
    setStudentOpen(section === 'student' ? !studentOpen : false);
    setFeeMgmtOpen(section === 'fee' ? !feeMgmtOpen : false);
    setReportsOpen(section === 'reports' ? !reportsOpen : false);
    setAttendOpen(section === 'attendance' ? !attendOpen : false);
    setLibraryOpen(section === 'library' ? !libraryOpen : false);
    setTimetableOpen(section === 'timeTable' ? !timetableOpen : false);
    setExpensesOpen(section === 'expenses' ? !expensesOpen : false);
    setExamOpen(section === 'exam' ? !examOpen : false);
    setAddEvent(section === 'AddEvent' ? !AddEventOpen : false);
    setExamConfig(section === 'examConfig' ? !examConfigOpen : false);
    setExamschedule(section === 'examSchedule' ?!examScheduleOpen : false);
    setIdCardOpen(section === 'StudentIDCards' ?!idCardOpen : false);
    setMasterOpen(section === 'master' ? !masterOpen : false);
    setTransport(section === 'transport' ? !transportOpen : false);
    setReportsallOpen(section === 'AllReports' ? !reportsallOpen : false);
    setHwOpen(section === 'HomeWork' ? !hwOpen : false);
    setActyOpen(section === 'Activity' ? !actyOpen : false);
      setTestOpen(section === 'test' ? !testOpen : false);
     
      
    if (section === "attendance") {
      setAttendanceOpen(!attendanceOpen);
      if (attendanceOpen) {
        setStudentAttendanceOpen(false);
        setEmployeeAttendanceOpen(false);
      }
    } else if (section === "studentAttendance") {
      setStudentAttendanceOpen(!studentAttendanceOpen);
    } else if (section === "employeeAttendance") {
      setEmployeeAttendanceOpen(!employeeAttendanceOpen);
    }
  };

  return (
    <Drawer
      variant={variant}
      open={isOpen}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          border: 'none',
          top: variant === 'persistent' ? 64 : 0,
          height: variant === 'persistent' ? 'calc(100% - 64px)' : '100%',
          color: isDark ? '#fff' : '#333',
          background: isDark
            ? 'rgba(27, 27, 29, 0.5)' 
            : 'linear-gradient(180deg, #FFFFFF 0%, #D0C2FF 100%)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          boxShadow: '4px 0 12px rgba(0, 0, 0, 0.12)',
          overflowY: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          transition: 'all 0.4s ease-in-out',
        },
      }}
    >
      <Box p={2}>
        <Typography
          variant="subtitle2"
          sx={{
            color: isDark ? '#aaa' : '#888',
            mb: 2,
            fontWeight: 700,
            fontSize: '0.85rem',
            letterSpacing: 1,
          }}
        >
          MAIN MENU
        </Typography>

        <List>
          {/* Dashboard - Conditional Link based on Role */}
          {canAccess('dashboard') && (
            <NavLink to={userRole === 2 ? "/Teacherdashboard" :   userRole === 4  ? "/parent-dashboard" : "/dashboard"} style={({ isActive }) => linkStyle(isActive)}>
              {({ isActive }) => (
                <ListItemButton
                  onClick={() => isMobile && onClose()}
                  sx={{
                    mb: 1,
                    borderRadius: 2,
                    px: 2,
                    background: isActive ? activeBg : 'transparent',
                    '&:hover': { background: isActive ? activeBg : hoverBg },
                  }}
                >
                  <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
                    <FaHome />
                  </ListItemIcon>
                  <ListItemText
                    primary="Dashboard"
                    primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }}
                  />
                </ListItemButton>
              )}
            </NavLink>
          )}

          {/* masters */}
          {canAccess('master') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('master')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaBoxOpen />
                </ListItemIcon>
                <ListItemText primary="Master" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: masterOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {masterOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={masterOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/Admission" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdOutlinePostAdd />
                        </ListItemIcon>
                        <ListItemText primary="Generate ID" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/AddDiscount" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaMoneyCheckDollar />
                        </ListItemIcon>
                        <ListItemText primary="Add Discount" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/FeesInstallments" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaMoneyCheckDollar />
                        </ListItemIcon>
                        <ListItemText primary="Fees Installment" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/PettyCash" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaSearchDollar />
                        </ListItemIcon>
                        <ListItemText primary="Petty Cash" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/CoCurricularActivities" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdOutlineSportsTennis />
                        </ListItemIcon>
                        <ListItemText primary="Co Curricular Activities" primaryTypographyProps={{ fontWeight: 700, }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/GradePointScale" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <GiArmorUpgrade />
                        </ListItemIcon>
                        <ListItemText primary="GradePointScale" primaryTypographyProps={{ fontWeight: 700, }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

         
{canAccess('student') && (
  <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4 && linkedStudentId ? (
  <NavLink
    to={`/StudentView/${linkedStudentId}`}
    style={({ isActive }) => linkStyle(isActive)}
  >
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
          <FaUserGraduate />
        </ListItemIcon>
        <ListItemText primary="View Student" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (
      <>
        {/* 👇 Admin & Teacher version (full expandable menu) */}
        <ListItemButton onClick={() => handleToggleSection('student')} sx={{ borderRadius: 2, px: 2 }}>
          <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
            <FaUserGraduate />
          </ListItemIcon>
          <ListItemText primary="Students" primaryTypographyProps={{ fontWeight: 700 }} />
          <Box
            component="span"
            sx={{
              display: 'inline-block',
              transition: 'transform 0.3s ease',
              transform: studentOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          >
            {studentOpen ? <FaChevronUp /> : <FaChevronDown />}
          </Box>
        </ListItemButton>

        <Collapse in={studentOpen} timeout="auto" unmountOnExit>
          <List disablePadding>

            {/* Only Admin Can See Admission */}
            {(userRole === 0 || userRole === 1) && (
              <NavLink to="/StudentAdmission" style={({ isActive }) => linkStyle(isActive)}>
                {({ isActive }) => (
                  <ListItemButton
                    onClick={() => isMobile && onClose()}
                    sx={{
                      pl: 6,
                      py: 1,
                      borderRadius: 2,
                      background: isActive ? activeBg : 'transparent',
                      '&:hover': { background: isActive ? activeBg : hoverBg },
                    }}
                  >
                    <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                      <MdOutlinePostAdd />
                    </ListItemIcon>
                    <ListItemText primary="Admission Form" primaryTypographyProps={{ fontWeight: 700 }} />
                  </ListItemButton>
                )}
              </NavLink>
            )}

            {/* Student List (everyone except parent sees inside dropdown) */}
            <NavLink to="/StudentList" style={({ isActive }) => linkStyle(isActive)}>
              {({ isActive }) => (
                <ListItemButton
                  onClick={() => isMobile && onClose()}
                  sx={{
                    pl: 6,
                    py: 1,
                    borderRadius: 2,
                    background: isActive ? activeBg : 'transparent',
                    '&:hover': { background: isActive ? activeBg : hoverBg },
                  }}
                >
                  <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                    <FaClipboardList />
                  </ListItemIcon>
                  <ListItemText primary="Student List" primaryTypographyProps={{ fontWeight: 700 }} />
                </ListItemButton>
              )}
            </NavLink>

            {/* Promotion (admin only) */}
            {(userRole === 0 || userRole === 1) && (
              <NavLink to="/StudentListPromotion" style={({ isActive }) => linkStyle(isActive)}>
                {({ isActive }) => (
                  <ListItemButton
                    onClick={() => isMobile && onClose()}
                    sx={{
                      pl: 6,
                      py: 1,
                      borderRadius: 2,
                      background: isActive ? activeBg : 'transparent',
                      '&:hover': { background: isActive ? activeBg : hoverBg },
                    }}
                  >
                    <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                      <FaClipboardList />
                    </ListItemIcon>
                    <ListItemText primary="Student Promotion" primaryTypographyProps={{ fontWeight: 700 }} />
                  </ListItemButton>
                )}
              </NavLink>
            )}

            {/* Certificates (admin only) */}
            {(userRole === 0 || userRole === 1) && (
              <NavLink to="/StudentCertificates" style={({ isActive }) => linkStyle(isActive)}>
                {({ isActive }) => (
                  <ListItemButton
                    onClick={() => isMobile && onClose()}
                    sx={{
                      pl: 6,
                      py: 1,
                      borderRadius: 2,
                      background: isActive ? activeBg : 'transparent',
                      '&:hover': { background: isActive ? activeBg : hoverBg },
                    }}
                  >
                    <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20 }}>
                      <MdOutlinePostAdd />
                    </ListItemIcon>
                    <ListItemText primary="Certificates" primaryTypographyProps={{ fontWeight: 700 }} />
                  </ListItemButton>
                )}
              </NavLink>
            )}
          </List>
        </Collapse>
      </>
    )}
  </>
)}


          {/* Student ID Cards */}
          {canAccess('StudentIDCards') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('StudentIDCards')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaMoneyCheck />
                </ListItemIcon>
                <ListItemText primary="Students ID Card" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: idCardOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {idCardOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={idCardOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/ViewStudentID" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaClipboardList />
                        </ListItemIcon>
                        <ListItemText primary="view Student IDs" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/StudentIDCardGenerator" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <TbReportSearch />
                        </ListItemIcon>
                        <ListItemText primary="Generate ID Card" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Fee Management */}
          {canAccess('fee') && (
            <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4  ? (
 <NavLink to="/parentfeesreport" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
          <TbReportSearch />
        </ListItemIcon>
        <ListItemText primary="Fees Report" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (

            <>
              <ListItemButton onClick={() => handleToggleSection('fee')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaMoneyCheckDollar />
                </ListItemIcon>
                <ListItemText primary="Fee Management" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: feeMgmtOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {feeMgmtOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={feeMgmtOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  {['FeeStructure', 'FeeCollection', 'FeeCollectionReport'].map((path, index) => {
                    const labels = ['Fee Structure', 'Fee Collection','Fees Report'];
                    const icons = [<FaMoneyCheckDollar />, <FaRupeeSign />,<TbReportSearch />];
                    return (
                      <NavLink key={path} to={`/${path}`} style={({ isActive }) => linkStyle(isActive)}>
                        {({ isActive }) => (
                          <ListItemButton
                            onClick={() => isMobile && onClose()}
                            sx={{
                              pl: 6,
                              py: 1,
                              borderRadius: 2,
                              background: isActive ? activeBg : 'transparent',
                              '&:hover': { background: isActive ? activeBg : hoverBg },
                            }}
                          >
                            <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                              {icons[index]}
                            </ListItemIcon>
                            <ListItemText
                              primary={labels[index]}
                              primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }}
                            />
                          </ListItemButton>
                        )}
                      </NavLink>
                    );
                  })}
                </List>
              </Collapse>
            </>
          )}
           </>
          )}


          {/* Class Dropdown */}
          {canAccess('class') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('class')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaClipboardList />
                </ListItemIcon>
                <ListItemText primary="Classes" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: classOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {classOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={classOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  {(userRole === 0 || userRole === 1) && (
                  <NavLink to="/AddNewClassForm" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaSignOutAlt />
                        </ListItemIcon>
                        <ListItemText primary="Add Class" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  )}
                  <NavLink to="/ClassSectionGrid" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaSignOutAlt />
                        </ListItemIcon>
                        <ListItemText primary="View All Class" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Subject */}
          {canAccess('subject') && (
            <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4  ? (
    <NavLink to="/ParentSubjectList" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
            <FaSignOutAlt />
        </ListItemIcon>
        <ListItemText primary="View Subjects" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>

      
    )}
  </NavLink>

) : (
            
            <>
              <ListItemButton onClick={() => handleToggleSection('subject')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <IoLibrary />
                </ListItemIcon>
                <ListItemText primary="Subjects" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: subjectOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {subjectOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={subjectOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  {(userRole === 0 || userRole === 1) && (
                  <NavLink to="/AddAssignSubjectForm" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
                          <FaSignOutAlt />
                        </ListItemIcon>
                        <ListItemText primary="Add and Assign Subject" primaryTypographyProps={{ fontWeight: 700, }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  )}
                  <NavLink to="/SubjectCards" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
                          <FaSignOutAlt />
                        </ListItemIcon>
                        <ListItemText primary="Subject List" primaryTypographyProps={{ fontWeight: 700, }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
    )}
  </>
)}

          {/* timetable */}
          {canAccess('timeTable') && (

            <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4  ? (
  <NavLink to="/ViewTimeTable" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
          <MdList />
        </ListItemIcon>
        <ListItemText primary="View Time Table" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (
            <>
              <ListItemButton onClick={() => handleToggleSection('timeTable')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaBeer />
                </ListItemIcon>
                <ListItemText primary="Time Table" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: timetableOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {timetableOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={timetableOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  {(userRole === 0 || userRole === 1) && (
                  <NavLink to="/Timetable" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaRegCalendarAlt />
                        </ListItemIcon>
                        <ListItemText primary="Create & Assign Time Table" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  )}
                  <NavLink to="/ViewTimeTable" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdList />
                        </ListItemIcon>
                        <ListItemText primary="View Time Table" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/ViewTimeTableTeacher" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdList />
                        </ListItemIcon>
                        <ListItemText primary="View Time Table Teacher" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
    )}
  </>
)}

          {/* attendance */}
          {canAccess('attendance') && (

            <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4 && linkedStudentId ? (
 <NavLink to="/AttendanceReport" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
          <FaBeer />
        </ListItemIcon>
        <ListItemText primary="View Attedence Report" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (
            <>
              <ListItemButton onClick={() => handleToggleSection('attendance')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaCalendarCheck />
                </ListItemIcon>
                <ListItemText primary="Attendance" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: attendanceOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {attendanceOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={attendanceOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  {/* Student Attendance - Visible to Teacher & Admin */}
                  {canAccess('studentAttendance') && (
                    <>
                      <ListItemButton onClick={() => handleToggleSection('studentAttendance')} sx={{ pl: 4, borderRadius: 2 }}>
                        <ListItemText primary="Student" primaryTypographyProps={{ fontWeight: 700 }} /> 
                        <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: studentAttendanceOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                          {studentAttendanceOpen ? <FaChevronUp /> : <FaChevronDown />}
                        </Box>                        
                      </ListItemButton>            
                      <Collapse in={studentAttendanceOpen} timeout="auto" unmountOnExit>
                        <List disablePadding>
                          <NavLink to="/MarkAttendance" style={({ isActive }) => linkStyle(isActive)}>
                            {({ isActive }) => (
                              <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                                <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                                  < MdAlarm />
                                </ListItemIcon>
                                <ListItemText primary="Mark Attendance" primaryTypographyProps={{ fontWeight: 700 }} />
                              </ListItemButton>
                            )}
                          </NavLink>
                          <NavLink to="/AttendanceReport" style={({ isActive }) => linkStyle(isActive)}>
                            {({ isActive }) => (
                              <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                                <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                                  <FaBeer />
                                </ListItemIcon>
                                <ListItemText primary="Attendance List" primaryTypographyProps={{ fontWeight: 700 }} />
                              </ListItemButton>
                            )}
                          </NavLink>
                        </List>
                      </Collapse>
                    </>
                  )}

                  {/* Employee Attendance - Visible to Admin Only */}
                  {(userRole === 0 || userRole === 1) && (
                    <>
                      <ListItemButton onClick={() => handleToggleSection('employeeAttendance')} sx={{ pl: 4, borderRadius: 2 }}>
                        <ListItemText primary="Employee" primaryTypographyProps={{ fontWeight: 700 }} />
                        <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: employeeAttendanceOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                          {employeeAttendanceOpen ? <FaChevronUp /> : <FaChevronDown />}
                        </Box>
                      </ListItemButton>
                      <Collapse in={employeeAttendanceOpen} timeout="auto" unmountOnExit>
                        <List disablePadding>
                          <NavLink to="/EmployeeAttendance" style={({ isActive }) => linkStyle(isActive)}>
                            {({ isActive }) => (
                              <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                                <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                                  <MdAlarm />
                                </ListItemIcon>
                                <ListItemText primary="Employee Attendance" primaryTypographyProps={{ fontWeight: 700 }} />
                              </ListItemButton>
                            )}
                          </NavLink>
                          <NavLink to="/EmployeeAttendanceReport" style={({ isActive }) => linkStyle(isActive)}>
                            {({ isActive }) => (
                              <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                                <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                                  <FaBeer />
                                </ListItemIcon>
                                <ListItemText primary="Employee Attendance List" primaryTypographyProps={{ fontWeight: 700 }} />
                              </ListItemButton>
                            )}
                          </NavLink>
                        </List>
                      </Collapse>
                    </>
                  )}
                </List>
              </Collapse>
            </>
          )}
           </>
          )}

          {/* Employees */}
          {canAccess('teacher') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('teacher')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaChalkboardTeacher />
                </ListItemIcon>
                <ListItemText primary="Employees" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: teacherOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {teacherOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={teacherOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/AddEmployee" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <IoIosPersonAdd />
                        </ListItemIcon>
                        <ListItemText primary=" Add Employee" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/TeacherList" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaClipboardList />
                        </ListItemIcon>
                        <ListItemText primary="Teacher List" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/EmployeeList" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaClipboardList />
                        </ListItemIcon>
                        <ListItemText primary="Employee List" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Exam Config */}
          {canAccess('examConfig') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('examConfig')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <BsFileEarmarkSpreadsheetFill />
                </ListItemIcon>
                <ListItemText primary="Exam Configuration" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: examConfigOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {examConfigOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={examConfigOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/ExamConfig" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <TbReportSearch />
                        </ListItemIcon>
                        <ListItemText primary="Exam Configuration" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/ViewExamConfig" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaClipboardList />
                        </ListItemIcon>
                        <ListItemText primary="View Exam Config" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Exam */}
          {canAccess('exam') && (
            <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4 && linkedStudentId ? (
  <NavLink to="/EditStudentMarks" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
          <FaUserGraduate />
        </ListItemIcon>
        <ListItemText primary="View Exam Marks" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (


            <>
            
              <ListItemButton onClick={() => handleToggleSection('exam')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <PiExamFill />
                </ListItemIcon>
                <ListItemText primary="Exam" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: examOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {examOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={examOpen} timeout="auto" unmountOnExit>
                <List disablePadding>{(userRole === 0 || userRole === 1) && (
                  <NavLink to="/AddExamSchedule" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdAssignmentAdd />
                        </ListItemIcon>
                        <ListItemText primary="Add Exam Schedule" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  )}
                  {(userRole === 0 || userRole === 1) && (
                  <NavLink to="/ExamScheduleTable" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaClipboardList />
                        </ListItemIcon>
                        <ListItemText primary="Exam Schedule Table" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  )}
                  <NavLink to="/MarkFormPage" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <TbReportAnalytics />
                        </ListItemIcon>
                        <ListItemText primary="Marks Entry Form" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/EditStudentMarks" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdEditDocument />
                        </ListItemIcon>
                        <ListItemText primary="Edit Student Marks" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}
  </>
          )}


           {/* test */}
            {(userRole === 2 || userRole === 4) && (

              <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4 && linkedStudentId ? (
  <NavLink to="/EditTestMarks" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
        <MdEditDocument />
        </ListItemIcon>
        <ListItemText primary="View Test Marks" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (
            <>
              <ListItemButton onClick={() => handleToggleSection('test')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <PiExamFill />
                </ListItemIcon>
                <ListItemText primary="Test" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: testOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {testOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={testOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                
           
                  
                  <NavLink to="/TestSchedule" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdEditDocument />
                        </ListItemIcon>
                        <ListItemText primary="Add Test Schedule" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>

                  <NavLink to="/ViewTestSchedule" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdEditDocument />
                        </ListItemIcon>
                        <ListItemText primary="View Test Schedule" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                   
                  <NavLink to="/TestMarks" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdEditDocument />
                        </ListItemIcon>
                        <ListItemText primary="Test Marks" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                    
                    <NavLink to="/EditTestMarks" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdEditDocument />
                        </ListItemIcon>
                        <ListItemText primary="Edit Test Marks" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}
           </>
          )}


          {/* Activity */}
          {canAccess('Activity') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('Activity')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaUserGraduate />
                </ListItemIcon>
                <ListItemText primary="Activity Management" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: actyOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {actyOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={actyOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/CurricularActivityForm" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdOutlineSportsHandball />
                        </ListItemIcon>
                        <ListItemText primary="Curricular Activity Form" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/StudentCurricularActivityList" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <LiaPassportSolid />
                        </ListItemIcon>
                        <ListItemText primary="Curricular ActivityList" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Library - Admin Only */}
          {canAccess('library') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('library')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <IoLibrary />
                </ListItemIcon>
                <ListItemText primary="Library Management" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: libraryOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {libraryOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={libraryOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/AddBook" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaBookBible />
                        </ListItemIcon>
                        <ListItemText primary="Add Book" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/TotalBooks" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaBookJournalWhills />
                        </ListItemIcon>
                        <ListItemText primary="Total Books" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/IssueBooks" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaListAlt />
                        </ListItemIcon>
                        <ListItemText primary="Issue Book" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/ReturnBooks" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaBeer />
                        </ListItemIcon>
                        <ListItemText primary="Return Books" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/Reports" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaChartBar />
                        </ListItemIcon>
                        <ListItemText primary="Reports" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Expenses */}
          {canAccess('expenses') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('expenses')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaSearchDollar />
                </ListItemIcon>
                <ListItemText primary="Expenses" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    transition: 'transform 0.3s ease',
                    transform: expensesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                >
                  {expensesOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={expensesOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/AddExpense" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaRupeeSign />
                        </ListItemIcon>
                        <ListItemText primary="Add Expenses" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/ViewExpense" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaRegCalendarAlt />
                        </ListItemIcon>
                        <ListItemText primary="View Expenses" primaryTypographyProps={{ fontWeight: 700 }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* All Reports */}
          {canAccess('AllReports') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('AllReports')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <FaChartBar />
                </ListItemIcon>
                <ListItemText primary="Reports" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: reportsallOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {reportsallOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={reportsallOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/FeeCollectionReport" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <TbReportSearch />
                        </ListItemIcon>
                        <ListItemText primary="Fees Report" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/StudentsReport" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <TbReportSearch />
                        </ListItemIcon>
                        <ListItemText primary="Students Report" primaryTypographyProps={{ fontWeight: 700, }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* Transport */}
          {canAccess('transport') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('transport')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <DirectionsBus />
                </ListItemIcon>
                <ListItemText primary="Transport" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: transportOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {transportOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={transportOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/Busroutes" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdOutlineDirectionsBusFilled />
                        </ListItemIcon>
                        <ListItemText primary="Bus routes" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/PickupPoint" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdLocationPin />
                        </ListItemIcon>
                        <ListItemText primary="Pickup Point" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/Vehicle" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdOutlineDirectionsBusFilled />
                        </ListItemIcon>
                        <ListItemText primary="Vehicle" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/VehicleAssign" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdOutlineDirectionsBusFilled />
                        </ListItemIcon>
                        <ListItemText primary="Vehicle  Assign" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                  <NavLink to="/RouteVehicleTable" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdList />
                        </ListItemIcon>
                        <ListItemText primary="Route Vehicle Table" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          {/* HomeWork */}
          {canAccess('HomeWork') && (

              <>
    {/* 👇 If Parent → ONLY show a single direct Student List link */}
  {userRole === 4 && linkedStudentId ? (
<NavLink to="/HomeworkManagementPage" style={({ isActive }) => linkStyle(isActive)}>
    {({ isActive }) => (
      <ListItemButton
        onClick={() => isMobile && onClose()}
        sx={{
          borderRadius: 2,
          px: 2,
          background: isActive ? activeBg : 'transparent',
          '&:hover': { background: isActive ? activeBg : hoverBg },
        }}
      >
        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
         <MdAddHomeWork />
        </ListItemIcon>
        <ListItemText primary="Home Work" primaryTypographyProps={{ fontWeight: 700 }} />
      </ListItemButton>
    )}
  </NavLink>

) : (

            <>
              <ListItemButton onClick={() => handleToggleSection('HomeWork')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <MdMapsHomeWork />
                </ListItemIcon>
                <ListItemText primary="Home Work" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: hwOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {hwOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={hwOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/HomeworkManagementPage" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton
                        onClick={() => isMobile && onClose()}
                        sx={{
                          pl: 6,
                          py: 1,
                          borderRadius: 2,
                          background: isActive ? activeBg : 'transparent',
                          '&:hover': { background: isActive ? activeBg : hoverBg },
                        }}
                      >
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <MdAddHomeWork />
                        </ListItemIcon>
                        <ListItemText primary="Homework Management" primaryTypographyProps={{ fontWeight: 700, }} />
                      </ListItemButton>
                    )}
                  </NavLink>
                </List>
              </Collapse>
            </>
          )}

          </>
          )}

          {/* Exam Event */}
          {canAccess('AddEvent') && (
            <>
              <ListItemButton onClick={() => handleToggleSection('AddEvent')} sx={{ borderRadius: 2, px: 2 }}>
                <ListItemIcon sx={{ color: '#6a3fb3', minWidth: 40 }}>
                  <AiFillStar />
                </ListItemIcon>
                <ListItemText primary="Add Event" primaryTypographyProps={{ fontWeight: 700 }} />
                <Box component="span" sx={{ display: 'inline-block', transition: 'transform 0.3s ease', transform: AddEventOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                  {AddEventOpen ? <FaChevronUp /> : <FaChevronDown />}
                </Box>
              </ListItemButton>
              <Collapse in={AddEventOpen} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <NavLink to="/AddEvent" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaBoxOpen />
                        </ListItemIcon>
                        <ListItemText primary="Add Event" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>


                    )}
                  </NavLink>
{/* 
                                    <NavLink to="/ParentSubjectList" style={({ isActive }) => linkStyle(isActive)}>
                    {({ isActive }) => (
                      <ListItemButton onClick={() => isMobile && onClose()} sx={{ pl: 6, py: 1, borderRadius: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                        <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 20, mr: 1 }}>
                          <FaBoxOpen />
                        </ListItemIcon>
                        <ListItemText primary="Parent Subject List" primaryTypographyProps={{ fontWeight: 700, sx: { whiteSpace: 'nowrap' } }} />
                      </ListItemButton>

                      
                    )}
                  </NavLink> */}
                </List>
              </Collapse>
            </>
          )}

          {/* Settings */}
          <NavLink to="/settings" style={({ isActive }) => linkStyle(isActive)}>
            {({ isActive }) => (
              <ListItemButton onClick={() => isMobile && onClose()} sx={{ mb: 1, borderRadius: 2, px: 2, background: isActive ? activeBg : 'transparent', '&:hover': { background: isActive ? activeBg : hoverBg } }}>
                <ListItemIcon sx={{ color: isActive ? '#fff' : '#6a3fb3', minWidth: 40 }}>
                  <FaCog />
                </ListItemIcon>
                <ListItemText primary="Settings" primaryTypographyProps={{ fontWeight: 700 }} />
              </ListItemButton>
            )}
          </NavLink>

        </List>
      </Box>
    </Drawer>
  );
}