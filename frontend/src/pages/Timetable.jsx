import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Paper,
  Grid,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  IconButton,
  Tabs,
  Tab,
  Divider,
  InputAdornment,
  useTheme,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import API from "../api";

const inputStyle = {
  flex: 1,
  width: { xs: "100%", sm: "auto" },
  height: "30",
  fontFamily: "'Poppins', sans-serif",
  "& .MuiOutlinedInput-root": {
    borderRadius: "50px",
    "& fieldset": {
      borderColor: "#7b1fa2",
    },
    "&:hover fieldset": {
      borderColor: "#9c27b0",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#b265f3",
      borderWidth: "2px",
    },
    backgroundColor: "#fff",
    fontFamily: "'Poppins', sans-serif",
  },
  "& .MuiInputBase-input": {
    color: "#000",
    fontFamily: "'Poppins', sans-serif",
  },
  "& .MuiInputLabel-root": {
    color: "#555",
    fontFamily: "'Poppins', sans-serif",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#7b1fa2",
    fontFamily: "'Poppins', sans-serif",
  },
};

// PeriodRow component (not used but kept as in your original)
function PeriodRow({ row, onChangeRow, onRemove }) {
  const minWidthSubject = { xs: "100%", sm: 220 };
  const minWidthTeacher = { xs: "100%", sm: 220 };
  const minWidthTime = { xs: "100%", sm: 220 };
  const minWidthRoom = { xs: "100%", sm: 220 };
  

  return (
    <Grid container spacing={1} alignItems="center" sx={{ py: 1 }}>
      <Grid item xs={12} sm={3}>
        <FormControl
          fullWidth
          size="small"
          sx={{ ...inputStyle, minWidth: minWidthSubject }}
        >
          <InputLabel>Subject</InputLabel>
          <Select
            label="Subject"
            value={row.subject ?? ""}
            // sx={{...inputStyle, minWidth: 220}}
            onChange={(e) => onChangeRow({ ...row, subject: e.target.value })}
          >
            {/* SUBJECTS placeholder from your original */}
            {SUBJECTS.map((s) => (
              <MenuItem key={s.id} value={`${s.name} (${s.id})`}>
                {`${s.name} (${s.id})`}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={3}>
        <FormControl
          fullWidth
          size="small"
          sx={{ ...inputStyle, minWidth: minWidthTeacher }}
        >
          <InputLabel>Teacher</InputLabel>
          <Select
            label="Teacher"
            value={row.teacher ?? ""}
            onChange={(e) => onChangeRow({ ...row, teacher: e.target.value })}
          >
            {/* TEACHERS placeholder from your original */}
            {TEACHERS.map((t) => (
              <MenuItem key={t.id} value={`${t.name} (${t.id})`}>
                {`${t.name} (${t.id})`}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={3}>
        <TimePicker
          label="Time From"
          value={row.from ?? null}
          onChange={(newVal) => onChangeRow({ ...row, from: newVal })}
          slotProps={{
            textField: {
              size: "small",
              sx: { ...inputStyle, width: 140 },
              InputProps: {
                endAdornment: (
                  <InputAdornment position="end">
                    <AccessTimeIcon sx={{ color: "#9ca3af" }} />
                  </InputAdornment>
                ),
              },
            },
          }}
        />
      </Grid>

      <Grid item xs={12} sm={3}>
        <TimePicker
          label="Time To"
          value={row.to ?? null}
          onChange={(newVal) => onChangeRow({ ...row, to: newVal })}
          slotProps={{
            textField: {
              size: "small",
              sx: { ...inputStyle, width: 140 },
              InputProps: {
                endAdornment: (
                  <InputAdornment position="end">
                    <AccessTimeIcon sx={{ color: "#9ca3af" }} />
                  </InputAdornment>
                ),
              },
            },
          }}
        />
      </Grid>

      <Grid item xs={12} sm={3}>
        <IconButton
          size="small"
          sx={{
            bgcolor: "#ef4444",
            color: "#fff",
            "&:hover": { bgcolor: "#dc2626" },
          }}
          onClick={() => onRemove(row.id)}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Grid>
    </Grid>
  );
}

// Helpers
function parseTimeToMinutesFromDate(date) {
  if (!date) return null;
  return date.getHours() * 60 + date.getMinutes();
}
function minutesToTimeString(totalMinutes) {
  totalMinutes = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  const ampm = hh >= 12 ? "PM" : "AM";
  const displayH = hh % 12 === 0 ? 12 : hh % 12;
  const paddedMin = mm.toString().padStart(2, "0");
  return `${displayH}:${paddedMin} ${ampm}`;
}
function formatDateToDisplay(date) {
  if (!date) return "";
  const hh = date.getHours();
  const mm = date.getMinutes();
  const ampm = hh >= 12 ? "PM" : "AM";
  const displayH = hh % 12 === 0 ? 12 : hh % 12;
  const paddedMin = mm.toString().padStart(2, "0");
  return `${displayH}:${paddedMin} ${ampm}`;
}

// Main component
export default function Timetable() {
  const [startTime, setStartTime] = useState(null);
  const [duration, setDuration] = useState("");
  const [interval, setInterval] = useState(0);
  const [roomApply, setRoomApply] = useState("");
  const [tab, setTab] = useState(0);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [tableCreated, setTableCreated] = useState(false);

  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [finalClassId, setFinalClassId] = useState(null); // New state
  // 🔥 NEW: store which class-sections have subjects
  const [assignedSubjects, setAssignedSubjects] = useState([]);

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const initialRow = (id) => ({
    id,
    subject: "",
    teacher: "",
    from: null,
    to: null,
    room: "",
  });

  // Fetch classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await API.get("/classes");
        setClasses(res.data);
      } catch (err) {
        console.error("Error fetching class list:", err);
      }
    };
    fetchClasses();
  }, []);

  // 🔥 NEW: fetch class-subject assignments (for deciding sections)
  useEffect(() => {
    const loadAssigned = async () => {
      try {
        const res = await API.get("/class-subjects-list");
        // Your sample response has data under "data"
        setAssignedSubjects(res.data.data || []);
      } catch (err) {
        console.error("Error fetching assigned subjects:", err);
      }
    };
    loadAssigned();
  }, []);

  // Unique class names for dropdown
  const uniqueClasses = [
    ...new Map(classes.map((c) => [c.name, c])).values(),
  ];

  // 🔥 NEW: selected class name (based on selectedClass id)
  const selectedClassName = classes.find(
    (cls) => cls.id === Number(selectedClass)
  )?.name;

  // 🔥 NEW: Sections only where subjects are assigned for that class name
  const availableSections = selectedClassName
    ? [
        ...new Set(
          assignedSubjects
            .filter(
              (item) => item.school_class?.name === selectedClassName
            )
            .map((item) => item.school_class.section)
        ),
      ]
    : [];

  // Fetch subjects/teachers for selected class_id
  // Fetch subjects/teachers for the RESOLVED Class-Section ID
useEffect(() => {
  if (!finalClassId) return; // Trigger only when the resolved ID is set

  const fetchSubjectsTeachers = async () => {
    try {
      const res = await API.get(
        `/subjects-teachers/${Number(finalClassId)}` // Use the resolved ID
      );

      const fetchedSubjects = res.data.subjects || [];
      setSubjects(fetchedSubjects);
    } catch (err) {
      console.error("Error fetching subjects/teachers:", err);
    }
  };

  fetchSubjectsTeachers();
}, [finalClassId]); // 👈 Trigger when the final ID changes

const handleSaveTimetable = async () => {
  try {
    // Helper function to format time as required by the backend (e.g., 9:00 AM)
    const convertTime = (date) => {
      if (!date) return null;
      let hours = date.getHours();
      let minutes = date.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      const paddedMin = String(minutes).padStart(2, "0");
      return `${hours}:${paddedMin} ${ampm}`;
    };

    // --- ID RESOLUTION & VALIDATION ---
    // Use the state variable that was set when the section was selected.
    if (!finalClassId || !selectedSection) {
      alert("Error: Please select both a Class and a Section.");
      return;
    }
    const classIdToSend = finalClassId; 
    
    // --- PAYLOAD CONSTRUCTION ---

    // 1. Convert all timetable periods into the required format
    const convertedData = Object.entries(data).map(([day, rows]) => ({
      day,
      periods: rows.map((r) => ({
        subject: r.subject,
        teacher: r.teacher,
        room: r.room,
        start_time: convertTime(r.from),
        end_time: convertTime(r.to),
      })),
    }));

    // 2. Build the final payload
    const payload = {
      // Send the specific Class-Section ID here
      class: classIdToSend, 
      section: selectedSection,
      start_time: convertTime(startTime),
      duration: duration, // Already a number/string from TextField
      interval_time: interval, // Already a number from TextField
      timetable: convertedData,
    };

    console.log("✅ Payload to send:", payload);

    // --- API CALL ---
    await API.post("/create-assign", payload);
    alert("Timetable saved successfully!");
    handleResetTable();

  } catch (err) {
    console.error("Error saving timetable:", err);
    alert("❌ Failed to save timetable. Please check the network or server response.");
  }
};

  const createDefaultRows = () => {
    const rows = Array.from({ length: 7 }, (_, i) => initialRow(i + 1));
    return {
      Monday: [...rows],
      Tuesday: [...rows.map((r) => ({ ...r, id: r.id + 4 }))],
      Wednesday: [...rows.map((r) => ({ ...r, id: r.id + 8 }))],
      Thursday: [...rows.map((r) => ({ ...r, id: r.id + 12 }))],
      Friday: [...rows.map((r) => ({ ...r, id: r.id + 16 }))],
      Saturday: [...rows.map((r) => ({ ...r, id: r.id + 20 }))],
      Sunday: [...rows.map((r) => ({ ...r, id: r.id + 24 }))],
    };
  };

  const [data, setData] = useState(createDefaultRows());
  const days = Object.keys(data);

  const addRow = (day) => {
    setData((prev) => {
      const nextId =
        Object.values(prev)
          .flat()
          .reduce((m, r) => Math.max(m, r.id), 0) + 1;
      return { ...prev, [day]: [...prev[day], initialRow(nextId)] };
    });
  };

  const removeRow = (day, id) => {
    setData((prev) => ({
      ...prev,
      [day]: prev[day].filter((r) => r.id !== id),
    }));
  };

  const updateRow = (day, updatedRow) => {
    setData((prev) => ({
      ...prev,
      [day]: prev[day].map((r) =>
        r.id === updatedRow.id ? updatedRow : r
      ),
    }));
  };

  const applyRoomToDay = (day) => {
    if (!roomApply) return;
    setData((prev) => ({
      ...prev,
      [day]: prev[day].map((r) => ({ ...r, room: roomApply })),
    }));
    generateTimesForDay(day);
  };

  const handleCreateTable = () => {
    if (!selectedClass || !selectedSection) return;
    setTableCreated(true);
    setTab(0);
  };

  const handleResetTable = () => {
    setTableCreated(false);
    setSelectedClass("");
    setSelectedSection("");
    setData(createDefaultRows());
    setStartTime(null);
    setDuration("");
    setInterval(0);
    setRoomApply("");
  };

  function dateFromBaseWithMinutes(baseDate, totalMinutes) {
    if (!baseDate) return null;
    const base = new Date(baseDate);
    base.setHours(0, 0, 0, 0);
    return new Date(base.getTime() + totalMinutes * 60000);
  }

  function generateTimesForDay(day) {
    if (!startTime || !duration) return;
    const dur = Number(duration);
    if (isNaN(dur) || dur <= 0) return;
    const startMinutes = parseTimeToMinutesFromDate(startTime);
    if (startMinutes === null) return;

    setData((prev) => {
      let cur = startMinutes;
      const updated = prev[day].map((r) => {
        const fromDate = dateFromBaseWithMinutes(startTime, cur);
        const toDate = dateFromBaseWithMinutes(startTime, cur + dur);
        cur += dur + Number(interval || 0);
        return { ...r, from: fromDate, to: toDate };
      });
      return { ...prev, [day]: updated };
    });
  }

  useEffect(() => {
    if (tableCreated) generateTimesForDay(days[tab]);
  }, [startTime, duration, interval, tab, tableCreated]); // eslint-disable-line

  const columnWidth = 200;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
          {/* Select parameter to generate time table quickly */}
        </Typography>

        {/* Class & Section */}
        <Box sx={{ p: 2 }}>
          <Grid
            container
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
          >
            {/* Class Dropdown */}
            <Grid
              item
              xs={12}
              sm={4}
              md={4}
              sx={{ ...inputStyle, minWidth: 250 }}
            >
              <FormControl fullWidth size="small">
                <InputLabel>Class *</InputLabel>
                <Select
                  value={selectedClass}
                  label="Class"
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setSelectedSection("");
                  }}
                >
                  {uniqueClasses.map((cls) => (
                    <MenuItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Section Dropdown */}
            <Grid
              item
              xs={12}
              sm={4}
              md={4}
              sx={{ ...inputStyle, minWidth: 250 }}
            >
              <FormControl fullWidth size="small">
                <InputLabel>Section *</InputLabel>
                <Select
                  value={selectedSection}
                  label="Section"
                  disabled={!selectedClass}
                onChange={(e) => {
  const sec = e.target.value;
  setSelectedSection(sec);

  // 1. Find the specific ID required for the backend API
  const matched = assignedSubjects.find(
    (item) =>
      item.school_class?.name === selectedClassName &&
      item.school_class?.section === sec
  );
  
  // 2. Update the final ID state to trigger subject fetch
  if (matched?.school_class?.id) {
    setFinalClassId(matched.school_class.id);
  } else {
    // Fallback: This usually shouldn't happen if data is correct
    setFinalClassId(null); 
  }
}}
                >
                  {availableSections.map((section) => (
                    <MenuItem key={section} value={section}>
                      {section}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Buttons */}
            <Grid
              item
              xs={12}
              sm={4}
              md={4}
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
              }}
            >
              <Button
                variant="contained"
                onClick={handleCreateTable}
                disabled={!selectedClass || !selectedSection}
              >
                Create Table
              </Button>
              <Button variant="contained" onClick={handleResetTable}>
                Reset
              </Button>
            </Grid>
          </Grid>
        </Box>

        {/* Timetable input block */}
        {tableCreated && (
          <Paper sx={{ p: 2, mb: 2, borderRadius: "16px" }}>
            <Grid container spacing={2} alignItems="center">
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                width={{ xs: "100%", md: "32%" }}
              >
                <TimePicker
                  label="Period Start Time *"
                  value={startTime}
                  onChange={(newVal) => setStartTime(newVal)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                      sx: { ...inputStyle, minWidth: 180 },
                      InputProps: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <AccessTimeIcon sx={{ color: "#9ca3af" }} />
                          </InputAdornment>
                        ),
                      },
                    },
                  }}
                />
              </Grid>
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                width={{ xs: "100%", md: "32%" }}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="Duration (minute) *"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  variant="outlined"
                  sx={{ ...inputStyle, minWidth: 180 }}
                />
              </Grid>

              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                width={{ xs: "100%", md: "32%" }}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="Interval (minute)"
                  value={interval}
                  type="number"
                  onChange={(e) => setInterval(Number(e.target.value))}
                  variant="outlined"
                  sx={{ ...inputStyle, minWidth: 180 }}
                />
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* Timetable display */}
        {!tableCreated && (
          <Paper
            sx={{ p: 4, textAlign: "center", color: "text.secondary" }}
          >
            Select class and section then click "Create Table" to show
            the timetable.
          </Paper>
        )}

        {tableCreated && (
          <Paper
            sx={{
              mb: 2,
              borderRadius: "16px",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <Box
              sx={{
                p: 2,
                borderBottom: 1,
                borderColor: "divider",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>
                Timetable: Class{" "}
                {classes.length > 0 && selectedClass
                  ? classes.find(
                      (cls) => cls.id === Number(selectedClass)
                    )?.name || ""
                  : ""}{" "}
                - {selectedSection}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Period Start:{" "}
                {startTime ? formatDateToDisplay(startTime) : "—"} •
                Duration: {duration || "—"} min • Interval: {interval} min
              </Typography>
            </Box>

            {/* Tabs for days */}
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <Tabs
                value={tab}
                onChange={(e, v) => setTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                textColor="primary"
                indicatorColor="primary"
              >
                {days.map((d) => (
                  <Tab key={d} label={d} />
                ))}
              </Tabs>
            </Box>

            {/* Table Section */}
            <Box sx={{ p: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Typography sx={{ fontWeight: 700 }}>
                  {days[tab]}
                </Typography>
                <Button
                  startIcon={<AddIcon />}
                  variant="outlined"
                  onClick={() => addRow(days[tab])}
                  sx={{ textTransform: "none" }}
                >
                  Add New
                </Button>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {data[days[tab]].length === 0 ? (
                <Paper
                  sx={{
                    p: 3,
                    textAlign: "center",
                    color: "text.secondary",
                  }}
                >
                  No periods added.
                </Paper>
              ) : (
                <TableContainer
                  component={Paper}
                  sx={{
                    borderRadius: "12px",
                    border: "1px solid #e0e0e0",
                    mb: 2,
                    overflowX: "auto",
                  }}
                >
                  <Table size="small">
                    <TableHead>
                      <TableRow
                        sx={{ backgroundColor: "rgba(128,0,128,0.1)" }}
                      >
                        <TableCell
                          align="center"
                          sx={{ fontWeight: 700, minWidth: columnWidth }}
                        >
                          Subject
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontWeight: 700, minWidth: columnWidth }}
                        >
                          Teacher
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontWeight: 700, minWidth: columnWidth }}
                        >
                          Time From *
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontWeight: 700, minWidth: columnWidth }}
                        >
                          Time To *
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontWeight: 700, minWidth: columnWidth }}
                        >
                          Action
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {data[days[tab]].map((row) => (
                        <TableRow
                          key={row.id}
                          sx={{ "& td": { py: 1.5 } }}
                        >
                          <TableCell
                            align="center"
                            sx={{ minWidth: columnWidth, m: 2 }}
                          >
                            <FormControl
                              fullWidth
                              size="small"
                              sx={inputStyle}
                            >
                              <InputLabel>Subject</InputLabel>
                              <Select
                                label="Subject"
                                value={row.subject ?? ""}
                                sx={{...inputStyle, minWidth: 170}}
                                onChange={(e) =>
                                  updateRow(days[tab], {
                                    ...row,
                                    subject: e.target.value,
                                  })
                                }
                              >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Lunch Break">
                                  Lunch Break
                                </MenuItem>

                                {subjects.map((s) => (
                                  <MenuItem key={s.id} value={s.subject}>
                                    {s.subject}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </TableCell>

                          <TableCell
                            align="center"
                            sx={{ minWidth: columnWidth }}
                          >
                            <FormControl
                              fullWidth
                              size="small"
                              sx={inputStyle}
                            >
                              <InputLabel>Teacher</InputLabel>
                              <Select
                                label="Teacher"
                                value={row.teacher ?? ""}
                                sx={{...inputStyle, minWidth: 170}}
                                onChange={(e) =>
                                  updateRow(days[tab], {
                                    ...row,
                                    teacher: e.target.value,
                                  })
                                }
                              >
                                <MenuItem value="">Select</MenuItem>
                                {subjects.map((t) => (
                                  <MenuItem
                                    key={t.id}
                                    value={`${t.teacher} (${t.teacher_id})`}
                                  >
                                    {`${t.teacher}`}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </TableCell>

                          <TableCell
                            align="center"
                            sx={{ minWidth: columnWidth }}
                          >
                            <TimePicker
                              label="Time From"
                              value={row.from ?? null}
                              onChange={(newVal) =>
                                updateRow(days[tab], {
                                  ...row,
                                  from: newVal,
                                })
                              }
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                  sx: { ...inputStyle, width: 220 },
                                  InputProps: {
                                    endAdornment: (
                                      <InputAdornment position="end">
                                        <AccessTimeIcon
                                          sx={{ color: "#9ca3af" }}
                                        />
                                      </InputAdornment>
                                    ),
                                  },
                                },
                              }}
                            />
                          </TableCell>

                          <TableCell
                            align="center"
                            sx={{ minWidth: columnWidth }}
                          >
                            <TimePicker
                              label="Time To"
                              value={row.to ?? null}
                              onChange={(newVal) =>
                                updateRow(days[tab], {
                                  ...row,
                                  to: newVal,
                                })
                              }
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                  sx: { ...inputStyle, width: 220 },
                                  InputProps: {
                                    endAdornment: (
                                      <InputAdornment position="end">
                                        <AccessTimeIcon
                                          sx={{ color: "#9ca3af" }}
                                        />
                                      </InputAdornment>
                                    ),
                                  },
                                },
                              }}
                            />
                          </TableCell>

                          <TableCell align="center">
                            <IconButton
                              size="small"
                              sx={{
                                bgcolor: "#ef4444",
                                color: "#fff",
                                "&:hover": { bgcolor: "#dc2626" },
                              }}
                              onClick={() =>
                                removeRow(days[tab], row.id)
                              }
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  mt: 2,
                }}
              >
                <Button
                  startIcon={<SaveIcon />}
                  variant="contained"
                  color="primary"
                  onClick={handleSaveTimetable}
                  sx={{ textTransform: "none" }}
                >
                  Save
                </Button>
              </Box>
            </Box>
          </Paper>
        )}
      </Container>
    </LocalizationProvider>
  );
}
