import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  useTheme,
  Select,
  MenuItem,
  FormControl,
  Grid,
  InputLabel,
  Typography,
  TextField,
  Button,
} from "@mui/material";
import { motion } from "framer-motion";
import dayjs from "dayjs";
import API from "../api";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const teachers = [
  { id: "T001", name: "Mr. Ravi", department: "Math" },
  { id: "T002", name: "Ms. Suma", department: "Science" },
  { id: "T003", name: "Mr. Ajay", department: "English" },
];

const outlinedFieldStyle = {
  '& .MuiOutlinedInput-root': {
    '&:hover fieldset': { borderColor: '#9d7de3' },
    '&.Mui-focused fieldset': { borderColor: '#6a3fb3' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#6a3fb3' },
};

const TeacherAttendanceSheet = ({ darkMode = true }) => {
  const theme = useTheme();
  const today = dayjs();

  const [month, setMonth] = useState(today.month());
  const [year, setYear] = useState(today.year());
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loginTime, setLoginTime] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [status, setStatus] = useState("");
  const [attendanceData, setAttendanceData] = useState([]);


  useEffect(() => {
    const now = new Date();
    const formatted = now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLoginTime(formatted);
  }, []);

  const filteredTeachers = teachers
    .filter((t) => (departmentFilter ? t.department === departmentFilter : true))
    .filter((t) => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const selectedTeacher = filteredTeachers[0]; // Use the first matched teacher

  const departments = [...new Set(teachers.map(t => t.department))];

  const daysInMonth = dayjs(`${year}-${month + 1}-01`).daysInMonth();
  const generateDateList = () => {
    const dates = [];
    for (let i = 1; i <= daysInMonth; i++) {
      dates.push(dayjs(`${year}-${month + 1}-${i}`).format("YYYY-MM-DD"));
    }
    return dates;
  };

  const handleSubmit = () => {
    if (!selectedTeacher || !status) {
      alert("Please search a teacher and select status.");
      return;
    }

    const updatedData = { ...attendanceData };
    if (!updatedData[attendanceDate]) {
      updatedData[attendanceDate] = {};
    }

    updatedData[attendanceDate][selectedTeacher.id] = {
      present: status === "present",
      login: status === "present" ? loginTime : "",
    };

    setAttendanceData(updatedData);
    alert(`Attendance updated for ${selectedTeacher.name}!`);

    // Optional: reset status
    setStatus("");
  };

  const filteredDates = generateDateList();

  return (
    <Box p={{ xs: 2, md: 0 }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Box sx={{ px: { xs: 0, sm: 2 }, mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3} width={{md:220,xs:"100%",sm:"100%"}}>
              <TextField
                size="small"
                label="Search Teacher"
                fullWidth
                variant="outlined"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{...outlinedFieldStyle,width:{md:220,xs:"100%",sm:"100%"}}}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4} width={{md:220,xs:"100%",sm:"100%"}}>
              <FormControl size="small" fullWidth sx={outlinedFieldStyle}width={{md:220,xs:"100%",sm:"100%"}} >
                <InputLabel id="month-label">Month</InputLabel>
                <Select
                  labelId="month-label"
                  value={month}
                  label="Month"
                  onChange={(e) => setMonth(e.target.value)}
                  
                >
                  {months.map((m, idx) => (
                    <MenuItem key={m} value={idx}>{m}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4} width={{md:220,xs:"100%",sm:"100%"}}>
              <FormControl size="small" fullWidth sx={outlinedFieldStyle} width={{md:220,xs:"100%",sm:"100%"}}>
                <InputLabel id="year-label">Year</InputLabel>
                <Select
                  labelId="year-label"
                  value={year}
                  label="Year"
                  onChange={(e) => setYear(e.target.value)}
                >
                  {[today.year() - 1, today.year(), today.year() + 1].map((y) => (
                    <MenuItem key={y} value={y}>{y}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            {/* <Grid item xs={12} sm={6} md={2.4}>
              <FormControl size="small" fullWidth sx={outlinedFieldStyle}>
                <InputLabel id="dept-label">Department</InputLabel>
                <Select
                  labelId="dept-label"
                  value={departmentFilter}
                  label="Department"
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid> */}

            {/* Attendance Status */}
            <Grid item xs={12} sm={6} md={2.4} width={{md:220,xs:"100%",sm:"100%"}}>
              <FormControl size="small" fullWidth sx={outlinedFieldStyle} width={{md:220,xs:"100%",sm:"100%"}}>
                <InputLabel>Attendance</InputLabel>
                <Select
                  value={status}
                  label="Attendance"
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="present">Present</MenuItem>
                  <MenuItem value="absent">Absent</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Time and Date */}
            <Grid item xs={12} sm={6} md={2.4}  width={{md:220,xs:"100%",sm:"100%"}}>
              <TextField
                label="Login Time"
                type="time"
                size="small"
                value={loginTime}
                fullWidth
                disabled
                variant="outlined"
                InputLabelProps={{ shrink: true }}
                 sx={{...outlinedFieldStyle,width:{md:220,xs:"100%",sm:"100%"}}}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4} width={{md:220,xs:"100%",sm:"100%"}}>
  <TextField
    label="Attendance Date"
    type="date"
    size="small"
    value={attendanceDate}
    onChange={(e) => setAttendanceDate(e.target.value)}
    fullWidth
    variant="outlined"
    InputLabelProps={{ shrink: true }}
    sx={{...outlinedFieldStyle,width:{md:220,xs:"100%",sm:"100%"}}}
  />
</Grid>

            <Grid item xs={12} sm={6} md={2.4} width={{md:220,xs:"100%",sm:"100%"}}>
              <Button
  fullWidth
  variant="contained"
  color="primary"
  sx={{
    background: theme.palette.mode === 'dark'
      ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
      : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
    color: '#fff',
    fontWeight: 600,
    px: 3,
    boxShadow: 2,
    width: { md: 220, xs: "100%", sm: "100%" },
    height: "40px",
    mt: { xs: 1, sm: 0 },
    '&:hover': {
      background: theme.palette.mode === 'dark'
        ? 'linear-gradient(180deg, #a88df4, #5635a1)'
        : 'linear-gradient(to right, #342745, #4c3a72)',
      opacity: 0.9,
    },
  }}
  onClick={handleSubmit}
>
  Submit
</Button>

            </Grid>
          </Grid>
        </Box>
      </motion.div>

      {/* Attendance Table */}
      <Box mt={3} sx={{ overflowX: "auto" }}>
        <Paper sx={{ minWidth: 1000, borderRadius: 2 }}>
          <Box
            component="table"
            width="100%"
            sx={{
              borderCollapse: "collapse",
              "& th, & td": {
                border: "1px solid",
                borderColor: theme.palette.divider,
                padding: "5px 6px",
                textAlign: "center",
                fontSize: 12,
                height: 30,
              },
              "& th": {
                backgroundColor: theme.palette.mode === "dark" ? "#333" : "#f0f0f0",
                position: "sticky",
                top: 0,
                zIndex: 1,
              },
              "& tbody tr:hover": {
                backgroundColor: theme.palette.action.hover,
              },
            }}
          >
            <thead>
              <tr>
                <th>Teacher ID</th>
                <th>Name</th>
               
                {filteredDates.map((dateStr) => (
                  <th key={dateStr}>{dayjs(dateStr).date()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td>{teacher.id}</td>
                  <td>{teacher.name}</td>
                
                  {filteredDates.map((dateStr) => {
                    const record = attendanceData[dateStr]?.[teacher.id];
                    const isPresent = record?.present;
                    const login = record?.login;

                    return (
                      <td
                        key={dateStr}
                        style={{
                          backgroundColor:
                            isPresent === true
                              ? "green"
                              : isPresent === false
                              ? "red"
                              : "#bbb",
                          color: "#fff",
                          fontSize: 10,
                        }}
                      >
                        {isPresent === true ? (
                          <>
                            <div><strong>P</strong></div>
                           
                          </>
                        ) : isPresent === false ? (
                          <strong>A</strong>
                        ) : (
                          "-"
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </Box>
        </Paper>
        {/* <Box mt={2} ml={1}>
          <Typography variant="body2">
            <strong>Legend:</strong>{" "}
            <span style={{ color: "green" }}>P</span> = Present,{" "}
            <span style={{ color: "red" }}>A</span> = Absent,{" "}
            <span>–</span> = No data
          </Typography>
        </Box> */}
      </Box>
    </Box>
  );
};

export default TeacherAttendanceSheet;
