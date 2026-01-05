import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  useTheme,
  Autocomplete,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
// import axios from "axios";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";

export default function AddEvent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    Event: "",
    date: "",

  });

  const [teachers, setTeachers] = useState([]); // [{ id, name }]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData({ Event: "", date: ""});
  };

  const handleSubmit = async () => {
    if (!formData.Event) {
      setSnackbar({ open: true, message: "Please enter the Event name.", severity: "warning" });
      return;
    }
    if (!formData.date) {
      setSnackbar({ open: true, message: "Please select a Date of the Event.", severity: "warning" });
      return;
    }

    try {
      const payload = {
        Event: formData.Event,
        date: formData.date,
      
      };

      const res = await API.post("/add-event",
        payload,
        { headers: { "Content-Type": "application/json", Accept: "application/json" } }
      );

      setSnackbar({
        open: true,
        message: res.data.message || "Event added successfully!",
        severity: "success",
      });

      handleReset();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Error adding Event",
        severity: "error",
      });
    }
  };



  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? "#000000ff" : "#f0f2f5",
        p: 2,
      }}
    >
      <Box
        sx={{
          width: { xs: "100%", sm: 400, md: 450, lg: 480 },
          border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
          borderRadius: 3,
          overflow: "hidden",
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            backgroundColor: "#B197FC",
            py: 1.5,
            textAlign: "center",
          }}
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
            Add New Event
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 3 }}>
          {/* Event */}
          <TextField
            name="Event"
            label="Event"
            required
            fullWidth
            variant="outlined"
            value={formData.Event}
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
              mb: 2,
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


           <TextField
            name="date"
            // label="Date"
            type="date" 
            required
            fullWidth
            variant="outlined"
            value={formData.date}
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
              mb: 2,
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
        

          {/* Buttons */}
          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={handleReset}
              sx={{
                fontFamily: "Poppins, sans-serif",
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
                fontFamily: "Poppins, sans-serif",
                background: isDark
                  ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
                  : "#6d70f9",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
                "&:hover": { backgroundColor: "#4B7BEC" },
              }}
            >
              Add
            </Button>
          </Box>
        </Box>
      </Box>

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
          sx={{ width: "100%", fontFamily: "Poppins, sans-serif" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}