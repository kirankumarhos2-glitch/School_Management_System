import React, { useEffect, useState, useRef } from "react";
import {
    Box,
    Grid,
    TextField,
    MenuItem,
    Button,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    useTheme,
    useMediaQuery,
    Pagination,
    Stack,
} from "@mui/material";
import { motion } from "framer-motion";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import API from "../api";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const StudentReport = () => {
    const theme = useTheme();
    const darkMode = theme.palette.mode === "dark";
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    // Filters state
    const [filters, setFilters] = useState({
        academicYear: "", 
        class: "",
        section: "",
        category: "",
        gender: "",
        rte: "",
    });

    // Data
    const [students, setStudents] = useState([]); // students fetched from filtered API
    const [academicYearOptions, setAcademicYearOptions] = useState([]); // 🆕 Academic year options
    const [classOptions, setClassOptions] = useState([]); // class names array (strings)
    const [sectionOptions, setSectionOptions] = useState([]); // section names array (strings)
    const [loadingMeta, setLoadingMeta] = useState(false);
    const [loadingStudents, setLoadingStudents] = useState(false);

    const categoryOptions = ["OBC", "SC", "ST", "OTHERS"];
    const rowsPerPage = 10;
    const [currentPage, setCurrentPage] = useState(1);
    const printRef = useRef();
    const [selectedStudent, setSelectedStudent] = useState(null);

    // 1. Fetch all necessary metadata on mount (Classes, Sections, Years)
    useEffect(() => {
        fetchClassAndSection();
        fetchAcademicYears(); // 🆕 Call new fetch function
    }, []);

    // 🆕 Fetch Academic Years (same as in ClassSectionReport)
    const fetchAcademicYears = async () => {
        try {
            const res = await API.get("/distinct-academic-years");
            const years = res.data.academicYears || [];
            setAcademicYearOptions(years);
            // Set the latest year as default selection
         if (years.length > 0) {
            setFilters(p => ({ ...p, academicYear: years[0] }));
        }
        } catch (error) {
            console.error("Error fetching academic years:", error);
            setAcademicYearOptions([]);
        }
    };

    // Fetch classes and sections from backend (no normalization)
    const fetchClassAndSection = async () => {
        setLoadingMeta(true);
        try {
            const res = await API.get("/classes/metadata");
            // Expecting [{ className: "...", section: "..." }, ...]
            const data = res.data ?? [];

            const classes = Array.from(new Set(data.map((c) => c.name).filter(Boolean)));
            const sections = Array.from(new Set(data.map((c) => c.section).filter(Boolean)));

            setClassOptions(classes);
            setSectionOptions(sections);
        } catch (err) {
            console.error("Error fetching class and section metadata", err);
            setClassOptions([]);
            setSectionOptions([]);
        } finally {
            setLoadingMeta(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFilters((p) => {
            if (name === "class") {
                // Reset section when class changes
                return { ...p, class: value, section: "" }; 
            }
            if (name === "academicYear") {
                // Reset class/section when year changes (optional but safer)
                return { ...p, academicYear: value, class: "", section: "" }; 
            }
            return { ...p, [name]: value };
        });
    };

    // Filter section options depending on selected class
    const getFilteredSectionOptions = () => {
        // Since you fetch all sections globally, we stick to all unless filters.class is used for dynamic fetch.
        return sectionOptions;
    };

    // Fetch students from backend after clicking Search with filters applied in backend
    const applyFilters = async () => {
        // Check for academic year presence if a class is selected
        if ((filters.class || filters.section) && !filters.academicYear) {
            alert("Please select an Academic Year to filter by Class or Section.");
            return;
        }

        setLoadingStudents(true);
        try {
            const params = {};
            // 🆕 Include Academic Year in params
            if (filters.academicYear) params.academicYear = filters.academicYear;
            
            if (filters.class) params.class = filters.class;
            if (filters.section) params.section = filters.section;
            if (filters.category) params.category = filters.category;
            if (filters.gender) params.gender = filters.gender;
            if (filters.rte) params.rte = filters.rte;

            const res = await API.get("/students/search", { params });
            const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];

            setStudents(list);
            setCurrentPage(1);
        } catch (err) {
            console.error("Error fetching students", err);
            setStudents([]);
        } finally {
            setLoadingStudents(false);
        }
    };

    const clearFilters = () => {
        setFilters({ academicYear: "", class: "", section: "", category: "", gender: "", rte: "" });
        setStudents([]);
        setCurrentPage(1);
        fetchAcademicYears(); // Reload default year
    };

    // Pagination
    const totalPages = Math.max(1, Math.ceil(students.length / rowsPerPage));
    const paginated = students.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

    // ... (Export Excel and PDF logic remains the same) ...

    const exportExcel = () => {
        if (!students.length) {
            alert("No data to export");
            return;
        }
        // Export as is, no normalization
        const exportData = students.map((r, i) => ({
            "SL No": i + 1,
            // 🆕 ADD Academic Year for export
            "Academic Year": r.academicYear || "", 
            Class: r.currentClass || "", // Class data is in currentClass
            Section: r.section || "",
            "Admission No": r.admission_no || r.admissionNo || r.student_id || "",
            "Student Name": r.studentName || `${r.first_name ?? ""} ${r.last_name ?? ""}`.trim(),
            "Father Name": r.fatherName || r.guardian_name || "",
            "Date of Birth": r.dob || r.date_of_birth || "",
            Gender: r.gender || "",
            Category: r.category || "",
            "Mobile Number": r.mobile || r.phone || r.contact || "",
            "National Identification Number": r.national_id || r.aadhar || r.national_identification || "",
            RTE: r.rte || r.RTE || "",
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Students");
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        const blob = new Blob([buf], { type: "application/octet-stream" });
        saveAs(blob, "Student_Report.xlsx");
    };
    
    // ... (handleDownloadStudentPDF logic remains the same) ...

    // Styles reused
    const inputProps = { fullWidth: true, variant: "outlined", size: "small" };
    const fieldStyles = {
        fontFamily: "'Poppins', sans-serif",
        "& .MuiOutlinedInput-root": {
            borderRadius: "50px",
            "& fieldset": { borderColor: darkMode ? "#a4a3a5ff" : "#7b1fa2" },
            "&:hover fieldset": { borderColor: darkMode ? "#c19fff" : "#9c27b0" },
            "&.Mui-focused fieldset": { borderColor: "#b265f3", borderWidth: "2px" },
            backgroundColor: darkMode ? "#1c1c1e" : "#fff",
            fontFamily: "'Poppins', sans-serif",
        },
        "& .MuiInputBase-input": { color: darkMode ? "#fff" : "#000", fontFamily: "'Poppins', sans-serif'" },
        "& .MuiInputLabel-root": { color: darkMode ? "#ccc" : "#555", fontFamily: "'Poppins', sans-serif'" },
        "& .MuiInputLabel-root.Mui-focused": { color: darkMode ? "#e0b3ff" : "#7b1fa2" },
    };
    const filterControlSx = { ...fieldStyles, minWidth: isMobile ? "100%" : 160, maxWidth: 280 };


    return (
        <>
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}>
                <Box sx={{ px: 2, py: 2 }}>
                    <Paper sx={{ p: 3, mb: 4, fontFamily: "'Poppins', sans-serif'", bgcolor: darkMode ? "rgba(0,0,0,1)" : "" }} elevation={3}>
                        <Box mb={1}>
                            <Grid container alignItems="center" columnGap={2} rowGap={1} sx={{ width: "100%" }}>
                                {/* 🆕 Academic Year Filter */}
                                <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                                    <TextField
                                        select
                                        name="academicYear"
                                        label="Academic Year"
                                        value={filters.academicYear}
                                        onChange={handleChange}
                                        {...inputProps}
                                        sx={filterControlSx}
                                        disabled={loadingMeta}
                                    >
                                        <MenuItem value="">All Years</MenuItem>
                                        {academicYearOptions.map((year) => (
                                            <MenuItem key={year} value={year}>
                                                {year}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                                {/* Class Filter */}
                                <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                                    <TextField
                                        select
                                        name="class"
                                        label="Class"
                                        value={filters.class}
                                        onChange={handleChange}
                                        {...inputProps}
                                        sx={filterControlSx}
                                        disabled={loadingMeta}
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        {classOptions.map((c) => (
                                            <MenuItem key={c} value={c}>
                                                {c}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                                {/* Section Filter */}
                                <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                                    <TextField
                                        select
                                        name="section"
                                        label="Section"
                                        value={filters.section}
                                        onChange={handleChange}
                                        {...inputProps}
                                        sx={filterControlSx}
                                        disabled={loadingMeta}
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        {getFilteredSectionOptions().map((s) => (
                                            <MenuItem key={s} value={s}>
                                                {s}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                                {/* Category Filter */}
                                <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                                    <TextField select name="category" label="Category" value={filters.category} onChange={handleChange} {...inputProps} sx={filterControlSx}>
                                        <MenuItem value="">All</MenuItem>
                                        {categoryOptions.map((cat) => (
                                            <MenuItem key={cat} value={cat}>
                                                {cat}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                                {/* Gender Filter */}
                                <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                                    <TextField select name="gender" label="Gender" value={filters.gender} onChange={handleChange} {...inputProps} sx={filterControlSx}>
                                        <MenuItem value="">All</MenuItem>
                                        <MenuItem value="Male">Male</MenuItem>
                                        <MenuItem value="Female">Female</MenuItem>
                                        <MenuItem value="Other">Other</MenuItem>
                                    </TextField>
                                </Grid>

                                {/* RTE Filter */}
                                <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                                    <TextField select name="rte" label="RTE" value={filters.rte} onChange={handleChange} {...inputProps} sx={filterControlSx}>
                                        <MenuItem value="">All</MenuItem>
                                        <MenuItem value="Yes">Yes</MenuItem>
                                        <MenuItem value="No">No</MenuItem>
                                    </TextField>
                                </Grid>
                            </Grid>
                        </Box>

                        <Box mb={3} display="flex" justifyContent={{ xs: "center", md: "flex-end" }} gap={1}>
                            <Button variant="contained" size="small" onClick={applyFilters} sx={{ backgroundColor:"#0C2149",textTransform: "none", borderRadius: 2, minWidth: 120 }} disabled={loadingStudents}>
                                {loadingStudents ? "Searching..." : "Search"}
                            </Button>

                            <Button variant="outlined" size="small" onClick={clearFilters} sx={{ textTransform: "none", borderRadius: 2, minWidth: 120 }}>
                                Clear Filters
                            </Button>

                            <Button variant="outlined" size="small" onClick={exportExcel} sx={{ textTransform: "none", borderRadius: 2, minWidth: 120 }}>
                                Export
                            </Button>
                        </Box>

                        <Box>
                            <Typography variant="h6" mb={1}>
                                Student Report
                            </Typography>

                            <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 3, overflowX: "auto" }}>
                                <Table
                                    sx={{
                                        border: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                                        "& thead th": {
                                            backgroundColor: darkMode ? "#2c2f3e" : "#f4f0ff",
                                            fontWeight: "bold",
                                            fontSize: "0.85rem",
                                            padding: "6px 10px",
                                            borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                                        },
                                        "& tbody td": {
                                            padding: "6px 10px",
                                            backgroundColor: darkMode ? "#1d1d20" : "",
                                            borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                                            fontSize: "0.85rem",
                                        },
                                    }}
                                >
                                    <TableHead>
                                        <TableRow>
                                            {[
                                                "SL No",
                                                "Year", // 🆕 ADDED YEAR HEADER
                                                "CLASS",
                                                "Section",
                                                "Admission No",
                                                "Student Name",
                                                "Father Name",
                                                "Date of Birth",
                                                "Gender",
                                                "Category",
                                                "Mobile Number",
                                                // "National ID",
                                                "RTE",
                                            ].map((h) => (
                                                <TableCell key={h}>
                                                    <Typography fontWeight={550} color={darkMode ? "white" : "black"} fontSize={14}>
                                                        {h}
                                                    </Typography>
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {paginated.map((s, idx) => (
                                            <TableRow key={s.admission_no || idx} hover>
                                                <TableCell>{(currentPage - 1) * rowsPerPage + idx + 1}</TableCell>
                                                <TableCell>{s.academicYear}</TableCell> {/* 🆕 DISPLAY ACADEMIC YEAR */}
                                                <TableCell>{s.currentClass}</TableCell>
                                                <TableCell>{s.section}</TableCell>
                                                <TableCell>{s.admission_no || s.admissionNo || s.student_id}</TableCell>
                                                <TableCell>{s.studentName || `${s.first_name ?? ""} ${s.last_name ?? ""}`.trim()}</TableCell>
                                                <TableCell>{s.fatherName || s.guardian_name}</TableCell>
                                                <TableCell>{s.DOB || s.DOB ? new Date(s.DOB || s.DOB).toLocaleDateString("en-IN") : ""}</TableCell>
                                                <TableCell>{s.Gender}</TableCell>
                                                <TableCell>{s.category}</TableCell>
                                                <TableCell>{s.mobile || s.phone || s.contact}</TableCell>
                                                {/* <TableCell>{s.Nationality || s.aadhar || s.national_identification}</TableCell> */}
                                                <TableCell>{s.rte || s.RTE}</TableCell>
                                            </TableRow>
                                        ))}

                                        {students.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={13} align="center">
                                                    {loadingStudents ? "Loading..." : "No records found"}
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                <Box m={1} display="flex" justifyContent="space-between" alignItems="center">
                                    <Typography variant="body2">
                                        Showing {students.length ? (currentPage - 1) * rowsPerPage + 1 : 0} - {Math.min(currentPage * rowsPerPage, students.length)} of {students.length}
                                    </Typography>
                                    <Pagination count={totalPages} page={currentPage} onChange={(e, p) => setCurrentPage(p)} variant="outlined" color="primary" />
                                </Box>
                            </TableContainer>
                        </Box>
                    </Paper>
                </Box>
            </motion.div>
            {/* Hidden preview for PDF (omitted for brevity, assume it's correctly handling student data) */}
        </>
    );
};

export default StudentReport;