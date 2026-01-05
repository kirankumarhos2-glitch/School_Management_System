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
  Stack,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import API from "../api";

// Helper function to safely get the last element of the array field from backend data
const getLastElement = (field) => {
  const arr = Array.isArray(field) ? field : field ? [field] : [];
  return arr.slice(-1)[0] || "-";
};

const StudentListPromotion = ({ darkMode }) => {
  const [students, setStudents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(""); // New State for Academic Year
  const [academicYears, setAcademicYears] = useState([]); // New State for Academic Year List
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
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

  // 1. Fetch Academic Years
  const fetchAcademicYears = async () => {
    try {
      const response = await API.get("/distinct-academic-years"); // Assuming this new endpoint exists
      const years = response.data.academicYears || [];
      setAcademicYears(years);
      // Set the latest year as the default selected year
      if (years.length > 0) {
        setSelectedAcademicYear(years[0]);
      }
    } catch (error) {
      console.error("Error fetching academic years:", error);
      setAcademicYears([]);
    }
  };

  // 2. Fetch Students by Class AND Academic Year
  const fetchStudents = async (className, academicYear) => {
    if (!className || !academicYear) {
      setStudents([]);
      return;
    }

    try {
      const response = await API.get(
        `/students-by-class?class=${className}&academicYear=${academicYear}` // Passing both filters
      );
      const rawData = Array.isArray(response.data.students)
        ? response.data.students
        : [];

      const normalized = rawData.map((s) => {
        const first = s.first_name ? s.first_name.trim() : "";
        const middle = s.middle_name ? s.middle_name.trim() : "";
        const last = s.last_name ? s.last_name.trim() : "";

        const name = `${first} ${middle} ${last}`.replace(/\s+/g, " ").trim();

        return {
          id: s.id,
          student_id: s.student_id,
          name: name || first,
          email: s.email,
          DOB: s.DOB,
          phone: s.phone,
          // Use the helper function for correct data display
          admissionDate: getLastElement(s.admissionDate),
          academicYear: getLastElement(s.academicYear),
          currentClass: getLastElement(s.currentClass),
          section: getLastElement(s.section),
          photo: s.photo,
          photo_url: s.photo
            ? `${import.meta.env.VITE_API_BASE_URL}/${s.photo}`
            : null,
        };
      });

      setStudents(normalized);
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await API.get("/classes-list");
      setClasses(response.data || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
      setClasses([]);
    }
  };

  // 3. Effects to fetch data
  useEffect(() => {
    fetchClasses();
    fetchAcademicYears(); // Fetch years on initial load
  }, []);

  useEffect(() => {
    // Re-fetch students whenever class or year changes
    if (selectedClass && selectedAcademicYear) {
      fetchStudents(selectedClass, selectedAcademicYear);
    } else {
      setStudents([]); // Clear list if both filters aren't set
    }
  }, [selectedClass, selectedAcademicYear]);

  // --- Student List Actions ---

  const handleDelete = async (id) => {
    try {
      await API.delete(`/studentsDelete/${id}`);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setSnackbar({
        open: true,
        message: "Student Deleted Successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting student:", error);
    }
  };

  const handleSelectStudent = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  const handlePromote = async () => {
    if (!selectedClass) {
      setSnackbar({
        open: true,
        message: "Select a class to promote from!",
        severity: "warning",
      });
      return;
    }

    const classNumber = parseInt(selectedClass.replace(/[^0-9]/g, ""), 10);
    if (isNaN(classNumber)) {
        setSnackbar({ open: true, message: "Invalid class selected for promotion!", severity: "error" });
        return;
    }

    if (selectedStudents.length === 0) {
      setSnackbar({
        open: true,
        message: "Please select at least one student!",
        severity: "warning",
      });
      return;
    }

    try {
      const response = await API.post("/students/promote", {
        from_class: classNumber, 
        student_ids: selectedStudents,
      });


//changes for promotion
      let msg = response.data.message || "Promotion successful!";
if (response.data.skipped_students?.length > 0) {
  msg += `\n\nSkipped: ${response.data.skipped_students.join(", ")}`;
}
setSnackbar({
  open: true,
  message: msg,
  severity:
    response.data.skipped_students?.length > 0 ? "warning" : "success",
});

      // Fetch remaining students in same class (after promotion)
      fetchStudents(selectedClass, selectedAcademicYear);
      setSelectedStudents([]);
    } catch (error) {
      console.error("Promotion error:", error);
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

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Filtering (only by search term, as class is handled in fetchStudents now)
  const filteredStudents = students
    .filter((s) => {
      const fullName = `${s.name || ""}`.trim(); 
      const nameMatch = fullName.toLowerCase().includes(searchTerm.toLowerCase());
      const idMatch = String(s.student_id || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return nameMatch || idMatch;
    })
    .sort((a, b) => {
      const nameA = a.name || "";
      const nameB = b.name || "";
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
    fetchClasses();
    fetchAcademicYears(); 
    setCurrentPage(1);
    setSearchTerm("");
    setSelectedClass("");
    setSelectedStudents([]);
    setSnackbar({ open: false, message: "", severity: "success" });
  };

    const outlinedFieldStyle = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": { borderColor: darkMode ? "#555" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
      backgroundColor: darkMode ? "#1c1c1e" : "#fff",
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#7b1fa2" },
  }; 


  return (
    <ThemeProvider theme={theme}>


      <Box sx={{ p: 3 }}>
        <Button
          variant="contained"
          color="secondary"
           sx={{
              backgroundColor: "#162c99",
              "&:hover": { backgroundColor: "#162c99" },
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
              color:"white",
              mb:3
            }}
          onClick={handlePromote}
          disabled={!selectedClass || selectedStudents.length === 0}
        >
          Promote ({selectedStudents.length})
        </Button>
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
                sx={outlinedFieldStyle}
          />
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
                sx={outlinedFieldStyle}
          >
            
            <MenuItem value="">Select Year</MenuItem>
            {academicYears.map((year, idx) => (
              <MenuItem key={idx} value={year}>
                {year}
              </MenuItem>
            ))}
          </TextField>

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
              sx={outlinedFieldStyle}
          disabled={!selectedAcademicYear}
         helperText={!selectedAcademicYear ? "Select Academic Year first" : ""}
        >
      <MenuItem value="">Select Class</MenuItem>
          {[...new Set(classes.map((cls) => cls.name))].map((uniqueName, idx) => (
        <MenuItem key={idx} value={uniqueName}>
      {uniqueName}
    </MenuItem>
  ))}
</TextField>

      <Tooltip title="Reload all" sx={{ float: "right" }}>
        <IconButton onClick={handleFullRefresh} size="small">
          <RefreshIcon />
        </IconButton>
      </Tooltip>

        </Stack>

        {selectedClass === "" || selectedAcademicYear === "" ? (
          <Typography color="text.secondary">
            Please select a **Class** and **Academic Year** to view the student
            list for promotion.
          </Typography>
        ) : students.length === 0 ? (
          <Typography color="text.secondary">
            No students found in **{selectedClass}** for year **
            {selectedAcademicYear}**.
          </Typography>
        ) : (
          <>
            <TableContainer component={Paper}>
             <Table
                                     sx={{
                                       minWidth: 900,
                                       "& thead th": {
                                         // backgroundColor: darkMode ? "#2c2f3e" : "rgba(244, 240, 255, 1)",
                                         backgroundColor: darkMode ? "#2c2f3e" : "#B197FC",
                                         fontWeight: "bold",
                                         padding: "6px 10px",
                                         // borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                                         whiteSpace: "nowrap",
                                       },
                                       "& tbody td": {
                                         padding: "6px 10px",
                                         backgroundColor: darkMode ? " #1d1d20ff" : "",
                                         // borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                                         fontSize: "0.85rem",
                                         whiteSpace: "nowrap",
                                       },
                                     }}
                                   >
                <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Stack direction="row" alignItems="center">
                        <Checkbox
                          color="primary"
                          indeterminate={
                            selectedStudents.length > 0 &&
                            selectedStudents.length < students.length
                          }
                          checked={
                            students.length > 0 &&
                            selectedStudents.length === students.length
                          }
                          onChange={handleSelectAll}
                      />
                
                        <Typography variant="body2" sx={{ ml: 2 }}>
                          Check All
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>Photo</TableCell>
                    <TableCell>Student Id</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Admission Date</TableCell>
                    <TableCell>Academic Year</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Section</TableCell>
                    <TableCell>DOB</TableCell>
                    <TableCell>Phone Number</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedStudents.map((student, index) => {
                    const fullName = student.name || "?";
                    return (
                      <TableRow key={index}>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedStudents.includes(student.id)}
                            onChange={() => handleSelectStudent(student.id)}
                            color="primary"
                          />
                        </TableCell>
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
                        <TableCell>{student.name || "-"}</TableCell>
                        <TableCell>{student.email || "-"}</TableCell>
                        <TableCell>{student.admissionDate || "-"}</TableCell>
                        <TableCell>{student.academicYear || "-"}</TableCell>
                        <TableCell>{student.currentClass || "-"}</TableCell>
                        <TableCell>{student.section || "-"}</TableCell>
                        <TableCell>{student.DOB || "-"}</TableCell>
                        <TableCell>{student.phone || "-"}</TableCell>
                        <TableCell>
                          <Box
                            display="flex"
                            justifyContent="center"
                            gap={1}
                            position="relative"
                          >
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
                                "&:hover": {
                                  backgroundColor: "rgba(24, 144, 255, 1)",
                                  borderColor: "rgba(24, 144, 255, 1)",
                                },
                              }}
                              onClick={() => navigate(`/StudentView/${student.id}`, {
    state: { 
        academicYear: student.academicYear,
        class: student.currentClass
    }
})}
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
                                "&:hover": {
                                  backgroundColor: "rgba(148, 115, 255, 1)",
                                  borderColor: "rgba(148, 115, 255, 1)",
                                },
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
                                "&:hover": {
                                  backgroundColor: " rgba(255, 77, 79, 1)",
                                  borderColor: " rgba(255, 77, 79, 1)",
                                },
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

export default StudentListPromotion;