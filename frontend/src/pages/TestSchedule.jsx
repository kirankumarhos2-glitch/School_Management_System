import React, { useEffect, useState } from "react";
import axios from "axios";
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
import { styled } from "@mui/material/styles";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";

// --- LOCAL API DEFINITION ---
const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// --- Styled Components ---
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontFamily: "Poppins, sans-serif",
  fontSize: "0.85rem",
  fontWeight: 500,
  color: theme.palette.mode === "dark" ? "#fff" : "#4b0082",
  borderBottom: "1px solid #e0d7f3",
  padding: "4px 8px",
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.mode === "dark" ? "#2a2a2a" : "#f8f6ff",
  },
  "&:last-child td, &:last-child th": { border: 0 },
}));

// ---------------------- COMPONENT ----------------------
export default function AddTestSchedule() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const teacherId = userData.id;

  // Styles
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
  };

  // State
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [section, setSection] = useState("");
  const [testName, setTestName] = useState("");

  const currentYear = new Date().getFullYear();
  const nextYear = (currentYear + 1).toString().slice(-2);
  const [year] = useState(`${currentYear}-${nextYear}`);

  const [subjectRows, setSubjectRows] = useState([]);

  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorSnackbar, setErrorSnackbar] = useState("");

  // Fetch Teacher Classes
  useEffect(() => {
    if (!teacherId) return;
    API.post("/teacher-classes-for-exam", { teacher_id: teacherId })
      .then((res) => setClasses(res.data || []))
      .catch(() => {});
  }, [teacherId]);

  // Fetch Subjects on Class Select
  useEffect(() => {
    if (!selectedClass) {
      setSubjectRows([]);
      setSection("");
      return;
    }

    const clsObj = classes.find((c) => c.id === selectedClass);
    if (clsObj) setSection(clsObj.section);

    API.post("/teacher-subjects-for-exam", {
      teacher_id: teacherId,
      class_id: selectedClass,
    })
      .then((res) => {
        const subjectsData = res.data.subjects || [];
        const today = new Date().toISOString().split("T")[0];

        const rows = subjectsData.map((s, idx) => ({
          id: idx + 1,
          subject: s.subject,
          totalMarks: "",
          passingMarks: "",
          date: today,
          fromTime: "09:00 AM",
          toTime: "10:00 AM",
        }));

        setSubjectRows(rows);
      })
      .catch(() => setSubjectRows([]));
  }, [selectedClass, classes, teacherId]);

  // Row Change
  const handleRowChange = (index, field, value) => {
    setSubjectRows((prev) => {
      const next = [...prev];
      next[index][field] = value;
      return next;
    });
  };

  // Save
  const handleSaveSchedule = async () => {
    if (!selectedClass || !testName) {
      setErrorSnackbar("Please enter Class & Test Name");
      return;
    }

    const payload = {
      className: selectedClass,
      section,
      testName,
      year,
      teacher_id: teacherId,
      schedule: subjectRows.map((r) => ({
        subject: r.subject,
        total_marks: Number(r.totalMarks) || 0,
        passing_marks: Number(r.passingMarks) || 0,
        date: r.date,
        start_time: r.fromTime,
        end_time: r.toTime,
      })),
    };

    try {
      await API.post("/schedule-test", payload);
      setOpenSnackbar(true);

      setTimeout(() => {
        resetForm();
      }, 500);
    } catch (e) {
      setErrorSnackbar("Failed to save schedule");
    }
  };

  // Reset
  const resetForm = () => {
    setSelectedClass("");
    setSection("");
    setTestName("");
    setSubjectRows([]);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          p: 2,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Header */}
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
          <Typography variant="h6" sx={{ color: "#fff", fontWeight: 600 }}>
            Add Test Schedule
          </Typography>
        </Box>

        {/* Form */}
        <Paper
          sx={{
            width: "100%",
            maxWidth: "1000px",
            borderRadius: "0 0 16px 16px",
            border: "1px solid #d4c4f3",
            p: 3,
          }}
        >
          {/* 4 Fields in One Row */}
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
            <TextField
              select
              label="Class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              sx={{ flex: 1, minWidth: "200px", ...inputStyle }}
            >
              <MenuItem value="">Select Class</MenuItem>
              {classes.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name} ({c.section})
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Section"
              value={section}
              InputProps={{ readOnly: true }}
              sx={{ flex: 1, minWidth: "200px", ...inputStyle }}
            />

            <TextField
              label="Test Name"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              sx={{ flex: 1, minWidth: "200px", ...inputStyle }}
            />

            <TextField
              label="Year"
              value={year}
              InputProps={{ readOnly: true }}
              sx={{ flex: 1, minWidth: "200px", ...inputStyle }}
            />
          </Box>

          {/* Table */}
          {subjectRows.length > 0 && (
            <TableContainer component={Paper}>
              <Table>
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
                  {subjectRows.map((row, i) => (
                    <StyledTableRow key={i}>
                      <StyledTableCell>{row.subject}</StyledTableCell>

                      <StyledTableCell>
                        <TextField
                          value={row.totalMarks}
                          onChange={(e) =>
                            handleRowChange(i, "totalMarks", e.target.value)
                          }
                          type="number"
                          size="small"
                          sx={{ ...inputStyle, width: "120px" }}
                        />
                      </StyledTableCell>

                      <StyledTableCell>
                        <TextField
                          value={row.passingMarks}
                          onChange={(e) =>
                            handleRowChange(i, "passingMarks", e.target.value)
                          }
                          type="number"
                          size="small"
                          sx={{ ...inputStyle, width: "120px" }}
                        />
                      </StyledTableCell>

                      <StyledTableCell>
                        <TextField
                          type="date"
                          value={row.date}
                          onChange={(e) =>
                            handleRowChange(i, "date", e.target.value)
                          }
                          size="small"
                          sx={{ ...inputStyle, width: "140px" }}
                          InputLabelProps={{ shrink: true }}
                        />
                      </StyledTableCell>

                      {/* FROM Time */}
                      <StyledTableCell sx={{ py: 0.5, pt: 1.5 }}>
                        <TimePicker
                          label="From"
                          value={
                            row.fromTime
                              ? dayjs(row.fromTime, "hh:mm A")
                              : null
                          }
                          onChange={(newValue) =>
                            handleRowChange(
                              i,
                              "fromTime",
                              newValue ? newValue.format("hh:mm A") : ""
                            )
                          }
                          slotProps={{
                            textField: {
                              fullWidth: false,
                              size: "small",
                              sx: {
                                ...inputStyle,
                                width: 140,
                                "& .MuiOutlinedInput-root": {
                                  height: 35,
                                  fontSize: "0.8rem",
                                  paddingTop: "2px",
                                },
                              },
                            },
                          }}
                        />
                      </StyledTableCell>

                      {/* TO Time */}
                      <StyledTableCell sx={{ py: 0.5, pt: 1.5 }}>
                        <TimePicker
                          label="To"
                          value={
                            row.toTime ? dayjs(row.toTime, "hh:mm A") : null
                          }
                          onChange={(newValue) =>
                            handleRowChange(
                              i,
                              "toTime",
                              newValue ? newValue.format("hh:mm A") : ""
                            )
                          }
                          slotProps={{
                            textField: {
                              fullWidth: false,
                              size: "small",
                              sx: {
                                ...inputStyle,
                                width: 140,
                                "& .MuiOutlinedInput-root": {
                                  height: 35,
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
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mt: 3,
              gap: 2,
            }}
          >
            <Button
              variant="contained"
              onClick={handleSaveSchedule}
              sx={{ bgcolor: "#6366f1", borderRadius: "25px", px: 4 }}
            >
              Submit
            </Button>

            <Button
              variant="contained"
              onClick={resetForm}
              sx={{ bgcolor: "#ef4444", borderRadius: "25px", px: 4 }}
            >
              Cancel
            </Button>
          </Box>
        </Paper>

        {/* Snackbar */}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={3000}
          onClose={() => setOpenSnackbar(false)}
        >
          <Alert severity="success">Test schedule saved successfully.</Alert>
        </Snackbar>

        <Snackbar
          open={!!errorSnackbar}
          autoHideDuration={3000}
          onClose={() => setErrorSnackbar("")}
        >
          <Alert severity="error">{errorSnackbar}</Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
}
