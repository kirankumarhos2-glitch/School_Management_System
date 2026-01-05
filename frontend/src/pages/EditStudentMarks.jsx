import React, { useState, useEffect, useMemo } from "react";
import API from "../api";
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
    // Import TablePagination
    TablePagination,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";


// -----------------------------------------------------------------
// COMPONENT: MarksRow - Handles display and editing for a single student row
// -----------------------------------------------------------------
function MarksRow({ studentData, subjects, onSave, isDark, index ,year  }) {
    const [editing, setEditing] = useState(false);
    const [currentMarks, setCurrentMarks] = useState({});
    const [rowSnackbar, setRowSnackbar] = useState({ open: false, message: "", severity: "info" });
    const theme = useTheme();
    const isDarkTheme = theme.palette.mode === "dark";

    // Initialize/reset editing state with marks
    useEffect(() => {
        const initialMarks = {};
        Object.keys(subjects).forEach(subjectName => {
            initialMarks[subjectName] = studentData.marks[subjectName]?.marks_obtained ?? 0;
        });
        setCurrentMarks(initialMarks);
    }, [studentData, subjects]);

    const handleMarkChange = (subjectName, value) => {
        const total = subjects[subjectName] ?? 100;
        let marks = parseInt(value) || 0;
        marks = Math.max(0, marks);
        marks = Math.min(marks, total); 

        setCurrentMarks(prev => ({ ...prev, [subjectName]: marks }));
    };

    const handleSave = async () => {
        const updatedMarksArray = Object.keys(subjects).map(subjectName => ({
            subject_name: subjectName,
            total_marks: subjects[subjectName],
            marks_obtained: currentMarks[subjectName] ?? 0,
        }));

        const payload = [
            {
                student_id: studentData.student_id,
                class_id: studentData.class_id,
                exam_type: studentData.exam_type,
                exam_name: studentData.exam_name,
                exam: studentData.exam || "SA1",
                subject_marks_obtained: updatedMarksArray,
                year: year, 
            }
        ];

        try {
            const res = await API.post("/save-marks", payload); 
            if (res.data?.success) {
                setEditing(false);
                onSave(studentData.student_id, currentMarks); 
                setRowSnackbar({ open: true, message: "Marks updated successfully!", severity: "success" });
            } else {
                setRowSnackbar({ open: true, message: "Failed to update marks on backend.", severity: "error" });
            }
        } catch (err) {
            console.error("Error saving marks:", err);
            setRowSnackbar({ open: true, message: "Failed to update marks. Check console for details.", severity: "error" });
        }
    };
    
    const handleCancelEdit = () => {
        const initialMarks = {};
        Object.keys(subjects).forEach(subjectName => {
            initialMarks[subjectName] = studentData.marks[subjectName]?.marks_obtained ?? 0;
        });
        setCurrentMarks(initialMarks);
        setEditing(false);
    }

    const totalObtained = Object.keys(subjects).reduce((sum, subjectName) => 
        sum + (editing ? (currentMarks[subjectName] ?? 0) : (studentData.marks[subjectName]?.marks_obtained ?? 0)), 0);
    const totalPossible = Object.keys(subjects).reduce((sum, subjectName) => 
        sum + subjects[subjectName], 0);


    return (
        <TableRow key={studentData.student_id} sx={{ backgroundColor: isDarkTheme ? (index % 2 === 0 ? "#1e1e2f" : "#2c2c3e") : (index % 2 === 0 ? "#ffffff" : "#f0f0f0") }}>
            
            {/* Student Details Column */}
            <TableCell sx={{ border: isDarkTheme ? "1px solid #555" : "1px solid #d4c4f3", fontWeight: 'bold' }}>
                {studentData.student_name} ({studentData.student_id})
            </TableCell>

            {/* Subject Marks Columns */}
            {Object.keys(subjects).map(subjectName => (
                <TableCell key={subjectName} sx={{ border: isDarkTheme ? "1px solid #555" : "1px solid #d4c4f3" }} align="center">
                    {editing ? (
                        <TextField
                            type="number"
                            value={currentMarks[subjectName] ?? 0}
                            onChange={(e) => handleMarkChange(subjectName, e.target.value)}
                            size="small"
                            inputProps={{ min: 0, max: subjects[subjectName] }}
                            sx={{ maxWidth: 80, input: { color: isDarkTheme ? "#ffffff" : "#000000", fontSize: "0.9rem", textAlign: 'center' } }}
                        />
                    ) : (
                        studentData.marks[subjectName]?.marks_obtained ?? 0
                    )}
                </TableCell>
            ))}
            
            {/* Total Column */}
            <TableCell sx={{ border: isDarkTheme ? "1px solid #555" : "1px solid #d4c4f3", fontWeight: 'bold' }} align="center">
                {totalObtained} / {totalPossible}
            </TableCell>
            
            {/* Actions Column */}
            <TableCell className="no-pdf" align="center" sx={{ border: isDarkTheme ? "1px solid #555" : "1px solid #d4c4f3" }}>
                {editing ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                        <Button variant="contained" color="success" size="small" onClick={handleSave} sx={{ textTransform: "none", borderRadius: "20px", fontFamily: "Poppins" }}>Save</Button>
                        <Button variant="outlined" size="small" onClick={handleCancelEdit} sx={{ textTransform: "none", borderRadius: "20px", fontFamily: "Poppins" }}>Cancel</Button>
                    </Box>
                ) : (
                    <Button variant="contained" color="primary" size="small" onClick={() => setEditing(true)} sx={{ textTransform: "none", borderRadius: "20px", fontFamily: "Poppins" }}>Edit</Button>
                )}
            </TableCell>
            
            <Snackbar open={rowSnackbar.open} autoHideDuration={3000} onClose={() => setRowSnackbar(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert onClose={() => setRowSnackbar(prev => ({ ...prev, open: false }))} severity={rowSnackbar.severity} variant="filled">{rowSnackbar.message}</Alert>
            </Snackbar>
        </TableRow>
    );
}

// -----------------------------------------------------------------
// MAIN COMPONENT: ExamScheduleTable - Displays Student Marks in a single table
// -----------------------------------------------------------------
export default function EditStudentMarks() {
    // --- Existing State ---
    const [className, setClassName] = useState("");
    const [year, setYear] = useState("");
    const [examType, setExamType] = useState("");
    const [examName, setExamName] = useState("");
    const [schedule, setSchedule] = useState(null);
    const [exam, setExam] = useState("");
    
    const [allClasses, setAllClasses] = useState([]);
    const [allYears, setAllYears] = useState([]);
    const [allExamTypes, setAllExamTypes] = useState([]);
    const [allExams, setAllExams] = useState([]);
    const [allExamNames, setAllExamNames] = useState([]);
    
    const [studentMarksList, setStudentMarksList] = useState([]); 
    const [examSubjects, setExamSubjects] = useState({}); 

    const [schedulesList, setSchedulesList] = useState([]); 
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    
    // --- NEW PAGINATION STATE ---
    const [page, setPage] = useState(0); 
    const [rowsPerPage, setRowsPerPage] = useState(10); 
    const totalStudentCount = studentMarksList.length;

    const handleCloseSnackbar = () => setSnackbar((prev) => ({ ...prev, open: false }));

    // --- PAGINATION HANDLERS ---
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); // Reset to the first page
    };


    // --- FILTER & DATA FETCHING LOGIC (Unchanged) ---
    useEffect(() => {
        const fetchAllClasses = async () => {
            try {
                const res = await API.get("/marks-class-list"); 
                if (res.data?.success) {
                    const apiClasses = res.data.classes?.map(cls => ({ id: cls.id, name: cls.name })) || [];
                    setAllClasses(apiClasses);
                }
            } catch (err) {
                console.error("Failed to fetch dedicated class list:", err);
                setSnackbar({ open: true, message: "Failed to load class list.", severity: "error" });
            }
        };

        const fetchOtherFilters = async () => {
            try {
                const res = await API.get("/marks-filters"); 
                if (res.data) {
                    const apiYears = res.data.years ? res.data.years.map(String) : [];
                    const apiExamTypes = res.data.examTypes ? res.data.examTypes.map(String) : [];
                    const apiExams = res.data.exam ? res.data.exam.map(String) : [];
                    const apiExamNames = res.data.examNames ? res.data.examNames.map(String) : [];
                    setAllYears(apiYears);
                    setAllExamTypes(apiExamTypes);
                    setAllExams(apiExams);
                    setAllExamNames(apiExamNames);
                }
            } catch (err) {
                console.error("Failed to fetch dedicated filters:", err);
            }
        };

        fetchAllClasses();
        fetchOtherFilters();
    }, []); 

    useEffect(() => {
        if (!examType) {
            setAllExamNames([]);
            setExamName("");
            return;
        }

        const fetchExamNames = async () => {
            try {
                const res = await API.get("/marks-exam-name", { params: { type: examType } }); 
                if (res.data?.success) {
                    setAllExamNames(res.data.names || []);
                    if (!res.data.names.includes(examName)) {
                        setExamName("");
                    }
                }
            } catch(e) {
                console.error("Failed to fetch dedicated exam names:", e.message);
            }
        };
        fetchExamNames();
    }, [examType]); 
    
    useEffect(() => {
        // Reset pagination when filters change
        setPage(0); 

        if (!className || !examType || !examName) {
            setStudentMarksList([]);
            setExamSubjects({});
            return;
        }

        let mounted = true;

        const fetchMarks = async () => {
            try {
                const params = { class_id: className, exam_type: examType, exam_name: examName };
                const res = await API.get("/student-exam-marks", { params }); 

                if (res.data?.success && mounted) {
                    setStudentMarksList(res.data.students || []);
                    setExamSubjects(res.data.subjects || {});
                } else if (mounted) {
                    setStudentMarksList([]);
                    setExamSubjects({});
                }
            } catch (err) {
                console.error("Failed to fetch student marks:", err);
            }
        };

        fetchMarks();

        return () => {
            mounted = false;
        };
    }, [className, year, examType, examName]); 
    // --- END FILTER & DATA FETCHING LOGIC ---


    const getSelectedClassName = useMemo(() => (classId) => {
        const selectedClassObj = allClasses.find(cls => String(cls.id) === String(classId));
        return selectedClassObj ? selectedClassObj.name : "Unknown Class";
    }, [allClasses]);

    const handleUpdateStudentMarks = (studentId, updatedMarks) => {
        setStudentMarksList(prevList => {
            return prevList.map(student => {
                if (student.student_id === studentId) {
                    const newMarks = {};
                    Object.keys(updatedMarks).forEach(subjectName => {
                        newMarks[subjectName] = {
                            marks_obtained: updatedMarks[subjectName],
                            total_marks: examSubjects[subjectName], 
                        };
                    });
                    return { ...student, marks: newMarks, exam: student.exam || "SA1" };
                }
                return student;
            });
        });
    };

    const exportToPDFUnified = () => {
        const element = document.getElementById(`unified-marks-table`);
        if (!element) {
            setSnackbar({ open: true, message: "Unable to find table for PDF export", severity: "error" });
            return;
        }
        
        const clone = element.cloneNode(true);
        clone.querySelectorAll(".no-pdf").forEach((el) => el.remove());
        clone.style.position = "absolute";
        clone.style.top = "-9999px";
        clone.style.left = "-9999px";
        document.body.appendChild(clone);

        html2canvas(clone, { scale: 3, useCORS: true, backgroundColor: "#ffffff" })
            .then((canvas) => {
                const imgData = canvas.toDataURL("image/png");
                const pdf = new jsPDF("p", "mm", "a4");
                const pageWidth = pdf.internal.pageSize.getWidth();
                const imgWidth = pageWidth - 20;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
                
                const currentClassName = getSelectedClassName(className);
                const filename = `${currentClassName}_${examName}_All_Students.pdf`;
                pdf.save(filename);
            })
            .catch((err) => console.error("PDF export error:", err))
            .finally(() => document.body.removeChild(clone));
    };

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
        "& .MuiSelect-select": { fontFamily: "Poppins, sans-serif", padding: "10px 14px" },
        "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif", "&.Mui-focused": { color: "#7b1fa2" } },
        "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "center", fontFamily: "Poppins, sans-serif", backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9", minHeight: "100vh", p: 1 }}>

                {/* Filter Controls (Responsive Styling Applied) */}
                <Paper elevation={0} sx={{ width: { xs: "100%", sm: 1100 }, borderRadius: "12px", border: "1px solid #d4c4f3", backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff", p: 3 }}>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 0, width: { xs: "100%" } }}>
                        
                        {/* Note: max-width properties are key to keeping items on one line when space permits */}
                        <TextField
                            select
                            label="Select Class"
                            value={className}
                            onChange={(e) => setClassName(e.target.value)}
                            sx={{ flex: 1, minWidth: 150, maxWidth: '20%', ...inputStyle }}
                        >
                            <MenuItem value="">Select Class</MenuItem>
                            {allClasses.map((cls, idx) => (<MenuItem key={idx} value={cls.id}>{cls.name}</MenuItem>))}
                        </TextField>

                        <TextField select label="Year" value={year} onChange={(e) => setYear(e.target.value)} 
                            sx={{ flex: 1, minWidth: 150, maxWidth: '20%', ...inputStyle }}>
                            <MenuItem value="">Select Year</MenuItem>
                            {allYears.map((yr, idx) => (<MenuItem key={idx} value={yr}>{yr}</MenuItem>))}
                        </TextField>

                        <TextField
                            select
                            label="Exam/Test Type"
                            value={examType}
                            onChange={(e) => {
                                setExamType(e.target.value);
                                setExam("");
                                setExamName("");
                            }}
                            sx={{ flex: 1, minWidth: 150, maxWidth: '20%', ...inputStyle }}
                        >
                            <MenuItem value="">Select Type</MenuItem>
                            {allExamTypes.map((t, idx) => (<MenuItem key={idx} value={t}>{t}</MenuItem>))}
                        </TextField>

                        {examType && (
                            <TextField
                                select
                                label={examType === "Exam" ? "Exam" : "Test"}
                                value={exam}
                                onChange={(e) => setExam(e.target.value)} 
                                sx={{ flex: 1, minWidth: 150, maxWidth: '20%', ...inputStyle }}
                            >
                                <MenuItem value="">Select {examType}</MenuItem>
                                {Array.isArray(allExams) &&
                                    allExams.map((ex, idx) => (
                                        <MenuItem key={idx} value={ex}>
                                            {ex}
                                        </MenuItem>
                                    ))}
                            </TextField>
                        )}

                        {examType && (
                            <TextField
                                select
                                label="Exam Name"
                                value={examName}
                                onChange={(e) => setExamName(e.target.value)} 
                                sx={{ flex: 1, minWidth: 150, maxWidth: '20%', ...inputStyle }}
                                disabled={!examType}
                            >
                                <MenuItem value="">Select Exam Name</MenuItem>
                                {Array.isArray(allExamNames) &&
                                    allExamNames.map((name, idx) => (
                                        <MenuItem key={idx} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                            </TextField>
                        )}
                    </Box>
                </Paper>

                {/* UNIFIED MARKS TABLE CONTAINER */}
                <Box sx={{ width: "100%", maxWidth: 1100 }}>
                    {studentMarksList.length > 0 && (
                        <Paper elevation={0} sx={{ 
                            borderRadius: "20px", 
                            border: isDark ? "1px solid #555" : "1px solid #d4c4f3", 
                            backgroundColor: isDark ? "#1e1e2f" : "#f9f9ff", 
                            mb: 2 
                        }}>
                            {/* Header Section */}
                            <Box sx={{ backgroundColor: isDark ? "#2c2c3e" : "#ede9fe", py: 1, px: 2, textAlign: "center", position: "relative" }}>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: isDark ? "#f9f9ff" : "#4f46e5" }}>
                                    {getSelectedClassName(className)} - {examName}
                                </Typography>
                                {/* Export PDF Button (unified) */}
                                <Box className="no-pdf" sx={{ position: "absolute", right: 16, top: 8, display: "flex", gap: 1 }}>
                                    <Button variant="contained" size="small" onClick={exportToPDFUnified} 
                                        sx={{ borderRadius: "20px", textTransform: "none", fontFamily: "Poppins", bgcolor: "#6366f1", "&:hover": { bgcolor: "#4f46e5" } }}
                                    >Export PDF</Button>
                                </Box>
                            </Box>

                            {/* Table Container (Made Responsive with horizontal scroll) */}
                            <Box sx={{ p: 2, overflowX: 'auto', width: '100%' }}>
                                <Table id="unified-marks-table" sx={{ borderCollapse: "collapse", width: "100%", minWidth: 800 }}>
                                    <TableHead sx={{ backgroundColor: isDark ? "#2c2c3e" : "#ede9fe" }}>
                                        <TableRow>
                                            <TableCell sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }}>Student ID/Name</TableCell>
                                            {/* Dynamic Subject Headers */}
                                            {Object.keys(examSubjects).map(subjectName => (
                                                <TableCell key={subjectName} sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }} align="center">
                                                    {subjectName} ({examSubjects[subjectName]})
                                                </TableCell>
                                            ))}
                                            <TableCell sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }} align="center">Total</TableCell>
                                            <TableCell className="no-pdf" sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }} align="center">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    
                                    <TableBody>
                                        {/* Map through all students to render rows, applying pagination slice */}
                                        {studentMarksList
                                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                            .map((student, index) => (
                                                <MarksRow
                                                    key={student.student_id}
                                                    studentData={student}
                                                    subjects={examSubjects}
                                                    onSave={handleUpdateStudentMarks}
                                                    isDark={isDark}
                                                    index={index}
                                                    year={year}   // ✅ SEND YEAR HERE
                                                />

                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                            
                            {/* Pagination Component */}
                            <TablePagination
                                component="div"
                                count={totalStudentCount} 
                                rowsPerPage={rowsPerPage} 
                                page={page} 
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                rowsPerPageOptions={[10, 25, 50, { label: 'All', value: totalStudentCount }]}
                                sx={{ 
                                    borderTop: isDark ? "1px solid #555" : "1px solid #d4c4f3", 
                                    color: isDark ? "#ffffff" : "#000000" 
                                }}
                            />

                        </Paper>
                    )}

                    {/* Empty State Message */}
                    {studentMarksList.length === 0 && (
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, textAlign: "center" }}>
                            <Typography variant="body1" sx={{ color: isDark ? "#cfcfcf" : "#6b7280" }}>
                                {className && examType && examName
                                    ? "No student marks found for the selected exam."
                                    : "Please select Class, Year, Exam Type, and Exam Name to view student marks."
                                }
                            </Typography>
                        </Paper>
                    )}
                </Box>

                <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                    <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
                </Snackbar>
            </Box>
        </LocalizationProvider>
    );
}