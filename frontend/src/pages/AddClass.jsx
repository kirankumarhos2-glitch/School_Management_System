import React, { useState, useEffect } from "react";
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
import API from "../api";

export default function AddNewClassForm() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    className: "",
    section: "",
    teacher: "",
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
    setFormData({ className: "", section: "", teacher: "" });
  };

  const handleSubmit = async () => {
    if (!formData.className) {
      setSnackbar({ open: true, message: "Please enter the class name.", severity: "warning" });
      return;
    }
    if (!formData.teacher) {
      setSnackbar({ open: true, message: "Please select a class teacher.", severity: "warning" });
      return;
    }


   // ✅ Normalize className:
  // If user typed "Class 1" (any case), keep it
  // Else, prepend "Class "
  let formattedClassName = formData.className.trim();
  if (!/^class\s+\d+$/i.test(formattedClassName)) {
    formattedClassName = `Class ${formattedClassName}`;
  }


    try {
      const payload = {
        name: formData.className,
        section: formData.section || null,
        teacher_name: formData.teacher,
      };

      const res = await API.post("/classes-insert",
        payload,
        { headers: { "Content-Type": "application/json", Accept: "application/json" } }
      );

      setSnackbar({
        open: true,
        message: res.data.message || "Class added successfully!",
        severity: "success",
      });

      handleReset();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Error adding class",
        severity: "error",
      });
    }
  };

  // Fetch teachers from backend
  useEffect(() => {
    setLoading(true);
    API
      .get("/employees/search", {
        headers: { Accept: "application/json" },
      })
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data.map((e) => ({ id: e.employee_id, name: e.name }))
          : [];
        setTeachers(list);
      })
      .catch(() => setError("Failed to load employees"))
      .finally(() => setLoading(false));
  }, []);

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
            Add New Class
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 3 }}>
          {/* Class */}
          <TextField
            name="className"
            label="Class"
            required
            fullWidth
            variant="outlined"
            value={formData.className}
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

          {/* Section */}
          <FormControl
            fullWidth
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                height: 42,
              },
              "& .MuiInputLabel-root": {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
          >
            <InputLabel>Section (optional)</InputLabel>
            <Select
              name="section"
              label="Section  (optional)"
              value={formData.section}
              onChange={handleChange}
              sx={{ fontFamily: "Poppins, sans-serif" }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    bgcolor: isDark ? theme.palette.background.paper : "#fff",
                    color: isDark ? theme.palette.text.primary : undefined,
                  },
                },
              }}
            >
              <MenuItem value="">Select</MenuItem>
              <MenuItem value="A">A</MenuItem>
              <MenuItem value="B">B</MenuItem>
              <MenuItem value="C">C</MenuItem>
            </Select>
          </FormControl>

          {/* Teacher */}
          <FormControl
            fullWidth
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                height: 42,
              },
              "& .MuiInputLabel-root": {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
          >
            <Autocomplete
              options={teachers}
              getOptionLabel={(option) => option.name}
              value={teachers.find((t) => t.name === formData.teacher) || null}
              onChange={(event, newValue) => {
                setFormData((prev) => ({ ...prev, teacher: newValue ? newValue.name : "" }));
              }}
              loading={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Section Class Teacher"
                  variant="outlined"
                  InputProps={{
                    ...params.InputProps,
                    style: { fontFamily: "Poppins, sans-serif", height: 42 },
                    endAdornment: (
                      <>
                        {loading ? <CircularProgress size={18} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                  InputLabelProps={{
                    sx: {
                      fontFamily: "Poppins, sans-serif",
                      top: "-15%",
                      "&.Mui-focused": { color: "#7b1fa2" },
                    },
                  }}
                />
              )}
            />
          </FormControl>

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