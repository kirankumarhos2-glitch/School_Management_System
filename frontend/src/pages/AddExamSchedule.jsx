import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Snackbar,
  Alert,
  MenuItem,
  useTheme,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import axios from "axios";
import { styled } from "@mui/material/styles";

// Styled TableCell
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontFamily: "Poppins, sans-serif",
  fontSize: "0.85rem",
  fontWeight: 500,
  color: theme.palette.mode === "dark" ? "#fff" : "#4b0082",
  borderBottom: "1px solid #e0d7f3",
  padding: "4px 8px",
}));

// Styled TableRow
const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.mode === "dark" ? "#2a2a2a" : "#f8f6ff",
  },
  "&:last-child td, &:last-child th": { border: 0 },
}));


export default function AddExamSchedule() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const inputStyle = {
    mb: 2,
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
      padding: "10px 14px",
    },
    "& .MuiInputLabel-root": {
      fontFamily: "Poppins, sans-serif",
      "&.Mui-focused": { color: "#7b1fa2" },
    },
    "& .MuiMenuItem-root": {
      fontFamily: "Poppins, sans-serif",
    },
  };

  // Form state
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [examType, setExamType] = useState("");
  const [examName, setExamName] = useState("");
  const [examInput, setExamInput] = useState("");
  const currentYear = new Date().getFullYear();
  const nextYear = (currentYear + 1).toString().slice(-2); // takes last two digits
  const [year, setYear] = useState(`${currentYear}-${nextYear}`);

  const [month, setMonth] = useState("");

  const [marksAllotments, setMarksAllotments] = useState({});
  const [availableExamTypes] = useState(["Exam", "Test"]);
  const [availableExamNames, setAvailableExamNames] = useState([]);

  const [subjectRows, setSubjectRows] = useState([]);

  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorSnackbar, setErrorSnackbar] = useState("");


  useEffect(() => {API
      .get("/classes")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setClasses(res.data);
        }
      })
      .catch(() => { });

    API
      .get("/marksAllotments")
      .then((res) => {
        if (res.data.data && typeof res.data.data === "object") {
          const merged = { ...(res.data.data || {}) };
          setMarksAllotments(merged);
         
        }
      })
      .catch(() => { });
  }, []);

  // Update exam names when examType changes
  useEffect(() => {
    if (!examType) {
      setAvailableExamNames([]);
      return;
    }

    const fromLocal = Object.keys(marksAllotments[examType] || {});
    setAvailableExamNames(fromLocal);

    API
      .get(`/examName?type=${encodeURIComponent(examType)}`)
      .then((res) => {
        // Use the array directly
        const namesFromApi = (res.data.names || []).filter(Boolean);

        setAvailableExamNames((prev) =>
          Array.from(new Set([...(prev || []), ...namesFromApi]))
        );
      })
      .catch(() => { });

  }, [examType, marksAllotments]);

  // Build subject rows from marksAllotments
