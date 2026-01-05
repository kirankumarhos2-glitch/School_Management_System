import React, { useState,useEffect } from "react";
import CircularProgress from '@mui/material/CircularProgress';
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
  Snackbar,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";


import RemoveIcon from "@mui/icons-material/Remove";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

//const API_BASE = "http://localhost:8000";

// const UPDATE_URL = (id) => `${API_BASE}/api/class-subjects-update/${id}`;

export default function EditAssignSubjectForm() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);  
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [error, setError] = useState("");

  const { state: editData } = useLocation(); 

console.log(editData);
  if (!editData) {
    return (
      <Box p={4} sx={{ textAlign: "center" }}>
        <Typography variant="h6">No edit data provided.</Typography>
        <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Box>
    );
  }

  // className here represents the selected class_id (string) shown in the Select
  const [className, setClassName] = useState(editData?.classNum || "");
  const [subjects, setSubjects] = useState(
    Array.isArray(editData?.subjects) && editData.subjects.length
      ? editData.subjects.map((s) => ({
        subject: s.subject ?? "",
        teacher: s.teacher ?? "",
  
      }))
      : [{ subject: "", teacher: "", marks: "" }]
  );
  const [saving, setSaving] = useState(false);
const [teachers, setTeachers] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });


  const handleChange = (index, e) => {
    const { name, value } = e.target;
    setSubjects((prev) => {
      const out = [...prev];
      out[index] = {
        ...out[index],
        [name]: name === "marks" ? (value === "" ? "" : Number(value)) : value,
      };
      return out;
    });
  };

    const fetchClasses = async () => {
    setLoadingClasses(true);
    setError("");
    try {
      const response = await API.get("/classes-list");
      // assuming the API returns JSON where the classes are in response.data or response.data.data
      const data = response.data.data ?? response.data;
      setClasses(data);
    } catch (e) {
      console.error("Error fetching classes:", e);
      setError("Could not load classes");
    } finally {
      setLoadingClasses(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleClassChange = (event) => {
    setClassName(event.target.value);
 
  };


  const handleAddMore = () =>
    setSubjects((prev) => [...prev, { subject: "", teacher: "", marks: "" }]);

  const handleRemove = (index) =>
    setSubjects((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));

  const handleReset = () => setSubjects([{ subject: "", teacher: "", marks: "" }]);
  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };


  const handleSubmit = async () => {
    if (!className) {
      // alert("Please select the class.");
      setSnackbar({
        open: true,
        message: "Please select the class.",
        severity: "error",
      });
      return;
    }
    const clean = subjects
      .map((s) => ({
        subject: String(s.subject || "").trim(),
        teacher: String(s.teacher || "").trim(),
        // marks: s.marks === "" ? null : Number(s.marks),
      }))
      .filter((s) => s.subject && s.teacher );

    if (!clean.length) {
      // alert("Please add at least one complete subject row.");
      setSnackbar({
        open: true,
        message: "Please add at least one complete subject row.",
        severity: "error",
      });
      return;
    }


    const classId = Number(className);


    // You can omit class_id in body if your backend uses only the path param.
    const payload = {
      class_id: classId,
      subjects: clean,
    };

    try {
      setSaving(true);
       const res = await API.put(
      `/class-subjects-update/${classId}`,payload, 
         {
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      // alert(res.data?.message || "Subjects updated successfully.");
      setSnackbar({
        open: true,
        message: res.data?.message || "Subjects updated successfully.",
        severity: "success",
      });

      setTimeout(() => {
        navigate(-1);
      }, 1500); // 1.5s delay so snackbar shows

    } catch (err) {
      console.error("Update failed:", err.response?.data || err.message);
      // alert(err.response?.data?.message || "Failed to update subjects.");
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Failed to update subjects.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

useEffect(() => {
  API.get("/employees/search").then((res) => {
      // adjust depending on backend response
      const teacherList = Array.isArray(res.data) ? res.data : res.data.data;
      setTeachers(teacherList || []);
    })
    .catch((err) => console.error("Failed to fetch teachers:", err));
}, []);


  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? theme.palette.background.default : "#f0f2f5",
        p: 3,
      }}
    >
      <Box
        sx={{
          width: { xs: "100%", sm: 480 },
          borderRadius: "15px",
          overflow: "hidden",
          backgroundColor: isDark ? theme.palette.background.paper : "#fff",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        }}
      >
        {/* Header */}
        <Box sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}>
          <Typography
            variant="h6"
            sx={{ color: "#fff", fontWeight: 600, fontSize: "1.1rem", letterSpacing: "0.5px" }}
          >
            Edit & Assign Subject
          </Typography>
        </Box>

        {/* Form Body */}
        <Box sx={{ p: 3 }}>
          {/* Class */}
                  <FormControl fullWidth sx={{ mb: 3 }}>
                      <InputLabel
                          id="class-label"
                          sx={{
                              fontFamily: "Poppins",
                              top: "-12%",
                              color: isDark ? theme.palette.text.primary : undefined,
                              "&.Mui-focused": {
                                  color: "#6a3fb3",
                              },
                          }}
                      >
                          Class *
                      </InputLabel>
                      <Select
                          labelId="class-label"
                          id="className"
                          name="className"
                          label="Class *"
                          value={className}
                          onChange={handleClassChange}
                          sx={{
                              borderRadius: "30px",
                              fontFamily: "Poppins",
                              height: 40,
                              backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                              "&:hover": { backgroundColor: isDark ? theme.palette.action.hover : "#f4f4ff" },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3", borderWidth: 2 },
                              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
                              "& .MuiInputBase-input": { py: 0.5, color: isDark ? theme.palette.text.primary : undefined },
                          }}
                      >
                          <MenuItem value="">Select</MenuItem>
                          {loadingClasses ? (
                              <MenuItem disabled>
                                  <CircularProgress size={20} />
                                  <Typography sx={{ ml: 1 }}>Loading...</Typography>
                              </MenuItem>
                          ) : (
                              classes.map((c) => (
                                  <MenuItem key={c.id} value={c.id}>
                                      {c.name} {c.section ? `( ${c.section})` : ""}
                                  </MenuItem>
                              ))
                          )}
                      </Select>
                      {error && (
                          <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                              {error}
                          </Typography>
                      )}
                  </FormControl>

          {/* Rows */}
          {subjects.map((row, index) => (
            <Box key={index} sx={{ mb: 3 }}>
            <Box
                       sx={{
                         display: "flex",
                         gap: 2,
                         mb: 3,
                         flexDirection: { xs: "column", sm: "row" },
                       }}>
                <TextField
                  name="subject"
                  label="Subject *"
                  variant="outlined"
                  value={row.subject}
                  onChange={(e) => handleChange(index, e)}
                  fullWidth
                  InputProps={{
                    sx: {
                      borderRadius: "30px",
                      height: 40,
                      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                      "&:hover": { backgroundColor: isDark ? theme.palette.action.hover : "#f4f4ff" },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3", borderWidth: 2 },
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
                      "& .MuiInputBase-input": { py: 0.5, color: isDark ? theme.palette.text.primary : undefined },
                    },
                  }}
                  InputLabelProps={{
                    sx: {
                      fontFamily: "Poppins",
                      top: "-12%",
                      color: isDark ? theme.palette.text.primary : undefined,
                      "&.Mui-focused": { color: "#6a3fb3" },
                    },
                  }}
                />

                <FormControl
                                fullWidth
                                // error={attemptedSubmit && !!clientErrors[`subjects.${index}.teacher`]}
              
                              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <InputLabel
                                       id={`teacher-label-${index}`}
                                       sx={{
                                         fontFamily: "Poppins",
                                         top: "-8%",
                                         color: isDark ? theme.palette.text.primary : undefined,
                                         "&.Mui-focused": { color: "#6a3fb3" },
                                       }}
                 
                                     >
                                       Subject Teacher *
                                     </InputLabel>

                </Box>
                <Select
                  labelId={`teacher-label-${index}`}
                  id={`teacher-${index}`}
                  name="teacher"
                  value={row.teacher}
                  onChange={(e) => handleChange(index, e)}
                  label="Subject Teacher *"
                  sx={{
                borderRadius: "30px",
                fontFamily: "Poppins",
                height: 40,
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "&:hover": { backgroundColor: isDark ? theme.palette.action.hover : "#f4f4ff" },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3", borderWidth: 2 },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
                "& .MuiInputBase-input": { py: 0.5, color: isDark ? theme.palette.text.primary : undefined },
              }}
                >
                              <MenuItem value="">Select</MenuItem>

                              {Array.isArray(teachers) &&
                                  teachers.map((teacher) => (
                                      <MenuItem key={teacher.id} value={teacher.id}>
                                          {teacher.name}
                                      </MenuItem>
                                  ))}

                </Select>
                </FormControl>
              </Box>

              {/* <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel id={`marks-label-${index}`}>MARKS *</InputLabel>
                <Select
                  labelId={`marks-label-${index}`}
                  id={`marks-${index}`}
                  name="marks"
                  value={row.marks === "" ? "" : Number(row.marks)}
                  onChange={(e) => handleChange(index, e)}
                  label="MARKS *"
                  sx={{
                    borderRadius: "30px",
                    fontFamily: "Poppins",
                    height: 40,
                    backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                    "&:hover": { backgroundColor: isDark ? theme.palette.action.hover : "#f4f4ff" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3", borderWidth: 2 },
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
                    "& .MuiInputBase-input": { py: 0.5, color: isDark ? theme.palette.text.primary : undefined },
                  }}
                >
                  <MenuItem value="">Select</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                  <MenuItem value={100}>100</MenuItem>
                </Select>
              </FormControl> */}

              {subjects.length > 1 && (
                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<RemoveIcon />}
                    onClick={() => handleRemove(index)}
                    sx={{ backgroundColor: "#f87171", borderRadius: "10px", textTransform: "none" }}
                  >
                    Remove
                  </Button>
                </Box>
              )}
            </Box>
          ))}

          {/* Add More */}
          <Box sx={{ display: "flex", justifyContent: { xs: "center", sm: "flex-end" }, gap: 1, mb: 3 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddMore}
              sx={{ backgroundColor: "#3b82f6", borderRadius: "10px", textTransform: "none" }}
            >
              Add More
            </Button>
          </Box>

          {/* Reset / Update */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleReset}
              fullWidth
              sx={{ backgroundColor: "#FF8C42", textTransform: "none", borderRadius: "10px", fontWeight: 600 }}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={saving}
              fullWidth
              sx={{ backgroundColor: "#4B7BEC", textTransform: "none", borderRadius: "10px", fontWeight: 600 }}
            >
              {saving ? "Saving..." : "Update"}
            </Button>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "centre" }}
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