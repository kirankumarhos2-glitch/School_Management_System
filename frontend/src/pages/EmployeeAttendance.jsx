import React, { useEffect, useState, useMemo } from "react";
import API from "../api";
import {
  Box,
  Typography,
  Select,
  CssBaseline,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  Button,
  Pagination,
  TextField,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import axios from "axios";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

// ---------------------
// CONFIG: Laravel API
// ---------------------
// const API_BASE = "http://127.0.0.1:8000/api";

// // Endpoints we’ll use
// const ENDPOINTS = {
//   roles: () => `${API_BASE}/roles`,
//   listEmployees: (roleId, date) =>
//     `${API_BASE}/admin/employee-attendance/employees-list?role_id=${encodeURIComponent(
//       roleId
//     )}&date=${encodeURIComponent(date)}`,
//   dayReport: (roleId, date) =>
//     `${API_BASE}/admin/employee-attendance/day?role_id=${encodeURIComponent(
//       roleId
//     )}&date=${encodeURIComponent(date)}`,
//   submit: () => `${API_BASE}/admin/employee-attendance/submit-attendance`,
//   update: (submissionId) =>
//     `${API_BASE}/admin/employee-attendance/update-attendance/${submissionId}`,
// };

const EmployeeAttendance = ({ darkMode }) => {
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

  const MotionButton = motion(Button);
  const defaultBorderColor = darkMode ? "#fff" : "#7b1fa2";

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [selectedRole, setSelectedRole] = useState(""); // stores role_id
  const [attendance, setAttendance] = useState({}); // { [employee_id]: true|false }
  const [markedEmployees, setMarkedEmployees] = useState([]); // present list (for “View Report” nav)
  const [isAlreadyMarked, setIsAlreadyMarked] = useState(false);
  const [editConfirmed, setEditConfirmed] = useState(false); // not used for modal now but preserved
  const [showTable, setShowTable] = useState(false);
  const [roleOptions, setRoleOptions] = useState([]); // [{id,name}]
  const [employees, setEmployees] = useState([]); // [{employee_id, employee_name, employee_role, ...}]
  const [submissionId, setSubmissionId] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const navigate = useNavigate();

  // ---------------------
  // Roles (from backend)
  // ---------------------
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await API.get("/roles");
        const raw = Array.isArray(res.data) ? res.data : [];
        const normalized = raw.map((r) => ({
          id: r.id ?? r.value ?? r.role_id ?? r.value_id ?? String(r),
          name: r.name ?? r.label ?? r.role_name ?? String(r),
        }));
        setRoleOptions(normalized);
      } catch (err) {
        console.error("Error fetching roles", err);
        toast("Failed to load roles", "error");
      }
    };
    fetchRoles();
  }, []);

  const toast = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  // ---------------------
  // Handlers
  // ---------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "role") setSelectedRole(value);
    if (name === "date") setSelectedDate(dayjs(value));
  };

  const handleToggle = (employee_id) => {
    setAttendance((prev) => ({ ...prev, [employee_id]: !prev[employee_id] }));
  };

  const selectedRoleLabel =
    roleOptions.find((r) => String(r.id) === String(selectedRole))?.name || "";

  // ---------------------
  // Load employees + day state
  // ---------------------
  const loadEmployeesAndStatus = async () => {
    if (!selectedRole || !selectedDate) {
      toast("Please select role and date.", "error");
      return;
    }
    const formattedDate = selectedDate.format("YYYY-MM-DD");

    try {
      // 1) Employees for role + date
      const empRes = await API.get(`/admin/employee-attendance/employees-list?role_id=${encodeURIComponent(
          selectedRole
        )}&date=${encodeURIComponent(formattedDate)}`
      );

      // API may respond with either {employees: [...] } or {data: [...]}
      const list =
        empRes.data?.employees ??
        empRes.data?.data ??
        empRes.data ??
        [];

      // Normalize employees
      // Expected fields (robust): employee_id, id, name, employee_name, role/role_name/employee_role
      const normalized = list.map((e) => ({
        employee_id: e.employee_id ?? e.id ?? e.emp_id ?? e.employeeId,
        employee_name: e.employee_name ?? e.name ?? e.full_name ?? "N/A",
        employee_role:
          e.employee_role ?? e.role_name ?? e.role ?? selectedRoleLabel,
      }));

      setEmployees(normalized);

      // 2) Daywise report → submission + absence set
      const dayRes = await API.get(
        `/admin/employee-attendance/day?role_id=${encodeURIComponent(
          selectedRole
        )}&date=${encodeURIComponent(formattedDate)}`
      );


   
      const submitted = !!dayRes.data?.submitted;
      const subId = dayRes.data?.submission_id ?? null;
      const absenteeIds = (dayRes.data?.absentees || []).map(
        (a) => a.employee_id
      );

      // Attendance map: default present (true), flip to false if in absentees
      const map = {};
      normalized.forEach((emp) => {
        map[emp.employee_id] = !absenteeIds.includes(emp.employee_id);
      });

      setAttendance(map);
      setIsAlreadyMarked(submitted);
      setSubmissionId(subId);

      // Derive "present" list (for View Report navigation)
      const presentList = normalized.filter(
        (emp) => map[emp.employee_id] === true
      );
      setMarkedEmployees(presentList);
    } catch (err) {
      console.error("Error loading employees/status", err);
      toast("Failed to load employees/attendance", "error");
    }
  };

  const handleSubmit = async () => {
    if (!selectedDate || !selectedRole) {
      toast("Please fill all required fields.", "error");
      return;
    }
    await loadEmployeesAndStatus();
    setShowTable(true);
  };

  // ---------------------
  // Save attendance
  // ---------------------
  const handleMark = async () => {
    if (!selectedDate || !selectedRole) {
      toast("Please select role and date before marking attendance.", "error");
      return;
    }
    const formattedDate = selectedDate.format("YYYY-MM-DD");

    const absentIds = employees
      .filter((emp) => attendance[emp.employee_id] !== true)
      .map((emp) => String(emp.employee_id));

    try {
      if (isAlreadyMarked && submissionId) {
        // Update existing submission
        await API.put(`/admin/employee-attendance/update-attendance/${submissionId}`,{
          submitted_by: "Admin",
          absent_employee_ids: absentIds,
        });
        toast("Attendance updated successfully!", "success");
      } else {
        // Create new submission
         await API.post(
         "/admin/employee-attendance/submit-attendance", {
          role_id: selectedRole,
          role_name: selectedRoleLabel,
          date: formattedDate,
          submitted_by: "Admin",
          absent_employee_ids: absentIds,
        });
        toast("Attendance saved successfully!", "success");
      }

      // Refresh day state after save
      await loadEmployeesAndStatus();
    } catch (err) {
      console.error("Error saving attendance", err);
      toast("Error saving attendance.", "error");
    }
  };

  // ---------------------
  // Navigate to Report
  // ---------------------
  const handleViewReport = () => {
    if (!markedEmployees.length && !isAlreadyMarked) {
      toast("Please mark attendance before viewing report", "error");
      return;
    }
    navigate("/EmployeeAttendanceReport", {
      state: {
        date: selectedDate.format("YYYY-MM-DD"),
        role_id: selectedRole,
        role_name: selectedRoleLabel,
      },
    });
  };

  // ---------------------
  // Pagination
  // ---------------------
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const totalPages = Math.ceil(employees.length / rowsPerPage);
  const paginatedEmployees = employees.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // If role/date changes while table open, reload
  useEffect(() => {
    if (showTable && selectedRole && selectedDate) {
      loadEmployeesAndStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRole, selectedDate]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box p={5}>
        {!showTable ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Poppins, sans-serif",
              backgroundColor: darkMode ? "#000000ff" : "#f0f2f5",
              p: 2,
            }}
          >
            <Box
              sx={{
                width: { xs: "100%", sm: 400, md: 450, lg: 480 },
                border: `1px solid ${darkMode ? theme.palette.divider : "#E0E0E0"
                  }`,
                borderRadius: 3,
                overflow: "hidden",
                backgroundColor: darkMode
                  ? theme.palette.background.paper
                  : "#f9f9ff",
                boxShadow: darkMode ? "0 0 10px rgba(0,0,0,0.5)" : 3,
              }}
            >
              {/* Header */}
              <Box
                sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: "1.1rem",
                    letterSpacing: "0.5px",
                  }}
                >
                  Add Employee Attendance
                </Typography>
              </Box>

              {/* Form */}
              <Box sx={{ p: 3 }}>
                {/* Role Dropdown */}
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    mb: 3,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "30px",
                      backgroundColor: darkMode
                        ? theme.palette.background.default
                        : "#ffffff",
                      "& fieldset": { borderColor: defaultBorderColor },
                      "&:hover fieldset": { borderColor: "#7b1fa2" },
                      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                      height: 45,
                    },
                    "& .MuiInputLabel-root": {
                      fontFamily: "Poppins, sans-serif",
                      top: "-10%",
                      "&.Mui-focused": {
                        color: "#7b1fa2",
                      },
                    },
                  }}
                >
                  <InputLabel>Role</InputLabel>
                  <Select
                    name="role"
                    label="role"
                    value={selectedRole}
                    onChange={handleChange}
                  >
                    <MenuItem value="">Select</MenuItem>
                    {roleOptions.map((r) => (
                      <MenuItem key={r.id} value={r.id}>
                        {r.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Date Field */}
                <TextField
                  name="date"
                  label="Date"
                  type="date"
                  fullWidth
                  variant="outlined"
                  value={selectedDate.format("YYYY-MM-DD")}
                  onChange={handleChange}
                  InputProps={{
                    style: { fontFamily: "Poppins, sans-serif", height: 45 },
                  }}
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      fontFamily: "Poppins, sans-serif",
                      top: "-10%",
                      "&.Mui-focused": {
                        color: "#7b1fa2",
                      },
                    },
                  }}
                  sx={{
                    mb: 3,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "30px",
                      backgroundColor: darkMode
                        ? theme.palette.background.default
                        : "#ffffff",
                      "& fieldset": { borderColor: defaultBorderColor },
                      "&:hover fieldset": { borderColor: "#7b1fa2" },
                      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                    },
                  }}
                />



                {/* Submit Button */}
                <Box display="flex" justifyContent="center">
                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      background:
                        theme.palette.mode === "dark"
                          ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
                          : "#6d70f9",
                      textTransform: "none",
                      px: 5,
                      borderRadius: 2,
                      fontWeight: 600,
                      "&:hover": { backgroundColor: "#4B7BEC" },
                    }}
                  >
                    Submit
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>
        ) : (
          <>
            {/* Attendance Table */}
            <Box p={5}>
              <Paper
                sx={{
                  backgroundColor: darkMode
                    ? theme.palette.background.default
                    : "#ffffff",
                  border: `1px solid ${darkMode ? theme.palette.divider : "#E0E0E0"
                    }`,
                  boxShadow: darkMode ? "0 0 10px rgba(0,0,0,0.5)" : 3,
                  borderRadius: 3,
                  p: 2,
                }}
              >
                <Typography
                  variant="h5"
                  fontWeight="bold"
                  align="center"
                  sx={{
                    fontSize: { xs: "1.4rem", md: "2.125rem" },
                    background: " rgba(114, 32, 128, 1)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    mb: 2,
                    fontFamily: "Poppins, sans-serif",
                    fontWeight: 700,
                  }}
                >
                  Mark Employee Attendance
                </Typography>

                <Typography
                  align="center"
                  sx={{
                    fontSize: { xs: "1.2rem", md: "1.2rem" },
                    mb: 3,
                    fontFamily: "Poppins, sans-serif",
                    fontWeight: "bold",
                  }}
                >
                  Role:{" "}
                  <Box
                    component="span"
                    sx={{ color: "#4e5db3ff", fontWeight: "bold", mr: 1 }}
                  >
                    {selectedRoleLabel || selectedRole}
                  </Box>
                  , Date:{" "}
                  <Box
                    component="span"
                    sx={{ color: "#4e5db3ff", fontWeight: "bold" }}
                  >
                    {selectedDate.format("DD/MM/YYYY")}
                  </Box>
                </Typography>

                <TableContainer>
                  <Table
                    sx={{
                      border: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                      "& thead th": {
                        backgroundColor: darkMode ? "#2c2f3e" : "#f4f0ff",
                        fontWeight: "bold",
                        fontSize: "0.85rem",
                        padding: "6px 10px",
                        borderRight: `1px solid ${darkMode ? "#444" : "#ddd"
                          }`,
                      },
                      "& tbody td": {
                        padding: "6px 10px",
                        backgroundColor: darkMode ? "#1d1d20" : "",
                        borderRight: `1px solid ${darkMode ? "#444" : "#ddd"
                          }`,
                        fontSize: "0.85rem",
                      },
                    }}
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee ID</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Role</TableCell>
                        <TableCell>Attendance</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedEmployees.length > 0 ? (
                        paginatedEmployees.map((emp) => (
                          <TableRow key={emp.employee_id}>
                            <TableCell>{emp.employee_id}</TableCell>
                            <TableCell>{emp.employee_name}</TableCell>
                            <TableCell>{emp.employee_role}</TableCell>
                            <TableCell>
                              <Switch
                                checked={!!attendance[emp.employee_id]}
                                onChange={() =>
                                  handleToggle(emp.employee_id)
                                }
                                color="primary"
                              />
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} align="center">
                            No employees found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box mt={2} display="flex" justifyContent="flex-end">
                  <Pagination
                    count={totalPages || 1}
                    page={currentPage}
                    onChange={(e, page) => setCurrentPage(page)}
                    variant="outlined"
                    color="primary"
                  />
                </Box>

                {/* Buttons */}
                <Box
                  mt={3}
                  display="flex"
                  justifyContent={{ xs: "center", md: "flex-end" }}
                  gap={2}
                >
                  <MotionButton
                    variant="contained"
                    onClick={handleMark}
                    disabled={!selectedDate || !selectedRole}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      background: darkMode
                        ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
                        : "#6d70f9",
                      color: darkMode ? "black" : "white",
                      textTransform: "none",
                      px: 4,
                      borderRadius: 2,
                      fontSize: "0.80rem",
                      fontWeight: 600,
                    }}
                  >
                    {isAlreadyMarked ? "Edit Attendance" : "Mark Attendance"}
                  </MotionButton>

                  <MotionButton
                    variant="contained"
                    onClick={handleViewReport}
                    disabled={!isAlreadyMarked && !markedEmployees.length}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    sx={{
                      fontFamily: "Poppins, sans-serif",
                      background:
                        "linear-gradient(to right, #6d70f9, #4a47e0)",
                      color: darkMode ? "black" : "white",
                      textTransform: "none",
                      px: 3,
                      borderRadius: 2,
                      fontWeight: 600,
                      fontSize: "0.80rem",
                      minWidth: 100,
                    }}
                  >
                    View Report
                  </MotionButton>
                </Box>
              </Paper>
            </Box>
          </>
        )}
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <MuiAlert severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default EmployeeAttendance;
