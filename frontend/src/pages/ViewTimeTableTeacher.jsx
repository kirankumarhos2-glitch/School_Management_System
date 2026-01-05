import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  TextField,
  useTheme,
  Snackbar,
  Alert,
} from "@mui/material";
import { styled } from "@mui/system";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  fontFamily: "Poppins, sans-serif",
  fontSize: "13px",
  textAlign: "center",
  whiteSpace: "nowrap",
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
}));

const StyledTableHeadCell = styled(TableCell)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.mode === "dark" ? "#2A2A40" : "#f3f0ff",
  fontWeight: "600",
  fontFamily: "Poppins, sans-serif",
  fontSize: "13px",
  textAlign: "center",
  whiteSpace: "nowrap",
  color: theme.palette.text.primary,
}));

const toMinutes = (time) => {
  if (!time) return 0;
  const parts = time.split(" ");
  const timePart = parts[0];
  const period = parts.length > 1 ? parts[1] : null;
  let [h, m] = timePart.split(":").map(Number);
  m = m || 0;
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
};

export default function ViewTimeTableTeacherReport() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [schedule, setSchedule] = useState(null);
  const [allSlots, setAllSlots] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  useEffect(() => {
    const loadTeachers = async () => {
      try {
        const res = await API.get("/teachers"); // GET /api/teachers
        setTeachers(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadTeachers();
  }, []);

  const handleFetchTeacherTimetable = async () => {
    if (!selectedTeacher) return;
    try {
      const res = await API.get(`/timetable/teacher/${selectedTeacher}`);
      const timetable = res.data;
      if (!timetable) {
        setSchedule(null);
        setAllSlots([]);
        return;
      }

      const dayWiseSlots = timetable.dayWiseSlots || {};

      // Build grid times across returned slots (times unique)
      let allIndividualTimes = [];
      const allScheduledSlots = Object.values(dayWiseSlots).flat();
      allScheduledSlots.forEach((slot) => {
        if (slot.start) allIndividualTimes.push(slot.start);
        if (slot.end) allIndividualTimes.push(slot.end);
      });

      allIndividualTimes = Array.from(new Set(allIndividualTimes)).sort((a, b) => toMinutes(a) - toMinutes(b));

      // Create adjacent grid slots
      let gridSlots = [];
      for (let i = 0; i < allIndividualTimes.length - 1; i++) {
        const start = allIndividualTimes[i];
        const end = allIndividualTimes[i + 1];
        if (toMinutes(start) < toMinutes(end)) gridSlots.push({ start, end });
      }

      // Only keep grid slots that are fully covered by at least one scheduled slot
      gridSlots = gridSlots.filter((gridSlot) => {
        const gridStart = toMinutes(gridSlot.start);
        const gridEnd = toMinutes(gridSlot.end);
        return allScheduledSlots.some((s) => toMinutes(s.start) <= gridStart && toMinutes(s.end) >= gridEnd);
      });

      setAllSlots(gridSlots);
      setSchedule(dayWiseSlots);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to load timetable", severity: "error" });
    }
  };

  const getDaySlotStartingAt = (gridStartTime, daySlots) => {
    return daySlots.find((s) => s.start === gridStartTime) || {};
  };

  const calculateColSpan = (daySlot, currentGridSlotIndex, gridSlots) => {
    if (!daySlot || !daySlot.start || !daySlot.end) return 1;
    const dayStart = toMinutes(daySlot.start);
    const dayEnd = toMinutes(daySlot.end);
    let spanCount = 0;
    for (let i = currentGridSlotIndex; i < gridSlots.length; i++) {
      const g = gridSlots[i];
      if (toMinutes(g.start) >= dayStart && toMinutes(g.end) <= dayEnd) spanCount++;
      else break;
    }
    return spanCount > 0 ? spanCount : 1;
  };

  const handleExportPDF = () => {
    if (!schedule || allSlots.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    const teacherName = teachers.find((t) => String(t.id) === String(selectedTeacher))?.name || "";
    const titleText = `Teacher Timetable: ${teacherName}`;
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.text(titleText, (pageWidth - doc.getTextWidth(titleText)) / 2, 14);

    const headers = ["Day", ...allSlots.map((s, i) => `Period ${i + 1}\n(${s.start}-${s.end})`)];
    const body = weekdays.map((day) => {
      const daySlots = schedule[day] || [];
      const row = [day];
      allSlots.forEach((gridSlot) => {
        const scheduled = daySlots.find((s) => s.start === gridSlot.start);
        if (scheduled) {
          const classText = scheduled.class_name ? ` [${scheduled.class_name}]` : "";
          row.push(`${scheduled.subject || ""}${classText}`);
        } else row.push("");
      });
      return row;
    });

    autoTable(doc, {
      head: [headers],
      body,
      startY: 22,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [111, 111, 111], textColor: 255, fontStyle: "bold" },
    });

    doc.save(`Teacher_Timetable_${teacherName}.pdf`);
  };

  const commonTextFieldStyle = {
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
    <Box sx={{ p: 3, fontFamily: "Poppins, sans-serif" }}>
     <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center" }}>
        <TextField
          select
          label="Teacher"
          value={selectedTeacher}
          onChange={(e) => {
            setSelectedTeacher(e.target.value);
            setSchedule(null);
            setAllSlots([]);
          }}
           sx={{
            ...commonTextFieldStyle,
            minWidth: 100,
              maxWidth: 400,
            "& .MuiOutlinedInput-root": {
              ...commonTextFieldStyle["& .MuiOutlinedInput-root"],
              height: 40,
              borderRadius: "50px",
              paddingRight: "10px",
              "& .MuiSelect-select": {
                paddingY: "6px",
              },
            },
            "& .MuiInputLabel-root": {
              top: "-6px",
            },
          }}
        >
          
          <MenuItem value="">Select Teacher</MenuItem>
          {teachers.map((t) => (
            <MenuItem key={t.id} value={String(t.id)}>
              {t.name}
            </MenuItem>
          ))}
        </TextField>

        <Button
          variant="contained"
          onClick={handleFetchTeacherTimetable}
          disabled={!selectedTeacher}
         sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
        >
          Search
        </Button>

        <Button
          onClick={handleExportPDF}
          variant="contained"
          disabled={!schedule || allSlots.length === 0}
          sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
        >
          Export PDF
        </Button>
      </Box>

      {schedule && allSlots.length > 0 ? (
        <TableContainer component={Paper} sx={{ borderRadius: 2, overflowX: "auto" }}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                <StyledTableHeadCell sx={{ position: "sticky", left: 0, zIndex: 2, background: isDark ? "#2A2A40" : "#f3f0ff" }}>
                  Day
                </StyledTableHeadCell>
                {allSlots.map((slot, i) => (
                  <StyledTableHeadCell key={i}>
                    <div style={{ fontWeight: 600 }}>Period {i + 1}</div>
                    <div style={{ fontSize: "12px", opacity: 0.7 }}>
                      {slot.start} - {slot.end}
                    </div>
                  </StyledTableHeadCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {weekdays.map((day) => {
                const daySlots = schedule[day] || [];
                let skipCounter = 0;
                return (
                  <TableRow key={day}>
                    <StyledTableCell sx={{ fontWeight: 600, position: "sticky", left: 0, zIndex: 1, color: "#4A5CFF" }}>
                      {day}
                    </StyledTableCell>

                    {allSlots.map((timeSlot, i) => {
                      if (skipCounter > 0) {
                        skipCounter--;
                        return null;
                      }

                      const scheduledSlot = getDaySlotStartingAt(timeSlot.start, daySlots);
                      const span = calculateColSpan(scheduledSlot, i, allSlots);
                      skipCounter = span - 1;

                      const subject = scheduledSlot.subject || "";
                      const className = scheduledSlot.class_name || "";
                      const section = scheduledSlot.section || "";
                      const displayClass = className ? `${className}${section ? ` - ${section}` : ""}` : "";
                      const cellEndTime = scheduledSlot.end || timeSlot.end;

                      return (
                        <StyledTableCell
                          key={`${day}-${i}`}
                          colSpan={span}
                          sx={{
                            fontWeight: subject === "LUNCH BREAK" ? 600 : 400,
                            backgroundColor: subject === "LUNCH BREAK" ? (isDark ? "#2f1b1b" : "#fff5f5") : "inherit",
                            textAlign: "left",
                            padding: "8px",
                            verticalAlign: "middle",
                          }}
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <div style={{ fontWeight: 600 }}>{subject}</div>
                            {displayClass && <div style={{ fontSize: 12, opacity: 0.8 }}>{displayClass}</div>}
                            {span > 1 && subject && (
                              <div style={{ fontSize: 11, opacity: 0.7 }}>
                                ({timeSlot.start} - {cellEndTime})
                              </div>
                            )}
                          </div>
                        </StyledTableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography sx={{ mt: 2 }}>No timetable found. Please select a teacher and click Search.</Typography>
      )}

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}