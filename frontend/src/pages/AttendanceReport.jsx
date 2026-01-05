import React, { useEffect, useMemo, useState } from "react";
import API from "../api";
import {
  Box,
  Typography,
  CssBaseline,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
  Snackbar, Alert
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion } from "framer-motion";
// import axios from "axios";
import dayjs from "dayjs";

// const API_BASE = "http://localhost:8000/api"; // <— adjust only if your base differs

const MotionButton = motion(Button);

const AttendanceReport = ({ darkMode }) => {
  const navigate = useNavigate();

   const [openAlert, setOpenAlert] = useState(false); 
   const [hasSearched, setHasSearched] = useState(false);
  // Views: daily | dateRange | classMonth | studentMonth
  const [viewMode, setViewMode] = useState("daily");

  // Common filters
  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  // Daily filters
  const [dailyDate, setDailyDate] = useState(""); // YYYY-MM-DD (UI), will send DD-MM-YYYY

  // Date range filters
  const [fromDate, setFromDate] = useState(""); // YYYY-MM-DD
  const [toDate, setToDate] = useState(""); // YYYY-MM-DD

  // Class month filters
  const [monthYm, setMonthYm] = useState(""); // YYYY-MM

  // Student month filters
  const [studentId, setStudentId] = useState("");
  const [studentMonthYm, setStudentMonthYm] = useState(""); // YYYY-MM

  // Tables
  const [dailyRows, setDailyRows] = useState([]); // [{studentID,name,class,section,date,status}]
  const [rangeRows, setRangeRows] = useState([]); // [{date,total_students,absent_count,present_count,absent_student_ids}]
  const [classMonthRows, setClassMonthRows] = useState([]); // like rangeRows but month
  const [studentMonthRows, setStudentMonthRows] = useState([]); // [{date,status}]

  // Search (only applied to daily table; others are aggregates)
  const [searchText, setSearchText] = useState("");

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

const fetchDayReport = async () => {
  if (!selectedClass || !selectedSection || !selectedDate) {
    alert("Please select class, section and date.");
    return;
  }

  try {
    const response = await API.get(
      "/admin/attendance/day",
      {
        params: {
          className: selectedClass,
          section: selectedSection,
          date: selectedDate.format("DD-MM-YYYY"),
        },
      }
    );

    const data = response.data;

    if (data.marked === false) {
      alert(data.message); // ✅ shows alert
      setAttendanceData([]); // clear table
      return;
    }

    // Attendance marked → display table
    setAttendanceData(data.data);

  } catch (err) {
    console.error(err);
    alert("Unexpected error occurred");
    setAttendanceData([]);
  }
};
 const dailyFiltered = useMemo(() => {
    if (!searchText) return dailyRows;
    const q = searchText.toLowerCase();
    return dailyRows.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) ||
        r.studentID?.toString().toLowerCase().includes(q)
    );
  }, [dailyRows, searchText]);



 useEffect(() => {
  // only trigger if the user has performed a search/view
  if (!hasSearched) return;

  let noData = false;

  if (viewMode === "daily" && dailyFiltered.length === 0) noData = true;
  if (viewMode === "dateRange" && rangeRows.length === 0) noData = true;
  if (viewMode === "classMonth" && classMonthRows.length === 0) noData = true;
  if (viewMode === "studentMonth" && studentMonthRows.length === 0) noData = true;

  if (noData) setOpenAlert(true);

},  [viewMode, dailyFiltered, rangeRows, classMonthRows, studentMonthRows, hasSearched]
);



  const commonInputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 5,
      backgroundColor: darkMode ? "#1e1e1e" : "#fff",
      height: 40,
      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#8b68c7ff" },
      "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3",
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
    "& .MuiInputLabel-root": { color: "#6a3fb3" },
    "& .MuiInputLabel-root.Mui-focused": { color: "#6a3fb3" },
  };

  // Load class list (name + section options)
  useEffect(() => {
    (async () => {
      try {
        const res = await API.get(`/admin/attendance/classes-list`);
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const classes = Array.from(new Set(list.map((c) => c.name).filter(Boolean)));
        setClassOptions(classes);
        // sections will be computed on class change
      } catch (e) {
        console.error("Failed to load classes-list:", e);
      }
    })();
  }, []);

  // Update section options when class changes
  useEffect(() => {
    const loadSections = async () => {
      try {
        const res = await API.get(`/admin/attendance/classes-list`);
        const all = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const secs = all
          .filter((c) => c.name === selectedClass)
          .map((c) => c.section)
          .filter(Boolean);
        setSectionOptions(Array.from(new Set(secs)));
      } catch (e) {
        console.error(e);
      }
    };
    if (selectedClass) loadSections();
    setSelectedSection("");
  }, [selectedClass]);

  // ---- API calls ----

  // DAILY: GET /admin/attendance/day -> proxy to students_list (expects className, section, date=DD-MM-YYYY)
  const fetchDaily = async () => {
    if (!selectedClass || !dailyDate) {
      setDailyRows([]);
      return;
    }
    try {
      const { data } = await API.get(`/admin/attendance/day`, {
        params: {
          className: selectedClass,
          section: selectedSection || undefined,
          date: dayjs(dailyDate).format("DD-MM-YYYY"), // backend expects DD-MM-YYYY
        },
      });
      // data: { class, section, date, data: [{student_id,name,date,status},...] }
   const rows = (data?.data || []).map((r) => ({
  studentID: String(r.student_id),
  name: r.name ?? "",
  class: data?.class ?? selectedClass,
  section: data?.section ?? selectedSection ?? "",
  date: data?.date ?? dayjs(dailyDate).format("DD-MM-YYYY"),
  status: r.status ?? "Absent", // ✅ fixed line
}));

      setDailyRows(rows);
    } catch (err) {
      console.error("Daily fetch failed:", err);
      setDailyRows([]);
    }
  };

  // DATE RANGE: GET /admin/attendance/date-range?class_name=&section=&start=YYYY-MM-DD&end=YYYY-MM-DD
  const fetchDateRange = async () => {
    if (!selectedClass || !fromDate || !toDate) {
      setRangeRows([]);
      return;
    }
    try {
      const { data } = await API.get(`/admin/attendance/date-range`, {
        params: {
          class_name: selectedClass,
          section: selectedSection || undefined,
          start: fromDate,
          end: toDate,
        },
      });
      // data: { class, section, start, end, days: [ {date,total_students,absent_count,present_count,absent_student_ids[]} ] }
      setRangeRows(Array.isArray(data?.days) ? data.days : []);
    } catch (err) {
      console.error("Date-range fetch failed:", err);
      setRangeRows([]);
    }
  };

  // CLASS MONTH: GET /admin/attendance/class-month?class_name=&section=&month=YYYY-MM
  const fetchClassMonth = async () => {
    if (!selectedClass || !monthYm) {
      setClassMonthRows([]);
      return;
    }
    try {
      const { data } = await API.get(`/admin/attendance/class-month`, {
        params: {
          class_name: selectedClass,
          section: selectedSection || undefined,
          month: monthYm,
        },
      });
      // data: { class, section, month, days: [ {date,total_students,absent_count,present_count} ] }
      setClassMonthRows(Array.isArray(data?.days) ? data.days : []);
    } catch (err) {
      console.error("Class month fetch failed:", err);
      setClassMonthRows([]);
    }
  };

  // STUDENT MONTH: GET /admin/attendance/student/{student_id}?month=YYYY-MM
  const fetchStudentMonth = async () => {
    if (!studentId || !studentMonthYm) {
      setStudentMonthRows([]);
      return;
    }
    try {
      const { data } = await API.get(
        `/admin/attendance/student/${encodeURIComponent(studentId)}`,
        { params: { month: studentMonthYm } }
      );
      // data: { student_id, name, month, data: [ {date, status(1/0)} ] }
      const rows = (data?.data || []).map((d) => ({
        date: d.date,
        status: Number(d.status) === 1 ? "Present" : "Absent",
      }));
      setStudentMonthRows(rows);
    } catch (err) {
      console.error("Student month fetch failed:", err);
      setStudentMonthRows([]);
    }
  };

  // Trigger fetch per view
  useEffect(() => {
    if (viewMode === "daily") fetchDaily();
  }, [viewMode, selectedClass, selectedSection, dailyDate]);

  useEffect(() => {
    if (viewMode === "dateRange") fetchDateRange();
  }, [viewMode, selectedClass, selectedSection, fromDate, toDate]);

  useEffect(() => {
    if (viewMode === "classMonth") fetchClassMonth();
  }, [viewMode, selectedClass, selectedSection, monthYm]);

  useEffect(() => {
    if (viewMode === "studentMonth") fetchStudentMonth();
  }, [viewMode, studentId, studentMonthYm]);

  // // Search filter for daily rows only
  // const dailyFiltered = useMemo(() => {
  //   if (!searchText) return dailyRows;
  //   const q = searchText.toLowerCase();
  //   return dailyRows.filter((r) => r.name?.toLowerCase().includes(q));
  // }, [dailyRows, searchText]);

  // Excel export depending on view
  const handleExport = () => {
    let data = [];
    switch (viewMode) {
      case "daily":
        data = dailyFiltered.map((r, i) => ({
          "S.No": i + 1,
          Name: r.name,
          "Student ID": r.studentID,
          Class: r.class,
          Section: r.section,
          Date: r.date,
          Status: r.status,
        }));
        break;

      case "dateRange":
        data = rangeRows.map((r, i) => ({
          "S.No": i + 1,
          Date: r.date,
          "Total Students": r.total_students,
          Present: r.present_count,
          Absent: r.absent_count,
          "Absent IDs": (r.absent_student_ids || []).join(", "),
        }));
        break;

      case "classMonth":
        data = classMonthRows.map((r, i) => ({
          "S.No": i + 1,
          Date: r.date,
          "Total Students": r.total_students,
          Present: r.present_count,
          Absent: r.absent_count,
        }));
        break;

      case "studentMonth":
        data = studentMonthRows.map((r, i) => ({
          "S.No": i + 1,
          Date: r.date,
          Status: r.status,
        }));
        break;

      default:
        break;
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    const sheetName =
      viewMode === "daily"
        ? "Daily"
        : viewMode === "dateRange"
        ? "DateRange"
        : viewMode === "classMonth"
        ? "ClassMonth"
        : "StudentMonth";
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `Attendance_${sheetName}.xlsx`);
  };



  // ---- UI ----

  const FilterRow = () => (
    <Box mb={2}>
      <Grid container spacing={1.5} justifyContent="center">
        {/* Class */}
        <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "24%" }}>
          <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>Class</InputLabel>
          <FormControl fullWidth size="small" sx={commonInputStyle}>
            <Select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <MenuItem value="">Select</MenuItem>
              {classOptions.map((cls) => (
                <MenuItem key={cls} value={cls}>
                  {cls}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Section */}
         <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "24%" }}>
          <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>Section</InputLabel>
          <FormControl fullWidth size="small" sx={commonInputStyle}>
            <Select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              disabled={!selectedClass}
            >
              <MenuItem value="">All / None</MenuItem>
              {sectionOptions.map((sec) => (
                <MenuItem key={sec} value={sec}>
                  {sec}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

   
        </Grid>
     

        {/* Daily only: Date + Search */}
        {viewMode === "daily" && (
          <>
                <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "24%" }}>
              <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>Date</InputLabel>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={dailyDate}
                onChange={(e) => setDailyDate(e.target.value)}
                sx={commonInputStyle}
              />
            </Grid>
                {/* <Grid item xs={12} sm={6} md={4} p={3} width={{ xs: "100%", md: "15%" }}>
               
 <MotionButton
            variant="contained"
             sx={{padding: "10px",height: 40,borderRadius: 5}}
              onClick={() => {
    setHasSearched(true); 
    FilterRow(); 
  }}

            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
             View Report
          </MotionButton>
         </Grid> */}
                {/* <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "24%" }}>
              <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>
                Search by name
              </InputLabel>
              <TextField
                size="small"
                fullWidth
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FaSearch size={14} />
                    </InputAdornment>
                  ),
                }}
                sx={commonInputStyle}
              />
            </Grid> */}
          </>
        )}

        {/* Date range filters */}
        {viewMode === "dateRange" && (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>From</InputLabel>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                sx={commonInputStyle}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>To</InputLabel>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                sx={commonInputStyle}
              />
            </Grid>
          </>
        )}

        {/* Class month filter */}
        {viewMode === "classMonth" && (
          <Grid item xs={12} sm={6} md={3}>
            <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>Month</InputLabel>
            <TextField
              fullWidth
              size="small"
              type="month"
              value={monthYm}
              onChange={(e) => setMonthYm(e.target.value)}
              sx={commonInputStyle}
            />
          </Grid>
        )}

        {/* Student month filters */}
        {viewMode === "studentMonth" && (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>
                Student ID
              </InputLabel>
              <TextField
                fullWidth
                size="small"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                sx={commonInputStyle}
                placeholder="e.g. STU202500001"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>Month</InputLabel>
              <TextField
                fullWidth
                size="small"
                type="month"
                value={studentMonthYm}
                onChange={(e) => setStudentMonthYm(e.target.value)}
                sx={commonInputStyle}
              />
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box p={{ xs: 1, md: 2 }}>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(_, v) => v && setViewMode(v)}
          sx={{ mb: 2, flexWrap: "wrap" }}
        >
          <ToggleButton
                                value="daily"
                                sx={{
                                  background: "linear-gradient(to right, #6a42b0ff, #ac8ff5ff)",
                                  fontWeight: "bold",
                                  px: 2,
                                  borderRadius: 2,
                                  "&:hover": {
                                    background: "linear-gradient(to right, #a495ec, #5b2eb1)",
                                  },
                                  width: { xs: "100%", md: "auto" },
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                Daily
                              </ToggleButton>
          
                               <ToggleButton
                                value="dateRange"
                                sx={{
                                  background: "linear-gradient(to right, #a495ec, #5b2eb1) ",
                                  fontWeight: "bold",
                                  px: 2,
                                  borderRadius: 2,
                                  "&:hover": {
                                    background: "linear-gradient(to right, #6a42b0ff, #ac8ff5ff )",
                                  },
                                  width: { xs: "100%", md: "auto" },
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                               Date Range
                              </ToggleButton>
          
                               <ToggleButton
                                value="classMonth"
                                sx={{
                                  background: "linear-gradient(to right, #6a42b0ff, #ac8ff5ff)",
                                  fontWeight: "bold",
                                  px: 2,
                                  borderRadius: 2,
                                  "&:hover": {
                                    background: "linear-gradient(to right, #a495ec, #5b2eb1)",
                                  },
                                  width: { xs: "100%", md: "auto" },
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                Class Month
                              </ToggleButton>
          
                               <ToggleButton
                                value="studentMonth"
                                sx={{
                                  background: "linear-gradient(to right, #a495ec, #5b2eb1)",
                                  fontWeight: "bold",
                                  px: 2,
                                  borderRadius: 2,
                                  "&:hover": {
                                    background: "linear-gradient(to right,  #6a42b0ff, #ac8ff5ff)",
                                  },
                                  width: { xs: "100%", md: "auto" },
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                Student Month
                              </ToggleButton>
        </ToggleButtonGroup>

        <Grid item xs={12}>
                      <InputLabel sx={{ color: "rgba(42, 6, 129, 1)" }}>
                        Search by name
                      </InputLabel>
                      <TextField
                        size="small"
                        fullWidth
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <FaSearch size={14} />
                            </InputAdornment>
                          ),
                        }}
                        sx={commonInputStyle}
                      />
                    </Grid>

        {/* Filters */}
        <FilterRow />

        {/* Table */}
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table
            sx={{
              minWidth: 900,
              "& thead th": {
                backgroundColor: darkMode ? "#2c2f3e" : "rgba(244, 240, 255, 1)",
                fontWeight: "bold",
                padding: "6px 10px",
                borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                whiteSpace: "nowrap",
              },
              "& tbody td": {
                padding: "6px 10px",
                backgroundColor: darkMode ? "#1d1d20ff" : "",
                borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                fontSize: "0.85rem",
                whiteSpace: "nowrap",
              },
            }}
          >
            <TableHead>
              {viewMode === "daily" && (
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Student ID</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Section</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              )}

              {viewMode === "dateRange" && (
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Total Students</TableCell>
                  <TableCell>Present</TableCell>
                  <TableCell>Absent</TableCell>
                  <TableCell>Absent IDs</TableCell>
                </TableRow>
              )}

              {viewMode === "classMonth" && (
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Total Students</TableCell>
                  <TableCell>Present</TableCell>
                  <TableCell>Absent</TableCell>
                </TableRow>
              )}

              {viewMode === "studentMonth" && (
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              )}
            </TableHead>

            <TableBody>
              {viewMode === "daily" &&
                (dailyFiltered.length ? (
                  dailyFiltered.map((r, i) => (
                    <TableRow key={`${r.studentID}-${r.date}-${i}`}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>{r.name}</TableCell>
                      <TableCell>{r.studentID}</TableCell>
                      <TableCell>{r.class}</TableCell>
                      <TableCell>{r.section}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.status}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No data found
                    </TableCell>
                  </TableRow>
                ))}

              {viewMode === "dateRange" &&
                (rangeRows.length ? (
                  rangeRows.map((r, i) => (
                    <TableRow key={`${r.date}-${i}`}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.total_students}</TableCell>
                      <TableCell>{r.present_count}</TableCell>
                      <TableCell>{r.absent_count}</TableCell>
                      <TableCell>
                        {(r.absent_student_ids || []).join(", ")}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No data found
                    </TableCell>
                  </TableRow>
                ))}

              {viewMode === "classMonth" &&
                (classMonthRows.length ? (
                  classMonthRows.map((r, i) => (
                    <TableRow key={`${r.date}-${i}`}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.total_students}</TableCell>
                      <TableCell>{r.present_count}</TableCell>
                      <TableCell>{r.absent_count}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No data found
                    </TableCell>
                  </TableRow>
                ))}

              {viewMode === "studentMonth" &&
                (studentMonthRows.length ? (
                  studentMonthRows.map((r, i) => (
                    <TableRow key={`${r.date}-${i}`}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.status}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No data found
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
{/* 
        <Snackbar
        open={openAlert}
        autoHideDuration={4000}
        onClose={() => setOpenAlert(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity="warning"
          onClose={() => setOpenAlert(false)}
          sx={{ width: "100%" }}
        >
          Attendance is not marked
        </Alert>
      </Snackbar> */}

        <Box mt={2} display="flex" justifyContent="space-between" gap={2}>
          <MotionButton
            variant="outlined"
            onClick={() => navigate("/MarkAttendance")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Back
          </MotionButton>

          <MotionButton
            variant="contained"
            onClick={handleExport}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
          >
            Export to Excel
          </MotionButton>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default AttendanceReport;
