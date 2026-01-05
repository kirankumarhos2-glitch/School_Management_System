import React, { useState, useEffect, useMemo } from "react";
import API from "../api"; 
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
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function ActivityRow({ studentData, activities, marks, onSaveRow, isDark, index }) {
    const [editing, setEditing] = useState(false);
    const [currentGrades, setCurrentGrades] = useState({});
    const [rowSnackbar, setRowSnackbar] = useState({ open: false, message: "", severity: "info" });
    const theme = useTheme();
    const isDarkTheme = theme.palette.mode === "dark";
 

    useEffect(() => {
        const initialGrades = {};
        activities.forEach(act => {
            const activityKey = act.activity_name;
            initialGrades[activityKey] = marks[studentData.student_id]?.[activityKey] ?? ""; 
        });
        setCurrentGrades(initialGrades);
    }, [studentData, activities, marks]);

    const handleGradeChange = (activityName, value) => {
        setCurrentGrades(prev => ({ ...prev, [activityName]: value }));
    };

    const handleSave = () => {
        onSaveRow(studentData.student_id, currentGrades);
        setEditing(false);
        setRowSnackbar({ open: true, message: "Grades prepared for Save All.", severity: "success" });
    };
    
    const handleCancelEdit = () => {
        const initialGrades = {};
        activities.forEach(act => {
            const activityKey = act.activity_name;
            initialGrades[activityKey] = marks[studentData.student_id]?.[activityKey] ?? ""; 
        });
        setCurrentGrades(initialGrades);
        setEditing(false);
    }

    const rowBgColor = isDarkTheme 
        ? (index % 2 === 0 ? "#1e1e2f" : "#2c2c3e") 
        : (index % 2 === 0 ? "#ffffff" : "#f0f0f0");
    const cellBorderStyle = { 
        border: isDarkTheme ? "1px solid #555" : "1px solid #d4c4f3" 
    };

    return (
        <TableRow key={studentData.student_id} sx={{ backgroundColor: rowBgColor }}>
            
            <TableCell sx={{ ...cellBorderStyle, fontWeight: 'bold' }}>
                {studentData.first_name} {studentData.last_name} ({studentData.student_id})
            </TableCell>

            {activities.map((act) => {
                const activityKey = act.activity_name;
                const currentDisplayValue = editing ? currentGrades[activityKey] : marks[studentData.student_id]?.[activityKey] ?? "";

                return (
                    <TableCell key={`${studentData.student_id}-${activityKey}`} sx={cellBorderStyle} align="center">
                        {editing ? (
                            <TextField
                                type="text"
                                value={currentGrades[activityKey]}
                                onChange={(e) => handleGradeChange(activityKey, e.target.value)}
                                size="small"
                                sx={{ maxWidth: 80, input: { color: isDarkTheme ? "#ffffff" : "#000000", fontSize: "0.9rem", textAlign: 'center' } }}
                            />
                        ) : (
                            currentDisplayValue || '—' 
                        )}
                    </TableCell>
                );
            })}
            
            <TableCell className="no-pdf" align="center" sx={cellBorderStyle}>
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


export default function CurricularActivityEntry() {
    const [className, setClassName] = useState("");
    const [section, setSection] = useState("");
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [students, setStudents] = useState([]);
    const [activities, setActivities] = useState([]); 
    const [marks, setMarks] = useState({}); 
    const [submitted, setSubmitted] = useState(false);
    const [year, setYear] = useState("");
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const totalStudentCount = students.length;

    const handleChangePage = (event, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };
    const handleCloseSnackbar = () =>
        setSnackbar((prev) => ({ ...prev, open: false }));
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
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await API.get("/exam-timetable-filters");

                if (res.data) {
                    setClasses(res.data.classes || []);

            
                    if (res.data.years) {
                        setYear(res.data.years);
                    }
                }

            } catch (err) {
                console.error("Error fetching classes:", err);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (!className) return;

        setSection("");
        setStudents([]);
        setSubmitted(false);

        const fetchSections = async () => {
            try {
                const res = await API.get(`sections/${className}`);
                if (res.data && res.data.sections) {
                    const normalized = Array.isArray(res.data.sections) ? res.data.sections : [res.data.sections];
                    setSections(normalized);
                } else {
                    setSections([]);
                }
            } catch (err) {
                console.error("Failed to fetch sections:", err);
            }
        };

        fetchSections();
    }, [className]);

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const res = await API.get("/activities-list");
                if (res.data && res.data) {
                    const normalizedActivities = res.data.map(act => ({
                        ...act,
                        activity_name: act.activityName || act.name || act.activity_name
                    }));
                    setActivities(normalizedActivities.filter(a => a.activity_name));
                } else {
                    setActivities([]);
                }
            } catch (err) {
                console.error("Failed to fetch activities:", err);
            }
        };
        fetchActivities();
    }, []);


    useEffect(() => {
        if (!className || !section) {
             setStudents([]);
             setMarks({});
             setSubmitted(false);
             return;
        }

        const fetchStudentData = async () => {
            try {
                // 1. Fetch Students List
                const studentRes = await API.get(`/studentsList/${className}/${section}/${year}`);
                const fetchedStudents = studentRes.data?.students || [];
                setStudents(fetchedStudents);

                if (fetchedStudents.length > 0) {
                   const marksRes = await API.get('/co-curricular-activities/fetch-existing-grades', {
                   params: { class_id: className }
                   });

                    const existingMarks = marksRes.data?.marks || {};
                    setMarks(existingMarks);

                } else {
                    setMarks({});
                }
            } catch (err) {
                console.error("Failed to fetch student data or existing grades:", err);
                setStudents([]);
                setMarks({});
            }
        };

        fetchStudentData();
    }, [className, section]);
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!className || !section) {
            return setSnackbar({ open: true, message: "Please select both Class & Section", severity: "error" });
        }
        
        setSubmitted(true);
    };

    const handleUpdateRowMarks = (studentId, updatedGrades) => {
        setMarks((prev) => ({
            ...prev,
            [studentId]: { ...prev[studentId], ...updatedGrades },
        }));
    };

    const handleSave = async () => {
        if (!students.length || !activities.length) {
            setSnackbar({ open: true, message: "Missing student or activity data.", severity: "error" });
            return;
        }


        const finalData = students.map((stu) => {
            const studentGrades = marks[stu.student_id] || {};

            const activityArray = activities.map((act) => ({
                activity_name: act.activity_name,
                performance: studentGrades[act.activity_name] || null, 
            })).filter(act => act.performance !== null && act.performance !== ''); 

            return {
                student_id: stu.student_id,
                class_id: className,
                year: year,
                activities: activityArray,
            };
        }).filter(stuData => stuData.activities.length > 0); 

        if (finalData.length === 0) {
            setSnackbar({ open: true, message: "No grades entered to save!", severity: "warning" });
            return;
        }

        try {
            const res = await API.post("/co-curricular-activities/store", finalData);

            
            if (res.data && res.data.success) { 
                setSnackbar({ open: true, message: "Activities saved successfully!", severity: "success" });
            } else {
                setSnackbar({ open: true, message: res.data.message || "Failed to save due to server issue.", severity: "error" });
            }
            
        } catch (err) {
            console.error("Error saving activities:", err);
            setSnackbar({ open: true, message: "Failed to save! Network error.", severity: "error" });
        }
    };
    const getClassName = useMemo(() => {
        const classObj = classes.find(cls => String(cls.id) === String(className));
        return classObj ? classObj.name : 'Selected Class';
    }, [classes, className]);
    const exportToPDFUnified = () => {
        const element = document.getElementById(`unified-activities-table`);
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
                const pdf = new jsPDF("l", "mm", "a4"); 
                const pageWidth = pdf.internal.pageSize.getWidth();
                const margin = 10;
                const imgWidth = pageWidth - (2 * margin);
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                pdf.addImage(imgData, "PNG", margin, margin, imgWidth, imgHeight);
                
                const filename = `${getClassName}_${section}_Curricular_Activities.pdf`;
                pdf.save(filename);
            })
            .catch((err) => console.error("PDF export error:", err))
            .finally(() => document.body.removeChild(clone));
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "center", fontFamily: "Poppins, sans-serif", backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9", minHeight: "100vh", p: 1 }}>
            <Paper elevation={0} sx={{ width: { xs: "100%", sm: 1100 }, maxWidth: 1100, borderRadius: "12px", border: "1px solid #d4c4f3", backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff", p: 3 }}>
                <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", gap: 2, flexWrap: "wrap", width: "100%", alignItems: 'center' }}>
                   
                    <TextField
                        label="Academic Year"
                        value={year}
                        InputProps={{ readOnly: true }}
                        sx={{ flex: 1, minWidth: 150, maxWidth: 300, ...inputStyle }}
                    />

                    <TextField
                        select
                        label="Select Class"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        sx={{ flex: 1, minWidth: 150, maxWidth: 300, ...inputStyle }}
                    >
                        <MenuItem value="">Select Class</MenuItem>
                        {classes.map((cls) => (<MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>))}
                    </TextField>
                    <TextField
                        select
                        label="Select Section"
                        value={section}
                        onChange={(e) => setSection(e.target.value)}
                        sx={{ flex: 1, minWidth: 150, maxWidth: 300, ...inputStyle }}
                        disabled={!className}
                    >
                        <MenuItem value="">Select Section</MenuItem>
                        {sections.map((sec, idx) => (<MenuItem key={idx} value={sec.section}>{sec.section}</MenuItem>))}
                    </TextField>
                    <Box sx={{ display: "flex", gap: 1, height: '40px', mt: 'auto', mb: 2 }}>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={!className || !section}
                            sx={{ bgcolor: "#6366f1", textTransform: "none", borderRadius: 2, px: 4 }}
                        >
                            Load Students
                        </Button>
                        <Button
                            variant="contained"
                            onClick={() => {
                                setClassName("");
                                setSection("");
                                setStudents([]);
                                setSubmitted(false);
                                setMarks({});
                            }}
                            sx={{ bgcolor: "#ef4444", textTransform: "none", borderRadius: 2, px: 4, "&:hover": { bgcolor: "#dc2626" } }}
                        >
                            Reset
                        </Button>
                    </Box>
                </Box>
            </Paper>
            <Box sx={{ width: "100%", maxWidth: 1100 }}>
                {submitted && students.length > 0 && activities.length > 0 && (
                    <Paper elevation={0} sx={{ 
                        borderRadius: "20px", 
                        border: isDark ? "1px solid #555" : "1px solid #d4c4f3", 
                        backgroundColor: isDark ? "#1e1e2f" : "#f9f9ff", 
                        mb: 2 
                    }}>
                        <Box sx={{ backgroundColor: isDark ? "#2c2c3e" : "#ede9fe", py: 1, px: 2, textAlign: "center", position: "relative" }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: isDark ? "#f9f9ff" : "#4f46e5" }}>
                                {getClassName} ({section}) - Curricular Activities
                            </Typography>
                            <Box className="no-pdf" sx={{ position: "absolute", right: 16, top: 8, display: "flex", gap: 1 }}>
                                <Button variant="contained" size="small" onClick={exportToPDFUnified} 
                                    sx={{ borderRadius: "20px", textTransform: "none", fontFamily: "Poppins", bgcolor: "#6366f1", "&:hover": { bgcolor: "#4f46e5" } }}
                                >Export PDF</Button>
                            </Box>
                        </Box>
                        <Box sx={{ p: 2, overflowX: 'auto', width: '100%' }}>
                            <Table id="unified-activities-table" sx={{ borderCollapse: "collapse", width: "100%", minWidth: 800 }}>
                                
                                <TableHead sx={{ backgroundColor: isDark ? "#2c2c3e" : "#ede9fe" }}>
                                    <TableRow>
                                        <TableCell sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }}>Student ID/Name</TableCell>
                                        
                                        {activities.map((act) => (
                                            <TableCell key={act.activity_name} sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }} align="center"> 
                                                {act.activity_name}
                                                <Typography variant="caption" display="block">(Grade/Points)</Typography>
                                            </TableCell>
                                        ))}
                                        <TableCell className="no-pdf" sx={{ color: isDark ? "#ffffff" : "#000000", border: isDark ? "1px solid #555" : "1px solid #d4c4f3" }} align="center">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                
                                <TableBody>
                                    {students
                                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                        .map((student, index) => (
                                            <ActivityRow
                                                key={student.student_id}
                                                studentData={student}
                                                activities={activities}
                                                marks={marks}
                                                onSaveRow={handleUpdateRowMarks}
                                                isDark={isDark}
                                                index={index}
                                            />
                                        ))}
                                </TableBody>
                            </Table>
                        </Box>
                        <TablePagination
                            component="div"
                            count={totalStudentCount}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            rowsPerPageOptions={[10, 25, 50, { label: 'All', value: totalStudentCount }]}
                            sx={{ borderTop: isDark ? "1px solid #555" : "1px solid #d4c4f3", color: isDark ? "#ffffff" : "#000000" }}
                        />
                        <Box sx={{ display: "flex", justifyContent: "center", p: 3, borderTop: isDark ? "1px solid #555" : "1px solid #d4c4f3" }}>
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                sx={{ bgcolor: "#6366f1", textTransform: "none", borderRadius: "25px", px: 4, "&:hover": { bgcolor: "#4f46e5" } }}
                            >
                                Save All Activities
                            </Button>
                        </Box>
                    </Paper>
                )}

                {submitted && students.length === 0 && (
                    <Paper elevation={0} sx={{ p: 3, borderRadius: 2, textAlign: "center" }}>
                        <Typography variant="body1" sx={{ color: isDark ? "#cfcfcf" : "#6b7280" }}>
                            No students found for the selected Class and Section.
                        </Typography>
                    </Paper>
                )}
            </Box>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar}>
                <Alert severity={snackbar.severity} onClose={handleCloseSnackbar} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}

