import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Button,
  Dialog,
  DialogTitle,
  DialogActions,
  Snackbar,
  Alert,
  useTheme,
} from "@mui/material";
import API from "../api";

function ViewExamConfig() {
  const [examType, setExamType] = useState("");
  const [examName, setExamName] = useState("");
  const [allExamTypes] = useState(["Exam", "Test"]);
  const [allExamNames, setAllExamNames] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [marksAllotments, setMarksAllotments] = useState([]);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, classId: null });
  const [snackbar, setSnackbar] = useState({ open: false, type: "success", msg: "" });

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // Load classes from API + fallback to localStorage
useEffect(() => {
  API.get("/classes")
    .then((res) => {
      setClasses(res.data);

      // Save to localStorage for offline fallback
      localStorage.setItem("classes", JSON.stringify(res.data));
    })
    .catch(() => {
      // fallback to localStorage
      const storedClasses = localStorage.getItem("classes");
      if (storedClasses) {
        setClasses(JSON.parse(storedClasses));
      } else {
        setClasses([]); // fallback to empty if no data stored
      }
    });
}, []);


  // Load marks allotments from API + fallback to localStorage
useEffect(() => {
  API.get("/ExamMarksFilter")
    .then((res) => {
      const parsed = res.data.map(item => {
        let exam_types_parsed = [];
        let exam_names_parsed = [];
        let subjects_with_marks_parsed = [];

        try {
          exam_types_parsed = JSON.parse(item.exam_types?.[0] || "[]");
          exam_names_parsed = JSON.parse(item.exam_names?.[0] || "[]");

          // Parse as-is without flattening
          subjects_with_marks_parsed = JSON.parse(item.subjects_with_marks?.[0] || "[]");

        } catch (e) {
          console.error("Parsing error:", e);
        }

        return {
          ...item,
          exam_types_parsed,
          exam_names_parsed,
          subjects_with_marks_parsed,  // <-- now an array of arrays
        };
      });

      setMarksAllotments(parsed);
    })
    .catch(() => {
      setMarksAllotments([]);
    });
}, []);

  // Populate exam names based on exam type
useEffect(() => {  
  if (examType) {
    const names = marksAllotments
      .flatMap((item) => {
        try {
          const types = JSON.parse(item.exam_types?.[0] || '[]');
          const names = JSON.parse(item.exam_names?.[0] || '[]');
          
          return types
            .map((type, idx) => (type === examType ? names[idx] : null))
            .filter(Boolean);
        } catch (e) {
          console.error('Invalid JSON format in exam_types or exam_names:', e);
          return [];
        }
      });

    setAllExamNames([...new Set(names)]);
  } else {
    setAllExamNames([]);
  }
}, [examType, marksAllotments]);


  const handleClassToggle = (cls) => {
    if (selectedClasses.includes(cls.id)) {
      setSelectedClasses(selectedClasses.filter((c) => c !== cls.id));
    } else {
      setSelectedClasses([...selectedClasses, cls.id]);
    }
  };
  


