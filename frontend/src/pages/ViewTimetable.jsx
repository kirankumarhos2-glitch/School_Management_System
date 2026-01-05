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
} from "@mui/material";
import { height, styled } from "@mui/system";
import { useNavigate, useLocation } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Snackbar, Alert } from "@mui/material";

  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  // Default to null if no role found, converts "0" string to 0 number
  const userRole = userData.role !== undefined ? Number(userData.role) : null; 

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

const API_BASE = "/timetable";

/**
 * Helper function to convert 12-hour time to minutes for comparison.
 * @param {string} time - Time string in "HH:MM AM/PM" format.
 * @returns {number} Time in minutes from midnight.
 */
const toMinutes = (time) => {
  if (!time) return 0; // <--- return 0 if null/undefined

  const parts = time.split(" ");
  const timePart = parts[0];
  const period = parts.length > 1 ? parts[1] : null;

  let [h, m] = timePart.split(":").map(Number);
  m = m || 0;

  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
};


export default function ViewTimeTable() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [schedule, setSchedule] = useState(null);
  const [allSlots, setAllSlots] = useState([]); 
  const [snackbar, setSnackbar] = useState({
  open: false,
  message: "",
  severity: "success",
  });

 const handleCloseSnackbar = () => {
  setSnackbar({ ...snackbar, open: false });
};

  const navigate = useNavigate();
  const location = useLocation();

  const commonTextFieldStyle = {
    flex: 1,
    width: { xs: "100%", sm: "auto" },
    height:"30",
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


const handleExportPDF = () => {
  if (!schedule || allSlots.length === 0) return;

  const doc = new jsPDF();
  doc.setFontSize(16);

  const className = classes.find((cls) => String(cls.id) === selectedClass)?.name || "";
  const sectionName = selectedSection || "";
  const titleText = `Timetable\nClass: ${className}  Section: ${sectionName}`;

  // Center text horizontally
  const pageWidth = doc.internal.pageSize.getWidth();
  const titleLines = titleText.split("\n");
  titleLines.forEach((line, i) => {
    const textWidth = doc.getTextWidth(line);
    doc.text(line, (pageWidth - textWidth) / 2, 15 + i * 8); // 8 = line spacing
  });

  // Build header row
  const headers = ["Day", ...allSlots.map((slot, i) => `Period ${i + 1}\n(${slot.start}-${slot.end})`)];

  // Build body rows
  const body = weekdays.map((day) => {
    const daySlots = schedule[day] || [];
    const row = [day];

    allSlots.forEach((timeSlot) => {
      const scheduledSlot = daySlots.find((s) => s.start === timeSlot.start);
      if (scheduledSlot) {
        let text = scheduledSlot.subject || "";
        if (scheduledSlot.teacher) text += `\n(${scheduledSlot.teacher})`;
        row.push(text);
      } else {
        row.push("");
      }
    });

    return row;
  });

  // Generate table
  autoTable(doc, {
    head: [headers],
    body: body,
    startY: 15 + titleLines.length * 8 + 5, // leave space after title
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [111, 111, 111], textColor: 255, fontStyle: "bold" },
  });

  doc.save(`Timetable_${className}_${sectionName || ""}.pdf`);
};



  useEffect(() => {
  const loadData = async () => {
    try {
      const res = await API.get(API_BASE);
      const data = res.data;

      // Save unique classes with both id and name
      const uniqueClasses = [];
      const seen = new Set();

      data.forEach((t) => {
        if (!seen.has(t.class_id)) {
          seen.add(t.class_id);
          uniqueClasses.push({ id: t.class_id, name: t.class_name });
        }
      });

      setClasses(uniqueClasses);

      if (selectedClass) {
        const filteredSections = data
          .filter((t) => String(t.class_id) === selectedClass)

          .map((t) => t.section);
        setSections([...new Set(filteredSections)]);
      }
    } catch (error) {
      console.error("Error fetching timetables:", error);
    }
  };
  loadData();
}, [selectedClass]);


  const handleFetchTimetable = async () => {
    if (!selectedClass || !selectedSection) return;
    try {
      const res = await API.get(
        `/timetable/view/${selectedClass}`
      );
      const timetable = res.data;

      if (!timetable) {
        setSchedule(null);
        setAllSlots([]);
        return;
      }

      const dayWiseSlots = timetable.dayWiseSlots || {};

      
      let allIndividualTimes = [];
      const allScheduledSlots = Object.values(dayWiseSlots).flat();
      
      allScheduledSlots.forEach((slot) => {
          if (slot.start) allIndividualTimes.push(slot.start);
          if (slot.end) allIndividualTimes.push(slot.end);
      });
      

      allIndividualTimes = Array.from(new Set(allIndividualTimes)).sort((a, b) => toMinutes(a) - toMinutes(b));
      
      
      let gridSlots = [];
      for (let i = 0; i < allIndividualTimes.length - 1; i++) {
          const start = allIndividualTimes[i];
          const end = allIndividualTimes[i + 1];
          // Only create a slot if the end time is after the start time
          if (toMinutes(start) < toMinutes(end)) {
              gridSlots.push({ start, end });
          }
      }
      
   
      gridSlots = gridSlots.filter(gridSlot => {
        const gridStartMinutes = toMinutes(gridSlot.start);
        const gridEndMinutes = toMinutes(gridSlot.end);
        
        // Check if any scheduled slot in the entire timetable covers this grid slot
        return allScheduledSlots.some(scheduledSlot => {
          const scheduledStartMinutes = toMinutes(scheduledSlot.start);
          const scheduledEndMinutes = toMinutes(scheduledSlot.end);

          return (
            scheduledStartMinutes <= gridStartMinutes &&
            scheduledEndMinutes >= gridEndMinutes
          );
        });
      });
      
      setAllSlots(gridSlots);
      setSchedule(dayWiseSlots);
    } catch (error) {
      console.error("Error fetching timetable:", error);
    }
  };

  // const handleDeleteTimetable = async () => {
  //   if (!selectedClass || !selectedSection) return;
  //   try {
  //     await API.delete(`/timetable/delete/${selectedClass}`);
  //     setSchedule(null);
  //     setSelectedClass("");
  //     setSelectedSection("");
  //     // Re-fetch data to update available classes/sections after deletion
  //     const res = await API.get(API_BASE);
  //     const data = res.data;
  //     setClasses([...new Set(data.map((t) => t.class_name))]);
  //     setSections([]);
  //   } catch (error) {
  //     console.error("Error deleting timetable:", error);
  //   }
  // };


  const handleDeleteTimetable = async () => {
  if (!selectedClass || !selectedSection) return;

  // ✅ Ask for confirmation
  const confirmDelete = window.confirm(
    `Are you sure you want to delete the timetable for Class ?`
  );

  if (!confirmDelete) return;

  try {
    await API.delete(`/timetable/delete/${selectedClass}`);
    setSchedule(null);
    setSelectedClass("");
    setSelectedSection("");

    // Re-fetch data after deletion
    const res = await API.get(API_BASE);
    const data = res.data;
    setClasses([...new Set(data.map((t) => t.class_name))]);
    setSections([]);

    // ✅ Show success snackbar
    setSnackbar({
      open: true,
      message: "Timetable deleted successfully!",
      severity: "success",
    });
  } catch (error) {
    console.error("Error deleting timetable:", error);

    setSnackbar({
      open: true,
      message: "Failed to delete timetable. Please try again.",
      severity: "error",
    });
  }
};

