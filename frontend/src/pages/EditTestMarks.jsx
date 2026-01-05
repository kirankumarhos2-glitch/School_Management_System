import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Snackbar,
  Alert,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  useTheme,
  TablePagination,
  CircularProgress,
  TableContainer
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
// import html2canvas from "html2canvas";

// NOTE: Uncomment these imports after running: npm install jspdf html2canvas
// import jsPDF from "jspdf";
// import html2canvas from "html2canvas";

// --- API SETUP ---
const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("authToken");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// -----------------------------------------------------------------
// COMPONENT: MarksRow 
// -----------------------------------------------------------------
function MarksRow({ studentData, subjects, onSave, isDark, index, year, className, section, examType, testName }) {
    const [editing, setEditing] = useState(false);
    const [currentMarks, setCurrentMarks] = useState({});
    const [rowSnackbar, setRowSnackbar] = useState({ open: false, message: "", severity: "info" });
    
    // Initialize marks state
    useEffect(() => {
        const initialMarks = {};
        Object.keys(subjects).forEach(subjectName => {
            // Check if marks exist, otherwise default to ""
            initialMarks[subjectName] = studentData.marks?.[subjectName]?.marks_obtained ?? "";
        });
        setCurrentMarks(initialMarks);
    }, [studentData, subjects]);

    const handleMarkChange = (subjectName, value) => {
        const maxMarks = subjects[subjectName] ?? 100; 
        
        if (value === "") {
            setCurrentMarks(prev => ({ ...prev, [subjectName]: "" }));
            return;
        }

        let marks = parseFloat(value);
        if (marks < 0) marks = 0;
        if (marks > maxMarks) {
            setRowSnackbar({ open: true, message: `Max marks for ${subjectName} is ${maxMarks}`, severity: "warning" });
            // marks = maxMarks; // Optional: auto-cap
        }

        setCurrentMarks(prev => ({ ...prev, [subjectName]: value }));
    };

    const handleSave = async () => {
        const updatedMarksArray = Object.keys(subjects).map(subjectName => ({
            subject_name: subjectName,
            total_marks: subjects[subjectName],
            marks_obtained: Number(currentMarks[subjectName]) || 0,
        }));

        const payload = [
            {
                student_id: studentData.student_id,
                class_id: className,
                section: section,
                year: year,
                exam_type: examType,
                test_name: testName,
                subject_marks_obtained: updatedMarksArray,
            }
        ];

        try {
            const res = await API.post("/update-marks", payload);
            if (res.data?.success) {
                setEditing(false);
                onSave(studentData.student_id, currentMarks);
                setRowSnackbar({ open: true, message: "Marks saved!", severity: "success" });
            } else {
                setRowSnackbar({ open: true, message: "Failed to save.", severity: "error" });
            }
        } catch (err) {
            console.error("Error saving marks:", err);
            setRowSnackbar({ open: true, message: "Error saving marks.", severity: "error" });
        }
    };

    const handleCancelEdit = () => {
        const initialMarks = {};
        Object.keys(subjects).forEach(subjectName => {
            initialMarks[subjectName] = studentData.marks?.[subjectName]?.marks_obtained ?? "";
        });
        setCurrentMarks(initialMarks);
        setEditing(false);
    };

    const totalObtained = Object.keys(subjects).reduce((sum, subjectName) => 
        sum + (editing ? (Number(currentMarks[subjectName]) || 0) : (Number(studentData.marks?.[subjectName]?.marks_obtained) || 0)), 0);
    
    const totalPossible = Object.keys(subjects).reduce((sum, subjectName) => 
        sum + subjects[subjectName], 0);

    const borderColor = isDark ? "1px solid #555" : "1px solid #d4c4f3";

    return (
        <TableRow sx={{ backgroundColor: isDark ? (index % 2 === 0 ? "#1e1e2f" : "#2c2c3e") : (index % 2 === 0 ? "#ffffff" : "#f9f9ff") }}>
            <TableCell sx={{ border: borderColor, fontWeight: 'bold' }}>
                {studentData.student_name}
                <Typography variant="caption" display="block" color="text.secondary">
                    {studentData.student_id}
                </Typography>
            </TableCell>

            {Object.keys(subjects).map(subjectName => (
                <TableCell key={subjectName} sx={{ border: borderColor }} align="center">
                    {editing ? (
                        <TextField
                            type="number"
                            value={currentMarks[subjectName]}
                            onChange={(e) => handleMarkChange(subjectName, e.target.value)}
                            size="small"
                            sx={{ maxWidth: 80, "& input": { textAlign: "center", padding: "5px" } }}
                        />
                    ) : (
                        studentData.marks?.[subjectName]?.marks_obtained ?? "-"
                    )}
                </TableCell>
            ))}

            <TableCell sx={{ border: borderColor, fontWeight: 'bold', color: '#4f46e5' }} align="center">
                {totalObtained} / {totalPossible}
            </TableCell>

            <TableCell className="no-pdf" align="center" sx={{ border: borderColor }}>
                {editing ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                        <Button variant="contained" color="success" size="small" onClick={handleSave} sx={{ minWidth: '60px', borderRadius: "12px", textTransform: "none" }}>Save</Button>
                        <Button variant="outlined" color="error" size="small" onClick={handleCancelEdit} sx={{ minWidth: '60px', borderRadius: "12px", textTransform: "none" }}>Cancel</Button>
                    </Box>
                ) : (
                    <Button variant="outlined" size="small" onClick={() => setEditing(true)} sx={{ borderRadius: "12px", textTransform: "none" }}>Edit</Button>
                )}
            </TableCell>

            <Snackbar open={rowSnackbar.open} autoHideDuration={3000} onClose={() => setRowSnackbar(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert onClose={() => setRowSnackbar(prev => ({ ...prev, open: false }))} severity={rowSnackbar.severity} variant="filled">{rowSnackbar.message}</Alert>
            </Snackbar>
        </TableRow>
    );
}

// -----------------------------------------------------------------
// MAIN COMPONENT
// -----------------------------------------------------------------
export default function EditStudentTestMarks() {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    
    // User Data
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    const teacherId = userData.id;

    // State
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [years, setYears] = useState([]);
    const [testNames, setTestNames] = useState([]);
    
    const [className, setClassName] = useState("");
    const [section, setSection] = useState("");
    const [year, setYear] = useState("");
    const [testName, setTestName] = useState("");

    const [studentMarksList, setStudentMarksList] = useState([]);
    const [examSubjects, setExamSubjects] = useState({}); 
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

     const inputStyle = {
        mb: 2,
        "& .MuiOutlinedInput-root": {
            borderRadius: "30px",
            backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
            "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
            "&:hover fieldset": { borderColor: "#7b1fa2" },
            "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
        },
        "& .MuiInputBase-input": { fontFamily: "Poppins, sans-serif", padding: "10px 14px" },
        "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif", "&.Mui-focused": { color: "#7b1fa2" } },
        "& .MuiSelect-select": { fontFamily: "Poppins, sans-serif", padding: "10px 14px" },
    };


    // 1. Load Teacher's Classes
    useEffect(() => {
        if(!teacherId) return;
        const fetchClasses = async () => {
            try {
                const res = await API.post("/teacher-classes-for-exam", { teacher_id: teacherId });
                if (Array.isArray(res.data)) setClasses(res.data);
            } catch (err) { console.error(err); }
        };
        fetchClasses();
        
        // Initialize Year (mock or fetch)
        const currentY = new Date().getFullYear();
        setYears([`${currentY}-${(currentY+1).toString().slice(-2)}`]); 
    }, [teacherId]);

    // 2. Load Sections
    useEffect(() => {
        if (!className) { setSections([]); return; }
        const clsObj = classes.find(c => c.id === className);
        if(clsObj) {
            setSections([{ section: clsObj.section }]);
            setSection(clsObj.section);
        }
    }, [className, classes]);

    // 3. Load Test Names
    useEffect(() => {
        if (!className || !year) return;
        const fetchTestNames = async () => {
            try {
                const res = await API.post("/get-exam-names", { class_id: className, year });
                const names = res.data.data || [];
                setTestNames(names.map(n => n.testName));
            } catch (err) { console.error(err); }
        };
        fetchTestNames();
    }, [className, year]);

    // 4. Fetch Marks Data
    const fetchData = async () => {
        if (!className || !section || !year || !testName) {
            setSnackbar({ open: true, message: "Please select all fields.", severity: "warning" });
            return;
        }

        setLoading(true);
        try {
            // Assuming 'exam_type' is no longer used or default to "Test"
            const params = { class_id: className, section, year, exam_name: testName, exam_type: "Test" };
            const res = await API.post("/student-exam-marks", params);

            if (res.data?.success) {
                setStudentMarksList(res.data.students || []);
                setExamSubjects(res.data.subjects || {});
                if((res.data.students || []).length === 0) {
                    setSnackbar({ open: true, message: "No students found.", severity: "warning" });
                }
            } else {
                setStudentMarksList([]);
                setExamSubjects({});
            }
        } catch (err) {
            console.error("Failed to fetch marks:", err);
            setSnackbar({ open: true, message: "Failed to load marks data.", severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleLocalUpdate = (studentId, newMarks) => {
        setStudentMarksList(prev => prev.map(stu => {
            if (stu.student_id === studentId) {
                const updatedMarksObj = {};
                Object.keys(newMarks).forEach(sub => {
                    updatedMarksObj[sub] = {
                        marks_obtained: newMarks[sub],
                        total_marks: examSubjects[sub]
                    };
                });
                return { ...stu, marks: updatedMarksObj };
            }
            return stu;
        }));
    };

    const exportToPDF = () => {
        // 1. Create a new PDF document
        const doc = new jsPDF();

        // 2. Define Table Columns
        // We put "Student Details" first, then all the subjects dynamically, then the totals
        const subjectKeys = Object.keys(examSubjects);
        const tableColumn = ["Student Details", ...subjectKeys, "Obtained", "Max Marks"];

        // 3. Define Table Rows (Data)
        // We map through the FULL 'studentMarksList', not just the visible page
        const tableRows = studentMarksList.map((student) => {
            let obtainedTotal = 0;
            let maxTotal = 0;

            // Loop through each subject to get the marks for this specific student
            const studentSubjectMarks = subjectKeys.map((subject) => {
                const max = examSubjects[subject] || 100;
                const marksData = student.marks?.[subject];
                const obtained = marksData?.marks_obtained;

                // Add to max total
                maxTotal += max;

                // Add to obtained total (check if marks exist and are valid numbers)
                if (obtained !== undefined && obtained !== null && obtained !== "") {
                    obtainedTotal += Number(obtained);
                    return obtained;
                } else {
                    return "-"; // If student was absent or marks not entered
                }
            });

            // Create the row array
            return [
                `${student.student_name}\nID: ${student.student_id}`, // Column 1: Name & ID
                ...studentSubjectMarks,                               // Columns 2...X: Subject Marks
                obtainedTotal,                                        // Col Total Obtained
                maxTotal                                              // Col Max Total
            ];
        });

        // 4. Add Title and Info to the PDF
        doc.setFontSize(18);
        doc.text(`${testName}`, 14, 15); // Main Title
        
        doc.setFontSize(11);
        doc.text(`Class: ${className} (${section}) | Year: ${year}`, 14, 22); // Subtitle

        // 5. Generate the Table
        autoTable(doc, {
            startY: 28, // Start below the title
            head: [tableColumn],
            body: tableRows,
            theme: 'grid', 
            headStyles: {
                fillColor: [79, 70, 229], // Matches your app's Purple color (#4f46e5)
                textColor: 255,
                fontSize: 10,
                halign: 'center'
            },
            bodyStyles: {
                halign: 'center', // Center align numbers
                valign: 'middle'
            },
            columnStyles: {
                0: { halign: 'left', cellWidth: 40 } // Align Student Name to left
            },
            styles: {
                fontSize: 9,
                cellPadding: 3,
            }
        });

        // 6. Save the PDF
        doc.save(`${testName}_Full_Report.pdf`);
    };
    return (
         <Box sx={{ 
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 3, 
                        fontFamily: "Poppins, sans-serif", 
                        backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9", 
                        minHeight: "100vh", p: 2 
                    }}>  
            {/* --- FILTER --- */}
             <Paper elevation={0} sx={{ 
                                width: { xs: "100%", md: 1100 }, 
                                p: 3, borderRadius: "16px", border: "1px solid #d4c4f3", 
                                backgroundColor: isDark ? theme.palette.background.paper : "#fff" 
                            }}>

                <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                    <TextField select label="Class" value={className} onChange={(e) => setClassName(e.target.value)} sx={{ flex: 1, minWidth: 150, ...inputStyle }}>
                        <MenuItem value="">Select Class</MenuItem>
                        {classes.map((c, i) => <MenuItem key={i} value={c.id}>{c.name} ({c.section})</MenuItem>)}
                    </TextField>
                    <TextField label="Section" value={section} fullWidth sx={{ flex: 1, minWidth: 150, ...inputStyle }} InputProps={{ readOnly: true }} />
                    <TextField select label="Year" value={year} onChange={(e) => setYear(e.target.value)} sx={{ flex: 1, minWidth: 150, ...inputStyle }}>
                        {years.map((y, i) => <MenuItem key={i} value={y}>{y}</MenuItem>)}
                    </TextField>
                    <TextField select label="Test Name" value={testName} onChange={(e) => setTestName(e.target.value)} sx={{ flex: 1, minWidth: 150, ...inputStyle }} disabled={!className}>
                        {testNames.map((n, i) => <MenuItem key={i} value={n}>{n}</MenuItem>)}
                    </TextField>
                    <Button variant="contained" onClick={fetchData} sx={{ borderRadius: "30px", px: 4, bgcolor: "#6366f1", maxHeight: 50, alignSelf: "flex-start" }}>
                        Fetch
                    </Button>
                </Box>
            </Paper>

            {/* --- TABLE --- */}
            <Box sx={{ width: "100%", maxWidth: 1100 }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
                ) : studentMarksList.length > 0 ? (
                    <Paper elevation={0} sx={{ borderRadius: "16px", overflow: "hidden", border: isDark ? "1px solid #555" : "1px solid #d4c4f3", backgroundColor: isDark ? theme.palette.background.paper : "#fff" }}>
                        <Box sx={{ backgroundColor: isDark ? "#2c2c3e" : "#ede9fe", py: 2, px: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: "#4f46e5" }}>{testName} ({year})</Typography>
                            <Button variant="contained" onClick={exportToPDF} size="small" sx={{ borderRadius: "20px", textTransform: "none", bgcolor: "#6366f1" }}>Export PDF</Button>
                        </Box>
                        <Box id="marks-table-container" sx={{ overflowX: 'auto' }}>
                            <TableContainer>
                                <Table>
                                    <TableHead sx={{ backgroundColor: isDark ? "#1e1e2f" : "#f9f9ff" }}>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 'bold' }}>Student</TableCell>
                                            {Object.keys(examSubjects).map((subj) => (
                                                <TableCell key={subj} align="center" sx={{ fontWeight: 'bold' }}>
                                                    {subj} <Typography variant="caption" display="block" color="error">(Max: {examSubjects[subj]})</Typography>
                                                </TableCell>
                                            ))}
                                            <TableCell align="center" sx={{ fontWeight: 'bold' }}>Total</TableCell>
                                            <TableCell className="no-pdf" align="center" sx={{ fontWeight: 'bold' }}>Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {studentMarksList
                                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                            .map((student, index) => (
                                                <MarksRow 
                                                    key={student.student_id} 
                                                    index={index} 
                                                    studentData={student} 
                                                    subjects={examSubjects} 
                                                    onSave={handleLocalUpdate} 
                                                    isDark={isDark} 
                                                    year={year} 
                                                    className={className} 
                                                    section={section} 
                                                    testName={testName} 
                                                    examType="Test" // Default for now
                                                />
                                            ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                        <TablePagination
                            rowsPerPageOptions={[5, 10, 25]} component="div" count={studentMarksList.length}
                            rowsPerPage={rowsPerPage} page={page} onPageChange={(e, p) => setPage(p)}
                            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                        />
                    </Paper>
                ) : (
                    <Paper sx={{ p: 4, textAlign: "center", borderRadius: "16px" }}>
                        <Typography color="text.secondary">Select filters and click Fetch to view marks.</Typography>
                    </Paper>
                )}
            </Box>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
                <Alert onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}