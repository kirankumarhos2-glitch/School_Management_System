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
  
  // 🏫 New state for school info
    const [schoolName, setSchoolName] = useState("");
    const [schoolAddress, setSchoolAddress] = useState("");
    const [tempSchoolName, setTempSchoolName] = useState(schoolName);
    const [tempSchoolAddress, setTempSchoolAddress] = useState(schoolAddress);
  

  // Fetch all student data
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

  const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this ID card?")) return;

  try {
    console.log("Deleting student ID card with ID:", id);
    await API.delete(`/studentsID/${id}`);
    setSnackbar({
      open: true,
      message: "Student ID card deleted successfully.",
      severity: "success",
    });
    // Refresh after deletion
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

//  const handleEditSave = async () => {
//   try {
//     await API.put(`/studentsID/${currentStudent.id}`, currentStudent);
//     setSnackbar({
//       open: true,
//       message: "Student ID card updated successfully.",
//       severity: "success",
//     });
//     fetchAllStudents();  // Refresh list
//     handleEditClose();
//   } catch (error) {
//     console.error("Update failed:", error);
//     setSnackbar({
//       open: true,
//       message: "Failed to update ID card.",
//       severity: "error",
//     });
//   }
// };

const handleEditSave = async () => {
  if (!currentStudent) return;

  try {
    const formData = new FormData();

    // Include all editable fields, even if empty
    const fields = [
      "name",
      "student_id",
      "class_name",
      "section",
      "academic_year",
      "dob",
      "father_name",
      "mother_name",
      "phone",
      "address",
      "school_name",
      "school_address",
    ];

    fields.forEach((field) => {
      formData.append(field, currentStudent[field] ?? "");
    });

    // Append photo only if user selected a new file
    if (currentStudent.photoFile instanceof File) {
      formData.append("photo", currentStudent.photoFile);
    }

    const res = await API.put(`/studentsID/${currentStudent.id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    setSnackbar({
      open: true,
      message: "Student ID card updated successfully!",
      severity: "success",
    });

    setStudents((prev) =>
      prev.map((stu) => (stu.id === currentStudent.id ? res.data.data : stu))
    );

    handleEditClose();
  } catch (error) {
    console.error(error?.response?.data || error.message);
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
    setSchoolAddress(tempSchoolAddress || "123, School Street, City, State - 12345");
    setSnackbar({
      open: true,
      message: "School information applied successfully!",
      severity: "success",
    });
  };

  return (
    <Box
      sx={{
        p: 0,
        bgcolor: isDark ? "#121212" : "#f0f1ff",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
        display: "flex",
        justifyContent: "center",
        color: isDark ? "#ddd" : "#484848",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 1200 }}>
        <Box sx={{  mb: 7 }}>
          {/* <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Student ID Cards
          </Typography> */}
          <Button
            variant="contained"
            onClick={fetchAllStudents}
            sx={{ bgcolor: "#4666ff", textTransform: "none", fontWeight: 600 ,float: "right"}}
          >
            Reload
          </Button>
        </Box>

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
                    {/* Header with Blue + Curved Light Blue Background */}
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
                        School Name 
                      </Typography>
                      <Typography sx={{ fontSize: 9 }}>
                        123, School Street, City, State - 12345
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
                        {/* Academic Year: {stu.academic_year || "2025-26"} */}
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
                          background: "linear-gradient(to bottom, #bcd4ff, #e4eeff)",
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
                          // src={stu.photo || "../students/"}
                          
  src={
    stu.photo
      ? `${BASE_URL}/${stu.photo.replace("../", "").replace(/^\/+/, "")}`
      : "/default_student.avif"
  }
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          // onError={(e) =>
                          //   (e.target.src = "/students/")
                          // }
                        />
                      </Box>
                    </Box>

                    {/* Student Name */}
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

                    {/* Info */}
                    <Box sx={{ px: 2, py: 0.5, flexGrow: 1 }}>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Student ID:</strong> {stu.student_id || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Class:</strong> {stu.class_name || "-"}{" "}
                        {stu.section ? `(${stu.section})` : ""}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>DOB:</strong> {stu.dob || "-"}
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

                    {/* Footer with Edit/Delete */}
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
                          "&:hover": { bgcolor: "rgba(148, 115, 255, 1)" },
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

      {/* Edit Dialog */}
{currentStudent && (
  <Dialog open={editDialogOpen} onClose={handleEditClose} maxWidth="xs" fullWidth>
    <DialogTitle
      sx={{
        bgcolor: "#4b67d6ff",
        p: 1,
        m: 1,
        borderRadius: 2,
      }}
    >
      Edit Student ID Card
    </DialogTitle>
    <DialogContent
      sx={{
        bgcolor: "#ffffffff",
        borderRadius: 2,
        p: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          alignItems: "center",
        }}
      >
        {/* Student Photo */}
        <Box
          sx={{
            width: 100,
            height: 120,
            border: "2px solid #5366d1ff",
            borderRadius: 1,
            overflow: "hidden",
            backgroundColor: "#fff",
            mb: 1,
          }}
        >
          <img
            src={currentStudent.photo || "/students/"}
            alt="Student"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Box>
        <Button
          variant="contained"
          component="label"
          sx={{
            fontSize: 12,
            textTransform: "none",
            mb: 2,
            bgcolor: "rgba(148, 115, 255, 1)",
            "&:hover": { bgcolor: "rgba(148, 115, 255, 1)" },
          }}
        >
          Change Photo
          {/* <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = () =>
                  setCurrentStudent((prev) => ({ ...prev, photo: reader.result }));
                reader.readAsDataURL(file);
              }
            }}
          /> */}
          <input
  type="file"
  accept="image/*"
  hidden
  onChange={(e) => {
    const file = e.target.files[0];
    if (file) {
      // Store File object for upload
      setCurrentStudent((prev) => ({
        ...prev,
        photoFile: file,
        // For preview only
        photo: URL.createObjectURL(file),
      }));
    }
  }}
/>
       </Button>

        {/* Editable Fields */}
        <TextField
          label="Academic Year"
          size="small"
          fullWidth
          value={currentStudent.academic_year || ""}
          onChange={(e) => handleFieldChange("academic_year", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Student ID"
          size="small"
          fullWidth
          value={currentStudent.student_id || ""}
          onChange={(e) => handleFieldChange("student_id", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Student Name"
          size="small"
          fullWidth
          value={currentStudent.name || ""}
          onChange={(e) => handleFieldChange("name", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Class"
          size="small"
          fullWidth
          value={currentStudent.class_name || ""}
          onChange={(e) => handleFieldChange("class_name", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="DOB"
          size="small"
          fullWidth
          value={currentStudent.dob
             || ""}
          onChange={(e) => handleFieldChange("dob", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Father Name"
          size="small"
          fullWidth
          value={currentStudent.father_name || ""}
          onChange={(e) => handleFieldChange("father_name", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Mother Name"
          size="small"
          fullWidth
          value={currentStudent.mother_name || ""}
          onChange={(e) => handleFieldChange("mother_name", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Phone"
          size="small"
          fullWidth
          value={currentStudent.phone || ""}
          onChange={(e) => handleFieldChange("phone", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
        <TextField
          label="Address"
          size="small"
          fullWidth
          value={currentStudent.address || ""}
          onChange={(e) => handleFieldChange("address", e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ '& .MuiInputBase-input': { py: 1.2 } }}
        />
      </Box>
    </DialogContent>
    <DialogActions sx={{ px: 2, pb: 2 }}>
      <Button onClick={handleEditClose} color="secondary">
        Cancel
      </Button>
      <Button onClick={handleEditSave} variant="contained">
        Save
      </Button>
    </DialogActions>
  </Dialog>
)}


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
