import React, { useState } from "react";
import {
  Box,
  Paper,
  useTheme,
  Select,
  MenuItem,
  FormControl,
  Grid,
  TextField,
  InputLabel,
} from "@mui/material";
import { motion } from "framer-motion";
import dayjs from "dayjs";
import API from "../api";

const classOptions = ["LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const students = [
  { id: "ST001", name: "Aarav Sharma", class: "8" },
  { id: "ST002", name: "Sabiha Fathima", class: "8" },
  { id: "ST003", name: "Rohit Singh", class: "9" },
];

const dummyAttendance = {
  "2025-07-01": { ST001: true, ST002: false },
  "2025-07-02": { ST001: true, ST002: true, ST003: false },
};
const outlinedFieldStyle = {
    '& .MuiOutlinedInput-root': {
      '&:hover fieldset': { borderColor: '#9d7de3' },
      '&.Mui-focused fieldset': { borderColor: '#6a3fb3' },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: '#6a3fb3' },
  };

const AttendanceSheet = ({ darkMode = false }) => {
  const theme = useTheme();
  const today = dayjs();

  const [month, setMonth] = useState(today.month());
  const [year, setYear] = useState(today.year());
  const [selectedClass, setSelectedClass] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredStudents = selectedClass
    ? students.filter((s) => s.class === selectedClass)
    : students;

  const daysInMonth =
    month !== "" && year !== ""
      ? dayjs(`${year}-${parseInt(month) + 1}-01`).daysInMonth()
      : 0;

  const generateDateList = () => {
    const dates = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const date = dayjs(`${year}-${parseInt(month) + 1}-${i}`).format("YYYY-MM-DD");
      if (
        (!fromDate || dayjs(date).isSameOrAfter(fromDate)) &&
        (!toDate || dayjs(date).isSameOrBefore(toDate))
      ) {
        dates.push(date);
      }
    }
    return dates;
  };

  const filteredDates = generateDateList();

  return (
    <Box p={{ xs: 2, md: 0 }}>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Filter Section */}
        <Box sx={{ px: { xs: 0, sm: 2 }, mt: 2 }}>
  <Grid
    container
    spacing={2}
    justifyContent={{ xs: "center", md: "flex-start" ,sm:"flex-start"}}
  >
    {/* Month */}
    <Grid item xs={12} sm={6} md={2.4} width={{xs:"100%",sm:190,md:220}} >
      <Box display="flex" justifyContent={{ xs: "center", sm: "flex-start",md:"flex-start" }}>
        <FormControl
          size="small"
          fullWidth
          sx={{...outlinedFieldStyle ,
            width: { xs: "100%", sm: "100%", md: 220 },
          maxWidth:{md:220}
          }}
        >
          <InputLabel id="month-label" >Month</InputLabel>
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
      </Box>
    </Grid>

    {/* Year */}
    <Grid item xs={12} sm={6} md={2.4} width={{xs:"100%",sm:190,md:220}}>
      <Box display="flex" justifyContent="center" >
        <FormControl
          size="small"
          fullWidth
          sx={{...outlinedFieldStyle ,
            width: { xs: "100%", sm: "100%", md: 220 },
           maxWidth:{md:220}
          }}
        >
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
      </Box>
    </Grid>

    {/* Class */}
    <Grid item xs={12} sm={6} md={2.4} width={{xs:"100%",sm:190,md:220}}>
      <Box display="flex" justifyContent="center" >
        <FormControl
          size="small"
          fullWidth
          sx={{...outlinedFieldStyle ,
            width: { xs: "100%", sm: "100%", md: 220 },
           maxWidth:{md:220}
          }}
        >
          <InputLabel id="class-label">Class</InputLabel>
          <Select
            labelId="class-label"
            value={selectedClass}
            label="Class"
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            {classOptions.map((cls) => (
              <MenuItem key={cls} value={cls}>{cls}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
    </Grid>

    {/* From Date */}
    <Grid item xs={12} sm={6} md={2.4} width={{xs:"100%",sm:190,md:220}}>
      <Box display="flex" justifyContent="center" >
        <TextField
          type="date"
          size="small"
          label="From Date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          fullWidth
          sx={{...outlinedFieldStyle ,
            width: { xs: "100%", sm: "100%", md: 220 },
        maxWidth:{md:220}
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
    </Grid>

    {/* To Date */}
    <Grid item xs={12} sm={6} md={2.4} width={{xs:"100%",sm:190,md:220}}>
      <Box display="flex" justifyContent="center" >
        <TextField
          type="date"
          size="small"
          label="To Date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          fullWidth
          sx={{...outlinedFieldStyle ,
            width: { xs: "100%", sm: "100%", md: 220 },
            maxWidth:{md:220}
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Box>
    </Grid>
  </Grid>
</Box>


      </motion.div>

      {/* Attendance Table */}
      {month !== "" && year !== "" && (
        <Box mt={3} sx={{ overflowX: "auto" }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <Paper sx={{ minWidth: 900, borderRadius: 2 }}>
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
                    whiteSpace: "nowrap",
                    height: 30,
                  },
                  "& th": {
                    backgroundColor: darkMode ? "#333" : "#f0f0f0",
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
                    <th>Student</th>
                    {filteredDates.map((dateStr) => (
                      <th key={dateStr}>{dayjs(dateStr).date()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: 600 }}>{student.name}</td>
                      {filteredDates.map((dateStr) => {
                        const isPresent = dummyAttendance[dateStr]?.[student.id];
                        return (
                          <td
                            key={dateStr}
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
          </motion.div>
        </Box>
      )}
    </Box>
  );
};

export default AttendanceSheet;
