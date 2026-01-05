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
import API from "../api"; // 👈 your axios instance (e.g. axios.create({ baseURL: '...' }))

const CoCurricularActivities = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    activityName: "",
    description: "",
  });

  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

  // 🔹 Fetch all activities from backend
  const fetchActivities = async () => {
    try {
      const response = await API.get("/activities-list");
      if (response.data && Array.isArray(response.data)) {
        setRecords(response.data);
      } else if (response.data.activities) {
        setRecords(response.data.activities);
      }
    } catch (error) {
      console.error("Error fetching activities:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Failed to load activities.",
        severity: "error",
      });
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // 🔹 Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Add / Update activity
  const handleSubmit = async () => {
    if (!formData.activityName.trim()) {
      return setSnackbar({
        open: true,
        message: "Please enter an activity name.",
        severity: "warning",
      });
    }

    try {
      if (editingId !== null) {
        // ✅ Update record
        const response = await API.put(`/update-activities/${editingId}`, formData);

        setRecords((prev) =>
          prev.map((rec) =>
            rec.id === editingId ? { ...rec, ...formData } : rec
          )
        );

        setSnackbar({
          open: true,
          message: response.data?.message || "Activity updated successfully!",
          severity: "success",
        });
      } else {
        // ✅ Add new record
        const response = await API.post("/Add-activities", formData);

        setRecords((prev) => [...prev, response.data]);

        setSnackbar({
          open: true,
          message: response.data?.message || "Activity added successfully!",
          severity: "success",
        });
      }

      // Reset form
      setFormData({ activityName: "", description: "" });
      setEditingId(null);
    } catch (error) {
      console.error("Error submitting activity:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Something went wrong while submitting.",
        severity: "error",
      });
    }
  };

  // 🔹 Edit record
  const handleEdit = (record) => {
    setEditingId(record.id);
    setFormData({
      activityName: record.activityName,
      description: record.description,
    });
  };

  // 🔹 Delete record
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) return;

    try {
      await API.delete(`/delete-activities/${id}`);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setSnackbar({
        open: true,
        message: "Activity deleted successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting activity:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Failed to delete activity.",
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
          backgroundColor: isDark
            ? theme.palette.background.paper
            : "#f9f9ff",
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
            Add Co-Curricular Activity
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <TextField
            name="activityName"
            label="Activity Name"
            fullWidth
            variant="outlined"
            value={formData.activityName}
            onChange={handleChange}
            placeholder="Enter Activity Name"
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
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
              "& .MuiInputBase-input": { py: 0.5 },
            }}
          />

          <TextField
            name="description"
            label="Description"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter Description (optional)"
            InputProps={{ style: { fontFamily: "Poppins, sans-serif" } }}
            InputLabelProps={{
              sx: {
                fontFamily: "Poppins, sans-serif",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
            }}
          />

          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={() => {
                setFormData({ activityName: "", description: "" });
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
            sx={{ mb: 2, textAlign: "center", fontWeight: 600, color: isDark ? "#fff" : "#333" }}
          >
            Co-Curricular Activities Record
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
                <TableCell>Activity Name</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {records.length > 0 ? (
                records.map((row, index) => (
                  <TableRow key={row.id || index}>
                    <TableCell align="center">{index + 1}</TableCell>
                    <TableCell>{row.activityName}</TableCell>
                    <TableCell>{row.description || "-"}</TableCell>
                    <TableCell>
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
                  <TableCell colSpan={4} align="center">
                    No activities found.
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

export default CoCurricularActivities;
