import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  TextField,
  useTheme,
  Snackbar,
  Alert,
  useMediaQuery,
} from "@mui/material";
import { styled } from "@mui/system";
import { motion } from "framer-motion";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  fontFamily: "Poppins, sans-serif",
  fontSize: "13px",
  textAlign: "center",
  whiteSpace: "nowrap",
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
}));

const StyledTableHeadCell = styled(TableCell)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.mode === "dark" ? "#2A2A40" : "#f3f0ff",
  fontWeight: "600",
  fontFamily: "Poppins, sans-serif",
  fontSize: "13px",
  textAlign: "center",
  whiteSpace: "nowrap",
  color: theme.palette.text.primary,
}));

export default function GuardianReport() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [reportData, setReportData] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleCloseSnackbar = () => setSnackbar({ ...snackbar, open: false });
const [selectedClassName, setSelectedClassName] = useState("");

  const inputProps = { fullWidth: true, variant: "outlined", size: "small" };
  const fieldStyles = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": { borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: isDark ? "#c19fff" : "#9c27b0" },
      "&.Mui-focused fieldset": { borderColor: "#b265f3", borderWidth: "2px" },
      backgroundColor: isDark ? "#1c1c1e" : "#fff",
    },
    "& .MuiInputBase-input": { color: isDark ? "#fff" : "#000" },
    "& .MuiInputLabel-root": { color: isDark ? "#ccc" : "#555" },
    "& .MuiInputLabel-root.Mui-focused": { color: isDark ? "#e0b3ff" : "#7b1fa2" },
  };
  const filterControlSx = { ...fieldStyles, minWidth: isMobile ? "100%" : 200, maxWidth: 260 };

  // 🔹 Fetch academic years
  const fetchAcademicYears = async () => {
    try {
      const res = await API.get("/distinct-academic-years");
      const years = res.data.academicYears || [];
      setAcademicYears(years);
      if (years.length > 0) setSelectedAcademicYear(years[0]);
    } catch (err) {
      console.error("Error fetching academic years:", err);
      setAcademicYears([]);
    }
  };

  useEffect(() => {
  const loadData = async () => {
    try {
      const res = await API.get("/classes");
      const data = res.data;

      // ✅ Unique Classes by "name" (preserve one representative id per name)
      const uniqueClasses = [
        ...new Map(data.map((item) => [item.name, item])).values()
      ];
      setClasses(uniqueClasses);

      // ✅ Unique Sections based on selected CLASS ID (not name)
     if (selectedClassName) {
  const filteredSections = [
    ...new Set(
      data
        .filter((t) => t.name === selectedClassName)
        .map((t) => t.section)
    )
  ];
  setSections(filteredSections);
}


    } catch (error) {
      console.error("Error loading class/section data:", error);
    }
  };
  loadData();
  fetchAcademicYears();
}, [selectedClass]);


  // 🔹 Fetch Guardian Report data
  const handleFetchReport = async () => {
    if (!selectedClass || !selectedSection || !selectedAcademicYear) return;

    try {
      const res = await API.get(
        `/guardian-report/${selectedClass}/${selectedSection}?academicYear=${selectedAcademicYear}`
      );
      const data = res.data;

      if (!data || data.length === 0) {
        setReportData([]);
        setSnackbar({
          open: true,
          message: "No records found for this class, section, and academic year.",
          severity: "info",
        });
        return;
      }

      setReportData(data);
    } catch (error) {
      console.error("Error fetching guardian report:", error);
      setSnackbar({
        open: true,
        message: "Failed to fetch Guardian Report.",
        severity: "error",
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
      <Box sx={{ p: 3, fontFamily: "Poppins, sans-serif" }}>
        <Paper sx={{ p: 3, mb: 4, fontFamily: "'Poppins', sans-serif'", bgcolor: isDark ? "rgba(0,0,0,1)" : "" }} elevation={3}>
          <Typography variant="h6" mb={3} sx={{ fontWeight: 600, color: "#0c2149" }}>
            Guardian Report
          </Typography>

          {/* 🔹 Filter Section */}
          <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
            {/* Class Dropdown */}
            <TextField
              select
              label="Class"
              value={selectedClass}
           onChange={(e) => {
    setSelectedClass(e.target.value);     // id
    const cls = classes.find(c => String(c.id) === e.target.value);
    setSelectedClassName(cls?.name || "");
}}

              {...inputProps}
              sx={filterControlSx}
            >
              <MenuItem value="">Select Class</MenuItem>
             {classes.map((cls, idx) => (
  <MenuItem key={idx} value={String(cls.id)}>
    {cls.name}
  </MenuItem>
))}

            </TextField>

            {/* Section Dropdown */}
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

            {/* ✅ Academic Year Dropdown */}
            <TextField
              select
              label="Academic Year"
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              disabled={academicYears.length === 0}
              {...inputProps}
              sx={filterControlSx}
            >
              <MenuItem value="">Select Academic Year</MenuItem>
              {academicYears.map((year, idx) => (
                <MenuItem key={idx} value={year}>
                  {year}
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="contained"
              onClick={handleFetchReport}
              sx={{
                backgroundColor: "#0C2149",
                textTransform: "none",
                borderRadius: 2,
                minWidth: 120,
                "&:hover": { bgcolor: "#132e66" },
              }}
              disabled={!selectedClass || !selectedSection || !selectedAcademicYear}
            >
              Search
            </Button>
          </Box>

          {/* 🔹 Table Display */}
          <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 3, overflowX: "auto" }}>
            <Table
              sx={{
                border: `1px solid ${isDark ? "#444" : "#ddd"}`,
                "& thead th": {
                  backgroundColor: isDark ? "#2c2f3e" : "#f4f0ff",
                  fontWeight: "bold",
                  fontSize: "0.85rem",
                  padding: "6px 10px",
                  borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                },
                "& tbody td": {
                  padding: "6px 10px",
                  backgroundColor: isDark ? "#1d1d20" : "",
                  borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                  fontSize: "0.85rem",
                  textAlign: "center",
                },
              }}
            >
              <TableHead>
                <TableRow>
                  {[
                    "Class (Section)",
                    "Admission No",
                    "Student Name",
                    "Mobile Number",
                    "Guardian Name",
                    "Guardian Phone",
                    "Father Name",
                    "Father Phone",
                    "Mother Name",
                    "Mother Phone",
                  ].map((head) => (
                    <TableCell key={head}>
                      <Typography fontWeight={550} color={isDark ? "white" : "black"} fontSize={14}>
                        {head}
                      </Typography>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {reportData.length > 0 ? (
                  reportData.map((row, index) => (
                    <TableRow key={index} hover>
                      <TableCell>{`${row.class_name} (${row.section})`}</TableCell>
                      <TableCell>{row.admission_no}</TableCell>
                      <TableCell>{row.student_name}</TableCell>
                      <TableCell>{row.mobile}</TableCell>
                      <TableCell>{row.guardian_name}</TableCell>
                      <TableCell>{row.guardian_phone}</TableCell>
                      <TableCell>{row.father_name}</TableCell>
                      <TableCell>{row.father_phone}</TableCell>
                      <TableCell>{row.mother_name}</TableCell>
                      <TableCell>{row.mother_phone}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 3 }}>
                      <Typography variant="body2" sx={{ color: "#888" }}>
                        No records found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Snackbar */}
        <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
          <Alert severity={snackbar.severity} onClose={handleCloseSnackbar} sx={{ width: "100%" }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </motion.div>
  );
}
