import React, { useEffect, useState, useMemo } from "react";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Checkbox } from "@mui/material";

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

import API from "../api";

const StudentList  = ({ darkMode }) => {
  const [students, setStudents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
 const [classes, setClasses] = useState([]);

   const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success", // "success" | "error"
  });

  const rowsPerPage = 10;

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

  const fetchStudents = async (classNumber) => {
  if (!classNumber) return; // do nothing if no class selected

  try {
    const response = await API.get(`/students-by-class?class_number=${classNumber}`);
    setStudents(Array.isArray(response.data.students) ? response.data.students : []);
  } catch (error) {
    console.error("Error fetching students:", error);
    setStudents([]); // fallback
  }
};

useEffect(() => {
  if (selectedClass) {
    fetchStudents(selectedClass);
  }
}, [selectedClass]);

const fetchClasses = async () => {
  try {
    const response = await API.get("/classes-list");
    setClasses(response.data || []); // because your API returns an array directly
  } catch (error) {
    console.error("Error fetching classes:", error);
    setClasses([]);
  }
};
useEffect(() => {
  fetchStudents();
  fetchClasses();
}, []);


  const handleDelete = async (id) => {
    try {
      // await axios.delete(`http://localhost:8000/api/studentsDelete/${id}`);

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

///
const handleSelectStudent = (id) => {
  setSelectedStudents((prev) =>
    prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
  );
};

const handlePromote = async () => {
  if (selectedStudents.length === 0) {
    setSnackbar({
      open: true,
      message: "Please select at least one student to promote!",
      severity: "warning",
    });
    return;
  }

  try {
    const response = await API.post("/students/promote", {
      student_ids: selectedStudents,
    });

    setSnackbar({
      open: true,
      message: response.data.message || "Students promoted successfully!",
      severity: "success",
    });

    fetchStudents(); 
    setSelectedStudents([]); 
  } catch (error) {
    console.error("Error promoting students:", error);
    setSnackbar({
      open: true,
      message: "Failed to promote students!",
      severity: "error",
    });
  }
};

const handleSelectAll = (event) => {
  if (event.target.checked) {
    const allIds = students.map((s) => s.id);
    setSelectedStudents(allIds);
  } else {
    setSelectedStudents([]);
  }
};

///

  const classOptions = Array.from(
    new Set(students.map((s) => s.currentClass).filter(Boolean))
  );
    const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

const filteredStudents = students
  .filter((s) => {
    // const fullName = `${s.firstName || ""} ${s.lastName || ""}`.trim();
    const fullName = `${s.first_name || ""} ${s.middle_name || ""} ${s.last_name || ""}`.trim();

    const nameMatch = fullName.toLowerCase().includes(searchTerm.toLowerCase());
    const idMatch = String(s.student_id || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    // const classMatch = !selectedClass || s.currentClass === selectedClass;
    const classMatch = !selectedClass || Number(s.currentClass) === Number(selectedClass);
    return (nameMatch || idMatch) && classMatch;
  })
  .sort((a, b) => {
    const nameA = `${a.firstName || ""} ${a.lastName || ""}`.trim();
    const nameB = `${b.firstName || ""} ${b.lastName || ""}`.trim();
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
  return (
    <ThemeProvider theme={theme}>
        <Tooltip title="Reload all" sx={{ float:"right"}}>
              <IconButton onClick={handleFullRefresh} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>

      <Box sx={{ p: 3 }}>
        {/* <Button
  variant="contained"
  color="secondary"
  sx={{ mb: 2 }}
  onClick={handlePromote}
>
  Promote
</Button> */}

        {/* <Typography variant="h5" sx={{ mb: 2 }}>
          Student List
        </Typography> */}

        {/* Search & Filter */}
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
            {/* {classOptions.map((cls, idx) => (
              <MenuItem key={idx} value={cls}>
                {cls}
              </MenuItem> */}
            {/* ))} */}
            {[...new Set(classes.map((cls) => cls.name))].map((uniqueName, idx) => (
    <MenuItem key={idx} value={uniqueName}>
      {uniqueName}
    </MenuItem>
  ))}

          </TextField>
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
                    {/*  */}
                    {/* <TableCell padding="checkbox">
      <Checkbox
        color="primary"
        indeterminate={
          selectedStudents.length > 0 &&
          selectedStudents.length < students.length
        }
        checked={
          students.length > 0 && selectedStudents.length === students.length
        }
        onChange={handleSelectAll}
      />
      <Typography variant="body2" sx={{ ml: 1 }}>
          Check All
        </Typography>
    </TableCell> */}
    {/*  */}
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
                  {students.map((student, index) => {
                    const fullName = `${student.first_name || ""} ${student.middle_name || ""} ${
                      student.last_name || ""
                    }`.trim();
                    return (
                      <TableRow key={index}>
                        {/* <TableCell padding="checkbox">
    <Checkbox
      checked={selectedStudents.includes(student.id)}
      onChange={() => handleSelectStudent(student.id)}
      color="primary"
    />
  </TableCell> */}
                        <TableCell>
                          {student.photo ? (
                            <Avatar
                              src={student.photo_url}
                              alt={fullName || "Student"}
                              sx={{ width: 50, height: 50 }}
                            />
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
                        <TableCell>{student.class || "-"}</TableCell>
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
                               onClick={() => handleView(student.id)}
                              // onClick={() => setViewStudent(student)}
                            >
                              View
                            </Button>
                          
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
                            onClick={() => handleDelete(student.id)}
                            >
                              Delete
                            </Button>                           
                             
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
