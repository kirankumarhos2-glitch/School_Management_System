import React, { useState, useEffect } from "react";
import API from "../api"; // Assuming 'API' is your configured Axios instance
import {
  Box,
  Button,
  Grid,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Paper,
  Snackbar,
  Alert,
  useTheme,
  Pagination,
  Stack,
  useMediaQuery,
} from "@mui/material";
import { motion } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ClassSectionReport() {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [studentCountMap, setStudentCountMap] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [loading, setLoading] = useState(false);

  const rowsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(studentCountMap.length / rowsPerPage));
  const paginated = studentCountMap.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleCloseSnackbar = () => setSnackbar({ ...snackbar, open: false });

  // 1. Fetch Academic Years from /distinct-academic-years
  const fetchAcademicYears = async () => {
    try {
      const res = await API.get("/distinct-academic-years");
      const years = res.data.academicYears || [];
      setAcademicYears(years);
      // Set the latest year as default selection
      if (years.length > 0) setSelectedAcademicYear(years[0]); 
    } catch (error) {
      console.error("Error fetching academic years:", error);
      setAcademicYears([]);
    }
  };

  // 2. Fetch Classes and Sections from /students/class-section-lists
  // This hook runs whenever selectedClass changes to fetch relevant sections
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const res = await API.get("/students/class-section-lists", { 
          // Laravel expects 'class' to filter sections
          params: { class: selectedClass } 
        });
        setClasses(res.data.classes || []);
        // Only update sections if a class is selected, otherwise reset the list
        setSections(selectedClass ? res.data.sections || [] : []); 
      } catch (error) {
        console.error("Error loading filters:", error);
      }
    };
    loadFilters();
  }, [selectedClass]);

  // Fetch Academic Years on Mount
  useEffect(() => {
    fetchAcademicYears();
  }, []);


  const handleSearch = async () => {
    if (!selectedClass || !selectedSection || !selectedAcademicYear) {
      setSnackbar({ open: true, message: "Please select Year, Class & Section", severity: "warning" });
      return;
    }

    setLoading(true);
    try {
      const res = await API.get("/students/counts", {
        params: { 
          class: selectedClass, 
          section: selectedSection, 
          academicYear: selectedAcademicYear 
        },
      });
      // The backend now returns an array containing one object with the count
      setStudentCountMap(Array.isArray(res.data) ? res.data : []); 
      setCurrentPage(1);
    } catch (error) {
      setSnackbar({ open: true, message: "Error fetching data", severity: "error" });
      setStudentCountMap([]);
    } finally {
      setLoading(false);
    }
  };

  // Export PDF
  const handleExportPDF = () => {
    if (studentCountMap.length === 0) {
      setSnackbar({ open: true, message: "No data to export", severity: "info" });
      return;
    }
    const doc = new jsPDF();
    doc.text("Class & Section Student Report", 14, 15);
    autoTable(doc, {
      head: [["SI No.", "Class", "Section", "Students"]],
      body: studentCountMap.map((r, i) => [
        i + 1,
        r.currentClass,
        r.section,
        // Use studentCount (Laravel's preferred naming)
        r.studentCount ?? r.student_count ?? 0, 
      ]),
      startY: 25,
    });
    doc.save("Class_Section_Report.pdf");
  };

  // Input styles
  const inputProps = { fullWidth: true, variant: "outlined", size: "small" };
  const fieldStyles = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": { borderColor: darkMode ? "#a4a3a5ff" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: darkMode ? "#c19fff" : "#9c27b0" },
      "&.Mui-focused fieldset": { borderColor: "#b265f3", borderWidth: "2px" },
      backgroundColor: darkMode ? "#1c1c1e" : "#fff",
    },
    "& .MuiInputBase-input": { color: darkMode ? "#fff" : "#000", fontFamily: "'Poppins', sans-serif'" },
    "& .MuiInputLabel-root": { color: darkMode ? "#ccc" : "#555", fontFamily: "'Poppins', sans-serif'" },
    "& .MuiInputLabel-root.Mui-focused": { color: darkMode ? "#e0b3ff" : "#7b1fa2" },
  };
  const filterControlSx = { ...fieldStyles, minWidth: isMobile ? "100%" : 200, maxWidth: 260 };

  return (
    <>
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}>
        <Box sx={{ px: 2, py: 2 }}>
          <Paper sx={{ p: 3, mb: 4, fontFamily: "'Poppins', sans-serif'", bgcolor: darkMode ? "rgba(0,0,0,1)" : "" }} elevation={3}>
            <Typography variant="h6" mb={3} sx={{ fontWeight: 600, color: "#0c2149" }}>
              Class & Section Report
            </Typography>

            {/* Filters */}
            <Grid container alignItems="center" columnGap={2} rowGap={1} sx={{ mb: 2 }}>
              
              {/* Academic Year Filter */}
              <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                <TextField
                  select
                  label="Academic Year"
                  value={selectedAcademicYear}
                  onChange={(e) => {
                    setSelectedAcademicYear(e.target.value);
                    setSelectedClass("");
                    setSelectedSection("");
                    setStudentCountMap([]);
                  }}
                  {...inputProps}
                  sx={filterControlSx}
                >
                  <MenuItem value="">Select Year</MenuItem>
                  {academicYears.map((year, idx) => (
                    <MenuItem key={idx} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Class Filter */}
              <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                <TextField
                  select
                  label="Class"
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setSelectedSection("");
                    setStudentCountMap([]);
                  }}
                  {...inputProps}
                  sx={filterControlSx}
                  disabled={!selectedAcademicYear}
                  helperText={!selectedAcademicYear ? "Select Academic Year first" : ""}
                >
                  <MenuItem value="">Select Class</MenuItem>
                  {classes.map((cls, idx) => (
                    <MenuItem key={idx} value={cls}>
                      {cls}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Section Filter */}
              <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex" }}>
                <TextField
                  select
                  label="Section"
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  disabled={!selectedClass}
                  {...inputProps}
                  sx={filterControlSx}
                >
                  <MenuItem value="">Select Section</MenuItem>
                  {sections.map((sec, idx) => (
                    <MenuItem key={idx} value={sec}>
                      {sec}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Search + Export Buttons */}
              <Grid item xs={12} sm={6} md="auto" sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleSearch}
                  sx={{
                    backgroundColor: "#0C2149",
                    textTransform: "none",
                    borderRadius: 2,
                    minWidth: 120,
                    "&:hover": { bgcolor: "#132e66" },
                  }}
                  disabled={loading || !selectedClass || !selectedSection || !selectedAcademicYear}
                >
                  {loading ? "Loading..." : "Search"}
                </Button>

                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleExportPDF}
                  sx={{
                    color: "#fff",
                    backgroundColor: "#6d70f9",
                    textTransform: "none",
                    borderRadius: 2,
                    minWidth: 120,
                    "&:hover": { bgcolor: "#6d70f9" },
                  }}
                  disabled={!studentCountMap.length}
                >
                  Export PDF
                </Button>
              </Grid>
            </Grid>

            {/* Table */}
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
                    textAlign: "center",
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    {["Sl.No", "Class", "Section", "Students"].map((head) => (
                      <TableCell key={head}>
                        <Typography fontWeight={550} color={darkMode ? "white" : "black"} fontSize={14}>
                          {head}
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginated.length > 0 ? (
                    paginated.map((r, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>{(currentPage - 1) * rowsPerPage + idx + 1}</TableCell>
                        {/* Ensure correct keys are used as returned by the backend count function */}
                        <TableCell>{r.currentClass}</TableCell> 
                        <TableCell>{r.section}</TableCell>
                        <TableCell>{r.studentCount ?? r.student_count ?? 0}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        {loading ? "Loading..." : "No records found"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              <Box m={1} display="flex" justifyContent="space-between" alignItems="center">
                <Pagination count={totalPages} page={currentPage} onChange={(e, p) => setCurrentPage(p)} variant="outlined" color="primary" />
              </Box>
            </TableContainer>
          </Paper>
        </Box>
      </motion.div>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}