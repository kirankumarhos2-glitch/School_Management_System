import React, { useEffect, useState, useMemo } from "react";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Button,
  TextField,
  MenuItem,
  Pagination,
  Stack,IconButton ,Tooltip,
  Snackbar,Alert 
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
import API from "../api";


const StudentList = ({ darkMode }) => {
  const [students, setStudents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
   const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success", // "success" | "error"
  });



  // Chotu
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = userData.role !== undefined ? Number(userData.role) : null; // 0=Admin, 2=Teacher
  const rowsPerPage = 10;
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");


  const academicYearOptions = Array.from(
  new Set(students.map((s) => s.academicYear).filter(Boolean))
);



  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#6a3fb3" },
          secondary: { main: "#bca7f3" },
        },
        typography: {
          fontFamily: '"Poppins", sans-serif',
        },
      }),
    [darkMode]
  );



  // Chotu
 

  const fetchStudents = async () => {
    try {
      let response;
      
      if (userRole === 2) {
        // ✅ TEACHER LOGIC: Fetch only students for assigned classes
        console.log("Fetching Teacher Students...");
        response = await API.post("/teacher-my-students", { teacher_id: userData.id });
      } else {
        // ✅ ADMIN LOGIC: Fetch all students (Existing)
        response = await API.get("/StudentList");
      }

      // Handle response (Ensure it's an array)
      // Note: Admin API returns { students: [...] }, Teacher API returns { students: [...] }
      const data = response.data.students || [];
      
      setStudents(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]); // Fallback to empty
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (id) => {
    try {

      await API.delete(`/studentsDelete/${id}`);
      setStudents((prev) => prev.filter((s) => s.id !== id)); // update UI
         setSnackbar({
      open: true,
      message: "Student Deleted Successfully!",
      severity: "success",
    });

    } catch (error) {
      console.error("Error deleting student:", error);
    }
  };


  // const classOptions = Array.from(
  //   new Set(students.map((s) => s.currentClass).filter(Boolean))
  // );


//   const classOptions = Array.from(
//   new Set(
//     students
//       .map((s) =>
//         s.currentClass
//           ? s.currentClass.toString().replace(/\D/g, "")
//           : ""
//       )
//       .filter(Boolean)
//   )
// ).sort((a, b) => a - b);

const classOptions = useMemo(() => {
  // Filter students by selected academic year
  const filteredByYear = selectedAcademicYear
    ? students.filter((s) => s.academicYear === selectedAcademicYear)
    : students;

  // Extract unique, cleaned, sorted classes
  return Array.from(
    new Set(
      filteredByYear
        .map((s) =>
          s.currentClass ? s.currentClass.toString().replace(/\D/g, "") : ""
        )
        .filter(Boolean)
    )
  ).sort((a, b) => a - b);
}, [students, selectedAcademicYear]);


    const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };


// const filteredStudents = students
//   .filter((s) => {
//     const fullName = `${s.firstName || ""} ${s.lastName || ""}`.trim();
//     const nameMatch = fullName.toLowerCase().includes(searchTerm.toLowerCase());
//     const idMatch = String(s.student_id || "")
//       .toLowerCase()
//       .includes(searchTerm.toLowerCase());
//     const classMatch = !selectedClass || s.currentClass === selectedClass;
//     return (nameMatch || idMatch) && classMatch;
//   })
//   .sort((a, b) => {
//     const nameA = `${a.firstName || ""} ${a.lastName || ""}`.trim();
//     const nameB = `${b.firstName || ""} ${b.lastName || ""}`.trim();
//     return nameA.localeCompare(nameB);
//   });

