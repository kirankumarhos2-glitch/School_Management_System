import React, { useState, useEffect } from "react";
import API from "../api";
import axios from "axios";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  MenuItem,
  useTheme,
  Snackbar,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
} from "@mui/material";

export default function CurricularActivityForm() {
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);

  const [activities, setActivities] = useState([]);
  const [marks, setMarks] = useState({});
  const [submitted, setSubmitted] = useState(false);
 const getAcademicYear = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1–12

  if (month <= 3) {
    // Jan–Mar (academic year continues from last year)
    return `${year - 1}-${String(year).slice(2)}`;
  }

  // Apr–Dec (new academic year)
  return `${year}-${String(year + 1).slice(2)}`;
};

const [year, setYear] = useState(getAcademicYear());
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Styles for inputs
  const inputStyle = {
    mb: 3,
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
      padding: "14px 14px",
    },
  };

  // Fetch classes on load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get("/exam-timetable-filters");
        if (res.data) {
          setClasses(res.data.classes || []);
        }
      } catch (err) {
        console.error("Error fetching classes:", err);
        setClasses([]);
      }
    };
    fetchData();
  }, []);

  // Fetch sections based on class
  useEffect(() => {
    if (!className) return;

    const fetchSections = async () => {
      try {
        const res = await API.get(`sections/${className}`);

        if (res.data && res.data.sections) {
          const normalized = Array.isArray(res.data.sections)
            ? res.data.sections
            : [res.data.sections];
          setSections(normalized);
        } else {
          setSections([]);
        }
      } catch (err) {
        console.error("Failed to fetch sections:", err);
        setSections([]);
      }
    };

    fetchSections();
  }, [className]);

  // Fetch students based on class + section
  useEffect(() => {
    if (!className || !section) return;

    const fetchStudents = async () => {
      try {
        const res = await API.get(`/studentsList/${className}/${section}/${year}`);
        if (res.data && res.data.students) {
          setStudents(res.data.students);
        } else {
          setStudents([]);
        }
      } catch (err) {
        console.error("Failed to fetch students:", err);
        setStudents([]);
      }
    };

    fetchStudents();
  }, [className, section]);

  // Fetch curricular activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await API.get("/activities-list");
        if (res.data && res.data) {
          setActivities(res.data);
        } else {
          setActivities([]);
        }
      } catch (err) {
        console.error("Failed to fetch activities:", err);
        setActivities([]);
      }
    };
    fetchActivities();
  }, [className, section]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!className || !section) {
      return setSnackbar({
        open: true,
        message: "Please select both Class & Section",
        severity: "error",
      });
    }

    setSubmitted(true);
    setMarks({});
  };

  const handleMarksChange = (studentId, activityName, value) => {
    setMarks((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], [activityName]: value },
    }));
  };

  const handleSave = async () => {
    if (!students.length) {
      setSnackbar({
        open: true,
        message: "No students found!",
        severity: "error",
      });
      return;
    }

    if (!activities.length) {
      setSnackbar({
        open: true,
        message: "No activities found!",
        severity: "error",
      });
      return;
    }

    const finalData = students.map((stu) => {
      const activityArray = activities.map((act) => ({
        activity_name: act.activityName,
        performance: marks[stu.id]?.[act.activityName] || "",
      }));

      return {
        student_id: stu.student_id,
        class_id: className,
        section: section,
        activities: activityArray,
      };
    });

    try {
      await API.post("/store-grade", finalData);
      setSnackbar({
        open: true,
        message: "Activities saved successfully!",
        severity: "success",
      });
    } catch (err) {
      console.error("Error saving activities:", err);
      setSnackbar({
        open: true,
        message: "Failed to save!",
        severity: "error",
      });
    }
  };

  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        minHeight: "100vh",
        p: 2,
        backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: "470px",
          borderRadius: "16px",
          border: "1px solid #d4c4f3",
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
        }}
      >
        <Box sx={{ backgroundColor: "#a78bfa", py: 1.5, textAlign: "center" }}>
          <Typography sx={{ color: "#fff", fontWeight: 600 }}>
            Curricular Activities Entry
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
          <TextField
            select
            label="Class"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            fullWidth
            sx={inputStyle}
          >
            <MenuItem value="">Select Class</MenuItem>
            {classes.map((cls) => (
              <MenuItem key={cls.id} value={cls.id}>
                {cls.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Section"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            fullWidth
            sx={inputStyle}
          >
            <MenuItem value="">Select Section</MenuItem>
            {sections.map((sec, idx) => (
              <MenuItem key={idx} value={sec.section}>
                {sec.section}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Academic Year"
            value={year}
            fullWidth
            disabled       // <- user cannot change it
            sx={inputStyle}
          />



          <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: "#6366f1",
                textTransform: "none",
                borderRadius: 2,
                px: 4,
              }}
            >
              Next
            </Button>

            <Button
              variant="contained"
              onClick={() => {
                setClassName("");
                setSection("");
                setStudents([]);
                setActivities([]);
                setSubmitted(false);
                setMarks({});
              }}
              sx={{
                bgcolor: "#ef4444",
                textTransform: "none",
                borderRadius: 2,
                px: 4,
                "&:hover": { bgcolor: "#dc2626" },
              }}
            >
              Reset
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Show activities table only after submit */}
      {submitted && (
        <Paper
          sx={{
            width: { xs: "100%", sm: 900 },
            mt: 3,
            borderRadius: "12px",
            border: "1px solid #d4c4f3",
            backgroundColor: "#f9f9ff",
          }}
        >
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: "#4f46e5" }}>
              Activities Performance
            </Typography>

            <Table>
              <TableHead sx={{ backgroundColor: "#ede9fe" }}>
                <TableRow>
                  <TableCell>Student ID</TableCell>
                  <TableCell>Student Name</TableCell>
                  {activities.map((act) => (
                      <TableCell key={act.id}>
                          {act.activityName}
                          <div>(Grade/Grade Points)</div>
                      </TableCell>

                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {students
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((stu) => (
                    <TableRow key={stu.id}>
                      <TableCell>{stu.student_id}</TableCell>
                      <TableCell>
                        {stu.first_name} {stu.last_name}
                      </TableCell>

                      {activities.map((act) => (
                        <TableCell key={act.id}>
                          <input
                            type="text"
                            style={{
                              width: "70px",
                              padding: "5px",
                              border: "1px solid #a78bfa",
                              borderRadius: "6px",
                            }}
                            value={marks[stu.id]?.[act.activityName] || ""}
                            onChange={(e) =>
                              handleMarksChange(stu.id, act.activityName, e.target.value)
                            }
                          />
                        </TableCell>
                      ))}

                    </TableRow>
                  ))}
              </TableBody>
            </Table>

            <TablePagination
              rowsPerPageOptions={[5, 10, 20]}
              component="div"
              count={students.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />

            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Button
                variant="contained"
                sx={{
                  bgcolor: "#6366f1",
                  textTransform: "none",
                  borderRadius: "25px",
                  px: 4,
                }}
                onClick={handleSave}
              >
                Save
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
