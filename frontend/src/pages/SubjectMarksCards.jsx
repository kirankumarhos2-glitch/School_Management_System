import React, { useEffect, useMemo, useState } from "react";
import API from "../api";
import {
  Box, Button, Typography, Paper, Grid, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Alert, IconButton, Tooltip, useTheme,
  Snackbar
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";


function parallelToRows(names = [], marks = [], teachers = []) {
  const max = Math.max(names.length, teachers.length);
  const rows = [];
  for (let i = 0; i < max; i++) {
    rows.push({
      subject: names[i] ?? "",
      teacher: teachers[i] ?? "",
 
    });
  }
  return rows;
}
// const sumMarks = (rows) =>
//   rows.reduce((a, r) => a + (Number.isFinite(r.marks) ? Number(r.marks) : 0), 0);

export default function SubjectCards() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [records, setRecords] = useState([]); // [{class_id, rows, created_at, updated_at}]
  const [loading, setLoading] = useState(false);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [error, setError] = useState("");
     const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success", // "success" | "error"
  });

  // delete dialog
  const [openDelete, setOpenDelete] = useState(false);
  const [deletingClassId, setDeletingClassId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const classMap = useMemo(() => {
    const m = new Map();
    for (const c of classes) m.set(c.id, { name: c.name, section: c.section });
    return m;
  }, [classes]);

  const fetchClasses = async () => {
    setLoadingClasses(true);
    try {
      // const r = await api.get(API.CLASSES);
      const res = await API.get("/classes");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setClasses(list);
    } catch (e) {
      // optional; safe to ignore if you don't need names
    } finally {
      setLoadingClasses(false);
    }
  };

 // 1. Get Role
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = Number(userData.role); // 0=Admin, 2=Teacher

  const fetchAllSubjectSets = async () => {
    setLoading(true);
    setError("");
    try {
      let all = [];

      if (userRole === 2) {
        // ✅ TEACHER MODE
        const res = await API.post("/teacher-my-subjects", { teacher_id: userData.id });
        const data = res.data.data || []; 

        for (const item of data) {
            all.push({
                class_id: item.class_id,
                class_name: item.school_class?.name || "Unknown",
                // Backend already filtered these arrays for us
                rows: item.subject_names.map((sub, i) => ({
                    subject: sub,
                    teacher_id: item.subject_teachers[i],
                    teacher_name: item.teacher_names[i]
                })),
                created_at: item.created_at,
                updated_at: item.updated_at,
            });
        }

      } else {
        // ✅ ADMIN MODE (Existing)
        let url = "/class-subjects-list";
        // ... your existing admin pagination loop logic ...
        // (Keep your existing code here)
        const res = await API.get(url);
        const payload = res.data;
        const pageData = payload?.data || [];
        
        for (const item of pageData) {
             all.push({
                class_id: item.class_id,
                class_name: item.school_class?.name || "Unknown",
                rows: item.subject_names.map((sub, i) => ({
                    subject: sub,
                    teacher_id: Number(item.subject_teachers[i]), 
                    teacher_name: item.teacher_names[i],       
                })),
                created_at: item.created_at,
                updated_at: item.updated_at,
             });
        }
      }
      setRecords(all);
    } catch (e) {
      console.error("List error:", e);
      setError("Failed to load subjects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();       // optional (for class names)
    fetchAllSubjectSets();
  }, []);

  /** ⤴️ Navigate to edit with STATE (no id in URL usage) */
  const goToEdit = (rec) => {
    const meta = classMap.get(rec.class_id) || {};
    // pass classNum as the id the form uses in its "Class" Select
    navigate("/EditSubject", {
      state: {
        classNum: String(rec.class_id),
        subjects: rec.rows.map((r) => ({
          subject: r.subject ?? "",
          teacher: r.teacher_id?? "",
          
        })),
        classNameLabel: meta?.name || `Class ${rec.class_name}`, // optional label
      },
    });
  };

     const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };
  // delete handlers
  const openDeleteDialog = (class_id) => {
    setDeletingClassId(class_id);
    setOpenDelete(true);
  };
  const closeDeleteDialog = () => {
    setDeletingClassId(null);
    setOpenDelete(false);
  };
  const confirmDelete = async () => {
    if (!deletingClassId) return;
    setDeleting(true);
    try {
      // await api.delete(API.CLASS_SUBJECTS_DELETE(deletingClassId));
      await API.delete(`/class-subjects-delete/${deletingClassId}`);
      await fetchAllSubjectSets();
      closeDeleteDialog();
               setSnackbar({
      open: true,
      message: "Subject Deleted Successfully!",
      severity: "success",
    });
    } catch (e) {
      console.error("Delete error:", e?.response?.data || e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box
      sx={{
        p: 4,
        bgcolor: isDark ? "#121212" : "#f0f1ff",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
        display: "flex",
        justifyContent: "center",
        color: isDark ? "#ddd" : "#484848",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 1200 }}>
        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3, gap: 2  }}>
          {/* <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Class Subjects
          </Typography> */}
         
            <Tooltip title="Reload all">
              <IconButton onClick={fetchAllSubjectSets} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
              {userRole !== 2 && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/AddAssignSubjectForm")}
             sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Add New
            </Button>
              )}
     
        </Box>

        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}

        <Box
          sx={{
            bgcolor: isDark ? "#1e1e2f" : "rgba(255,255,255,0.7)",
            borderRadius: 4,
            p: 3,
          }}
        >
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3} justifyContent="center">
              {/* {records.map((rec) => { */}
              {[...records]
  .sort((a, b) => {
    const nameA = a.class_name.replace(/\D/g, ""); // extract numeric part
    const nameB = b.class_name.replace(/\D/g, "");
    return Number(nameA) - Number(nameB);
  })
  .map((rec) => {

                const meta = classMap.get(rec.class_id) || {};
                // const titleClass = meta?.name ? meta.name : `${rec.class_name}`;
                const titleClass = meta?.name
  ? (meta.name.toLowerCase().startsWith("class") ? meta.name : `Class ${meta.name}`)
  : (rec.class_name.toLowerCase().startsWith("class") ? rec.class_name : `Class ${rec.class_name}`);

                const totalSubjects = rec.rows.length;
                // const totalMarks = sumMarks(rec.rows);

                return (
                  <Grid item xs={12} sm={6} md={3} key={rec.class_id} sx={{ display: "flex", justifyContent: "center" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        borderRadius: 3,
                        p: 3,
                        bgcolor: isDark ? "#29294d" : "white",
                        border: isDark ? "1px solid #444466" : "1px solid #d6d7ff",
                        minHeight: 360,
                        maxWidth: 260,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        width: "100%",
                      }}
                    >
                      <Box sx={{ textAlign: "center" }}>
                        <Typography sx={{ fontWeight: 700, color: isDark ? "#fbc02d" : "#2a44cc", fontSize: 18 }}>
                          {titleClass}
                        </Typography>
                      </Box>

                      <Box sx={{ fontSize: 12, display: "flex", justifyContent: "center", gap: 2, my: 1 }}>
                        <Typography>Subjects: <b>{totalSubjects}</b></Typography>
                        {/* <Typography>Total Marks: <b>{totalMarks}</b></Typography> */}
                      </Box>

                      <Box
                        sx={{
                          borderRadius: 4, border: isDark ? "1px solid #444466" : "1px solid #d6d7ff",
                          bgcolor: isDark ? "#29294d" : "#f6f6ff", p: 2, flexGrow: 1,
                          display: "flex", flexDirection: "column", gap: .6, overflow: "auto",
                        }}
                      >
                        {rec.rows.map((r, idx) => (
                          <Box key={`${rec.class_id}-${idx}`} sx={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 1.5 }}>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{r.subject}</span>
                            <span style={{ fontSize: 13, fontWeight: 600  }}>{r.teacher_name}</span>
                            {/* <span style={{ fontSize: 12, fontWeight: 700 }}>{r.marks}</span> */}
                          </Box>
                        ))}
                      </Box>

                      <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 2 }}>
                          {userRole !== 2 && (
                        <Button
                          variant="contained"
                          startIcon={<EditIcon />}
                          onClick={() => goToEdit(rec)}
                          sx={{ bgcolor: "#3b82f6", textTransform: "none", fontSize: 12, fontWeight: 600 }}
                        >
                          Edit
                        </Button>
                          )}
                            {userRole !== 2 && (
                        <Button
                          variant="contained"
                          startIcon={<DeleteIcon />}
                          onClick={() => openDeleteDialog(rec.class_id)}
                          sx={{ bgcolor: "#ff4d4d", textTransform: "none", fontSize: 12, fontWeight: 600 }}
                        >
                          Delete
                        </Button>
                            )}
                      </Stack>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </Box>

      {/* Delete dialog */}
      <Dialog open={openDelete} onClose={closeDeleteDialog}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Delete the subject set for class ID <b>{deletingClassId}</b>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDelete}
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

<Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
         anchorOrigin={{ vertical: "top", horizontal: "center" }}
          // sx={{ mt: 20 }}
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
