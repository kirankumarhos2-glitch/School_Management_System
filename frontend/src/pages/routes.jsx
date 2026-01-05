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
  TableContainer
} from "@mui/material";
import API from "../api";

const TransportRoutes = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // Form state
  const [formData, setFormData] = useState({
    routeName: "",
  });

  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

  // Fetch routes from backend
  const fetchRoutes = async () => {
    try {
      const res = await API.get("/routes-list"); // change API path if needed
      if (res.data && Array.isArray(res.data)) {
        setRecords(res.data);
      }
    } catch (error) {
      console.error("Error fetching routes:", error);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle add/update
  const handleSubmit = async () => {
    if (!formData.routeName.trim()) {
      return setSnackbar({
        open: true,
        message: "Please enter a route name.",
        severity: "warning",
      });
    }

    try {
      const payload = { name: formData.routeName }; // backend expects "name"

      let res;
      if (editingId) {
        res = await API.put(`/routes-update/${editingId}`, payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Route updated successfully!",
          severity: "success",
        });
      } else {
        res = await API.post("/routes-store", payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Route added successfully!",
          severity: "success",
        });
      }

      // Reset form
      setFormData({ routeName: "" });
      setEditingId(null);
      fetchRoutes();
    } catch (error) {
      console.error("Error saving route:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Something went wrong while saving.",
        severity: "error",
      });
    }
  };

  // Handle edit
  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({ routeName: row.name });
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this route?")) return;

    try {
      const res = await API.delete(`/routes-delete/${id}`);
      setSnackbar({
        open: true,
        message: res.data?.message || "Route deleted successfully!",
        severity: "success",
      });
      fetchRoutes();
    } catch (error) {
      console.error("Error deleting route:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Failed to delete route.",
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
          width: { xs: "100%", sm: 400, md: 450 },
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
           Add Route
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <TextField
            name="routeName"
            label="Route Title"
            fullWidth
            variant="outlined"
            value={formData.routeName}
            onChange={handleChange}
            placeholder="Enter Route Name"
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
                borderColor: defaultBorderColor,
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
              "& .MuiInputBase-input": { py: 0.5 },
            }}
          />

          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={() => {
                setFormData({ routeName: "" });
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
              {editingId ? "Update" : "Add"}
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
            Routes Record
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
                <TableCell align="center" sx={{ fontWeight: "bold" }}>S.No</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {records.length > 0 ? (
                records.map((row, index) => (
                  <TableRow key={row.id || index}>
                    {/* ✅ Serial Number */}
                    <TableCell align="center">{index + 1}</TableCell>

                    <TableCell>{row.name}</TableCell>

                    <TableCell>
                      <Button
                        size="small"
                        color="primary"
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
                        color="error"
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
                  <TableCell colSpan={3} align="center">
                    No routes found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>

          </Table>
        </TableContainer>
      </Paper>

      {/* Snackbar */}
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

export default TransportRoutes;
