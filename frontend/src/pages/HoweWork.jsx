
import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Box,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import UploadFile from "@mui/icons-material/UploadFile";
import { Switch } from "@mui/material";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import DOMPurify from "dompurify";

// const API_BASE = "http://localhost:8000/api"; 


const HomeworkManagementPage = () => {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";

  const [classList, setClassList] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [sectionMap, setSectionMap] = useState({});
  const [classSectionMap, setClassSectionMap] = useState({});
  const [subjectList, setSubjectList] = useState([]);
  const [homeworkList, setHomeworkList] = useState([]);
  const [studentEvaluations, setStudentEvaluations] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({ class: "", section: "", subject: "" });
  const [tabValue, setTabValue] = useState("upcoming");
  const [openModal, setOpenModal] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [editingHomework, setEditingHomework] = useState(null);

  const [newHomework, setNewHomework] = useState({
    class_name: "",
    section: "",
    subject: "",
    homework_date: "",
    submission_date: "",
    evaluation_date: "",
    description: "",
    attachment: null,
    max_marks: "",
    created_by: "Admin",
    status: "upcoming",
  });
  const [loadingEvaluations, setLoadingEvaluations] = useState(false);


  useEffect(() => {
    const fetchClassesAndSections = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/admin/attendance/classes-list`);

        // handle different shapes: array or { data: [...] }
        const rows = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

        // build unique classes
        const uniqueClasses = [
          ...new Map(rows.map((item) => [item.name, item])).values(),
        ];
        setClassList(uniqueClasses);

        // build class-section mapping
        const map = {};
        rows.forEach((item) => {
          if (!map[item.name]) map[item.name] = [];
          if (item.section)
            map[item.name].push({
              id: item.section_id || item.section, // fallback
              name: item.section,
            });
        });
        setClassSectionMap(map);
      } catch (err) {
        console.error("Error fetching classes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchClassesAndSections();
  }, []);

  // ✅ 2. When class changes, populate sections + fetch subjects
  useEffect(() => {
    if (!filters.class) return;

    // Update section list from map
    setSectionList(classSectionMap[filters.class] || []);

    // Fetch subjects for the selected class
    const fetchSubjects = async () => {
      try {
        const res = await API.get(`/timetable/subjects`,
          {
            params: { class_name: filters.class } // ✅ correct way to send query param
          }
        );

        const subjects =
          res.data.subjects || res.data.data || res.data || [];

        setSubjectList(
          Array.isArray(subjects)
            ? subjects.map((s) => ({
              id: s.id || s._id || s.name,
              name: s.name || s.subject_name || s,
            }))
            : []
        );
      } catch (err) {
        console.error("Error fetching subjects:", err);
      }
    };

    fetchSubjects();
  }, [filters.class, classSectionMap]);


  const fetchHomeworkList = async () => {
    try {
      setLoading(true);

      const className = filters.class || "all";
      const section = filters.section || "all";
      const subject = filters.subject || "all";

      const res = await API.get(`/homework-list/${className}/${section}/${subject}`
      );

      const data = Array.isArray(res.data)
        ? res.data
        : res.data
          ? [res.data]
          : [];

      // 🔥 Flatten JSON array fields into separate rows
      const flattened = data.flatMap((hw) =>
        (hw.homeworkdate || []).map((_, i) => ({
          id: `${hw.id}-${i}`,
          homework_id: hw.id,
          class: hw.class,
          section: hw.section,
          subject: hw.subject,
          homeworkdate: hw.homeworkdate?.[i] || "",
          submissiondate: hw.submissiondate?.[i] || "",
          maxmarks: hw.maxmarks?.[i] || "",
          description: hw.description?.[i] || "",
          // file: hw.file?.[i] || null,
          file:
            Array.isArray(hw.file) && hw.file[i]
              ? [hw.file[i]] // make sure it's an array for consistent rendering
              : hw.file.filter(Boolean).length > 0
                ? [hw.file[0]] // fallback to first valid file if null
                : [],
        }))
      );

      setHomeworkList(flattened);
    } catch (err) {
      console.error("Error fetching homework:", err);
      setHomeworkList([]);
    } finally {
      setLoading(false);
    }
  };




  useEffect(() => {
    fetchHomeworkList();
  }, []);

  const handleFilterChange = (e) => setFilters((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSearch = () => fetchHomeworkList();

  const handleAddHomework = () => {
    setEditingHomework(null);
    setNewHomework({
      class_name: "",
      section: "",
      subject: "",
      homework_date: "",
      submission_date: "",
      evaluation_date: "",
      description: "",
      attachment: null,
      max_marks: "",
      created_by: "Admin",
      status: "upcoming",
    });
    setOpenModal(true);
  };

  // File input handler
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setNewHomework({ ...newHomework, attachment: file }); // ✅ keep "attachment"
  };

  // Save handler
  if (newHomework.attachment instanceof File) {
    formData.append("file", newHomework.attachment); // ✅ match backend "file"
  }


  const handleSaveHomework = async () => {
    // Basic validation
    if (
      !newHomework.class_name ||
      !newHomework.section ||
      !newHomework.subject ||
      !newHomework.homework_date ||
      !newHomework.submission_date
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const formData = new FormData();

    // Map frontend → backend field names
    formData.append("class", newHomework.class_name);
    formData.append("section", newHomework.section);
    formData.append("subject", newHomework.subject);
    formData.append("homeworkdate", newHomework.homework_date);
    formData.append("submissiondate", newHomework.submission_date);
    formData.append("maxmarks", newHomework.max_marks || 0);
    formData.append("description", newHomework.description || "");

    // Attach file if exists
    if (newHomework.attachments && newHomework.attachments.length > 0) {
      newHomework.attachments.forEach((file) => {
        if (file instanceof File) {
          formData.append("file[]", file);
        }
      });
    }




    try {
      if (editingHomework) {
        // ✅ Make sure to include index param
        await API.post(`/homework-edit/${editingHomework.id}/0?_method=PUT`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      } else {
        // ✅ Create new homework
        await API.post(`/homework-store`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setOpenModal(false);
      fetchHomeworkList();
    } catch (err) {
      console.error("Error saving homework:", err);
      alert(err.response?.data?.message || "Error saving homework");
    }
  };

  const handleEdit = (hw) => {
    setEditingHomework(hw);
    setNewHomework({
      class_name: hw.class || "",
      section: hw.section || "",
      subject: hw.subject || "",
      homework_date: hw.homeworkdate || "",
      submission_date: hw.submissiondate || "",
      evaluation_date: hw.evaluation_date || "",
      description: hw.description || "",
      attachment: null, // don’t prefill file
      max_marks: hw.maxmarks || "",
      created_by: hw.created_by || "Admin",
      status: hw.status || "upcoming",
    });
    setOpenModal(true);
  };


  const handleDelete = async (id, index) => {
    if (!window.confirm("Are you sure you want to delete this homework entry?")) return;

    try {
      await API.delete(`/homework-delete/${id}/${index}`);
      fetchHomeworkList(); // Refresh the list after delete
    } catch (err) {
      console.error("Error deleting homework:", err);
      alert(err.response?.data?.message || "Failed to delete homework entry");
    }
  };

  // const handleView = async (hw) => {
  //   setSelectedHomework(hw);
  //   setStudentEvaluations([]); // clear before loading
  //   setOpenViewModal(true);
  //   setLoading(true);

  //   try {
  //     const res = await axios.get(`${API_BASE}/homework/evaluations-students-list`, {
  //       params: {
  //         class: hw.class,
  //         section: hw.section,
  //       },
  //     });

  //     const { students } = res.data;

  //     const studentEvaluations = students.map((s) => ({
  //       id: s.id,
  //       name: s.full_name,
  //       email: s.email,
  //       marks: "",
  //       message: "Not evaluated",
  //       completed: false,
  //     }));

  //     setStudentEvaluations(studentEvaluations);
  //   } catch (err) {
  //     console.error("Error fetching students:", err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

const handleView = async (hw) => {
  setSelectedHomework(hw);
  setStudentEvaluations([]);
  setOpenViewModal(true);
  setLoading(true);

  try {
    // Extract clean numeric ID and entry index
    const [rawId, rawIndex] = String(hw.id).split('-');
    const cleanHomeworkId = Number(rawId);
    const entryIndex = Number(hw.entry_index ?? rawIndex ?? 0);

    const res = await API.get(`/homework/evaluations/merged-students`, {
      params: {
        homework_id: cleanHomeworkId,   // ✅ integer only
        entry_index: entryIndex,        // ✅ separate field
        class: hw.class,
        section: hw.section,
      },
    });

    const { students } = res.data;

    const mapped = students.map((s) => ({
      student_id: s.student_id,
      name: s.full_name,
      email: s.email,
      marks: s.evaluation?.marks ?? "",
      remarks: s.evaluation?.remarks ?? "",
      status: Number(s.evaluation?.status ?? 0),
      completed: Number(s.evaluation?.status) === 1,
      evaluated_at: s.evaluation?.evaluated_at ?? null,
    }));

    setStudentEvaluations(mapped);
  } catch (err) {
    console.error("❌ Error loading merged evaluation/student list:", err);
    setStudentEvaluations([]);
  } finally {
    setLoading(false);
  }
};


  

const handleSaveEvaluation = async () => {
  try {
    if (!selectedHomework) {
      alert("No homework selected!");
      return;
    }

    // Clean numeric ID and entry index
    const [rawId, rawIndex] = String(selectedHomework.id || selectedHomework.homework_id).split('-');
    const cleanHomeworkId = Number(rawId);
    const entryIndex = Number(selectedHomework.entry_index ?? rawIndex ?? 0);

    if (!cleanHomeworkId || isNaN(cleanHomeworkId)) {
      alert("Invalid homework ID — cannot save evaluation.");
      console.log("Invalid homework_id in payload:", selectedHomework);
      return;
    }

    const payload = {
      homework_id: cleanHomeworkId,        // ✅ FIXED
      entry_index: entryIndex,             // ✅ FIXED
      evaluations: studentEvaluations.map(ev => ({
        student_id: ev.student_id || ev.id,
        status: ev.status ?? '',
        marks: ev.marks ? Number(ev.marks) : null,
        remarks: ev.remarks ?? '',         // ✅ added remarks
      })),
    };

    console.log("📦 Final payload for saving:", payload);

    console.log("📦 Final payload for saving:", JSON.stringify(payload, null, 2));


    await API.post(`/homework/evaluations/store`, payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    alert("✅ Evaluations saved successfully!");
    setOpenViewModal(false);
    fetchHomeworkList();
  } catch (err) {
    console.error("❌ Error saving evaluation:", err);
    alert(err.response?.data?.message || "Failed to save evaluation");
  }
};




const fetchExistingEvaluations = async (homeworkId) => {
  try {
    const res = await API.get(`/homework/${homeworkId}/evaluations`);
    const data = res.data || [];

    // Map response data into studentEvaluations format
    const mapped = data.map((ev) => ({
      student_id: ev.student_id,
      name: ev.student_name || ev.name,
      marks: ev.marks ?? "",
      remarks: ev.remarks ?? "",
      status: Number(ev.status ?? 0),
      completed: ev.status === 1,
      message: ev.remarks ?? "",
    }));

    setStudentEvaluations(mapped);
  } catch (err) {
    console.error("Error fetching evaluations:", err);
    setStudentEvaluations([]);
  }
};



  const gradientButtonStyle = {
    backgroundColor: "#4B7BEC",
    color: "#fff",
    fontWeight: "bold",
    borderRadius: "10px",
    px: 3,
    "&:hover": { backgroundColor: "#3a69d1" },
  };

  const outlinedSelectStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      backgroundColor: darkMode ? "#1E1E1E" : "#fff",
      "& fieldset": { borderColor: darkMode ? "#555" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
    },
  };


  return (
    <Box sx={{ p: 2, minHeight: "100vh", bgcolor: darkMode ? "#0d0d0d" : "#fafafa" }}>
      {/* Filter Card */}
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Box sx={{display:"flex",justifyContent:"space-between",mb:1}}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            Select Criteria
          </Typography>
          <Button variant="contained" color="secondary"  sx={{
              backgroundColor: "#162c99",
              "&:hover": { backgroundColor: "#3a69d1" },
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
            }} onClick={handleAddHomework}>
            + Add
          </Button>
        </Box>
        <Grid container spacing={2}>
          {/* Class */}
          <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
            <FormControl fullWidth size="small" sx={outlinedSelectStyle}>
              <InputLabel>Class *</InputLabel>
              <Select
                name="class"
                value={filters.class}
                onChange={handleFilterChange}
                label="Class *"
              >
                {classList.map((cls) => (
                  <MenuItem key={cls.id || cls.name} value={cls.name}>
                    {cls.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Section */}
          <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
            <FormControl fullWidth size="small" sx={outlinedSelectStyle}>
              <InputLabel>Section</InputLabel>
              <Select
                name="section"
                value={filters.section}
                onChange={handleFilterChange}
                label="Section"
              >
                {sectionList.map((sec) => (
                  <MenuItem key={sec.id || sec.name} value={sec.name}>
                    {sec.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Subject */}
          <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
            <FormControl fullWidth size="small" sx={outlinedSelectStyle}>
              <InputLabel>Subject</InputLabel>
              <Select
                name="subject"
                value={filters.subject}
                onChange={handleFilterChange}
                label="Subject"
              >
                {subjectList.map((sub) => (
                  <MenuItem key={sub.id || sub.name} value={sub.name}>
                    {sub.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} display="flex" justifyContent="flex-end" gap={2}>
            <Button variant="contained"  sx={{
              backgroundColor: "#162c99",
              "&:hover": { backgroundColor: "#3a69d1" },
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
            }} onClick={handleSearch}>
              🔍 Search
            </Button>

          </Grid>
        </Grid>
      </Paper>

      {/* Homework Table */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Homework List
        </Typography>

        {loading ? (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Tabs
              value={tabValue}
              onChange={(e, v) => setTabValue(v)}
              textColor="secondary"
              indicatorColor="secondary"
              sx={{ mb: 2 }}
            >
              <Tab label="Upcoming Homework" value="upcoming" />
              <Tab label="Closed Homework" value="closed" />
            </Tabs>

            <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                  <TableRow>
                    {[
                      "Class",
                      "Section",
                      "Subject",
                      "Homework Date",
                      "Submission Date",
                      "Max Marks",
                      "Action",
                    ].map((col) => (
                      <TableCell key={col} sx={{ fontWeight: 600 }}>
                        {col}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {Array.isArray(homeworkList) && homeworkList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No Records Found
                      </TableCell>
                    </TableRow>
                  ) : (
                    homeworkList.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.class}</TableCell>
                        <TableCell>{row.section}</TableCell>
                        <TableCell>{row.subject}</TableCell>
                        <TableCell>{row.homeworkdate}</TableCell>
                        <TableCell>{row.submissiondate}</TableCell>
                        <TableCell>{row.maxmarks}</TableCell>
                        <TableCell>
                          <IconButton color="info" onClick={() => handleView(row)}>
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton color="primary" onClick={() => handleEdit(row)}>
                            <EditIcon />
                          </IconButton>
                          <IconButton color="error" onClick={() => handleDelete(row.id, row.index)}>
                            <DeleteIcon />
                          </IconButton>

                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>

              </Table>
            </TableContainer>
          </>
        )}
      </Paper>


      {/* Add/Edit Homework Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
        <Box
          sx={{
            backgroundColor: "#B197FC",
            textAlign: "center",
          }}
        >
          <DialogTitle
            variant="h6"
            sx={{
              color: "#fff",
              fontWeight: 600,
              fontSize: "1.2rem",
              letterSpacing: "0.5px",
            }}
          >
            {editingHomework ? "Edit Homework" : "Add Homework"}
          </DialogTitle>
        </Box>

        <DialogContent dividers>
          <Grid container spacing={2} mt={1}>
            {/* Class */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <FormControl fullWidth size="small" sx={outlinedSelectStyle}>
                <InputLabel>Class *</InputLabel>
                <Select
                  label="Class *"
                  value={newHomework.class_name}
                  onChange={(e) => {
                    const className = e.target.value;
                    setNewHomework({
                      ...newHomework,
                      class_name: className,
                      section: "",
                      subject: "",
                    });

                    // Update section list
                    setSectionList(classSectionMap[className] || []);

                    // Fetch subjects for that class
                    API.get(`/timetable/subjects`, {
                        params: { class_name: className },
                      })
                      .then((res) => {
                        const subjects =
                          res.data.subjects || res.data.data || res.data || [];
                        setSubjectList(
                          Array.isArray(subjects)
                            ? subjects.map((s) => ({
                              id: s.id || s._id || s.name,
                              name: s.name || s.subject_name || s,
                            }))
                            : []
                        );
                      })
                      .catch((err) => console.error("Error fetching subjects:", err));
                  }}
                >
                  {classList.map((cls) => (
                    <MenuItem key={cls.id || cls.name} value={cls.name}>
                      {cls.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Section */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <FormControl fullWidth size="small" sx={outlinedSelectStyle}>
                <InputLabel>Section *</InputLabel>
                <Select
                  label="Section *"
                  value={newHomework.section}
                  onChange={(e) =>
                    setNewHomework({ ...newHomework, section: e.target.value })
                  }
                >
                  {sectionList.map((sec) => (
                    <MenuItem key={sec.id || sec.name} value={sec.name}>
                      {sec.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Subject */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <FormControl fullWidth size="small" sx={outlinedSelectStyle}>
                <InputLabel>Subject *</InputLabel>
                <Select
                  label="Subject *"
                  value={newHomework.subject}
                  onChange={(e) =>
                    setNewHomework({ ...newHomework, subject: e.target.value })
                  }
                >
                  {subjectList.map((sub) => (
                    <MenuItem key={sub.id || sub.name} value={sub.name}>
                      {sub.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>


            {/* Homework Date */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <TextField
                label="Homework Date *"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={newHomework.homework_date}
                onChange={(e) =>
                  setNewHomework({ ...newHomework, homework_date: e.target.value })
                }
                sx={outlinedSelectStyle}
              />
            </Grid>

            {/* Submission Date */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <TextField
                label="Submission Date *"
                type="date"
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                value={newHomework.submission_date}
                onChange={(e) =>
                  setNewHomework({
                    ...newHomework,
                    submission_date: e.target.value,
                  })
                }
                sx={outlinedSelectStyle}
              />
            </Grid>

            {/* Max Marks */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <TextField
                label="Max Marks"
                type="number"
                fullWidth
                size="small"
                value={newHomework.max_marks}
                onChange={(e) =>
                  setNewHomework({ ...newHomework, max_marks: e.target.value })
                }
                sx={outlinedSelectStyle}
              />
            </Grid>

            {/* Upload Attachments */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Document
              </Typography>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                size="small"
                startIcon={<UploadFile />}
              >
                Upload Files
                <input
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    if (files.length > 0) setNewHomework({ ...newHomework, attachments: files });
                  }}
                />




              </Button>

              {newHomework.attachments?.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  {newHomework.attachments.map((file, idx) => (
                    <Typography key={idx} variant="body2" sx={{ fontSize: 13 }}>
                      📎 {file.name}
                    </Typography>
                  ))}
                </Box>
              )}
            </Grid>

            {/* Description */}
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "100%" }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Homework Description
              </Typography>
              <ReactQuill
                theme="snow"
                value={newHomework.description}
                onChange={(value) =>
                  setNewHomework({ ...newHomework, description: value })
                }
                placeholder="Type your homework details here..."
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveHomework}>
            {editingHomework ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>



      {/* Evaluate Homework Modal */}
      <Dialog
        open={openViewModal}
        onClose={() => setOpenViewModal(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Evaluate Homework</DialogTitle>
        <DialogContent dividers>
          {selectedHomework ? (
            <Grid container spacing={2}>
              {/* Left Side — Student List */}
              <Grid item xs={12} md={8}>
          {loadingEvaluations ? (
            <Typography sx={{ p: 3 }}>Loading evaluations...</Typography>
          ) : (
            <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
  <Table size="small">
    <TableHead sx={{ bgcolor: "#f5f5f5" }}>
      <TableRow>
        <TableCell><b>Student Name</b></TableCell>
        <TableCell><b>Status</b></TableCell>
        <TableCell><b>Remarks</b></TableCell>
        <TableCell><b>Marks ({selectedHomework.maxmarks || "—"})</b></TableCell>
      </TableRow>
    </TableHead>

    <TableBody>
      {studentEvaluations.length > 0 ? (
        studentEvaluations.map((student, i) => (
          <TableRow key={student.id || i}>
            <TableCell>{student.name}</TableCell>

            <TableCell>
              <Switch
                checked={student.completed}
                onChange={(e) => {
                  const updated = [...studentEvaluations];
                  updated[i].completed = e.target.checked;
                  setStudentEvaluations(updated);
                }}
                size="small"
                color="success"
              />
            </TableCell>

            <TableCell>
              <TextField
                size="small"
                value={student.remarks || ""}
                onChange={(e) => {
                  const updated = [...studentEvaluations];
                  updated[i].remarks = e.target.value; // ✅ fixed
                  setStudentEvaluations(updated);
                }}
                fullWidth
              />
            </TableCell>

            <TableCell>
              <TextField
                type="number"
                size="small"
                value={student.marks}
                onChange={(e) => {
                  const updated = [...studentEvaluations];
                  const value = e.target.value;
                  updated[i].marks = value;
                  updated[i].completed = !!(value && parseFloat(value) > 0);

                  if (updated[i].completed && !updated[i].remarks) {
                    updated[i].remarks = "Done"; // ✅ fill only if empty
                  }

                  setStudentEvaluations(updated);
                }}
                fullWidth
                placeholder="Enter marks"
              />
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRow>
          <TableCell colSpan={4} align="center">
            No students found.
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
</TableContainer>

          )}

          {/* Evaluation Date & Save Button */}
          <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 2 }}>
            <TextField
              type="date"
              label="Evaluation Date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={selectedHomework.evaluation_date || ""}
              onChange={(e) =>
                setSelectedHomework({
                  ...selectedHomework,
                  evaluation_date: e.target.value,
                })
              }
            />
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveEvaluation}
              disabled={loadingEvaluations}
            >
              💾 Save Evaluation
            </Button>
          </Box>
        </Grid>
              {/* Right Side — Homework Summary */}
              <Grid item xs={12} md={4}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    Summary
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Homework Date:</b> {selectedHomework.homeworkdate || "—"}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Submission Date:</b> {selectedHomework.submissiondate || "—"}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Created By:</b> Admin
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Class:</b> {selectedHomework.class || "—"}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Section:</b> {selectedHomework.section || "—"}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Subject:</b> {selectedHomework.subject || "—"}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <b>Total Marks:</b> {selectedHomework.maxmarks || "—"}
                  </Typography>


                  <Typography variant="body2" sx={{ mt: 2 }}>
                    <b>Attached Document:</b>

                    {Array.isArray(selectedHomework.file) && selectedHomework.file.length > 0 ? (
                      selectedHomework.file
                        .flat() // because each entry is [[{...}]]
                        .filter(Boolean)
                        .map((file, index) => {
                          const fileUrl = file.url
                            ? (file.url.startsWith("http")
                              ? file.url
                              : `http://localhost:8000${file.url.startsWith("/") ? file.url : "/" + file.url}`)
                            : file.path
                              ? `http://localhost:8000/${file.path}`
                              : "#";
                          return (
                            <Box
                              key={index}
                              sx={{
                                mt: 1,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                border: "1px solid #ddd",
                                borderRadius: "8px",
                                p: 1,
                                bgcolor: "#fafafa",
                              }}
                            >

                              <Typography
                                variant="body2"
                                sx={{
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  maxWidth: "70%",
                                }}
                              >
                                📎{" "}
                                <a
                                  href={fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    color: "#1976d2",
                                    textDecoration: "none",
                                    fontSize: "0.9rem",
                                  }}
                                >
                                  {file.name || file.path?.split("/").pop() || "Unnamed file"}
                                </a>
                              </Typography>


                              <IconButton
                                color="primary"
                                component="a"
                                href={fileUrl}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Download Document"
                              >
                                <DownloadIcon />
                              </IconButton>
                            </Box>
                          );
                        })
                    ) : (
                      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
                        No document attached
                      </Typography>
                    )}
                  </Typography>






                  {/* Description */}
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    <b>Description:</b>
                    <Box
                      sx={{
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        p: 1,
                        mt: 1,
                        bgcolor: "#fafafa",
                        fontSize: "0.9rem",
                        whiteSpace: "pre-wrap",
                      }}
                      dangerouslySetInnerHTML={{
                        __html: selectedHomework.description || "—",
                      }}
                    />
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          ) : (
            <Typography>No data to display.</Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenViewModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default HomeworkManagementPage;

