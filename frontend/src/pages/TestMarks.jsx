import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  MenuItem,
  useTheme,
  Snackbar,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  TableContainer,
} from "@mui/material";

// --- API SETUP ---
const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("authToken");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export default function TestMarksFormPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // User Data
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const teacherId = userData.id;

  // --- State ---
  const [loading, setLoading] = useState(false);
  
  // Dropdowns
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [testNames, setTestNames] = useState([]); // Fetched from DB

  // Form Selections
  const [className, setClassName] = useState(""); // This is class_id
  const [section, setSection] = useState("");
  
  // Dynamic Year
  const currentYear = new Date().getFullYear();
  const nextYearStr = (currentYear + 1).toString().slice(-2);
  const [year, setYear] = useState(`${currentYear}-${nextYearStr}`);

  const [selectedTestName, setSelectedTestName] = useState(""); 

  // Table Data
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]); 
  const [submittedData, setSubmittedData] = useState(null); 

  // Marks Data
  const [marks, setMarks] = useState({}); 

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  // Styles
  const inputStyle = {
    mb: 3,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
      "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
    },
    "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif", "&.Mui-focused": { color: "#7b1fa2" } },
  };

  // --- 1. Fetch Teacher's Classes ---
  useEffect(() => {
    if (!teacherId) return;
    API.post("/teacher-classes-for-exam", { teacher_id: teacherId })
      .then((res) => {
        if (Array.isArray(res.data)) setClasses(res.data);
      })
      .catch((err) => console.error("Error fetching classes", err));
  }, [teacherId]);

  // --- 2. Auto-set Section when Class Selected ---
  useEffect(() => {
    if (!className) { setSections([]); setSection(""); return; }
    const clsObj = classes.find(c => c.id === className);
    if (clsObj) {
        setSections([{ section: clsObj.section }]); 
        setSection(clsObj.section);
    }
  }, [className, classes]);

  // --- 3. Fetch Test Names (Based on Class & Year) ---
  useEffect(() => {
    if (!className || !year) { setTestNames([]); return; }
    
    API.post("/get-exam-names", { class_id: className, year: year })
      .then((res) => {
        // Expecting { data: [{ testName: "unit1" }, ...] }
        const names = res.data.data || [];
        setTestNames(names.map(n => n.testName));
      })
      .catch((err) => console.error(err));
  }, [className, year]);


  // --- 4. THE "NEXT" BUTTON (Fetch Students & Schedule) ---
  const handleNext = async (e) => {
    e.preventDefault();

    if (!className || !section || !year || !selectedTestName) {
      setSnackbar({ open: true, message: "Please fill all fields", severity: "error" });
      return;
    }

    setLoading(true);

    try {
      // A. Fetch Students
      // Note: Adjust this endpoint if you have a specific teacher student list endpoint
      const stuRes = await API.get(`/TeststudentsList`, {
          params: { class: className, academicYear: year } 
      });
      const studentList = stuRes.data.students || stuRes.data || [];

      // B. Fetch Schedule Details (To get Max Marks for these subjects)
      const subjectRes = await API.post(`/get-schedule-details`, {
         teacher_id: teacherId, 
         classId: className,
         testName: selectedTestName,
         year: year
      });
      
      const subjectList = subjectRes.data.subjects || [];

      if (subjectList.length === 0) {
        setSnackbar({ open: true, message: "No subjects found assigned to you in this test schedule.", severity: "warning" });
        setLoading(false);
        return;
      }

      setStudents(studentList);
      setSubjects(subjectList);
      setSubmittedData({ className, section, year, selectedTestName });
      setMarks({}); 
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Error fetching data.", severity: "error" });
    } finally {
      setLoading(false);
    }
  };


  // --- 5. Handle Marks Input with Validation ---
  const handleMarksChange = (studentId, subjectName, maxMarks, value) => {
    if (value < 0) return;
    
    // Validation: Cannot exceed max marks defined in schedule
    if (Number(value) > maxMarks) {
        setSnackbar({ 
            open: true, 
            message: `Marks for ${subjectName} cannot exceed ${maxMarks}`, 
            severity: "warning" 
        });
        return; 
    }

    setMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [subjectName]: value,
      },
    }));
  };

  // --- 6. Save Marks ---
  const handleSaveMarks = async () => {
    if(!students.length) return;

    const payload = students.map((stu) => {
        // Map marks to subjects
        const details = subjects.map((subj) => ({
            subject: subj.subject,
            total_marks: subj.totalMarks,
            obtained_marks: marks[stu.id]?.[subj.subject] || 0
        }));

        // Grand total
        const grandTotal = details.reduce((acc, curr) => acc + Number(curr.obtained_marks), 0);

        return {
            student_id: stu.student_id, 
            class_id: className,
            section: section,
            year: year,
            test_name: selectedTestName,
            details: details,
            grand_total: grandTotal
        };
    });

    try {
        await API.post("/save-marks", payload);
        setSnackbar({ open: true, message: "Marks saved successfully!", severity: "success" });
        setTimeout(() => {
  handleReset();
}, 1000);
    } catch (err) {
        setSnackbar({ open: true, message: "Failed to save marks.", severity: "error" });
    }
  };

  const handleReset = () => {
    setClassName(""); setSection(""); setSelectedTestName("");
    setSubmittedData(null); setStudents([]); setSubjects([]); setMarks({});
  };

  const handleCloseSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{
        display: "flex", flexDirection: "column", alignItems: "center",
        fontFamily: "Poppins, sans-serif", backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",
        minHeight: "100vh", p: 2,
    }}>
      {/* ---------------- FILTER FORM ---------------- */}
      <Paper elevation={0} sx={{
          width: "100%", maxWidth: "470px", borderRadius: "16px", overflow: "hidden",
          border: "1px solid #d4c4f3", backgroundColor: isDark ? theme.palette.background.paper : "#fff",
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)", mb: 4
      }}>
        <Box sx={{ backgroundColor: "#a78bfa", py: 1.5, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "#fff", fontWeight: 600, fontSize: "1rem" }}>
            Marks Entry Form
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleNext} sx={{ p: 3 }}>
          
          {/* Class Dropdown */}
          <TextField select label="Class" value={className} onChange={(e) => setClassName(e.target.value)} fullWidth sx={inputStyle} size="small">
            <MenuItem value="">Select Class</MenuItem>
            {classes.map((cls, idx) => <MenuItem key={idx} value={cls.id}>{cls.name} ({cls.section})</MenuItem>)}
          </TextField>

          {/* Section & Year */}
          <TextField label="Section" value={section} fullWidth sx={inputStyle} size="small" InputProps={{ readOnly: true }} />
          <TextField label="Year" value={year} fullWidth sx={inputStyle} size="small" InputProps={{ readOnly: true }} />

          {/* Test Name Dropdown (Dynamic) */}
          <TextField select label="Test Name" value={selectedTestName} onChange={(e) => setSelectedTestName(e.target.value)} fullWidth sx={inputStyle} size="small" disabled={!className}>
            <MenuItem value="">Select Name</MenuItem>
            {testNames.map((name, idx) => <MenuItem key={idx} value={name}>{name}</MenuItem>)}
          </TextField>

          <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
            <Button type="submit" variant="contained" disabled={loading} sx={{ bgcolor: "#6366f1", borderRadius: "20px", px: 4, "&:hover": { bgcolor: "#4f46e5" } }}>
              {loading ? "Loading..." : "Next"}
            </Button>
            <Button variant="contained" onClick={handleReset} sx={{ bgcolor: "#FF8C42", borderRadius: "20px", px: 4, "&:hover": { bgcolor: "#e67e22" } }}>
              Reset
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* ---------------- MARKS TABLE ---------------- */}
      {submittedData && (
        <Paper elevation={0} sx={{
            width: "100%", maxWidth: "1000px", borderRadius: "12px", border: "1px solid #d4c4f3",
            backgroundColor: isDark ? theme.palette.background.paper : "#fff", overflow: "hidden"
        }}>
          <Box sx={{ backgroundColor: "#ede9fe", py: 2, px: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: "#4b0082" }}>
                {selectedTestName} ({year})
                </Typography>
                <Typography variant="body2" sx={{ color: "#6b7280" }}>
                    Class: {className} | Section: {section}
                </Typography>
            </Box>
            <Button variant="contained" onClick={handleSaveMarks} sx={{ bgcolor: "#10b981", borderRadius: "20px", "&:hover": {bgcolor: "#059669"} }}>
                Save Marks
            </Button>
          </Box>

          <TableContainer>
            <Table>
             <TableHead sx={{ backgroundColor: "#f3f4f6" }}>
  <TableRow>
    <TableCell colSpan={subjects.length + 2} sx={{ p: 0 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>

        {/* ------- COLUMN 1 HEADER ------- */}
        <Box sx={{ width: "50%" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Student ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>

                {subjects.map((subj) => (
                  <TableCell key={subj.subject} align="center" sx={{ fontWeight: 600 }}>
                    {subj.subject}
                    <Typography variant="caption" display="block" sx={{ color: "#ef4444" }}>
                      (Max: {subj.totalMarks})
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
          </Table>
        </Box>

        {/* ------- COLUMN 2 HEADER ------- */}
        <Box sx={{ width: "50%" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Student ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>

                {subjects.map((subj) => (
                  <TableCell key={subj.subject} align="center" sx={{ fontWeight: 600 }}>
                    {subj.subject}
                    <Typography variant="caption" display="block" sx={{ color: "#ef4444" }}>
                      (Max: {subj.totalMarks})
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
          </Table>
        </Box>

      </Box>
    </TableCell>
  </TableRow>
</TableHead>

             <TableBody>
  <TableRow>
    <TableCell colSpan={subjects.length + 2} sx={{ p: 0 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>

        {/* SPLIT STUDENTS INTO TWO COLUMNS */}
        {(() => {
          const half = Math.ceil(students.length / 2);
          const col1 = students.slice(0, half);
          const col2 = students.slice(half);

          return [col1, col2].map((column, colIndex) => (
            <Box key={colIndex} sx={{ width: "50%" }}>

              <Table size="small">
                <TableBody>

                  {column.map((stu) => (
                    <TableRow key={stu.id} hover>

                      <TableCell>{stu.student_id}</TableCell>
                      <TableCell>{stu.first_name} {stu.last_name}</TableCell>

                      {subjects.map((subj) => {
                        const max = subj.totalMarks;
                        const value = marks[stu.id]?.[subj.subject] || "";

                        return (
                          <TableCell align="center" key={subj.subject}>
                            <input
                              type="number"
                              min="0"
                              max={max}
                              value={value}
                              onChange={(e) =>
                                handleMarksChange(
                                  stu.id,
                                  subj.subject,
                                  max,
                                  e.target.value
                                )
                              }
                              style={{
                                width: "60px",
                                padding: "8px",
                                borderRadius: "8px",
                                border:
                                  Number(value) > max
                                    ? "2px solid red"
                                    : "1px solid #d1d5db",
                                textAlign: "center",
                              }}
                            />
                          </TableCell>
                        );
                      })}

                    </TableRow>
                  ))}

                </TableBody>
              </Table>

            </Box>
          ));
        })()}

      </Box>
    </TableCell>
  </TableRow>
</TableBody>

            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]} component="div" count={students.length}
            rowsPerPage={rowsPerPage} page={page} onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
      )}

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: "100%", fontFamily: "Poppins" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}