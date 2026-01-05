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
    InputAdornment,
    TableContainer,
    Table,
    TableHead,
    TableBody,
    TableCell,
    TableRow, useTheme
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";

// const inputStyle = {
//     "& .MuiOutlinedInput-root": {
//         borderRadius: "12px",
//         "& fieldset": { borderColor: "purple" },
//         "&:hover fieldset": { borderColor: "#7b2cbf" },
//         "&.Mui-focused fieldset": { borderColor: "#7b2cbf" },
//     },
// };


export default function EditTimetable() {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const { classId } = useParams();
    const navigate = useNavigate();

    const [startTime, setStartTime] = useState(null);
    const [duration, setDuration] = useState("");
    const [interval, setInterval] = useState(0);
    const [tab, setTab] = useState(0);
    const [data, setData] = useState({});
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [sections, setSections] = useState([]);
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const [tableCreated, setTableCreated] = useState(false);

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
    ];

    useEffect(() => {
        API.get("/classes")
            .then((res) => setClasses(res.data))
            .catch((err) => console.error("Error fetching classes:", err));
    }, []);

    // When classId changes, fetch sections and timetable
    useEffect(() => {
        if (classId) {
            setSelectedClass(classId);
            fetchSections(classId);
            fetchTimetable(classId);
        }
    }, [classId]);

    const fetchSections = async (classId) => {
        try {
            const res = await API.get(`/sections/${classId}`);

            // Normalize to array
            const sectionsArray = res.data.sections
                ? Array.isArray(res.data.sections)
                    ? res.data.sections
                    : [res.data.sections] // wrap single object in array
                : [];

            setSections(sectionsArray);

            // If timetable has selected section, set it
            if (data.section_id) {
                setSelectedSection(data.section_id);
            } else if (sectionsArray.length > 0) {
                setSelectedSection(sectionsArray[0].id); // default to first section
            }
        } catch (err) {
            console.error("Error fetching sections:", err);
        }
    };

    const fetchTimetable = async (classId) => {
        try {
            const res = await API.get(`/timetable/view/${classId}`);
            const data = res.data;

            console.log(data);

            if (data) {
                // setSelectedSection(data.section_id || "");
                setInterval(data.classTiming.interval || 0);
                setDuration(data.classTiming.duration || "");
                setStartTime(parseTimeStringToDate(data.classTiming.start_time || ""));

                setData(
                    Object.entries(data.dayWiseSlots || {}).reduce((acc, [day, slots]) => {
                        acc[day] = slots.map((slot, i) => ({
                            id: i + 1,
                            subject: slot.subject || "",
                            teacher: slot.teacher ? `${slot.teacher}(${slot.teacher_id})` : "",
                            from: parseTimeStringToDate(slot.start),
                            to: parseTimeStringToDate(slot.end),
                            room: slot.class_room || "",
                        }));
                        return acc;
                    }, {})
                );

                setTableCreated(true);
            }
        } catch (err) {
            console.error("Error fetching timetable:", err);
        }
    };

    // Fetch subjects for selected class
    useEffect(() => {
        if (!selectedClass) return;
        API.get(`/subjects-teachers/${selectedClass}`)
            .then((res) => setSubjects(res.data.subjects || []))
            .catch((err) => console.error("Error fetching subjects:", err));
    }, [selectedClass]);

    const parseTimeStringToDate = (timeStr) => {
        if (!timeStr) return null;
        const [time, modifier] = timeStr.split(" ");
        let [hours, minutes] = time.split(":").map(Number);
        if (modifier === "PM" && hours !== 12) hours += 12;
        if (modifier === "AM" && hours === 12) hours = 0;
        const date = new Date();
        date.setHours(hours);
        date.setMinutes(minutes);
        return date;
    };

    const formatTimeToString = (date) => {
        if (!date) return null;
        let hours = date.getHours();
        let minutes = date.getMinutes();
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        const padded = minutes.toString().padStart(2, "0");
        return `${hours}:${padded} ${ampm}`;
    };

    const updateRow = (day, updatedRow) => {
        setData((prev) => ({
            ...prev,
            [day]: prev[day].map((r) => (r.id === updatedRow.id ? updatedRow : r)),
        }));
    };

    const removeRow = (day, id) => {
        setData((prev) => ({
            ...prev,
            [day]: prev[day].filter((r) => r.id !== id),
        }));
    };

    const addRow = (day) => {
        const nextId = Math.max(0, ...(data[day] || []).map((r) => r.id)) + 1;
        setData((prev) => ({
            ...prev,
            [day]: [...(prev[day] || []), { id: nextId, subject: "", teacher: "", from: null, to: null, room: "" }],
        }));
    };

    useEffect(() => {
        if (!startTime || !duration) return;

        // Update all rows for all days
        const updatedData = {};

        days.forEach((day) => {
            const dayRows = data[day] || [];
            let currentStart = new Date(startTime);

            updatedData[day] = dayRows.map((row) => {
                const newFrom = new Date(currentStart);
                const newTo = new Date(currentStart);
                newTo.setMinutes(newTo.getMinutes() + Number(duration));

                // Increment start for next period by duration + interval
                currentStart.setMinutes(currentStart.getMinutes() + Number(duration) + Number(interval));

                return {
                    ...row,
                    from: newFrom,
                    to: newTo,
                };
            });
        });

        setData((prev) => ({ ...prev, ...updatedData }));
    }, [startTime, duration, interval]);


    const handleUpdateTimetable = async () => {
        try {
            const convertedData = Object.entries(data).map(([day, rows]) => ({
                day,
                periods: rows.map((r) => ({
                    subject: r.subject,
                    teacher: r.teacher,
                    room: r.room,
                    start_time: formatTimeToString(r.from),
                    end_time: formatTimeToString(r.to),
                })),
            }));

            const payload = {
                class: selectedClass,
                section: selectedSection,
                start_time: formatTimeToString(startTime),
                duration,
                interval_time: interval,
                timetable: convertedData,
            };

            console.log("📤 Updating timetable:", payload);
            API.post("/create-assign", payload);
            alert("✅ Timetable updated successfully!");
            navigate("/ViewTimeTable");
        } catch (err) {
            console.error("Error updating timetable:", err);
            alert("❌ Failed to update timetable. Try again.");
        }
    };


    const inputStyle = {
        flex: 1,
        width: { xs: "100%", sm: "auto" },
        height: "30",
        fontFamily: "'Poppins', sans-serif",
        "& .MuiOutlinedInput-root": {
            borderRadius: "50px",
            "& fieldset": {
                borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2",
            },
            "&:hover fieldset": {
                borderColor: isDark ? "#c19fff" : "#9c27b0",
            },
            "&.Mui-focused fieldset": {
                borderColor: isDark ? "#b265f3" : "#b265f3",
                borderWidth: "2px",
            },
            backgroundColor: isDark ? "#1c1c1e" : "#fff",
            fontFamily: "'Poppins', sans-serif",
        },
        "& .MuiInputBase-input": {
            color: isDark ? "#fff" : "#000",
            fontFamily: "'Poppins', sans-serif",
        },
        "& .MuiInputLabel-root": {
            color: isDark ? "#ccc" : "#555",
            fontFamily: "'Poppins', sans-serif",
        },
        "& .MuiInputLabel-root.Mui-focused": {
            color: isDark ? "#e0b3ff" : "#7b1fa2",
            fontFamily: "'Poppins', sans-serif",
        },
    };
    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Container maxWidth="lg" sx={{ py: 3 }}>
                {/* <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                    Edit Timetable
                </Typography> */}

                {/* Class & Section */}
                <Box m={2}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} width={{ xs: "100%", md: "32%" }}>
                            <FormControl size="small" sx={inputStyle}>
                                <InputLabel>Class *</InputLabel>
                                <Select value={selectedClass} label="Class" disabled>
                                    {classes.map((cls) => (
                                        <MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} width={{ xs: "100%", md: "32%" }}>
                            <FormControl sx={inputStyle}>
                                <InputLabel>Section *</InputLabel>

                                <Select value={selectedSection} label="Section" disabled>
                                    {sections.map((sec) => (
                                        <MenuItem key={sec.id} value={sec.id}>
                                            {sec.section}
                                        </MenuItem>
                                    ))}

                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </Box>

                {/* Timetable Input Block */}
                {tableCreated && (
                    <Paper sx={{ p: 2, mb: 2, border: "2px solid purple", borderRadius: "16px" }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={6} md={4}>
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

                            <Grid item xs={12} sm={6} md={4}>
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

                            <Grid item xs={12} sm={6} md={4}>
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

                {/* Day-wise Timetable */}
                {Object.keys(data).length > 0 && (
                    <Paper sx={{ mb: 2, border: "2px solid purple", borderRadius: "16px", overflow: "hidden" }}>
                        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                            <Tabs
                                value={tab}
                                onChange={(e, v) => setTab(v)}
                                variant="scrollable"
                                scrollButtons="auto"
                                textColor="primary"
                                indicatorColor="primary"
                            >
                                {days.map((d) => <Tab key={d} label={d} />)}
                            </Tabs>
                        </Box>

                        <Box sx={{ p: 2 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                                <Typography sx={{ fontWeight: 700 }}>{days[tab]}</Typography>
                                <Button startIcon={<AddIcon />} variant="outlined" onClick={() => addRow(days[tab])}>
                                    Add Period
                                </Button>
                            </Box>

                            <TableContainer component={Paper} sx={{ borderRadius: "12px" }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: "rgba(128,0,128,0.1)" }}>
                                            <TableCell align="center">Subject</TableCell>
                                            <TableCell align="center">Teacher</TableCell>
                                            <TableCell align="center">Time From</TableCell>
                                            <TableCell align="center">Time To</TableCell>
                                            <TableCell align="center">Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {data[days[tab]]?.map((row) => (
                                            <TableRow key={row.id}>
                                                <TableCell align="center">
                                                    <FormControl fullWidth size="small" sx={inputStyle}>
                                                        <InputLabel>Subject</InputLabel>
                                                        <Select
                                                            label="Subject"
                                                            value={row.subject ?? ""}
                                                            sx={{ ...inputStyle, minWidth: 170 }}
                                                            onChange={(e) => updateRow(days[tab], { ...row, subject: e.target.value })}
                                                        >
                                                            <MenuItem value="">Select</MenuItem>
                                                            <MenuItem value="Lunch Break">
                                                                Lunch Break
                                                            </MenuItem>
                                                            {subjects.map((s) => (
                                                                <MenuItem key={s.id} value={s.subject}>{s.subject}</MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </TableCell>

                                                <TableCell align="center">
                                                    <FormControl fullWidth size="small" sx={inputStyle}>
                                                        <InputLabel>Teacher</InputLabel>
                                                        <Select
                                                            label="Teacher"
                                                            value={row.teacher ?? ""}
                                                            sx={{ ...inputStyle, minWidth: 170 }}
                                                            onChange={(e) => updateRow(days[tab], { ...row, teacher: e.target.value })}
                                                        >
                                                            <MenuItem value="">Select</MenuItem>
                                                            {subjects.map((t) => (
                                                                <MenuItem key={t.id} value={`${t.teacher}(${t.teacher_id})`}>
                                                                    {`${t.teacher} `}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </TableCell>

                                                <TableCell align="center">
                                                    <TimePicker
                                                        label="Time From"
                                                        value={row.from ?? null}
                                                        onChange={(val) => updateRow(days[tab], { ...row, from: val })}
                                                        slotProps={{
                                                            textField: {
                                                                size: "small",
                                                                sx: { ...inputStyle },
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
                                                </TableCell>

                                                <TableCell align="center">
                                                    <TimePicker
                                                        label="Time To"
                                                        value={row.to ?? null}
                                                        onChange={(val) => updateRow(days[tab], { ...row, to: val })}
                                                        slotProps={{
                                                            textField: {
                                                                size: "small",
                                                                sx: { ...inputStyle },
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
                                                </TableCell>

                                                <TableCell align="center">
                                                    <IconButton
                                                        size="small"
                                                        sx={{ bgcolor: "#ef4444", color: "#fff", "&:hover": { bgcolor: "#dc2626" } }}
                                                        onClick={() => removeRow(days[tab], row.id)}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                                <Button
                                    startIcon={<SaveIcon />}
                                    variant="contained"
                                    color="primary"
                                    onClick={handleUpdateTimetable}
                                >
                                    Update Timetable
                                </Button>
                            </Box>
                        </Box>
                    </Paper>
                )}
            </Container>
        </LocalizationProvider>
    );
}
