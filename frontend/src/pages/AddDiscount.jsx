
import React, { useState, useEffect } from "react";
import API from "../api";
import RefreshIcon from "@mui/icons-material/Refresh";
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
  useTheme, IconButton, Tooltip,
  TableContainer,
} from "@mui/material";
// import API from "../api";
// import axios from "axios";
const AddDiscount = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    discountType: "",
    percentage: "",
  });

  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

  const fetchDiscounts = async () => {
    try {
      const res = await API.get("/discounts-list");
      if (res.data && Array.isArray(res.data)) {
        setRecords(res.data);
      }
    } catch (error) {
      console.error("Error fetching discounts:", error);
    }
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  // 🔹 Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "percentage") {
      if (value === "" || (/^\d{0,3}$/.test(value) && Number(value) <= 100)) {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.discountType || !formData.percentage) {
      return setSnackbar({
        open: true,
        message: "Please fill all fields.",
        severity: "warning",
      });
    }

    try {
      const payload = {
        name: formData.discountType,
        percentage: Number(formData.percentage),
      };

      let res;
      if (editingId) {
        res = await API.put(`/discounts-update/${editingId}`, payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Discount updated successfully!",
          severity: "success",
        });
      } else {
        res = await API.post("/discounts-store", payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Discount added successfully!",
          severity: "success",
        });
      }

      setFormData({ discountType: "", percentage: "" });
      setEditingId(null);
      fetchDiscounts(); // Refresh list
    } catch (error) {
      console.error("Error saving discount:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Something went wrong while saving.",
        severity: "error",
      });
    }
  };

  // 🔹 Edit Discount
  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({
      discountType: row.name, // ✅ backend field is "name"
      percentage: row.percentage.toString(),
    });
  };

  // 🔹 Delete Discount
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this discount?")) return;

    try {
      const res = await API.delete(`/discounts-delete/${id}`);
      // ✅ pass id
      setSnackbar({
        open: true,
        message: res.data?.message || "Discount deleted successfully!",
        severity: "success",
      });
      fetchDiscounts(); // refresh list
    } catch (error) {
      console.error("Error deleting discount:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Failed to delete discount.",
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
          width: { xs: "100%", sm: 300, md: 450 },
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
            {editingId ? "Edit Discount" : "Add Discount"}
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <TextField
            name="discountType"
            label="Discount Name"
            fullWidth
            variant="outlined"
            value={formData.discountType}
            onChange={handleChange}
            placeholder="Enter Discount Name"
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}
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

          <TextField
            name="percentage"
            label="Percentage (%)"
            fullWidth
            variant="outlined"
            value={formData.percentage}
            onChange={handleChange}
            placeholder="Enter percentage (0–100)"
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}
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
                setFormData({ discountType: "", percentage: "" });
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
      {/* <Paper
        sx={{
        
          p: 2,
          borderRadius: 3,
          backgroundColor: isDark ? "#121212" : "#ffffff",
        }}
      > */}
      <TableContainer
        component={Paper}
        elevation={3}
        sx={{
     backgroundColor: isDark
            ? theme.palette.background.paper
             : "#f3f3ffff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
           border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
    borderRadius: 3,
    overflowX: "hidden",
    width: { xs: "100%",sm: 300, md: 800 },
    mx: "auto", 
  }}
      >
        <Tooltip title="Reload all" sx={{ float: "right" }}>
          <IconButton onClick={fetchDiscounts} size="small">
            <RefreshIcon />
          </IconButton>
        </Tooltip>
        <Typography
          variant="h6"
          sx={{
            mb: 2,
            textAlign: "center",
            fontWeight: 600,
            color: isDark ? "#fff" : "#333",
          }}
        >
          Discount Records
        </Typography>
  
         
            <Table  sx={{
              width: { xs: "100%", sm: 260, md: 750 },
              mx:"auto",
              my:2,
              justifyContent:"center",
                 borderRadius: 3,
              "& thead th": {
                backgroundColor: isDark ? "#2c2f3e" : "#B197FC",
                fontWeight: "bold",
                padding: "6px 6px",
                // textAlign: "center",
               
              },
              "& tbody td": {
                padding: "6px 6px",
                backgroundColor: isDark ?  "#1d1d20" : "",
                fontSize: "0.85rem",
                // textAlign: "center",
              },
            }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>#</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>%</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.length > 0 ? (
              records.map((row, index) => (
                <TableRow key={row.id || index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.name}</TableCell> {/* ✅ backend field */}
                  <TableCell>{row.percentage}%</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="contained"
                      sx={{
                        m: 0.5,
                        bgcolor: "#162c99",
                        color: "white",
                        width: { xs: 25, sm: 40, md: 80 },
                        "&:hover": { bgcolor: "#162c99" },
                      }}
                      onClick={() => handleEdit(row)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      sx={{
                        bgcolor: "#ef4444",
                        color: "white",
                        width: { xs: 25, sm: 40, md: 80 },
                        m: 0.5,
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
                  No discounts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {/* </Paper> */}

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

export default AddDiscount;
