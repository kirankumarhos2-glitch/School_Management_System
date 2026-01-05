import React, { useEffect, useState } from "react";
import API from "../api";
const BASE_URL = import.meta.env.VITE_API_BASE_URL.replace("/api", "");

import {
  Box,
  Button,
  Typography,
  Paper,
  Grid,
  Stack,
  CircularProgress,
  Alert,
  Snackbar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function StudentIDCards() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);

  // 🏫 School info states
  const [schoolName, setSchoolName] = useState("");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [tempSchoolName, setTempSchoolName] = useState(schoolName);
  const [tempSchoolAddress, setTempSchoolAddress] = useState(schoolAddress);

  const fetchAllStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/studentsID");
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      console.log("Fetched students:", data);
      setStudents(data);
    } catch (e) {
      console.error("Fetch students error:", e?.response?.data || e.message);
      setError("Failed to load student data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllStudents();
  }, []);

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleDelete = async (stu_id) => {
    if (!window.confirm("Are you sure you want to delete this ID card?")) return;
    try {
      await API.delete(`/studentsID/${stu_id}`);
      console.log("Deleting student:", stu_id);
      setSnackbar({
        open: true,
        message: "Student ID card deleted successfully.",
        severity: "success",
      });
      fetchAllStudents();
    } catch (error) {
      console.error("Delete failed:", error);
      setSnackbar({
        open: true,
        message: "Failed to delete ID card.",
        severity: "error",
      });
    }
  };

  const handleEditOpen = (student) => {
    setCurrentStudent(student);
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setCurrentStudent(null);
  };

  const handleEditSave = async () => {
    try {
      const formData = new FormData();
      formData.append("name", currentStudent.name);
      formData.append("student_id", currentStudent.student_id);
      formData.append("class_name", currentStudent.class_name);
      formData.append("section", currentStudent.section || "");
      formData.append("academic_year", currentStudent.academic_year);
      formData.append("dob", currentStudent.dob);
      formData.append("father_name", currentStudent.father_name);
      formData.append("mother_name", currentStudent.mother_name);
      formData.append("phone", currentStudent.phone);
      formData.append("address", currentStudent.address);

      if (currentStudent.photo instanceof File) {
        formData.append("photo", currentStudent.photo);
      }

      await API.put(`/studentsID/${currentStudent.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSnackbar({
        open: true,
        message: "Student ID card updated successfully.",
        severity: "success",
      });

      fetchAllStudents();
      handleEditClose();
    } catch (error) {
      console.error("Update failed:", error);
      setSnackbar({
        open: true,
        message: "Failed to update ID card.",
        severity: "error",
      });
    }
  };

  const handleFieldChange = (field, value) => {
    setCurrentStudent((prev) => ({ ...prev, [field]: value }));
  };

  // 🧠 Apply school name & address to all cards
  const handleApplySchoolInfo = () => {
    setSchoolName(tempSchoolName || "School Name");
    setSchoolAddress(
      tempSchoolAddress || "123, School Street, City, State - 12345"
    );
    setSnackbar({
      open: true,
      message: "School information applied successfully!",
      severity: "success",
    });
  };

  return (
    <Box
      sx={{
        p: 1,
        bgcolor: isDark ? "#121212" : "#f0f1ff",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
        color: isDark ? "#ddd" : "#484848",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>
        <Box sx={{ mb: 4, display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Student ID Cards
          </Typography>
          <Button
            variant="contained"
            onClick={fetchAllStudents}
            sx={{
              bgcolor: "#4666ff",
              textTransform: "none",
              fontWeight: 600,
              px: 3,
            }}
          >
            Reload
          </Button>
        </Box>

        {/* 🏫 School Info Inputs */}
        <Paper
          elevation={3}
          sx={{
            p: 2,
            mb: 4,
            bgcolor: "#fff",
            borderRadius: 2,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 2,
          }}
        >
          <TextField
            label="School Name"
            size="small"
            value={tempSchoolName}
            onChange={(e) => setTempSchoolName(e.target.value)}
            sx={{ flex: "1 1 250px" }}
          />
          <TextField
            label="School Address"
            size="small"
            value={tempSchoolAddress}
            onChange={(e) => setTempSchoolAddress(e.target.value)}
            sx={{ flex: "2 1 350px" }}
          />
          <Button
            variant="contained"
            sx={{ bgcolor: "#364dd5ff", textTransform: "none", fontWeight: 600 }}
            onClick={handleApplySchoolInfo}
          >
            Apply
          </Button>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            bgcolor: isDark ? "#1e1e2f" : "rgba(255,255,255,0.8)",
            borderRadius: 3,
            p: 3,
          }}
        >
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={2} justifyContent="center">
              {students.map((stu) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={2.4}
                  key={stu.student_id}
                  sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Paper
                    elevation={5}
                    sx={{
                      width: 230,
                      minHeight: 180,
                      borderRadius: 2,
                      overflow: "hidden",
                      bgcolor: "#fff",
                      border: "2px solid #364dd5ff",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      fontSize: 11,
                    }}
                  >
                    {/* Header */}
                    <Box
                      sx={{
                        position: "relative",
                        bgcolor: "#1a3cc1",
                        color: "#fff",
                        textAlign: "center",
                        pt: 1.5,
                        pb: 8,
                        px: 1,
                        overflow: "hidden",
                      }}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                        {/* {schoolName} */}
                        {schoolName || "School Name"}
                      </Typography>
                      <Typography sx={{ fontSize: 9 }}>
                        {/* {schoolAddress} */}
                        {schoolAddress || "123, School Street, City, State - 12345"}
                      </Typography>
                      <Typography sx={{ fontSize: 9 }}>
                        Ph: 0821-2546781
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 11,
                          fontWeight: 600,
                          mt: 0.6,
                          color: "#f3f3f3",
                        }}
                      >
                        {stu.academic_year}
                      </Typography>

                      <Box
                        sx={{
                          position: "absolute",
                          bottom: -40,
                          left: "50%",
                          transform: "translateX(-50%)",
                          width: 240,
                          height: 100,
                          background:
                            "linear-gradient(to bottom, #bcd4ff, #e4eeff)",
                          borderTopLeftRadius: "50%",
                          borderTopRightRadius: "50%",
                          zIndex: 1,
                        }}
                      />
                    </Box>

                    {/* Student Photo */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        mt: -6.5,
                        position: "relative",
                        zIndex: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 80,
                          height: 95,
                          border: "2px solid #1a2faa",
                          borderRadius: 1,
                          overflow: "hidden",
                          backgroundColor: "#fff",
                        }}
                      >
                        <img
                          src={
                            stu.photo
                              ? `${BASE_URL}/${stu.photo
                                  .replace("../", "")
                                  .replace(/^\/+/, "")}`
                              : "/default_student.avif"
                          }
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Student Info */}
                    <Typography
                      sx={{
                        textAlign: "center",
                        fontWeight: 700,
                        fontSize: 14,
                        color: "#1a2faa",
                        mt: 1,
                      }}
                    >
                      {stu.name || "Student Name"}
                    </Typography>

                    <Box sx={{ px: 2, py: 0.5, flexGrow: 1 }}>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Student ID:</strong> {stu.student_id || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Class:</strong> {stu.class_name || "-"}{" "}
                        {stu.section ? `(${stu.section})` : ""}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>DOB:</strong> {stu.DOB || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Father Name:</strong> {stu.father_name || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Mother Name:</strong> {stu.mother_name || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Phone:</strong> {stu.phone || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Address:</strong> {stu.address || "-"}
                      </Typography>
                    </Box>

                    {/* Footer */}
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{
                        bgcolor: "#f8f8f8",
                        px: 1.5,
                        py: 1,
                        borderTop: "1px solid #ddd",
                      }}
                    >
                      <Button
                        size="small"
                        variant="contained"
                        sx={{
                          fontSize: 10,
                          textTransform: "none",
                          bgcolor: "rgba(148, 115, 255, 1)",
                          "&:hover": {
                            bgcolor: "rgba(148, 115, 255, 1)",
                          },
                        }}
                        onClick={() => handleEditOpen(stu)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="error"
                        sx={{
                          fontSize: 10,
                          textTransform: "none",
                          bgcolor: "rgba(255,77,79,1)",
                          "&:hover": { bgcolor: "rgba(255,77,79,1)" },
                        }}
                        onClick={() => handleDelete(stu.id)}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ fontFamily: "Poppins" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}


