// EditClassForm.jsx
// EditClassForm.jsx
import React, { useState, useEffect } from "react";
import {
  Box, Button, FormControl, InputLabel, Select, MenuItem,
  TextField, Typography, useTheme, Autocomplete, CircularProgress
} from "@mui/material";
import axios from "axios";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import API from "../api";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";


const normalize = (c = {}) => ({
  className: c.class ?? c.class_name ?? c.name ?? "",
  section: c.section ?? c.section_name ?? "",
  // teacher_name: c.teacher ?? c.teacher_name ?? c.class_teacher_name ?? "",
  teacher_name: c.teacher ?? c.teacher_name ?? c.class_teacher_name ?? ""
});

export default function EditClassForm() {

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();             // <- get what we passed
  const item = state?.item;                    // { id?, class, section, teacher... }
  const [teachers, setTeachers] = useState([]);
  const [sections, setSections] = useState([]);
  const [formData, setFormData] = useState(normalize(item));
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });


  // If someone opens this page directly (no state), you can redirect back
  useEffect(() => {
    if (!item) navigate(-1); // or show a message instead of navigating
  }, [item, navigate]);

  const handleSubmit = async () => {
    if (!formData.className) return setSnackbar({
      open: true,
      message: "Please enter the class name!",
      severity: "error",
    });

    if (!formData.teacher_name) return setSnackbar({
      open: true,
      message: "Please select a class teacher!",
      severity: "error",
    });


    try {
      setSaving(true);
      const payload = {
        name: formData.className,
        section: formData.section || null,
        teacher_name: formData.teacher_name,
      };

      // If the row has an id, update; otherwise you could POST to create
      // if (item?.id) {
      //   await axios.put(`http://localhost:8000/api/classes-update/${item.id}`, payload);
      //   alert("Class updated!");
      // } else {
      //   await axios.post(`http://localhost:8000/api/classes-list`, payload);
      //   alert("Class created!");
      // }
      if (item?.id) {
        await API.put(`/classes-update/${item.id}`, payload);
        // alert("Class updated!");
        setSnackbar({
          open: true,
          message: "Class updated!",
          severity: "success",
        });
      } else {
        await API.post(`/classes-list`, payload);
        // alert("Class created!");
        setSnackbar({
          open: true,
          message: "Class created!",
          severity: "success",
        });
      }
      // navigate(-1);
    } catch (e) {
      console.error(e);
      // alert("Save failed");
      setSnackbar({
        open: true,
        message: "Save failed!",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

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

  const inputProps = {
    fullWidth: true,
    variant: 'outlined',
    size: 'small',
  };

  const fieldStyles = {
    fontFamily: "'Poppins', sans-serif",
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px',
      '& fieldset': {
        borderColor: isDark ? '#a4a3a5ff' : '#7b1fa2',
      },
      '&:hover fieldset': {
        borderColor: isDark ? '#c19fff' : '#9c27b0',
      },
      '&.Mui-focused fieldset': {
        borderColor: isDark ? '#b265f3' : '#b265f3',
        borderWidth: '2px',
      },
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiInputBase-input': {
      color: isDark ? '#fff' : '#000',
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiInputLabel-root': {
      color: isDark ? '#ccc' : '#555',
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: isDark ? '#e0b3ff' : '#7b1fa2',
      fontFamily: "'Poppins', sans-serif",
    },
  };


  return (
    <Box sx={{
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "Poppins, sans-serif",
      backgroundColor: isDark ? theme.palette.background.default : "#f0f2f5",
      p: 2,
    }}>

      <Box
        sx={{
          width: { xs: "100%", md: 480, },
          border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
          borderRadius: 3, overflow: "hidden",
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
        }}
      >
        <Box sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "#fff", fontWeight: 600, fontSize: "1.1rem", letterSpacing: "0.5px" }}>
            Edit Class
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Class */}
          {/* <InputLabel sx={{ fontFamily: "Poppins, sans-serif",color:"#4B7BEC"}}>Class</InputLabel> */}
          <TextField
            fullWidth
            label="Class"
            value={formData.className}
            onChange={(e) => setFormData((p) => ({ ...p, className: e.target.value }))}
            {...inputProps} sx={{ ...fieldStyles, mb: 2 }}
          />

          {/* Section */}
          {/* <InputLabel sx={{ fontFamily: "Poppins, sans-serif",color:"#4B7BEC"}}>Section</InputLabel> */}
          {/* <TextField
            select
            fullWidth
            label="Section"
            value={formData.section}
            onChange={(e) => setFormData((p) => ({ ...p, section: e.target.value }))}
            {...inputProps} sx={{ ...fieldStyles, mb: 2 }}
          /> */}

          <FormControl fullWidth sx={{ mb: 2 }}>
            <Select
              value={formData.section}
              onChange={(e) =>
                setFormData((p) => ({ ...p, section: e.target.value }))
              }
              displayEmpty
              sx={{
                ...fieldStyles,
                mb: 2,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2",
                  borderRadius: "50px",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: isDark ? "#c19fff" : "#9c27b0",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: isDark ? "#b265f3" : "#b265f3",
                  borderWidth: "2px",
                },
                "& .MuiSelect-select": {
                  fontFamily: "'Poppins', sans-serif",
                  color: isDark ? "#fff" : "#000",
                  padding: "10px 14px",
                },
              }}
            >
              <MenuItem value="">Select</MenuItem>
              <MenuItem value="A">A</MenuItem>
              <MenuItem value="B">B</MenuItem>
              <MenuItem value="C">C</MenuItem>

            </Select>
          </FormControl>

          


          <FormControl fullWidth sx={{ mb: 2 }}>

            <Select
              value={formData.teacher_name}
              onChange={(e) => setFormData((p) => ({ ...p, teacher_name: e.target.value }))}
              displayEmpty
              sx={{
                ...fieldStyles,
                mb: 2,


                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2",
                  borderRadius: "50px",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: isDark ? "#c19fff" : "#9c27b0",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: isDark ? "#b265f3" : "#b265f3",
                  borderWidth: "2px",
                },
                "& .MuiSelect-select": {
                  fontFamily: "'Poppins', sans-serif",
                  color: isDark ? "#fff" : "#000",
                  padding: "10px 14px",
                },
                "& .MuiInputLabel-root": {
                  color: isDark ? "#ccc" : "#555",
                },
                "& .MuiInputLabel-root.Mui-focused": {
                  color: isDark ? "#e0b3ff" : "#7b1fa2",
                },
              }}
            >
              <MenuItem value="">Select Teacher</MenuItem>
              {teachers.map((t) => (
                <MenuItem key={t.id} value={t.name}>
                  {t.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>


          <Box display="flex" justifyContent="center" gap={2}>
            <Button variant="outlined"
              sx={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#eb433dff", textTransform: "none", px: 4, borderRadius: 2, fontWeight: 600, "&:hover": { backgroundColor: "#e67e22" } }}
              onClick={() => navigate(-1)}>Cancel</Button>
            <Button variant="contained"
              sx={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#4B7BEC", textTransform: "none", px: 4, borderRadius: 2, fontWeight: 600, "&:hover": { backgroundColor: "#3867d6" } }}
              onClick={handleSubmit} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </Box>
          <Snackbar
            open={snackbar.open}
            autoHideDuration={2000}
            onClose={() => {
              setSnackbar({ ...snackbar, open: false });
              if (snackbar.severity === "success") {
                navigate(-1); // go back only if success
              }
            }}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MuiAlert
              severity={snackbar.severity}
              variant="filled"
              sx={{ width: "100%" }}
            >
              {snackbar.message}
            </MuiAlert>
          </Snackbar>

        </Box>
      </Box>

    </Box>

  );
}