const handleEditNavigate = () => {
  navigate(`/EditTimetable/${selectedClass}`);
};


  const weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  
  /**
   * Finds the actual scheduled subject/break for a given grid starting time.
   * @param {string} gridStartTime - The start time of the current standard grid column.
   * @param {Array} daySlots - The scheduled slots for the current day.
   * @returns {Object} The matching scheduled slot or an empty object.
   */
  const getDaySlotStartingAt = (gridStartTime, daySlots) => {
      // Find the subject that *starts* at this specific time.
      return daySlots.find(s => s.start === gridStartTime) || {};
  }
  
  /**
   * Calculates the colSpan for a scheduled slot.
   * @param {Object} daySlot - The scheduled period (with start/end).
   * @param {number} currentGridSlotIndex - The index of the current grid column.
   * @param {Array} gridSlots - The list of all standard time slots (allSlots).
   * @returns {number} The number of grid columns this slot spans.
   */
  const calculateColSpan = (daySlot, currentGridSlotIndex, gridSlots) => {
      if (!daySlot || !daySlot.start || !daySlot.end) return 1;

      const daySlotStartMinutes = toMinutes(daySlot.start);
      const daySlotEndMinutes = toMinutes(daySlot.end);
      let spanCount = 0;

      // Iterate from the current grid slot until the period's end time is reached or passed.
      for (let i = currentGridSlotIndex; i < gridSlots.length; i++) {
          const gridSlot = gridSlots[i];
          const gridSlotStartMinutes = toMinutes(gridSlot.start);
          const gridSlotEndMinutes = toMinutes(gridSlot.end);
          
          // A grid slot is covered if its start is the same as the period's start (or after) 
          // AND its end is at or before the period's end.
          if (gridSlotStartMinutes >= daySlotStartMinutes && gridSlotEndMinutes <= daySlotEndMinutes) {
              spanCount++;
          } else {
              break; 
          }
      }
      return spanCount > 0 ? spanCount : 1; 
  };


  return (
    <Box sx={{ p: 3, fontFamily: "Poppins, sans-serif" }}>
      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        {/* Class Dropdown */}
        <TextField
          select
          label="Class"
          required
          value={selectedClass}
          onChange={(e) => {
            setSelectedClass(e.target.value);
            setSelectedSection("");
            setSchedule(null);
          }}
          sx={commonTextFieldStyle}
          InputProps={{
            style: { fontFamily: "Poppins, sans-serif", height: 42 },
          }}
          InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              color: theme.palette.text.secondary,
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
        >
          <MenuItem value="">Select Class</MenuItem>
          {classes.map((cls, idx) => (
            <MenuItem key={idx} value={String(cls.id)}>
              {cls.name}
            </MenuItem>
          ))}
        </TextField>



        {/* Section Dropdown */}
        <TextField
          select
          label="Section"
          required
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
          disabled={!selectedClass}
          sx={commonTextFieldStyle}
          InputProps={{
            style: { fontFamily: "Poppins, sans-serif", height: 42 },
          }}
          InputLabelProps={{
            sx: {
              fontFamily: "Poppins, sans-serif",
              top: "-15%",
              color: theme.palette.text.secondary,
              "&.Mui-focused": { color: "#7b1fa2" },
            },
          }}
        >
          <MenuItem value="">Select Section</MenuItem>
          {sections.map((sec, idx) => (
            <MenuItem key={idx} value={sec}>
              {sec}
            </MenuItem>
          ))}
        </TextField>

        {/* Search Button */}
        <Button
          variant="contained"
          onClick={handleFetchTimetable}
          sx={{
            backgroundColor: "#162c99",
            textTransform: "none",
            // borderRadius: "30px",
            px: 3,
            // py: 1,
            fontFamily: "Poppins, sans-serif",
          }}
          disabled={!selectedClass || !selectedSection}
        >
          Search
        </Button>
      </Box>

      {/* Timetable Display */}
      {schedule && allSlots.length > 0 ? (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: 2,
            boxShadow: 2,
            overflowX: "auto",
            backgroundColor: isDark ? "#1E1E2F" : "#fff",
          }} >
          <Table sx={{ minWidth: 1000 }}>
            <TableHead>
              <TableRow>
                <StyledTableHeadCell
                  sx={{
                    position: "sticky",
                    left: 0,
                    zIndex: 2,
                    background: isDark ? "#2A2A40" : "rgba(244, 240, 255, 1)", 
                  }}
                >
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
                    <StyledTableCell
                      sx={{
                        fontWeight: 600,
                        position: "sticky",
                        left: 0,
                        zIndex: 1,
                        color: "#4A5CFF",
                        backgroundColor: isDark ? "#2A2A40" : "#f9f9f9",
                      }}
                    >
                      {day}
                    </StyledTableCell>
                    
                    {allSlots.map((timeSlot, i) => {
                      if (skipCounter > 0) {
                        // Skip rendering cells covered by a previous colSpan
                        skipCounter--;
                        return null; 
                      }

                     
                      const scheduledSlot = getDaySlotStartingAt(timeSlot.start, daySlots);
                      
                     
                      const span = calculateColSpan(scheduledSlot, i, allSlots);
                      
                      // 3. Set the counter to skip subsequent cells
                      skipCounter = span - 1;
                      
                      const cellSubject = scheduledSlot.subject || "";
                      const cellEndTime = scheduledSlot.end || timeSlot.end;


                      return (
                        <StyledTableCell
                          key={`${day}-${i}`}
                          colSpan={span} // Apply the calculated span
                          sx={{
                            color:
                              cellSubject === "LUNCH BREAK"
                                ? isDark
                                  ? "white"
                                  : "black"
                                : theme.palette.text.primary,
                            fontWeight: cellSubject === "LUNCH BREAK" ? "600" : "400",
                            backgroundColor:
                              cellSubject === "LUNCH BREAK"
                                ? isDark
                                  ? "#2f1b1b"
                                  : "#fff5f5"
                                : "inherit",
                          }}
                        >
                          <div
                            style={{
                              position: "relative",
                              minHeight: "50px", // set desired cell height
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "center", // vertically center the subject
                              padding: "4px", // optional padding inside cell
                            }}
                          >
                            <div>{cellSubject}</div>
                            {scheduledSlot.teacher && (
                              <div
                                style={{
                                  position: "absolute",
                                  // top: "2px",
                                  bottom: "-8px",
                                  right: "9px",
                                  fontSize: "12px",
                                  opacity: 0.9,
                                  fontWeight:500,
                               
                                }}
                              >
                                ({scheduledSlot.teacher})
                              </div>
                            )}
                          </div>


                          {/* <div>{cellSubject}</div> */}
                
                          {span > 1 && cellSubject && (
                            <div
                              style={{
                                fontSize: "10px",
                                opacity: 0.7,
                                marginTop: "2px",
                              }}
                            >
                              ({timeSlot.start} - {cellEndTime})
                            </div>
                          )}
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
        <Typography sx={{ mt: 2, fontFamily: "Poppins" }}>
          No timetable found. Please select Class & Section and click Search.
        </Typography>
      )}

     <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <Box sx={{ mt: 3 }}>
             {(userRole === 0 || userRole === 1) && (
        <Button
          onClick={handleEditNavigate}
          variant="contained"

         sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#c31a30ff" },
                textTransform: "none",
                fontWeight: 600,
              }}
        >
          Edit Time Table
        </Button>
             )}
              {(userRole === 0 || userRole === 1) && (
        <Button
          onClick={handleDeleteTimetable}
          variant="contained"
          color="error"
          sx={{
            textTransform: "none",
            bgcolor: "#c11a1aff",
            // borderRadius: "8px",
            fontFamily: "Poppins",
            ml: 2,
            px: 3,
            // py: 1,
            fontWeight: 600,
          }}
          disabled={!selectedClass || !selectedSection}
        >
          Delete Timetable
        </Button>
              )}

        <Button
          onClick={handleExportPDF}
          variant="contained"
          color="primary"
          sx={{
            textTransform: "none",
            // borderRadius: "8px",
            bgcolor: "#1a3cc1",
            fontFamily: "Poppins",
            mx: 2,
            px: 4,
            // py: 1,
            fontWeight: 600,
          }}
          disabled={!schedule || allSlots.length === 0}
        >
          Export PDF
        </Button>
      </Box>
    </Box>
  );
}