useEffect(() => {
  // Reset table if selections are missing
  if (!selectedClass || !examType || !examName) {
    setSubjectRows([]);
    return;
  }

  // Build query params
  const params = {
    classId: selectedClass,
    examType: examType,
    examName: examName,
  };

  // Fetch data from backend
  API
    .get("/getExamSchedules", { params })
    .then((response) => {
      // Assuming response.data.allotments is an array of subjects
      const allotmentsForClass = response.data.allotments || [];

      console.log("Class:", selectedClass);
      console.log("Exam Type:", examType);
      console.log("Exam Name:", examName);
      console.log("Allotments Found:", allotmentsForClass);

      const rows = allotmentsForClass.map((a, i) => ({
        id: i + 1,
        subject: a.subject,
        totalMarks: a.final ?? a.total ?? "",
        passingMarks: a.passing ?? "",
        date: dayjs(),
        fromTime: null,
        toTime: null,
      }));

      setSubjectRows(rows);
    })
    .catch((error) => {
      console.error("Error fetching allotments:", error);
      setSubjectRows([]);
    });
}, [selectedClass, examType, examName]);

  const handleRowChange = (index, field, value) => {
    setSubjectRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const resetForm = () => {
    setSelectedClass("");
    setExamType("");
    setExamName("");
    setExamInput("");
    setYear(new Date().getFullYear());
    setMonth("");
    setSubjectRows([]);
  };

  const handleSaveSchedule = async () => {
    if (!selectedClass || !examType || !examName || !examInput) {
      setErrorSnackbar("Please select class, exam/test type and name (or enter new name).");
      return;
    }

   

    const payloadItem = {
      className: selectedClass,
      examType,
      exam: examName,
      examName: examInput,
      year:year,
      month,
      subjects: subjectRows.map((r) => ({
        subject: r.subject,
        totalMarks: Number(r.totalMarks) || 0,
        passingMarks: Number(r.passingMarks) || 0,
        date: r.date ? dayjs(r.date).format("YYYY-MM-DD") : null,
        start_time: r.fromTime ? dayjs(r.fromTime).format("hh:mm A") : null,
        end_time: r.toTime ? dayjs(r.toTime).format("hh:mm A") : null,
      })),
    };

    try {
   

      await API.post("/ExamSchedule", payloadItem);

      setOpenSnackbar(true);
      resetForm();
    } catch (err) {
      console.error(err);

   
      setOpenSnackbar(true);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          fontFamily: "Poppins, sans-serif",
          backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",
          minHeight: "100vh",
          p: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Heading */}
        <Box
          sx={{
            backgroundColor: "#a78bfa",
            py: 1.5,
            px: 3,
            borderRadius: "12px 12px 0 0",
            width: "100%",
            maxWidth: "1000px",
            textAlign: "center",
          }}
        >
          <Typography
            variant="h6"
            sx={{ color: "#fff", fontWeight: 600, fontSize: "1rem" }}
          >
            Add Exam Schedule
          </Typography>
        </Box>

        {/* Paper Content */}
        <Paper
          sx={{
            width: "100%",
            maxWidth: "1000px",
            borderRadius: "0 0 16px 16px",
            border: "1px solid #d4c4f3",
            backgroundColor: isDark ? theme.palette.background.paper : "#fff", // clean background
            p: 3,
          }}
        >
          {/* First row: Class, Exam/Test Type, Exam/Test Name */}
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
            <TextField
              select
              label="Class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-13%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            >
              <MenuItem value="">Select Class</MenuItem>
              {Array.from(
                new Map(classes.map((c) => [c.classname || c.name || c.id, c])).values()
              ).map((c, idx) => (
                <MenuItem key={idx} value={c.id}>
                  {`${c.classNumber ? `Class ${c.classNumber} ` : ""}${c.classname || c.name}`}
                </MenuItem>
              ))}
            </TextField>


            <TextField
              select
              label="Exam/Test Type"
              value={examType}
              onChange={(e) => {
                setExamType(e.target.value);
                setExamName("");
                setExamInput("");
              }}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-13%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            >
              <MenuItem value="">Select Type</MenuItem>
              {availableExamTypes.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Exam/Test "
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-13%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            >
              <MenuItem value="">Select Name</MenuItem>
              {availableExamNames.map((n, idx) => (
                <MenuItem key={idx} value={n}>
                  {n}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Second row: Exam/Test Input, Year, Month */}
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
            <TextField
              label="Exam/Test Name"
              value={examInput}
              onChange={(e) => setExamInput(e.target.value)}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-13%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            />
            <TextField
              label="Year"
              value={year}
              InputProps={{
                readOnly: true,
              }}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                shrink: true,
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-13%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            />

            <TextField
              select
              label="Month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-13%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            >
              <MenuItem value="">Select Month</MenuItem>
              {[
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
              ].map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Subjects Table */}
          {subjectRows.length > 0 && (
            <TableContainer component={Paper} sx={{ mt: 2, borderRadius: "12px" }}>
              <Table sx={{ minWidth: 600 }} aria-label="subject rows table">
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Subject</StyledTableCell>
                    <StyledTableCell>Total Marks</StyledTableCell>
                    <StyledTableCell>Passing Marks</StyledTableCell>
                    <StyledTableCell>Date</StyledTableCell>
                    <StyledTableCell>From</StyledTableCell>
                    <StyledTableCell>To</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subjectRows.map((row, idx) => (
                    <StyledTableRow key={idx} sx={{ height: 40 }}>
                      <StyledTableCell sx={{ py: 0.5 }}>{row.subject}</StyledTableCell>
                      <StyledTableCell sx={{ py: 0.5 }}>
                        <TextField
                          value={row.totalMarks}
                          onChange={(e) => handleRowChange(idx, "totalMarks", e.target.value)}
                          size="small"
                          type="number"
                          sx={inputStyle}
                        />
                      </StyledTableCell>
                      <StyledTableCell sx={{ py: 0.5 }}>
                        <TextField
                          value={row.passingMarks}
                          onChange={(e) => handleRowChange(idx, "passingMarks", e.target.value)}
                          size="small"
                          type="number"
                          sx={inputStyle}
                        />
                      </StyledTableCell>
                      <StyledTableCell sx={{ py: 0.5, pt: 1.5 }}>
                        <DatePicker
                          onChange={(newValue) => handleRowChange(idx, "date", newValue)}
                          slotProps={{
                            textField: {
                              fullWidth: false,
                              size: "small",
                              sx: {
                                ...inputStyle,
                                width: 200,
                                "& .MuiOutlinedInput-root": {
                                  height: 30,
                                  fontSize: "0.8rem",
                                  paddingTop: "2px",
                                },
                              },
                            },
                          }}
                        />
                      </StyledTableCell>
                      <StyledTableCell sx={{ py: 0.5, pt: 1.5 }}>
                        <TimePicker
                          label="From"
                          value={row.fromTime ? dayjs(row.fromTime, "HH:mm") : null}
                          onChange={(newValue) => handleRowChange(idx, "fromTime", newValue)}
                          slotProps={{
                            textField: {
                              fullWidth: false,
                              size: "small",
                              sx: {
                                ...inputStyle,
                                width: 140,
                                "& .MuiOutlinedInput-root": {
                                  height: 30,
                                  fontSize: "0.8rem",
                                  paddingTop: "2px",
                                },
                              },
                            },
                          }}
                        />
                      </StyledTableCell>
                      <StyledTableCell sx={{ py: 0.5, pt: 1.5 }}>
                        <TimePicker
                          label="To"
                          value={row.toTime ? dayjs(row.toTime, "HH:mm") : null}
                          onChange={(newValue) => handleRowChange(idx, "toTime", newValue)}
                          slotProps={{
                            textField: {
                              fullWidth: false,
                              size: "small",
                              sx: {
                                ...inputStyle,
                                width: 140,
                                "& .MuiOutlinedInput-root": {
                                  height: 30,
                                  fontSize: "0.8rem",
                                  paddingTop: "2px",
                                },
                              },
                            },
                          }}
                        />
                      </StyledTableCell>
                    </StyledTableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Buttons */}
          <Box sx={{ display: "flex", justifyContent: "center", mt: 3, gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleSaveSchedule}
              sx={{
                bgcolor: "#6366f1",
                textTransform: "none",
                borderRadius: "25px",
                px: 4,
                fontFamily: "Poppins",
                "&:hover": { bgcolor: "#4f46e5" },
              }}
            >
              Submit
            </Button>
            <Button
              variant="contained"
              onClick={resetForm}
              sx={{
                bgcolor: "#ef4444",
                textTransform: "none",
                borderRadius: "25px",
                px: 4,
                fontFamily: "Poppins",
                "&:hover": { bgcolor: "#dc2626" },
              }}
            >
              Cancel
            </Button>
          </Box>
        </Paper>

        {/* Snackbars */}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={3000}
          onClose={() => setOpenSnackbar(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setOpenSnackbar(false)}
            severity="success"
            sx={{ fontFamily: "Poppins" }}
          >
            Exam schedule saved .
          </Alert>
        </Snackbar>

        <Snackbar
          open={!!errorSnackbar}
          autoHideDuration={3500}
          onClose={() => setErrorSnackbar("")}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setErrorSnackbar("")}
            severity="error"
            sx={{ fontFamily: "Poppins" }}
          >
            {errorSnackbar}
          </Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
}


