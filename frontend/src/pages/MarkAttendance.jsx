import React, { useEffect, useState, useMemo } from "react";
import API from "../api";
import {
  Box,
  Typography,
  Select,
  CssBaseline,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  Button,
  Checkbox,
  Pagination,
  Container,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { color, motion } from "framer-motion";
import "@fontsource/poppins";
import axios from "axios";


// const classList = ["10", "9", "8", "7"];
// const students = [
//   { name: "ANUSHA H", studentID: "GTRAC000558", class: "10" },
//   { name: "PRASHANTH", studentID: "GTRAC000559", class: "10" },
//   { name: "UMA J", studentID: "GTRAC000569", class: "9" },
//   { name: "SUHAS M D", studentID: "GTRAC000570", class: "8" },
//   { name: "SUHAS", studentID: "GTRAC000590", class: "8" },
//   { name: "RAJU", studentID: "GTRAC000578", class: "7" },
// ];

const MarkAttendance = ({ darkMode }) => {
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#6a3fb3" },
          secondary: { main: "#bca7f3" },
        },
        typography: { fontFamily: '"Poppins", sans-serif', fontSize: 13 },
      }),
    [darkMode]
  );

  const [selectedClass, setSelectedClass] = useState("");
  const [section, setSection] = useState("");
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [attendance, setAttendance] = useState({});
  const [selectedStudents, setSelectedStudents] = useState({});
  const [markedStudents, setMarkedStudents] = useState([]);
  const [isAlreadyMarked, setIsAlreadyMarked] = useState(false);
  const [editConfirmed, setEditConfirmed] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const [students, setStudents] = useState([]);

  const [classList, setClassList] = useState([]);

  const [selectedSection, setSelectedSection] = useState("");
  const [classId, setClassId] = useState(null);
   const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });



  useEffect(() => {
    (async () => {
      try {
        const res = await API.get("/admin/attendance/classes-list");
        const rows = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setClassList(rows);
      } catch (e) {
        console.error("Failed to load classes-list:", e);
      }
    })();
  }, []);

  // unique class names for Class dropdown
  const classNameOptions = useMemo(() => {
    const names = classList.map(c => c.name).filter(Boolean);
    return Array.from(new Set(names));
  }, [classList]);

  // sections filtered by selected class
  const sectionOptions = useMemo(() => {
    if (!selectedClass) return [];
    const secs = classList
      .filter(c => c.name === selectedClass)
      .map(c => c.section)
      .filter(Boolean);
    return Array.from(new Set(secs));
  }, [classList, selectedClass]);

  // compute classId when both chosen
  useEffect(() => {
    if (!selectedClass || !selectedSection) {
      setClassId(null);
      return;
    }
    const match = classList.find(
      c => c.name === selectedClass && c.section === selectedSection
    );
    setClassId(match?.id ?? null);
  }, [selectedClass, selectedSection, classList]);


  // useEffect(() => {
  //   if (selectedClass && section && selectedDate) {
  //     axios
  //       .get(`http://localhost:8000/api/students-list-attendance`, {
  //         params: {
  //           className: selectedClass,
  //           section: section
  //         }
  //       })
  //       .then((res) => {
  //         setStudents(res.data);
  //       })
  //       .catch((err) => {
  //         console.error("Error fetching students:", err);
  //       });
  //   }
  // }, [selectedClass, section, selectedDate]);


  const navigate = useNavigate();


  const handleToggle = (studentID) => {
    setAttendance((prev) => ({ ...prev, [studentID]: !prev[studentID] }));
  };

  const handleCheckboxToggle = (studentID) => {
    setSelectedStudents((prev) => ({ ...prev, [studentID]: !prev[studentID] }));
  };

   const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleSubmit = async () => {
  if (!selectedClass || !selectedSection || !selectedDate) {
    alert("Please select class, section and date.");
      setSnackbar({
          open: true,
          message: res.data.message || "Failed to return book!",
          severity: "warning",
        });
    return;
  }

  try {
    const { data } = await API.get("/admin/attendance/students-list",
      {
        params: {
          className: selectedClass,
          section: selectedSection,
          // your backend shows "16-08-2025" (DD-MM-YYYY)
          date: selectedDate.format("DD-MM-YYYY"),
        },
      }
    );

    // data = { class, section, date, data: [ {student_id, name, date, status}, ... ] }
    const rawRows = Array.isArray(data?.data) ? data.data : [];

    const list = rawRows.map((r) => ({
      studentID: String(r.student_id),
      name: r.name ?? "",
      // bake class/section into each row so filter/render work
      class: data?.class ?? selectedClass,
      section: data?.section ?? selectedSection,
      date: data?.date ?? selectedDate.format("DD-MM-YYYY"),
      status: Number(r.status) === 1, // present = true
    }));

    setStudents(list);

    // Build attendance map from status returned
    const attendanceMap = {};
    list.forEach((s) => {
      attendanceMap[s.studentID] = s.status === true;
    });
    setAttendance(attendanceMap);

    setMarkedStudents(list.filter((s) => attendanceMap[s.studentID]));
    setIsAlreadyMarked(false);
    setEditConfirmed(false);
    setShowTable(true);
    setCurrentPage(1);
  } catch (err) {
    console.error("Error fetching students:", err);
    const msg =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors ?? {}).flat().join("\n") ||
      "Couldn't load students. Please try again.";
    // alert(msg);
      setSnackbar({
          open: true,
          message: msg,
          severity: "warning",
        });
  }
};



