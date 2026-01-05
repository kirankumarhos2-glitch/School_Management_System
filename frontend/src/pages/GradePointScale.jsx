import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Snackbar,
  Alert,
  TextField,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  useTheme,
  TableContainer,
} from "@mui/material";
import API from "../api"; // 👈 your axios instance (configured baseURL)

const GradePointScale = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    min: "",
    max: "",
    grade: "",
    gradepoint: "",
    remark: "",
  });

  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

  // 🔹 Fetch all grade point scales
  const fetchGradePointScales = async () => {
    try {
      const response = await API.get("/grade-list");
      if (response.data && Array.isArray(response.data)) {
        setRecords(response.data);
      } else if (response.data.gradePoints) {
        setRecords(response.data.gradePoints);
      }
    } catch (error) {
      console.error("Error fetching grade point scale:", error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || "Failed to load records.",
        severity: "error",
      });
    }
  };

  useEffect(() => {
    fetchGradePointScales();
  }, []);

  // 🔹 Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Add / Update record
  const handleSubmit = async () => {
    if (!formData.min.trim() || !formData.max.trim()) {
      return setSnackbar({
        open: true,
        message: "Please enter both minimum and maximum values.",
        severity: "warning",
      });
    }

    try {
      if (editingId !== null) {
        // ✅ Update existing record
        const response = await API.put(`/update-grade/${editingId}`, formData);
        setRecords((prev) =>
          prev.map((rec) => (rec.id === editingId ? { ...rec, ...formData } : rec))
        );
        setSnackbar({
          open: true,
          message: response.data?.message || "Record updated successfully!",
          severity: "success",
        });
      } else {
        // ✅ Add new record
        const response = await API.post("/Add-grade", formData);
        const newRecord = response.data;
        setRecords((prev) => [...prev, newRecord]);
        setSnackbar({
          open: true,
          message: response.data?.message || "Record added successfully!",
          severity: "success",
        });
      }

      // Reset form
      setFormData({
        min: "",
        max: "",
        grade: "",
        gradepoint: "",
        remark: "",
      });
      setEditingId(null);
    } catch (error) {
      console.error("Error submitting grade point scale:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Something went wrong while submitting.",
        severity: "error",
      });
    }
  };

  // 🔹 Edit
  const handleEdit = (record) => {
    setEditingId(record.id);
    setFormData({
      min: record.min || "",
      max: record.max || "",
      grade: record.grade || "",
      gradepoint: record.gradepoint || "",
      remark: record.remark || "",
    });
  };

  // 🔹 Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      await API.delete(`/delete-grade/${id}`);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setSnackbar({
        open: true,
        message: "Record deleted successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting grade point scale:", error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || "Failed to delete record.",
        severity: "error",
      });
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? "#000" : "#f0f2f5",
        p: 3,
      }}
    >
      {/* ---------- Form Section ---------- */}
      <Box
        sx={{
          width: { xs: "100%", sm: 450, md: 500 },
          border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
          borderRadius: 3,
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
          mb: 4,
        }}
      >
        <Box sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}>
          <Typography
            variant="h6"
            sx={{
              color: "#fff",
              fontWeight: 600,
              fontSize: "1.1rem",
              letterSpacing: "0.5px",
            }}
          >
            Grade Point Scale (10-Point)
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          {["min", "max", "grade", "gradepoint", "remark"].map((field, i) => (
            <TextField
              key={field}
              name={field}
              label={
                field === "min"
                  ? "Min%"
                  : field === "max"
                  ? "Max%"
                  : field === "gradepoint"
                  ? "Grade Point"
                  : field.charAt(0).toUpperCase() + field.slice(1)
              }
              fullWidth
              variant="outlined"
              value={formData[field]}
              onChange={handleChange}
              placeholder={`Enter ${field}`}
              InputProps={{ style: { fontFamily: "Poppins, sans-serif", height: 42 } }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-15%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
              sx={{
                mb: 3,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  backgroundColor: isDark
                    ? theme.palette.background.default
                    : "#ffffff",
                  borderColor: defaultBorderColor,
                  "& fieldset": { borderColor: defaultBorderColor },
                  "&:hover fieldset": { borderColor: "#7b1fa2" },
                  "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                },
                "& .MuiInputBase-input": { py: 0.5 },
              }}
            />
          ))}

          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={() => {
                setFormData({
                  min: "",
                  max: "",
                  grade: "",
                  gradepoint: "",
                  remark: "",
                });
                setEditingId(null);
              }}
              sx={{
                backgroundColor: "#FF8C42",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
                "&:hover": { backgroundColor: "#e67e22" },
              }}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                background: isDark
                  ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
                  : "#6d70f9",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
              }}
            >
              {editingId !== null ? "Update" : "Add"}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ---------- Table Section ---------- */}
      <Paper sx={{ p: 2, borderRadius: 3, backgroundColor: isDark ? "#121212" : "#ffffff" }}>
        <TableContainer sx={{ width: "900px", borderRadius: 2, mx: "auto" }}>
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              textAlign: "center",
              fontWeight: 600,
              color: isDark ? "#fff" : "#333",
            }}
          >
            Grade Point Scale Records
          </Typography>

          <Table
            sx={{
              minWidth: 500,
              "& thead th": {
                backgroundColor: isDark ? "#2c2f3e" : "rgba(244, 240, 255, 1)",
                fontWeight: "bold",
                padding: "6px 8px",
                borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                whiteSpace: "nowrap",
              },
              "& tbody td": {
                padding: "6px 8px",
                backgroundColor: isDark ? "#1d1d20ff" : "",
                borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                fontSize: "0.85rem",
                whiteSpace: "nowrap",
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell align="center">S.No</TableCell>
                <TableCell>Min%</TableCell>
                <TableCell>Max%</TableCell>
                <TableCell>Grade</TableCell>
                <TableCell>Grade Point</TableCell>
                <TableCell>Remark</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {records.length > 0 ? (
                records.map((row, index) => (
                  <TableRow key={row.id || index}>
                    <TableCell align="center">{index + 1}</TableCell>
                    <TableCell>{row.min}</TableCell>
                    <TableCell>{row.max}</TableCell>
                    <TableCell>{row.grade}</TableCell>
                    <TableCell>{row.gradepoint}</TableCell>
                    <TableCell>{row.remark}</TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        sx={{
                          mr: 1,
                          color: "#fff",
                          bgcolor: "#162c99",
                          "&:hover": { bgcolor: "#2563eb" },
                        }}
                        onClick={() => handleEdit(row)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="small"
                        sx={{
                          bgcolor: "#ef4444",
                          color: "#fff",
                          "&:hover": { bgcolor: "#dc2626" },
                        }}
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ---------- Snackbar ---------- */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GradePointScale;