const filteredStudents = students
  .filter((s) => {
    const fullName = `${s.first_name || ""} ${s.last_name || ""}`.trim();
    const nameMatch = fullName.toLowerCase().includes(searchTerm.toLowerCase());
    const idMatch = String(s.student_id || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const classMatch = !selectedClass || s.currentClass === selectedClass;
    const yearMatch =
      !selectedAcademicYear || s.academicYear === selectedAcademicYear;

    return (nameMatch || idMatch) && classMatch && yearMatch;
  })
  .sort((a, b) => {
    const nameA = `${a.first_name || ""} ${a.last_name || ""}`.trim();
    const nameB = `${b.first_name || ""} ${b.last_name || ""}`.trim();
    return nameA.localeCompare(nameB);
  });




  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const navigate = useNavigate();

const handleView = (id) => {
  
  navigate(`/StudentView/${id}`);
};




const handleFullRefresh = () => {
  fetchStudents();
  setCurrentPage(1);
  setSearchTerm("");
  setSelectedClass("");
  setSnackbar({ open: false, message: "", severity: "success" });
};

const commonTextFieldStyle = {
  
  "& .MuiOutlinedInput-root": {
    borderRadius: "50px",
    height: 40,
    top:"-3px",
    backgroundColor: darkMode ? theme.palette.background.paper : "#fff",
    "& fieldset": {
      borderColor: "#ccc",
    },
    "&:hover fieldset": {
      borderColor: "#7b1fa2",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#7b1fa2",
      borderWidth: 2,
    },
  },
  "& .MuiInputBase-input": {
    padding: "8px 14px",
    fontFamily: "'Poppins', sans-serif",
    fontSize: "0.9rem",
  },
  "& .MuiInputLabel-root": {
    fontFamily: "'Poppins', sans-serif",
    top: "-4px",
    "&.Mui-focused": { color: "#7b1fa2" },
  },
};


  return (
    <ThemeProvider theme={theme}>
       

      <Box sx={{ p: 3 }}>
        {/* <Typography variant="h5" sx={{ mb: 2 }}>
          Student List
        </Typography> */}

        {/* Search & Filter */}
        {/* <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <TextField
            label="Search by Name or ID"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            fullWidth
          />
          <TextField
            label="Filter by Class"
            select
            variant="outlined"
            size="small"
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setCurrentPage(1);
            }}
            fullWidth
          >
            <MenuItem value="">All Classes</MenuItem>
            {classOptions.map((cls, idx) => (
              <MenuItem key={idx} value={cls}>
                {cls}
              </MenuItem>
            ))}
          </TextField>
        </Stack> */}

<Stack
  direction={{ xs: "column", sm: "row" }}
  spacing={2}
  sx={{ mb: 3 }}
>
  <TextField
    label="Search by Name or ID"
    variant="outlined"
    size="small"
    value={searchTerm}
    onChange={(e) => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
    }}
    fullWidth
    sx={{...commonTextFieldStyle}}

  />

  <TextField
    label="Filter by Class"
    select
    variant="outlined"
    size="small"
    value={selectedClass}
    onChange={(e) => {
      setSelectedClass(e.target.value);
      setCurrentPage(1);
    }}
    fullWidth
               sx={{...commonTextFieldStyle}}

  >
    <MenuItem value="">All Classes</MenuItem>
    {classOptions.map((cls, idx) => (
      <MenuItem key={idx} value={cls}>
        {cls}
      </MenuItem>
    ))}
  </TextField>

  <TextField
    label="Filter by Academic Year"
    select
    variant="outlined"
    size="small"
    value={selectedAcademicYear}
    onChange={(e) => {
      setSelectedAcademicYear(e.target.value);
      setCurrentPage(1);
    }}
    fullWidth
               sx={{...commonTextFieldStyle}}

  >
    <MenuItem value="">All Years</MenuItem>
    {academicYearOptions.map((year, idx) => (
      <MenuItem key={idx} value={year}>
        {year}
      </MenuItem>
    ))}
  </TextField>

   <Tooltip title="Reload all" sx={{ float:"right",top:"-4px"}}>
              <IconButton onClick={handleFullRefresh} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
</Stack>



        {selectedClass === "" ? (
        <Typography color="text.secondary">
          Please select a class to view student list.
        </Typography>
      ) : students.length === 0 ? (
        <Typography color="text.secondary">No students found.</Typography>
      ) : (
        <>
            <TableContainer component={Paper}>
              <Table>
                <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                  <TableRow>
                    <TableCell>Photo</TableCell>
                    <TableCell>Student Id</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Admission Date</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>DOB</TableCell>
                    <TableCell>Phone Number</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedStudents.map((student, index) => {
                   

                    const fullName = `${student.first_name || ""} ${student.middle_name || ""} ${
                      student.last_name || ""
                    }`.trim();
                    return (
                      <TableRow key={index}>
                        <TableCell>
                         {student.photo_url ? (
                        <Avatar src={student.photo_url} alt={fullName} sx={{ width: 50, height: 50 }} />
                        ) : (
                   <Avatar sx={{ width: 50, height: 50 }}>
                       {fullName?.[0] || "?"}
                        </Avatar>
                   )}
                    
                        </TableCell>
                       
                        <TableCell>{student.student_id}</TableCell>
                        <TableCell>{fullName || "-"}</TableCell>
                        <TableCell>{student.email || "-"}</TableCell>
                        <TableCell>{student.admissionDate || "-"}</TableCell>
                        <TableCell>{student.currentClass || "-"}</TableCell>
                        <TableCell>{student.section || "-"}</TableCell>
                        <TableCell>{student.DOB || "-"}</TableCell>
                        <TableCell>{student.phone || "-"}</TableCell>
                        <TableCell>
                          <Box display="flex" justifyContent="center" gap={1} position="relative">
                            <Button
                              size="small"
                              variant="outlined"
                              color="primary"
                              sx={{
                                fontSize: "0.7rem",
                                minWidth: 55,
                                px: 0.5,
                                backgroundColor: "rgba(24, 144, 255, 1)", // Primary blue
                                color: "#fff",
                                borderColor: "rgba(24, 144, 255, 1)",
                                '&:hover': {
                                  backgroundColor: "rgba(24, 144, 255, 1)",
                                  borderColor: "rgba(24, 144, 255, 1)"
                                }
                              }}
                              //  onClick={() => handleView(student.id)}
                              // onClick={() => setViewStudent(student)}
                              onClick={() => navigate(`/StudentView/${student.id}`, {
    state: { 
        academicYear: student.academicYear,
        class: student.currentClass
    }
})}

                            >
                              View
                            </Button>
                           {userRole !== 2 && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="warning"
                              sx={{
                                fontSize: "0.7rem",
                                minWidth: 55,
                                px: 0.5,
                                backgroundColor: "rgba(148, 115, 255, 1)", // Warning orange
                                color: "#fff",
                                borderColor: "rgba(148, 115, 255, 1)",
                                '&:hover': {
                                  backgroundColor: "rgba(148, 115, 255, 1)",
                                  borderColor: "rgba(148, 115, 255, 1)"
                                }
                              }}
                              onClick={() =>
                                navigate("/StudentAdmission", {
                                  state: { studentData: student },
                                })
                              }
                            >
                              Edit
                            </Button>
                           )}
                           
                          {userRole !== 2 && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              sx={{
                                fontSize: "0.7rem",
                                minWidth: 55,
                                px: 0.5,
                                backgroundColor: " rgba(255, 77, 79, 1)", // Error red
                                color: "#fff",
                                borderColor: " rgba(255, 77, 79, 1)",
                                '&:hover': {
                                  backgroundColor: " rgba(255, 77, 79, 1)",
                                  borderColor: " rgba(255, 77, 79, 1)"
                                }
                              }}
                            onClick={() => handleDelete(student.id)} >
                              Delete          
                               </Button>  
                               )}
                                 </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Box sx={{ mt: 2, display: "flex", justifyContent: "end" }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(e, value) => setCurrentPage(value)}
                color="primary"
              />
            </Box>
          </>
        )}
      </Box>

       <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
         anchorOrigin={{ vertical: "top", horizontal: "center" }}
          // sx={{ mt: 20 }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ fontFamily: "Poppins" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

    </ThemeProvider>
  );
};

export default StudentList;
