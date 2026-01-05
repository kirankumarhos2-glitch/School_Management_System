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
import { styled } from "@mui/system";
import { useNavigate, useLocation } from "react-router-dom";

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
    const parts = time.split(" ");
    const timePart = parts[0];
    const period = parts.length > 1 ? parts[1] : null;

    if (!timePart) return 0; 

    let [h, m] = timePart.split(":").map(Number);
    m = m || 0;

    // Handle 12-hour format conversion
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

  const navigate = useNavigate();
  const location = useLocation();

  const commonTextFieldStyle = {
    flex: 1,
    width: { xs: "100%", sm: "auto" },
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

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await API.get(API_BASE);
        const data = res.data;
        setClasses([...new Set(data.map((t) => t.class_name))]);

        if (selectedClass) {
          const filteredSections = data
            .filter((t) => t.class_name === selectedClass)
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
        `/timetable/view/${selectedClass}/${selectedSection}`
      );
      const timetable = res.data;

      if (!timetable) {
        setSchedule(null);
        setAllSlots([]);
        return;
      }

      const dayWiseSlots = timetable.dayWiseSlots || {};

      // 1. Collect all unique START and END times from all periods across all days.
      let allIndividualTimes = [];
      const allScheduledSlots = Object.values(dayWiseSlots).flat();
      
      allScheduledSlots.forEach((slot) => {
          if (slot.start) allIndividualTimes.push(slot.start);
          if (slot.end) allIndividualTimes.push(slot.end);
      });
      
      // 2. Filter for unique times and sort them chronologically.
      allIndividualTimes = Array.from(new Set(allIndividualTimes)).sort((a, b) => toMinutes(a) - toMinutes(b));
      
      // 3. Define the smallest, standard time slots (header columns) based on the sorted unique times.
      let gridSlots = [];
      for (let i = 0; i < allIndividualTimes.length - 1; i++) {
          const start = allIndividualTimes[i];
          const end = allIndividualTimes[i + 1];
          // Only create a slot if the end time is after the start time
          if (toMinutes(start) < toMinutes(end)) {
              gridSlots.push({ start, end });
          }
      }
      
      // 4. ***NEW FILTERING STEP: Remove grid slots that don't contain a scheduled subject.***
      // A grid slot is kept if at least one scheduled period completely covers it.
      gridSlots = gridSlots.filter(gridSlot => {
        const gridStartMinutes = toMinutes(gridSlot.start);
        const gridEndMinutes = toMinutes(gridSlot.end);
        
        // Check if any scheduled slot in the entire timetable covers this grid slot
        return allScheduledSlots.some(scheduledSlot => {
          const scheduledStartMinutes = toMinutes(scheduledSlot.start);
          const scheduledEndMinutes = toMinutes(scheduledSlot.end);
          
          // The scheduled slot must start at or before the grid slot's start
          // AND end at or after the grid slot's end.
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

  const handleDeleteTimetable = async () => {
    if (!selectedClass || !selectedSection) return;
    try {
      await API.delete(`/timetable/delete/${selectedClass}/${selectedSection}`);
      setSchedule(null);
      setSelectedClass("");
      setSelectedSection("");
      // Re-fetch data to update available classes/sections after deletion
      const res = await API.get(API_BASE);
      const data = res.data;
      setClasses([...new Set(data.map((t) => t.class_name))]);
      setSections([]);
    } catch (error) {
      console.error("Error deleting timetable:", error);
    }
  };

  const handleEditNavigate = () => {
    navigate("/Timetable", {
      state: {
        schedule,
        selectedClass,
        selectedSection,
      },
    });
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
        >
          <MenuItem value="">Select Class</MenuItem>
          {classes.map((cls, idx) => (
            <MenuItem key={idx} value={cls}>
              {cls}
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
            backgroundColor: "#6d70f9",
            textTransform: "none",
            borderRadius: "30px",
            px: 3,
            py: 1,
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

                      // 1. Find the scheduled slot that STARTS at the current grid timeSlot.start
                      const scheduledSlot = getDaySlotStartingAt(timeSlot.start, daySlots);
                      
                      // 2. Determine how many grid columns this scheduledSlot covers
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
                          <div>{cellSubject}</div>
                          {/* Display the full time span only if it's a merged cell or an empty cell */}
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

      {/* Action Buttons */}
      <Box sx={{ mt: 3 }}>
        <Button
          onClick={handleEditNavigate}
          variant="contained"
          sx={{
            backgroundColor: "#2e7d32", 
            "&:hover": { backgroundColor: "#1b5e20" },
            textTransform: "none",
            borderRadius: "8px",
            fontFamily: "Poppins",
            px: 3,
            py: 1,
            fontWeight: 600,
          }}
          disabled={!schedule}
        >
          Edit Time Table
        </Button>
        <Button
          onClick={handleDeleteTimetable}
          variant="contained"
          color="error"
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            fontFamily: "Poppins",
            ml: 2,
            px: 3,
            py: 1,
            fontWeight: 600,
          }}
          disabled={!selectedClass || !selectedSection}
        >
          Delete Timetable
        </Button>
      </Box>
    </Box>
  );
}