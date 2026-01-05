import React, { useState, useEffect } from "react";
import API from "../api";
// import API from "API";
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
} from "@mui/material";


export default function MarksFormPage() {
  const [className, setClassName] = useState("");
  const [year, setYear] = useState("");
  const [examTypeList, setExamTypeList] = useState([]);
  const [examNameList, setExamNameList] = useState([]);
  const [examList, setExamList] = useState([]);
  const [examType, setExamType] = useState("");
  const [examName, setExamName] = useState("");
  const [testName, setTestName] = useState("");
  const [maxMarks, setMaxMarks] = useState("");
  const [classes, setClasses] = useState([]);
  const [ExamSchedules, setExamSchedules] = useState([]);
  const [years, setYears] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [tests, setTests] = useState([]);
  const [submittedData, setSubmittedData] = useState(null);
  const [marks, setMarks] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const [section, setSection] = useState("");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const inputStyle = {
    mb: 3,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
      "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
    },
    "& .MuiInputBase-input": {
      fontFamily: "Poppins, sans-serif",
      padding: "10px 14px",
    },
    "& .MuiSelect-select": {
      fontFamily: "Poppins, sans-serif",
      padding: "14px 14px",

    },
    "& .MuiInputLabel-root": {
      fontFamily: "Poppins, sans-serif",
      "&.Mui-focused": { color: "#7b1fa2" },
    },
    "& .MuiMenuItem-root": {
      fontFamily: "Poppins, sans-serif",
    },
  };


  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get("/exam-timetable-filters");

        if (res.data) {
          setClasses(res.data.classes || []);
          setYears(res.data.years || []);
          setExamTypeList(res.data.examTypes || []);
          setExamNameList(res.data.examNames || []);
          setExamList(res.data.exam || []);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setClasses([]);
        setYears([]);
        setExamTypeList([]);
        setExamNameList([]);
        setExamList([]);
      }
    };

    fetchData();
  }, []);



