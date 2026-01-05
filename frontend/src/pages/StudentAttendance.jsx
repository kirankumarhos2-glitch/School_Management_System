// StudentAttendance.jsx
import React, { useState } from "react";
import {
  Box, Typography, Tabs, Tab, Grid, TextField, MenuItem,
  FormControl, InputLabel, Select, Paper, Checkbox,
  FormControlLabel, Snackbar, Alert, Slide, CssBaseline, Button, useTheme
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { FaUserGraduate } from "react-icons/fa";
import { Send } from "@mui/icons-material";
import dayjs from "dayjs";
import API from "../api";

// Sample data
const classOptions = ["LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const students = [
  { id: "ST001", name: "Aarav Sharma", class: "8" },
  { id: "ST002", name: "Sabiha Ulmalkai Fathima", class: "8" },
  { id: "ST003", name: "Rohit Singh", class: "9" },
  { id: "ST004", name: "Neha Verma", class: "9" },
  { id: "ST005", name: "Mohit Kumar", class: "9" },
  { id: "ST005", name: "Mohit Kumar", class: "9" },
  { id: "ST005", name: "Mohit Kumar", class: "9" },
  { id: "ST005", name: "Mohit Kumar", class: "9" },
  { id: "ST005", name: "Mohit Kumar", class: "9" },
  { id: "ST005", name: "Mohit Kumar", class: "9" },
  { id: "ST006", name: "Isha Rani", class: "10" },
];

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const StudentAttendance = ({ darkMode = false }) => {
  const theme = useTheme();
  const currentYear = dayjs().year();

  const [tabIndex, setTabIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [selectedClass, setSelectedClass] = useState("");
  const [attendanceData, setAttendanceData] = useState({});
  const [snackOpen, setSnackOpen] = useState(false);
  const [month, setMonth] = useState(dayjs().month());
  const [year, setYear] = useState(currentYear);

  const customTheme = createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
      primary: { main: "#6a3fb3" },
      secondary: { main: "#bca7f3" },
    },
    typography: { fontFamily: '"Poppins", sans-serif' },
  });

  const filteredStudents = selectedClass
    ? students.filter((s) => s.class === selectedClass)
    : students;

  const attendance = attendanceData[selectedDate] || {};
  const daysInMonth = dayjs(`${year}-${month + 1}-01`).daysInMonth();

  const handleToggle = (id) => {
    setAttendanceData((prev) => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        [id]: !prev[selectedDate]?.[id],
      },
    }));
  };

  const handleSubmit = () => {
    const updatedData = { ...(attendanceData[selectedDate] || {}) };

    filteredStudents.forEach((student) => {
      if (updatedData[student.id] === undefined) {
        updatedData[student.id] = false;
      }
    });

    setAttendanceData((prev) => ({
      ...prev,
      [selectedDate]: updatedData,
    }));

    setSnackOpen(true);
  };

  return (
    <ThemeProvider theme={customTheme}>
      <CssBaseline />
      <Box p={{ xs: 2, md: 4 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
           Student Attendance
        </Typography>

        <Tabs
          value={tabIndex}
          onChange={(_, newValue) => setTabIndex(newValue)}
          textColor="primary"
          indicatorColor="primary"
        >
          <Tab label="Mark Attendance" />
          <Tab label="Attendance Sheet" />
        </Tabs>

        <Grid container spacing={2} mt={2}>
          {(tabIndex === 0 || tabIndex === 1) && (
          <Grid item xs={12} sm={10} md={8}>
  <FormControl
    fullWidth
    required
    variant="outlined"
    sx={{
      maxWidth: 150,
      minWidth: 150,
    }}
  >
    <InputLabel id="class-label" shrink>
      Select Class
    </InputLabel>
    <Select
      labelId="class-label"
      id="class-select"
      value={selectedClass}
      onChange={(e) => setSelectedClass(e.target.value)}
      label="Select Class"
      displayEmpty
      sx={{
        height: 56,
        '& .MuiSelect-select': {
          display: 'flex',
          alignItems: 'center',
          height: '56px',
        },
      }}
    >
      {/* ✅ Show 'All Classes' as a selectable option */}
      <MenuItem value="">
        <em>All Classes</em>
      </MenuItem>

      {/* All class options */}
      {classOptions.map((cls) => (
        <MenuItem key={cls} value={cls}>
          {cls}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Grid>



          )}

          {tabIndex === 0 && (
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          )}

          {tabIndex === 1 && (
            <>
              <Grid item xs={6} sm={4} md={3}>
                <FormControl fullWidth>
                  <Select value={month} onChange={(e) => setMonth(e.target.value)}>
                    {months.map((m, idx) => (
                      <MenuItem key={m} value={idx}>{m}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} sm={4} md={3}>
                <FormControl fullWidth>
                  <Select value={year} onChange={(e) => setYear(e.target.value)}>
                    {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
                      <MenuItem key={y} value={y}>{y}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </>
          )}
        </Grid>

        {tabIndex === 0 && (
          <>
            <Grid container spacing={3} mt={2} justifyContent="center">
              {filteredStudents.map((student) => (
                <Grid item key={student.id} xs={12} sm={6} md={4} lg={2.4} sx={{ display: "flex", justifyContent: "center" }}>
                  <Paper
                    elevation={4}
                    sx={{
                      width: 250,
                      height: 130,
                      borderRadius: 4,
                      p: 2,
                      background: darkMode
                        ? "linear-gradient(to right, #2b223d, #1e1e2f)"
                        : "linear-gradient(to right, #f5ebff, #efe5fa)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      transition: "0.3s",
                      overflow: "hidden",
                      "&:hover": { transform: "scale(1.02)" },
                    }}
                  >
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          background: "linear-gradient(180deg, #bca7f3, #6a3fb3)",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <FaUserGraduate size={18} />
                      </Box>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography
                          fontWeight={600}
                          sx={{
                            fontSize: 15,
                            lineHeight: "20px",
                            overflow: "hidden",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            height: "40px",
                          }}
                        >
                          {student.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          ID: {student.id} | Class: {student.class}
                        </Typography>
                      </Box>
                    </Box>

                    <Box mt="auto">
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={attendance[student.id] || false}
                            onChange={() => handleToggle(student.id)}
                            sx={{
                              color: "#6a3fb3",
                              "&.Mui-checked": { color: "#6a3fb3" },
                            }}
                          />
                        }
                        label={
                          <Typography fontWeight={500}>
                            {attendance[student.id] ? "Present" : "Absent"}
                          </Typography>
                        }
                      />
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>

            <Box mt={4} display="flex" justifyContent="flex-end">
              <Button
                variant="contained"
                startIcon={<Send />}
                onClick={handleSubmit}
                sx={{
                  background: "linear-gradient(to right, #6a3fb3, #bca7f3)",
                  fontWeight: "bold",
                  px: 4,
                  py: 1.2,
                  borderRadius: 2,
                  textTransform: "none",
                  fontSize: 16,
                  color: "#fff",
                  "&:hover": {
                    background: "linear-gradient(to right, #5b2eb1, #a495ec)",
                    transform: "scale(1.02)",
                  },
                }}
              >
                Submit Attendance
              </Button>
            </Box>
          </>
        )}

        {tabIndex === 1 && (
          <Box mt={3} sx={{ overflowX: "auto" }}>
            <Paper sx={{ minWidth: 900, borderRadius: 2 }}>
              <Box
                component="table"
                width="100%"
                sx={{
                  borderCollapse: "collapse",
                  "& th, & td": {
                    border: "1px solid",
                    borderColor: theme.palette.divider,
                    padding: "6px",
                    textAlign: "center",
                    fontSize: 12,
                    whiteSpace: "nowrap",
                  },
                  "& th": {
                    backgroundColor: darkMode ? "#333" : "#f0f0f0",
                    position: "sticky",
                    top: 0,
                    zIndex: 1,
                  },
                }}
              >
                <thead>
                  <tr>
                    <th>Student</th>
                    {[...Array(daysInMonth)].map((_, i) => (
                      <th key={i}>{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: 600 }}>{student.name}</td>
                      {[...Array(daysInMonth)].map((_, i) => {
                        const dateStr = dayjs(`${year}-${month + 1}-${i + 1}`).format("YYYY-MM-DD");
                        const isPresent = attendanceData[dateStr]?.[student.id];
                        return (
                          <td
                            key={i}
                            style={{
                              color: "#fff",
                              backgroundColor:
                                isPresent === true
                                  ? "green"
                                  : isPresent === false
                                  ? "red"
                                  : "#bbb",
                            }}
                          >
                            {isPresent === true ? "P" : isPresent === false ? "A" : "–"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </Box>
            </Paper>
          </Box>
        )}

        <Snackbar
          open={snackOpen}
          autoHideDuration={3000}
          onClose={() => setSnackOpen(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          TransitionComponent={(props) => <Slide {...props} direction="up" />}
        >
          <Alert severity="success" variant="filled" onClose={() => setSnackOpen(false)}>
            Attendance for {selectedDate} saved!
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
};

export default StudentAttendance;
