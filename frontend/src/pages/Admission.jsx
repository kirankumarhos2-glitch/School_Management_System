
import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Snackbar,
  Alert,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  IconButton,
  useTheme,
  CircularProgress,
  TableContainer,Tooltip
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import RefreshIcon from "@mui/icons-material/Refresh";
// import API from "../api";
// import axios from "axios";
// import API from "../api";

const AddForm = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    userType: "",
    prefix: "",
    length: "",
  });

  const [records, setRecords] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

const fetchRecords = async () => {
  setLoading(true);
  try {
    const res = await API.get("/id-pattern-list");
    if (Array.isArray(res.data)) {
      setRecords(res.data);
    } else if (Array.isArray(res.data.data)) {
      setRecords(res.data.data);
    }
  } catch (error) {
    console.error("Error fetching records:", error);
    setSnackbar({
      open: true,
      message: "Failed to fetch records.",
      severity: "error",
    });
  } finally {
    setLoading(false);
  }
};

// ✅ Run it once when component mounts
useEffect(() => {
  fetchRecords();
}, []);

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Add or Update
  const handleSubmit = async () => {
    if (!formData.userType || !formData.prefix || !formData.length) {
      setSnackbar({
        open: true,
        message: "Please fill all required fields.",
        severity: "warning",
      });
      return;
    }

    try {
      const payload = {
        userType: formData.userType,
        prefix: formData.prefix,
        length: formData.length,
      };

      if (editId) {
        // ✅ Update existing record
        const res = await API.put(`/id-pattern/${editId}`, payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Record updated successfully!",
          severity: "success",
        });
      } else {
        // ✅ Add new record
        const res = await API.post("/id-pattern", payload, {
          headers: { "Content-Type": "application/json" },
        });
        setSnackbar({
          open: true,
          message: res.data?.message || "Record added successfully!",
          severity: "success",
        });
      }

      // ✅ Refresh data after add/update
      const refreshed = await API.get("/id-pattern-list");
      setRecords(refreshed.data);

      // Reset form
      setFormData({ userType: "", prefix: "", length: "" });
      setEditId(null);
    } catch (error) {
      console.error("Error saving data:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Something went wrong while saving data.",
        severity: "error",
      });
    }
  };

  // ✅ Edit button handler
  const handleEdit = (record) => {
    setFormData({
      userType: record.userType,
      prefix: record.prefix,
      length: record.length,
    });
    setEditId(record.id); // use record id from backend
  };

  // ✅ Delete button handler
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      await API.delete(`/id-pattern-delete/${id}`);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setSnackbar({
        open: true,
        message: "Record deleted successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting record:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Failed to delete record.",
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
        justifyContent: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? "#000" : "#f0f2f5",
        p: 2,
      }}
    >

      {/* ---------- Form Section ---------- */}
      <Box
        sx={{
          width: { xs: "100%", sm: 300, md: 450 },
          border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
          borderRadius: 3,
          overflow: "hidden",
          backgroundColor: isDark
            ? theme.palette.background.paper
            : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
          mb: 4,
        }}
      >
        {/* Header */}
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
            {editId ? "Edit ID Pattern" : "Add ID Pattern"}
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 3 }}>
          <FormControl fullWidth  sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                top:5,
                backgroundColor: isDark
                  ? theme.palette.background.default
                  : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                height: 42,
              },
            }}>
            <InputLabel>Select Type</InputLabel>
            <Select
              name="userType"
              label="Select Type"
              value={formData.userType}
              onChange={handleChange}
            >
              <MenuItem value="">Select</MenuItem>
              <MenuItem value="Student">Student</MenuItem>
              <MenuItem value="Employee">Employee</MenuItem>
            </Select>
          </FormControl>

          <TextField
            name="prefix"
            label="Prefix"
            fullWidth
            variant="outlined"
            value={formData.prefix}
            onChange={handleChange}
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
            name="length"
            label="Length"
            fullWidth
            variant="outlined"
            value={formData.length}
            onChange={handleChange}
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

          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={() => {
                setFormData({ userType: "", prefix: "", length: "" });
                setEditId(null);
              }}
              sx={{
                backgroundColor: "#FF8C42",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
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
              {editId ? "Update" : "Add"}
            </Button>
          </Box>
        </Box>
      </Box>

  
      <TableContainer
  component={Paper}
  elevation={3}
  sx={{
    borderRadius: 3,
    overflowX: "hidden",
    width: { xs: "100%",sm: 300, md: 800 },
    mx: "auto", 
  }}
>
        
          <Tooltip title="Reload all" sx={{ float:"right"}}>
              <IconButton onClick={fetchRecords} size="small">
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
          ID Pattern Records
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
                <TableCell sx={{ fontWeight: "bold" }}>Type</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Prefix</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Length</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((row, index) => (
                <TableRow key={row.id || index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.userType}</TableCell>
                  <TableCell>{row.prefix}</TableCell>
                  <TableCell>{row.length}</TableCell>
                  <TableCell key={row.id || index}>
                   
                    <Button
                        size="small"
                        variant="contained"
                         sx={{
                          m:0.5,
                          bgcolor: "#162c99",
                          color: "white",
                          width: { xs: 25, sm: 40, md: 80 }, 
                          "&:hover": { bgcolor: "#2563eb" },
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
                          m:0.5,
                          "&:hover": { bgcolor: "#dc2626" },
                        }}
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </TableContainer>
    
  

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

export default AddForm;
