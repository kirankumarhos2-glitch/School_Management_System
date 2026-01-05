

// API
import React, { useEffect, useState, useMemo } from "react";
import API from "../api";
import {
  Box,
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
  Grid,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
  useTheme,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion } from "framer-motion";
import { isWithinInterval } from "date-fns";
import axios from "axios";


//const API_BASE = "http://localhost:8000/api";

const EmployeeAttendanceReport = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [viewMode, setViewMode] = useState("daily");
  const [selectedRole, setSelectedRole] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [allRecords, setAllRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [searchText, setSearchText] = useState("");

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDark ? "dark" : "light",
          primary: { main: "#6a3fb3" },
          secondary: { main: "#bca7f3" },
        },
        typography: { fontFamily: '"Poppins", sans-serif', fontSize: 13 },
      }),
    [isDark]
  );
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await API.get(`/roles`);
        // response is like: [{ value: "1", label: "Admin" }, ...]
        setRoleOptions(res.data);
      } catch (err) {
        console.error("Error fetching roles", err);
      }
    };

    fetchRoles();
  }, []);

  // Fetch attendance data from API instead of localStorage
 useEffect(() => {
  if (!selectedRole || !fromDate || !toDate) return;

  const fetchAttendance = async () => {
    try {
      const res = await API.get(`/admin/employee-attendance/range-report`, {
        params: {
          role_id: selectedRole,
          from_date: fromDate,
          to_date: toDate
        }
      });

      const roleName =
        roleOptions.find((r) => r.value === selectedRole)?.label || "";

      const records = res.data.data.map((item) => ({
        id: item.employee_id,
        name: item.name,
        date: item.date,
        role: roleName,
        status: item.status === 1 ? "Present" : "Absent",
      }));

      setAllRecords(records);
    } catch (err) {
      console.error("Error fetching attendance records", err);
    }
  };

  fetchAttendance();
}, [selectedRole, fromDate, toDate]);
 // refetch whenever role/date changes


  // Filter records
  useEffect(() => {
  const filtered = allRecords.filter((r) => {
    const matchRole = !selectedRole || r.role === (roleOptions.find(ro => ro.value === selectedRole)?.label);

    const matchDate =
      (!fromDate && !toDate) ||
      isWithinInterval(new Date(r.date), {
        start: fromDate ? new Date(fromDate) : new Date(r.date),
        end: toDate ? new Date(toDate) : new Date(r.date),
      });

    const matchSearch =
      !searchText || r.name.toLowerCase().includes(searchText.toLowerCase());

    return matchRole && matchDate && matchSearch;
  });

  setFilteredRecords(filtered);
}, [selectedRole, fromDate, toDate, allRecords, searchText, roleOptions]);


  // Grouped Monthly Data
  const groupedMonthly = useMemo(() => {
    const monthly = {};
    allRecords.forEach((r) => {
      const month = r.date.slice(0, 7); // YYYY-MM
      const key = `${r.id}-${month}`;
      if (!monthly[key]) {
        monthly[key] = {
          id: r.id,
          name: r.name,
          role: r.role,
          month,
          present: 0,
          absent: 0,
        };
      }
      if (r.status === "Present") monthly[key].present++;
      else monthly[key].absent++;
    });
    return Object.values(monthly);
  }, [allRecords]);

  const handleExport = () => {
    const exportData = (
      viewMode === "daily" ? filteredRecords : groupedMonthly
    ).map((r, index) => ({
      "S.No": index + 1,
      "Employee Name": r.name,
      "Employee ID": r.id,
      Role: r.role,
      ...(viewMode === "daily"
        ? {
          Date: r.date,
          Status: r.status,
        }
        : {
          Month: r.month,
          Present: r.present,
          Absent: r.absent,
        }),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
    XLSX.writeFile(workbook, `Attendance_${viewMode}.xlsx`);
  };

  const MotionButton = motion(Button);

  const fieldStyles = {
    mb: 2,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      height: 40,
      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
      "& fieldset": {
        borderColor: isDark ? "#ffffff" : "#8b68c7ff",
      },
      "&:hover fieldset": {
        borderColor: "#7b1fa2",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#7b1fa2",
      },
    },
    "& .MuiInputBase-input": {
      fontFamily: "Poppins, sans-serif",
      padding: "8px 12px",
      fontSize: "0.9rem",
      color: isDark ? "#ffffff" : "#000000",
    },
    "& .MuiInputLabel-root": {
      fontFamily: "Poppins, sans-serif",
      color: isDark ? "#e0e0e0" : "#333333",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#7b1fa2",
    },
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Box p={{ xs: 1, md: 2 }}>
        {/* Toggle Buttons */}
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(_, newView) => newView && setViewMode(newView)}
          sx={{ mb: 2 }}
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
            value="monthly"
            sx={{
              background: "linear-gradient(to right, #ac8ff5ff, #6a42b0ff)",
              fontWeight: "bold",
              px: 2,
              borderRadius: 2,
              "&:hover": {
                background: "linear-gradient(to right, #5b2eb1, #a495ec)",
              },
              width: { xs: "100%", md: "auto" },
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Monthly
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Filters */}
        <Box mb={2}>
          <Grid container spacing={{ xs: 0, md: 2 }} mb={2}>
            {/* Role Field */}
            <Grid item xs={12} sm={6} md={3} width={{ xs: "100%", md: "32.3%" }}>
              <TextField
                select
                label="Role"
                fullWidth
                size="small"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                sx={{ ...fieldStyles }}
              >
                <MenuItem value="">Select Role</MenuItem>
                {roleOptions.map((role) => (
                  <MenuItem key={role.value} value={role.value}>
                    {role.label}
                  </MenuItem>
                ))}
              </TextField>

            </Grid>

            {/* From Date */}
            <Grid item xs={12} sm={6} md={3} width={{ xs: "100%", md: "32.3%" }}>
              <TextField
                label="From Date"
                type="date"
                fullWidth
                size="small"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                sx={{ ...fieldStyles, width: { xs: "100%" } }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* To Date */}
            <Grid item xs={12} sm={6} md={3} width={{ xs: "100%", md: "32.3%" }}>
              <TextField
                label="To Date"
                type="date"
                fullWidth
                size="small"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                sx={{ ...fieldStyles, width: { xs: "100%" } }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Search */}
            <Grid item xs={12} width={{ xs: "100%" }}>
              <TextField
                label="Search by Name"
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
                sx={fieldStyles}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Table */}
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table
            sx={{
              minWidth: 900,
              "& thead th": {
                backgroundColor: isDark ? "#2c2f3e" : "rgba(244, 240, 255, 1)",
                fontWeight: "bold",
                padding: "6px 10px",
                borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                whiteSpace: "nowrap",
              },
              "& tbody td": {
                padding: "6px 10px",
                backgroundColor: isDark ? "#1d1d20ff" : "",
                borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                fontSize: "0.85rem",
                whiteSpace: "nowrap",
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Employee Name</TableCell>
                <TableCell>Employee ID</TableCell>
                <TableCell>Role</TableCell>
                {viewMode === "daily" ? (
                  <>
                    <TableCell>Date</TableCell>
                    <TableCell>Status</TableCell>
                  </>
                ) : (
                  <>
                    <TableCell>Month</TableCell>
                    <TableCell>Present</TableCell>
                    <TableCell>Absent</TableCell>
                  </>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {(viewMode === "daily" ? filteredRecords : groupedMonthly).length > 0 ? (
                (viewMode === "daily" ? filteredRecords : groupedMonthly).map(
                  (r, i) => (
                    <TableRow key={`${r.id}-${r.date || r.month}`}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>{r.name}</TableCell>
                      <TableCell>{r.id}</TableCell>
                      <TableCell>{r.role}</TableCell>
                      {viewMode === "daily" ? (
                        <>
                          <TableCell>{r.date}</TableCell>
                          <TableCell>{r.status}</TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell>{r.month}</TableCell>
                          <TableCell>{r.present}</TableCell>
                          <TableCell>{r.absent}</TableCell>
                        </>
                      )}
                    </TableRow>
                  )
                )
              ) : (
                <TableRow>
                  <TableCell colSpan={viewMode === "daily" ? 6 : 7} align="center">
                    No data found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Buttons */}
        <Box
          mt={2}
          display="flex"
          justifyContent={{ xs: "center", md: "flex-end" }}
          gap={2}
        >
          <MotionButton
            variant="contained"
            onClick={() => navigate("/EmployeeAttendance")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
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

export default EmployeeAttendanceReport;