const getClassAllotment = (clsId) => {
  const match = marksAllotments.find((item) => {
    if (item.class_id !== clsId) return false;

    let examTypes = [];
    let examNames = [];
    let subjects = [];

    try {
      examTypes = JSON.parse(item.exam_types?.[0] || "[]");
      examNames = JSON.parse(item.exam_names?.[0] || "[]");
      subjects = JSON.parse(item.subjects_with_marks?.[0] || "[]"); // 2D array
    } catch (e) {
      console.error("Parsing error:", e);
      return false;
    }

    const index = examTypes.findIndex((type, i) => type === examType && examNames[i] === examName);

    if (index === -1) return false;

    // Return parsed + filtered object
    return true;
  });

  if (!match) return null;

  try {
    const examTypes = JSON.parse(match.exam_types[0]);
    const examNames = JSON.parse(match.exam_names[0]);
    const subjectsList = JSON.parse(match.subjects_with_marks[0]);

    const index = examTypes.findIndex(
      (type, i) => type === examType && examNames[i] === examName
    );

    return {
      ...match,
      subjects_with_marks_parsed: subjectsList[index] || [],
    };
  } catch (e) {
    console.error("Error extracting subject list:", e);
    return null;
  }
};


  // Delete flow
  const confirmDelete = (classId) => {
    setDeleteDialog({ open: true, classId });
  };

  const handleDeleteConfirmed = async () => {
    try {
      // Call API to delete
      await API.delete(`/deleteExamConfig/${deleteDialog.classId}`);
      
      const updated = marksAllotments.filter((a) => a.class_id !== deleteDialog.classId);
      setMarksAllotments(updated);
 
      setSnackbar({ open: true, type: "success", msg: "Marks allotment deleted!" });
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, type: "error", msg: "Failed to delete marks allotment!" });
    } finally {
      setDeleteDialog({ open: false, classId: null });
    }
  };

  const inputStyle = {
    mb: 2,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
      "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
    },
    "& .MuiInputBase-input": {
      fontFamily: "Poppins, sans-serif",
      padding: "10px 14px",
    },
    "& .MuiSelect-select": {
      fontFamily: "Poppins, sans-serif",
      padding: "10px 14px",
    },
    "& .MuiInputLabel-root": {
      fontFamily: "Poppins, sans-serif",
      "&.Mui-focused": { color: "#7b1fa2" },
    },
    "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
  };

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, borderRadius: "16px" }}>
        {/* Exam/Test selectors */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
          <TextField
            select
            label="Exam/Test Type"
            value={examType}
            onChange={(e) => {
              setExamType(e.target.value);
              setExamName("");
              setSelectedClasses([]);
            }}
            sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
            InputLabelProps={{
              sx: { fontFamily: "Poppins, sans-serif", top: "-13%", "&.Mui-focused": { color: "#7b1fa2" } },
            }}
          >
            <MenuItem value="">Select Type</MenuItem>
            {allExamTypes.map((t, idx) => (
              <MenuItem key={idx} value={t}>{t}</MenuItem>
            ))}
          </TextField>

          {examType && (
            <TextField
              select
              label={examType === "Exam" ? "Exam Name" : "Test Name"}
              value={examName}
              onChange={(e) => {
                setExamName(e.target.value);
                setSelectedClasses([]);
              }}
              sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
              InputLabelProps={{
                sx: { fontFamily: "Poppins, sans-serif", top: "-13%", "&.Mui-focused": { color: "#7b1fa2" } },
              }}
            >
              <MenuItem value="">Select Name</MenuItem>
              {allExamNames.map((n, idx) => (
                <MenuItem key={idx} value={n}>{n}</MenuItem>
              ))}
            </TextField>
          )}
        </Box>

        {/* Classes checkboxes */}
        {examType && examName && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
            {[...new Map(classes.map(cls => [cls.name, cls])).values()].map((cls, idx) => (
              <FormControlLabel
                key={idx}
                control={
                  <Checkbox
                    checked={selectedClasses.includes(cls.id)}
                    onChange={() => handleClassToggle(cls)}
                  />
                }
                label={cls.name}
              />
            ))}
          </Box>
        )}


        <hr style={{ border: "none", borderTop: `3px solid ${isDark ? "#666" : "#7b1fa2"}`, margin: "20px 0" }} />

        {/* Tables */}
       {selectedClasses.map((cls) => {
         const allotment = getClassAllotment(cls);

  return (
           <Box key={cls} sx={{ mb: 4 }}>
             <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
               <Typography variant="h6" sx={{ mb: 2 }} color={isDark ? "#666" : "#7b1fa2"}>
               {classes.find(c => c.id === cls)?.name} - Subjects
               </Typography>

               {allotment && (
                 <Button
                   variant="contained"
                   size="small"
                   sx={{
                     bgcolor: "#ef4444",
                     textTransform: "none",
                     borderRadius: "25px",
                     px: 2,
                     fontFamily: "Poppins",
                     "&:hover": { bgcolor: "#dc2626" }
                   }}
                   onClick={() => confirmDelete(allotment.class_id)}
                 >
                   Delete
                 </Button>
               )}
             </Box>

             {!allotment ? (
               <Alert severity="warning" sx={{ borderRadius: 2 }}>
                 No data found for {classes.find(c => c.id === cls)?.name} - Subjects with selected Exam Type and Name.
               </Alert>
             ) : (
               <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 3, overflowX: "auto", width: "100%" }}>
                  <Table sx={{
                           minWidth: 900,
                           "& thead th": {
                              backgroundColor: isDark ? "#2c2f3e" : "#B197FC",
                             fontWeight: "bold",
                             padding: "6px 10px",
                           },
                           "& tbody td": {
                             padding: "10px 10px",
                             backgroundColor: isDark ? "#1d1d20ff" : "",
                             fontSize: "0.85rem",
                           },
                         }}>
                   <TableHead>
                     <TableRow>
                       {["Subject", "Total Marks", "Passing Marks"].map((head, i) => (
                         <TableCell key={i}>
                           <Typography fontWeight={550} color={isDark ? "white" : "black"} fontSize={14}>
                             {head}
                           </Typography>
                         </TableCell>
                       ))}
                     </TableRow>
                   </TableHead>
                   <TableBody>
                     {(allotment.subjects_with_marks_parsed || []).map((sub, idx) => (
                       <TableRow key={idx} hover>
                         <TableCell>{sub.subject_id}</TableCell>
                         <TableCell>{sub.max || sub.final}</TableCell>
                         <TableCell>{sub.min || sub.passing}</TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                 </Table>
               </TableContainer>
             )}
           </Box>
         );
       })}

      </Paper>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.type}>{snackbar.msg}</Alert>
      </Snackbar>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, classId: null })}>
        <DialogTitle>Delete this class allotment?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, classId: null })}>Cancel</Button>
          <Button onClick={handleDeleteConfirmed} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ViewExamConfig;