useEffect(() => {
  if (!className) return;

  const fetchSections = async () => {
    try {
      const res = await API.get(`/sections/${className}`);
      if (res.data && res.data.sections) {
        const secData = res.data.sections;

        // ✅ Normalize: convert single object → array
        const normalized = Array.isArray(secData) ? secData : [secData];

        setSections(normalized);
      } else {
        setSections([]);
      }
    } catch (err) {
      console.error("Failed to fetch sections:", err);
      setSections([]);
    }
  };

  fetchSections();
}, [className]);



  useEffect(() => {
    if (!className || !examType || !examName) return;

    const fetchSubjects = async () => {
      try {
        const res = await API.post(`/exam-subjects`, {
          class_id: className,
          exam_type: examType,
          exam_name: examName,
          exam: exams, // or exam if you have a separate exam field

        });

        if (res.data && res.data.subjects) {
          setSubjects(res.data.subjects);
        } else {
          setSubjects([]);
        }
      } catch (err) {
        console.error("Failed to fetch subjects:", err);
        setSubjects([]);
      }
    };

    fetchSubjects();
  }, [className, examType, examName]);


  // useEffect(() => {
  //   if (!className) return;

  //   const fetchStudents = async () => {
  //     try {
  //       const res = await API.get(`/studentsList/${className}`);
  //       if (res.data && res.data.students) {
  //         setStudents(res.data.students);
  //       } else {
  //         setStudents([]);
  //       }
  //     } catch (err) {
  //       console.error("Failed to fetch students:", err);
  //       setStudents([]);
  //     }
  //   };

  //   fetchStudents();
  // }, [className]);

  useEffect(() => {
  if (!className || !section || !year) return;

  const fetchStudents = async () => {
    try {
   const res = await API.get(`/studentsList/${className}/${section}/${year}`);

      if (res.data && res.data.students) {
        setStudents(res.data.students);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
      setStudents([]);
    }
  };

  fetchStudents();
}, [className, section,year]);



  // Load Exams/Tests
  useEffect(() => {
    const fetchExamsTests = async () => {
      try {
        const res = await API.get("/examSchedules");
        if (res.data) {
          // localStorage.setItem("examSchedules", JSON.stringify(res.data));
          if (examType === "Exam") {
            const uniqueExams = [...new Set(res.data.map((s) => s.examName).filter(Boolean))];
            setExams(uniqueExams);
            setTests([]);
          } else if (examType === "Test") {
            const uniqueTests = [...new Set(res.data.map((s) => s.testName).filter(Boolean))];
            setTests(uniqueTests);
            setExams([]);
          }
          return;
        }
      } catch {
        const storedSchedules = [];
        if (examType === "Exam") {
          const uniqueExams = [...new Set(storedSchedules.map((s) => s.examName).filter(Boolean))];
          setExams(uniqueExams);
          setTests([]);
        } else if (examType === "Test") {
          const uniqueTests = [...new Set(storedSchedules.map((s) => s.testName).filter(Boolean))];
          setTests(uniqueTests);
          setExams([]);
        }
      }
    };

    if (examType) fetchExamsTests();
  }, [examType]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (examType === "Exam" && !examName)
      return setSnackbar({ open: true, message: "Select Exam Name", severity: "error" });
    // if (examType === "Test" && !testName)
    //   return setSnackbar({ open: true, message: "Select Test Name", severity: "error" });
    if (!className || !year)
      return setSnackbar({ open: true, message: "Select Class & Year", severity: "error" });

    const data = { className, year, examType, examName, testName, maxMarks, subjects, students };
    setSubmittedData(data);
    setMarks({});
  };

  const handleMarksChange = (studentId, subject, value) => {
    setMarks((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], [subject]: value },
    }));
  };




  const handleCloseSnackbar = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const handleSaveMarks = async () => {
    if (!students.length || !subjects.length) {
      setSnackbar({ open: true, message: "No students or subjects found!", severity: "error" });
      return;
    }

    const marksData = students.map((stu) => {
      const subjectsArray = subjects.map((subj) => ({
        subject_name: subj.subject,               // subject name
        total_marks: subj.total_marks || 0,       // total marks from your subjects array
        marks_obtained: marks[stu.id]?.[subj.subject] ?? 0, // marks entered in input
      }));

      const totalMarksObtained = subjectsArray.reduce(
        (sum, s) => sum + (s.marks_obtained || 0),
        0
      );

      return {
        student_id: stu.student_id,
        class_id: className,
        year: year,   
        exam_type: examType,
        exam_name: examName,       // Midterm / Unit Test etc
        exam: exams || "",         // optional exam field
        subject_marks_obtained: subjectsArray,
      };
    });

    console.log("Data to save:", marksData);

try {
  const response = await API.post("/save-marks", marksData);
  console.log("Response:", response.data);

  setSnackbar({
    open: true,
    message: "Marks saved successfully!",
    severity: "success"
  });

} catch (err) {
  console.error("Error saving marks:", err);

  const backendMessage =
    err.response?.data?.message || "Failed to save marks!";

  setSnackbar({
    open: true,
    message: backendMessage,   // 🔥 show the backend message
    severity: "error"
  });
}

  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",
        minHeight: "100vh",
        p: 2,
      }}
    >
      {/* Main Form */}
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: "470px",
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #d4c4f3",
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0, 0, 0, 0.5)" : 3,
        }}
      >
        <Box sx={{ backgroundColor: "#a78bfa", py: 1.5, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "#fff", fontWeight: 600, fontSize: "1rem" }}>
            Marks Entry Form
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
          <TextField select label="Class" value={className} onChange={(e) => setClassName(e.target.value)} fullWidth sx={inputStyle} InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}>
            <MenuItem value="">Select Class</MenuItem>
            {classes.map((cls, idx) => (
              <MenuItem key={idx} value={cls.id}>
                {cls.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Section"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            fullWidth
            sx={inputStyle}
            InputLabelProps={{
              sx: {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}
          >
            <MenuItem value="">Select Section</MenuItem>
            {sections.map((sec, idx) => (
              <MenuItem key={idx} value={sec.section}>
                {sec.section}
              </MenuItem>
            ))}
          </TextField>


          <TextField select label="Year" value={year} onChange={(e) => setYear(e.target.value)} fullWidth sx={inputStyle} InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}>
            <MenuItem value="">Select Year</MenuItem>
            {years.map((y, idx) => (
              <MenuItem key={idx} value={y}>
                {y}
              </MenuItem>
            ))}
          </TextField>

          <TextField select label="Exam / Test Type" value={examType} onChange={(e) => setExamType(e.target.value)} fullWidth sx={inputStyle} InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}>
            <MenuItem value="">Select Exam</MenuItem>
            {examTypeList.map((examType, idx) => (
              <MenuItem key={idx} value={examType}>
                {examType}
              </MenuItem>
            ))}
          </TextField>


          <TextField select label="Exams" value={exams} onChange={(e) => setExams(e.target.value)} fullWidth sx={inputStyle} InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}>
            <MenuItem value="">Select Exam</MenuItem>
            {examList.map((exam, idx) => (
              <MenuItem key={idx} value={exam}>
                {exam}
              </MenuItem>
            ))}
          </TextField>



          <TextField select label="Exam Name" value={examName} onChange={(e) => setExamName(e.target.value)} fullWidth sx={inputStyle} InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}>
            <MenuItem value="">Select Exam</MenuItem>
            {examNameList.map((examName, idx) => (
              <MenuItem key={idx} value={examName}>
                {examName}
              </MenuItem>
            ))}
          </TextField>






          <Box sx={{ display: "flex", justifyContent: "center", mt: 0, gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: "#6366f1",
                textTransform: "none",
                borderRadius: 2,
                px: 4,
                fontWeight: 600,
                fontFamily: "Poppins",
                "&:hover": { bgcolor: "#4f46e5" },
              }}
            >
              Next
            </Button>

            {/* Reset Button */}
            <Button
              variant="contained"
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 4,
                fontWeight: 600,
                fontFamily: "Poppins",
                color: isDark ? "black" : "white",
                backgroundColor: "#FF8C42",
                "&:hover": { backgroundColor: "#e67e22" },

              }}
              onClick={() => {
                setClassName("");
                setYear("");
                setExamType("");
                setExamName("");
                setTestName("");
                setMaxMarks("");
                setSubjects([]);
                setExams([]);
                setTests([]);
                setSubmittedData(null);
                setMarks({});
              }}
            >
              Reset
            </Button>
          </Box>

        </Box>
      </Paper>

      {/* Marks Table */}
      {submittedData && (
        <Paper
          elevation={0}
          sx={{
            width: { xs: "100%", sm: 900 },
            borderRadius: "12px",
            border: "1px solid #d4c4f3",
            backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
            mt: 3,
          }}
        >
          {/* Header with Title + Action Buttons */}
          <Box
            sx={{
              backgroundColor: "#ede9fe",
              py: 1,
              px: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, color: "#4f46e5" }}>
              {submittedData.examType === "Exam" ? submittedData.examName : submittedData.testName} ({submittedData.year})
            </Typography>


          </Box>

          {/* Table */}

          {/* Paginated Table */}
          <Box sx={{ p: 2 }}>
            {/* Table logic */}
            <Table>
              <TableHead sx={{ backgroundColor: "#ede9fe" }}>
                <TableRow>
                  <TableCell>Student ID</TableCell>
                  <TableCell>Student Name</TableCell>

                  {subjects.map((subj, idx) => {
                    const max = subj.total_marks || 0;
                    return (
                      <TableCell key={idx}>
                        {subj.subject} ({max})
                        <br />
                        <small style={{ color: "#6b7280" }}>
                          {/* subj.date etc. */}
                        </small>
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableHead>

              <TableBody>
                {students
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((stu) => (
                    <TableRow key={stu.id}>
                      <TableCell>{stu.student_id}</TableCell>
                      <TableCell>
                        {stu.first_name} {stu.middle_name} {stu.last_name}
                      </TableCell>

                      {subjects.map((subj, idx) => {
                        const subjectName = subj.subject;
                        const max = subj.total_marks || 0;
                        return (
                          <TableCell key={idx}>
                            <input
                              type="number"
                              min="0"
                              max={max}
                              style={{
                                width: "60px",
                                padding: "5px",
                                border: "1px solid #a78bfa",
                                borderRadius: "6px",
                              }}
                              value={marks[stu.id]?.[subjectName] || ""}
                              onChange={(e) => {
                                const val =
                                  e.target.value === ""
                                    ? ""
                                    : Math.min(Number(e.target.value), max);
                                setMarks((prev) => ({
                                  ...prev,
                                  [stu.id]: {
                                    ...prev[stu.id],
                                    [subjectName]: val,
                                  },
                                }));
                              }}
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 20, 50]}
              component="div"
              count={students.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{
                mt: 1,
                "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                  fontFamily: "Poppins, sans-serif",
                },
              }}
            />

            {/* Save Marks Button */}
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Button
                variant="contained"
                sx={{
                  bgcolor: "#6366f1",
                  textTransform: "none",
                  borderRadius: "25px",
                  px: 4,
                  fontFamily: "Poppins",
                  "&:hover": { bgcolor: "#4f46e5" },
                }}
                onClick={handleSaveMarks}
              >
                Save Marks
              </Button>
            </Box>
          </Box>



        </Paper>
      )}


      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ fontFamily: "Poppins" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

