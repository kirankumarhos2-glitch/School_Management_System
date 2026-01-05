import React, { useEffect, useMemo, useState } from "react";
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
  CircularProgress,
  Alert,
  Tooltip,
  IconButton,

} from "@mui/material";
import Snackbar from "@mui/material/Snackbar";


import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import RefreshIcon from "@mui/icons-material/Refresh";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
// import axios from "axios";


export default function AddAssignSubjectForm() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // ---------- State ----------
  const [classId, setClassId] = useState("");
  const [subjects, setSubjects] = useState([{ subject: "", teacher: "", marks: "" }]);

  const [submitMsg, setSubmitMsg] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [serverErrors, setServerErrors] = useState({});

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success"); // success | error | warning | info


  // ---------- Load dropdown data ----------
  const fetchClasses = async () => {
    setLoadingClasses(true);
    try {
      // const res = await api.get(API.CLASSES);
      const res = await API.get("/classes-list");
      setClasses(Array.isArray(res.data) ? res.data : (res.data?.data || []));
    } catch (e) {
      console.error("Load classes error:", e?.response?.data || e.message);
    } finally {
      setLoadingClasses(false);
    }
  };

const fetchTeachers = async () => {
  setLoadingTeachers(true);
  try {
    const res = await API.get("/employees/search");
    const raw = Array.isArray(res.data) ? res.data : res.data?.data || [];
    const teachersWithId = raw
      .filter((t) => t?.id && t?.name) // Ensure both id and name exist
      .map((t) => ({ id: t.id, name: t.name }));
    setTeachers(teachersWithId);
  } catch (e) {
    console.error("Load teachers error:", e?.response?.data || e.message);
  } finally {
    setLoadingTeachers(false);
  }
};


  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  // ---------- Load existing subjects when class changes ----------
  const parallelToRows = (names = [], marks = [], teachersArr = []) => {
    const max = Math.max(names.length, marks.length, teachersArr.length);
    const rows = [];
    for (let i = 0; i < max; i++) {
      rows.push({
        subject: names[i] ?? "",
        marks: Number.isFinite(Number(marks[i])) ? Number(marks[i]) : "",
        teacher: teachersArr[i] ?? "",
      });
    }
    return rows.length ? rows : [{ subject: "", teacher: "", marks: "" }];
  };

 
  const handleClassChange = async (e) => {
    const id = e.target.value;
    setClassId(id);
    // await loadExistingForClass(id);
  };

  // ---------- Row handlers ----------
  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...subjects];
    updated[index][name] = name === "marks" ? (value === "" ? "" : Number(value)) : value;
    setSubjects(updated);
  };

  const handleAddMore = () => {
    setSubjects([...subjects, { subject: "", teacher: "", marks: "" }]);
  };

  const handleRemove = (index) => {
    if (subjects.length > 1) {
      const updated = [...subjects];
      updated.splice(index, 1);
      setSubjects(updated);
    }
  };

  const handleReset = () => {
    setClassId("");
    setSubjects([{ subject: "", teacher: "", marks: "" }]);
    setServerErrors({});
    setSubmitMsg("");
    setSubmitError("");
  };

  // ---------- Validation ----------
  const clientErrors = useMemo(() => {
    const errs = {};
    if (!classId) errs.class_id = "Select a class.";
    subjects.forEach((row, i) => {
      if (!row.subject) errs[`subjects.${i}.subject`] = "Subject is required.";
      if (!row.teacher) errs[`subjects.${i}.teacher`] = "Teacher is required.";
      // if (!row.marks) errs[`subjects.${i}.marks`] = "Marks is required.";
    });
    return errs;
  }, [classId, subjects]);

  // ---------- Submit (POST upsert whole set) ----------
  const handleSubmit = async () => {
    setSubmitMsg("");
    setAttemptedSubmit(true);
    setSubmitError("");
    setServerErrors({});

    if (Object.keys(clientErrors).length) {
      setSubmitError("Please fix the highlighted fields.");
      return;
    }

    const cleanSubjects = subjects
      .map((s) => ({
        subject: String(s.subject || "").trim(),
        teacher: String(s.teacher || "").trim(),
        // marks: s.marks === "" ? null : Number(s.marks),
      }))
      .filter((s) => s.subject && s.teacher);

    if (!cleanSubjects.length) {
      setSubmitError("Please add at least one complete subject row.");
      return;
    }
    try {
      setSubmitting(true);

      const res = await API.post( "/class-subjects-insert",
        {
          class_id: Number(classId),
          subjects: cleanSubjects,
        }
      );

      setSnackbarMsg(res?.data?.message || "Subjects saved successfully.");
      setSnackbarSeverity("success");
      
      setSnackbarOpen(true);
      handleReset();


      // await loadExistingForClass(classId);

    } catch (err) {
      setSnackbarMsg(err?.response?.data?.message || "Error saving subjects.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);

    } finally {
      setSubmitting(false);
    }

  };

  // ---------- UI ----------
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
          width: { xs: "100%", md: 480 },
          borderRadius: "15px",
          overflow: "hidden",
          backgroundColor: isDark ? theme.palette.background.paper : "#fff",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        }}
      >

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity={snackbarSeverity}
            sx={{ width: "100%" }}
          >
            {snackbarMsg}
          </Alert>
        </Snackbar>

        {/* Header */}
        <Box sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}>
          <Typography
            variant="h6"
            sx={{ color: "#fff", fontWeight: 600, fontSize: "1.1rem", letterSpacing: "0.5px" }}
          >
            Add & Assign Subject
          </Typography>
        </Box>

        {/* Body */}
        <Box sx={{ p: 3 }}>


          {/* Class dropdown */}
          <FormControl fullWidth sx={{ mb: 3 }}
            error={attemptedSubmit && !!clientErrors.class_id}
          >
            <InputLabel
              id="class-label"
              sx={{
                fontFamily: "Poppins",
                top: "-10%",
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
              id="class_id"
              name="class_id"
              label="Class *"
              value={classId}
              onChange={handleClassChange}
              sx={{
                borderRadius: "30px",
                fontFamily: "Poppins",
                height: 45,
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "&:hover": { backgroundColor: isDark ? theme.palette.action.hover : "#f4f4ff" },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3", borderWidth: 2 },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
                "& .MuiInputBase-input": { py: 0.5, color: isDark ? theme.palette.text.primary : undefined },
              }}
            >
              <MenuItem value="">Select</MenuItem>
{[...classes]
  .sort((a, b) => Number(a.name) - Number(b.name)) // ✅ sort numerically
  .map((c) => (
    <MenuItem key={c.id} value={c.id}>
      {c.name.toLowerCase().startsWith("class")
        ? c.name
        : `Class ${c.name}${c.section ? ` (${c.section})` : ""}`}
    </MenuItem>
  ))}

            </Select>
            {attemptedSubmit && clientErrors.class_id && (
              <Typography variant="caption" color="error" sx={{ fontFamily: "Poppins" }}>
                {clientErrors.class_id}
              </Typography>
            )}

          </FormControl>

          {/* Subject rows */}
          {subjects.map((row, index) => (
            <Box key={index} >
              {/* Subject / Teacher */}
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
                  error={attemptedSubmit && !!clientErrors[`subjects.${index}.subject`]}
                  helperText={attemptedSubmit ? clientErrors[`subjects.${index}.subject`] : ""}
                  InputProps={{
                    sx: {
                      borderRadius: "30px",
                      height: 45,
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
                      top: "-10%",
                      color: isDark ? theme.palette.text.primary : undefined,
                      "&.Mui-focused": { color: "#6a3fb3" },
                    },
                  }}
                />

                {/* Teacher dropdown */}
                <FormControl
                  fullWidth
                  error={attemptedSubmit && !!clientErrors[`subjects.${index}.teacher`]}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <InputLabel
                      id={`teacher-label-${index}`}
                      sx={{
                        fontFamily: "Poppins",
                        top: "-10%",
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
                    value={row.teacher}        // this should be the teacher ID
                    onChange={(e) => handleChange(index, e)}
                    label="Subject Teacher *"
                    sx={{
                      borderRadius: "30px",
                      fontFamily: "Poppins",
                      height: 45,
                      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                      "&:hover": { backgroundColor: isDark ? theme.palette.action.hover : "#f4f4ff" },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3", borderWidth: 2 },
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#6a3fb3" },
                      "& .MuiInputBase-input": { py: 0.5, color: isDark ? theme.palette.text.primary : undefined },
                    }}
                  >
                    <MenuItem value="">
                      <em>Select</em>
                    </MenuItem>
                    {teachers.map((teacherObj) => (
                      <MenuItem key={teacherObj.id} value={teacherObj.id}>
                        {teacherObj.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {attemptedSubmit && clientErrors[`subjects.${index}.teacher`] && (
                    <Typography variant="caption" color="error" sx={{ fontFamily: "Poppins" }}>
                      {clientErrors[`subjects.${index}.teacher`]}
                    </Typography>
                  )}
                </FormControl>

              </Box>

              {/* Marks */}
              {/* <FormControl
                fullWidth
                sx={{ mb: 1 }}
                error={attemptedSubmit && !!clientErrors[`subjects.${index}.marks`]}

              >
                <InputLabel
                  id={`marks-label-${index}`}
                  sx={{
                    fontFamily: "Poppins",
                    top: "-10%",
                    color: isDark ? theme.palette.text.primary : undefined,
                    "&.Mui-focused": { color: "#6a3fb3" },
                  }}
                >
                  MARKS *
                </InputLabel>
                <Select
                  labelId={`marks-label-${index}`}
                  id={`marks-${index}`}
                  name="marks"
                  value={row.marks}
                  onChange={(e) => handleChange(index, e)}
                  label="MARKS *"
                  sx={{
                    borderRadius: "30px",
                    fontFamily: "Poppins",
                    height: 45,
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
                {attemptedSubmit && clientErrors[`subjects.${index}.marks`] && (
                  <Typography variant="caption" color="error" sx={{ fontFamily: "Poppins" }}>
                    {clientErrors[`subjects.${index}.marks`]}
                  </Typography>
                )}

              </FormControl> */}

              {/* Remove button */}
              {subjects.length > 1 && (
                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<RemoveIcon />}
                    onClick={() => handleRemove(index)}
                    sx={{
                      backgroundColor: "#f87171",
                      borderRadius: "10px",
                      textTransform: "none",
                      fontFamily: "Poppins",
                      "&:hover": { backgroundColor: "#ef4444" },
                      mb: 3
                    }}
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
              sx={{
                backgroundColor: "#3b82f6",
                borderRadius: "10px",
                textTransform: "none",
                fontFamily: "Poppins",
                "&:hover": { backgroundColor: "#2563eb" },
              }}
            >
              Add More
            </Button>
          </Box>

          {/* Reset / Save */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleReset}
              fullWidth
              sx={{
                backgroundColor: "#FF8C42",
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 600,
                fontFamily: "Poppins",
                "&:hover": { backgroundColor: "#e67e22" },
              }}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={submitting}
              fullWidth
              sx={{
                backgroundColor: "#4B7BEC",
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 600,
                fontFamily: "Poppins",
                "&:hover": { backgroundColor: "#3867d6" },
              }}
            >
              {submitting ? "Saving..." : "Save"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}