const handleMark = async () => {
  if (!selectedClass || !selectedSection || !selectedDate) {
    setSnackbar({
      open: true,
      message: "Please select class, section and date before marking attendance.",
      severity: "error",
    });
    return;
  }

  const scope = students.filter(
    (s) => s.class === selectedClass && s.section === selectedSection
  );

  // Build absent IDs
  const absent_student_ids = scope
    .filter((s) => !attendance[s.studentID])
    .map((s) => String(s.studentID));

  try {
    await API.post("/admin/attendance/submit-attendance", {
      className: selectedClass,
      section: selectedSection,
      date: selectedDate.format("DD-MM-YYYY"),
      absent_student_ids,
      admin_name: "Admin User",
    });

    // ✅ Build a full attendance list (both present & absent)
    const allMarked = scope.map((s) => ({
      ...s,
      isPresent: !absent_student_ids.includes(String(s.studentID)),
    }));

    setMarkedStudents(allMarked); // ✅ now always has data
    setIsAlreadyMarked(true);

    setSnackbar({
      open: true,
      message: "Attendance submitted successfully!",
      severity: "success",
    });
  } catch (err) {
    console.error("Error saving attendance:", err);
    setSnackbar({
      open: true,
      message: "Failed to submit attendance.",
      severity: "error",
    });
  }
};




  const filteredStudents =
    selectedClass && selectedDate ? students.filter((s) => s.class === selectedClass) : students;

  const allSelected = filteredStudents.every(
    (student) => selectedStudents[student.studentID]
  );

  const handleSelectAll = () => {
    const updated = {};
    if (!allSelected) {
      filteredStudents.forEach((s) => {
        updated[s.studentID] = true;
      });
    }
    setSelectedStudents(allSelected ? {} : updated);
  };

  const handleViewReport = () => {
    navigate("/AttendanceReport", {
      state: {
        date: selectedDate.format("YYYY-MM-DD"),
        class: selectedClass,
        attendance: markedStudents, // now contains both present & absent
      },
    });
  };

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );




  const commonInputStyle = {


    "& .MuiOutlinedInput-root": {
      borderRadius: 5,
      backgroundColor: darkMode ? "#1e1e1e" : "#fff",
      height: 40,

      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#8b68c7ff", // Default border color

      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3", // On hover
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3", // On focus
        borderWidth: 2,
      },
    },
    "& .MuiInputBase-input": {
      fontSize: "0.9rem",
      fontFamily: "Poppins, sans-serif",
      height: "100%",
      boxSizing: "border-box",
      padding: "10px",

    },
    "& .MuiInputLabel-root": {
      color: "#6a3fb3",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#6a3fb3",
    },


  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box p={5}>
        {!showTable ? (

          <Container maxWidth="sm">

            <Paper
              sx={{
                borderRadius: 4,
                overflow: "hidden",
                backgroundColor: darkMode ? "#121212" : "#f9f9ff",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              }}
            >
              {/* Header */}
              <Box sx={{ backgroundColor: "#a188f7", py: 2, textAlign: "center" }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", color: "#fff" }}>
                  Add Attendance
                </Typography>
              </Box>

              {/* Form Fields */}
              <Box sx={{ p: 3, }}>


                <InputLabel sx={{ color: "rgba(42, 6, 129, 1)", }}>
                  Select Class
                </InputLabel>
                <TextField
                  select
                  fullWidth
                  sx={{ ...commonInputStyle, mb: 2 }}
                  name="className"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                >
                  <MenuItem value="">Select</MenuItem>
                  {classNameOptions.map((name) => (
                    <MenuItem key={name} value={name}>
                      {name}
                    </MenuItem>
                  ))}
                </TextField>



                <InputLabel sx={{ color: "rgba(42, 6, 129, 1)", }}>
                  Select Section
                </InputLabel>
                <TextField
                  select
                  fullWidth
                  sx={{ ...commonInputStyle, mb: 2 }}
                  name="section"
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  disabled={!selectedClass}
                >
                  <MenuItem value="">Select</MenuItem>
                  {sectionOptions.map((sec) => (
                    <MenuItem key={sec} value={sec}>
                      {sec}
                    </MenuItem>
                  ))}
                </TextField>


                <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>
                  Date
                </InputLabel>

                <TextField
                  fullWidth
                  size="small"
                  sx={{ ...commonInputStyle, mb: 2 }}
                  type="date"
                  value={selectedDate.format("YYYY-MM-DD")}
                  onChange={(e) => setSelectedDate(dayjs(e.target.value))}
                />


                <Box sx={{ mt: 2, textAlign: "center" }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSubmit}
                    sx={{ textTransform: "none", px: 3, borderRadius: 5 }}
                  >
                    Submit
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Container>

        ) : (



          <>
            <Paper sx={{ background: "rgba(244, 246, 255, 1)", p: 2 }}>
              <TableContainer sx={{ borderRadius: 2, overflowX: "hidden", px: 5 }}>

                <Typography
                  variant="h5"
                  fontWeight="bold"
                  align="center"
                  sx={{
                    fontSize: { xs: "1.4rem", md: "2.125rem" },
                    background: " rgba(114, 32, 128, 1)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    mb: 2,
                    fontFamily: "Poppins, sans-serif",
                    fontWeight: 700,
                  }}
                >
                  Mark Student Attendance
                </Typography>

                <Typography
                  align="center"
                  sx={{
                    fontSize: { xs: "1.2rem", md: "1.2rem" },
                    mb: 3,
                    fontFamily: "Poppins, sans-serif",
                    fontWeight: 400,
                    fontWeight: "bold",


                  }}
                >
                  Class:{" "}
                  <Box component="span" sx={{ color: "#4e5db3ff", fontWeight: 500, fontWeight: "bold", mr: 1 }}>
                    {selectedClass}
                  </Box>
                  , Section:{" "}
                  <Box component="span" sx={{ color: "#4e5db3ff", fontWeight: 500, fontWeight: "bold", mr: 1 }}>
                    {selectedSection}
                  </Box>
                  ,  Date:{" "}
                  <Box component="span" sx={{ color: "#4e5db3ff", fontWeight: 500, fontWeight: "bold" }}>
                    {selectedDate ? dayjs(selectedDate).format("DD/MM/YYYY") : ""}
                  </Box>
                </Typography>
                <Table
                  sx={{
                    // minWidth: 900,
                    // borderRadius:"10",
                    border: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                    "& thead th": {
                      backgroundColor: darkMode ? "#2c2f3e" : " rgba(244, 240, 255, 1)",
                      fontWeight: "bold",
                      fontSize: "0.85rem",
                      padding: "6px 10px",

                      borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                      whiteSpace: "nowrap",
                    },
                    "& tbody td": {
                      padding: "0px 10px",
                      backgroundColor: darkMode ? " #1d1d20ff" : "",
                      borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                      fontSize: "0.85rem",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableHead>
                    <TableRow>
               
                      <TableCell>Student ID</TableCell>
                      <TableCell>Student Name</TableCell>
                      <TableCell>Class</TableCell>
                      <TableCell>Attendance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudents.length > 0 ? (
                      paginatedStudents.map((student) => (
                        <TableRow key={student.studentID}>
                       
                          <TableCell>{student.studentID}</TableCell>
                          <TableCell>{student.name}</TableCell>
                          <TableCell>{student.class}</TableCell>
                          <TableCell>
                            <Switch
                              checked={!!attendance[student.studentID]}
                              onChange={() => handleToggle(student.studentID)}
                              color="primary"
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No students found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>

                <Box m={1} display="flex" justifyContent="flex-end">
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={(e, page) => setCurrentPage(page)}
                    variant="outlined"
                    color="primary"
                  />
                </Box>
              </TableContainer>

              {/* Action Buttons */}
              <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
                <motion.button
                  onClick={handleMark}
                  disabled={!selectedClass || !selectedDate}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    fontSize: "0.7rem",
                    minWidth: 55,
                    padding: "4px 12px",
                    background: "linear-gradient(to right, #6a3fb3, #bca7f3)",
                    border: "none",
                    borderRadius: 4,
                    color: "black",
                    cursor: "pointer",
                  }}
                >
                  {isAlreadyMarked ? "Edit Attendance" : "Mark Attendance"}
                </motion.button>
           
                <motion.button
                  onClick={handleViewReport}
                  disabled={!markedStudents.length}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    fontSize: "0.7rem",
                    minWidth: 55,
                    padding: "4px 12px",
                    background: "linear-gradient(to right, #6a3fb3, #bca7f3)",
                    border: "none",
                    borderRadius: 4,
                    color: "black",
                    cursor: "pointer",
                  }}
                >
                  View Report
                </motion.button>
              </Box>
            </Paper>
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

export default MarkAttendance;
