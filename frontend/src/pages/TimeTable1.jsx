import React, { useState, useEffect, useMemo } from "react";
import API from "../api";
import {
  Box,
  Button,
  MenuItem,
  Paper,
  TextField,
  Typography,
  Select,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { styled } from "@mui/system";
import { useLocation } from "react-router-dom";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
// import axios from "axios";

const Container = styled(Box)(() => ({
  padding: "20px",
  fontFamily: "'Poppins', sans-serif",
}));

const Cell = styled(Box)(({ theme }) => ({
  borderRight: `1px solid ${theme.palette.divider}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  textAlign: "center",
  padding: "8px",
  fontSize: "13px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.default,
}));

const HeaderCell = styled(Cell)(({ theme }) => ({
  fontWeight: 600,
  backgroundColor: theme.palette.mode === "dark" ? "#2A2A40" : "#f9f9ff",
  color: theme.palette.mode === "dark" ? "#b0baff" : "#5c5ca8",
  whiteSpace: "nowrap",
}));

const TableWrapper = styled(Paper)(() => ({
  marginTop: "20px",
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: "8px",
  overflowX: "auto",
  display: "grid",
  gridTemplateColumns: `repeat(${maxPeriods + 1}, 1fr)`,
  backgroundColor: theme.palette.background.paper,
}));

const makeDay = (len) =>
  Array.from({ length: len }, () => ({ start: "", end: "", subject: "" }));

const Timetable = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const location = useLocation();

  // Props from navigation
  const { schedule, selectedClass, selectedSection } = location.state || {};
  const isEditMode = !!schedule;

  // ---------- State ----------
  const [formData, setFormData] = useState({
    className: "",
    section: "",
  });

  const [slotsPerDay, setSlotsPerDay] = useState({ weekday: 8, saturday: 5 });


  const initialSlots = useMemo(
    () => ({
      Monday: makeDay(slotsPerDay.weekday),
      Tuesday: makeDay(slotsPerDay.weekday),
      Wednesday: makeDay(slotsPerDay.weekday),
      Thursday: makeDay(slotsPerDay.weekday),
      Friday: makeDay(slotsPerDay.weekday),
      Saturday: makeDay(slotsPerDay.saturday),
      Sunday: [null],
    }),
    [slotsPerDay]
  );

  const [classesList, setClassesList] = useState([]);
  const [sectionsList, setSectionsList] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [dayWiseSlots, setDayWiseSlots] = useState(initialSlots);


  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [addedClassSection, setAddedClassSection] = useState(null);

  const [classSectionMap, setClassSectionMap] = useState({});

  useEffect(() => {
    (async () => {
      try {
        // fetch classes + sections in one call
        const res = await API.get("/admin/attendance/classes-list");
        const rows = Array.isArray(res.data) ? res.data : (res.data?.data || []);

        // extract unique classes
        const uniqueClasses = [...new Set(rows.map(item => item.name).filter(Boolean))];
        setClassesList(uniqueClasses);

        // build map { className: [sections...] }
        const map = {};
        rows.forEach(item => {
          if (!map[item.name]) map[item.name] = [];
          if (item.section) map[item.name].push(item.section);
        });
        setClassSectionMap(map);

        // subjects


      } catch (err) {
        console.error("Error fetching classes/sections/subjects:", err);
      }
    })();
  }, []);


  useEffect(() => {
    if (formData.className) {
      setSectionsList(classSectionMap[formData.className] || []);
    } else {
      setSectionsList([]);
    }
  }, [formData.className, classSectionMap]);

useEffect(() => {
  if (isEditMode && selectedClass && selectedSection) {
    API
      .get(`/timetable/view/${selectedClass}/${selectedSection}`)
      .then(res => {
        const timetable = res.data;
        if (timetable) {
          setFormData({
            className: selectedClass, // ✅ consistent naming
            section: selectedSection,
          });

          // merge backend slots into frontend
          setDayWiseSlots(prev => {
            const updated = { ...prev };
            Object.keys(timetable.dayWiseSlots || {}).forEach(day => {
              updated[day] = (timetable.dayWiseSlots[day] || []).map((slot, idx) => ({
                ...prev[day]?.[idx],
                ...slot,
              }));
            });
            return updated;
          });

          // normalize slotsPerDay
          if (typeof timetable.slotsPerDay === "number") {
            // backend gave just a single number → use for both weekday & saturday
            setSlotsPerDay({
              weekday: timetable.slotsPerDay,
              saturday: timetable.slotsPerDay, // ✅ no more hardcoded 5
            });
          } else if (timetable.slotsPerDay?.weekday || timetable.slotsPerDay?.saturday) {
            // backend gave an object
            setSlotsPerDay({
              weekday: timetable.slotsPerDay.weekday,
              saturday: timetable.slotsPerDay.saturday,
            });
          }

          setAddedClassSection({
            class_name: selectedClass,
            section: selectedSection,
          });
        }
      })
      .catch(err => console.error("Error fetching timetable", err));
  }
}, [isEditMode, selectedClass, selectedSection]);


useEffect(() => {
  if (formData.className && formData.section) {
    API .get("/timetable/subjects", {
        params: {
          class_name: formData.className,
          section: formData.section,
        },
      })
      .then((res) => {
        const subjects = res.data.map((s) => s.name);
        setSubjectsList([...subjects, "LUNCH BREAK"]);
      })
      .catch((err) => console.error("Error fetching subjects:", err));
  } else {
    setSubjectsList([]); // reset when not selected
  }
}, [formData.className, formData.section]);




useEffect(() => {
  setDayWiseSlots((prev) => {
    const updated = { ...prev };
    const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    // Rebuild weekdays safely
    weekdays.forEach((day) => {
      const existing = prev[day] || [];
      updated[day] = [
        ...existing.slice(0, slotsPerDay?.weekday || 0),
        ...makeDay((slotsPerDay?.weekday || 0) - existing.length),
      ];
    });

    // Rebuild Saturday separately, no leaking references
    const saturdayExisting = prev.Saturday || [];
    updated.Saturday = Array.from({ length: slotsPerDay?.saturday || 0 }, (_, i) => {
      return {
        start: saturdayExisting[i]?.start || "",
        end: saturdayExisting[i]?.end || "",
        subject: saturdayExisting[i]?.subject || "",
      };
    });

    return updated;
  });
}, [slotsPerDay]);




  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSlotChange = (day, idx, field, value) => {
    setDayWiseSlots((prev) => ({
      ...prev,
      [day]: prev[day].map((slot, i) =>
        i === idx ? { ...slot, [field]: value } : slot
      ),
    }));
  };

  const handleSubmit = async () => {
    const hasValidSlot = Object.values(dayWiseSlots).some((slots) =>
      slots.some((slot) => slot && slot.start && slot.end && slot.subject)
    );

    if (!hasValidSlot) {
      setSnackbar({
        open: true,
        message: "Please add at least one subject with time before saving!",
        severity: "error",
      });
      return;
    }

    const newTimetable = {
      ...formData,
      dayWiseSlots,
      slotsPerDay
    };

    try {
      if (isEditMode) {
        await API.put("/timetable/edit", newTimetable);
        setSnackbar({
          open: true,
          message: "Timetable updated successfully!",
          severity: "success",
        });
      } else {
        await API.post("/timetable/create-assign", newTimetable);
        setSnackbar({
          open: true,
          message: "Timetable submitted successfully!",
          severity: "success",
        });
      }
    } catch (error) {
      console.error("Error saving timetable", error);
      setSnackbar({
        open: true,
        message: "Error saving timetable!",
        severity: "error",
      });
    }
  };

  const handleReset = () => {
    setFormData({ className: "", section: "" });
    setAddedClassSection(null);
    setDayWiseSlots(initialSlots);
  };


  const maxPeriods = Math.max(slotsPerDay.weekday, slotsPerDay.saturday);


  const TableWrapper = styled(Paper)(() => ({
    marginTop: "20px",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    overflowX: "auto",
    display: "grid",
    gridTemplateColumns: `repeat(${maxPeriods + 1}, 1fr)`,
    backgroundColor: theme.palette.background.paper,
  }));

  return (
    <Container>
      {!isEditMode && (
        <Box mt={3}>
          {/* Class/Section selectors */}
          <Box
            display="flex"
            flexDirection={isMobile ? "column" : "row"}
            alignItems="center"
            gap={2}
            p={2}
            minWidth={isMobile ? "auto" : 500}
          >
            <TextField
              select
              name="className"
              label="Class"
              required
              value={formData.className || ""}
              onChange={handleChange}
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
              sx={{
                width: { xs: "100%", sm: "auto" },
                flex: 1,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  backgroundColor: isDark
                    ? theme.palette.background.default
                    : "#ffffff",
                  "& fieldset": {
                    borderColor: isDark ? "#ffffff" : "#7b1fa2",
                  },
                  "&:hover fieldset": { borderColor: "#7b1fa2" },
                  "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                },
                "& .MuiInputBase-input": {
                  py: 0.5,
                  color: theme.palette.text.primary,
                },
              }}
            >
              <MenuItem value="">Select</MenuItem>
              {classesList.map((cls) => (
                <MenuItem key={cls} value={cls}>
                  {cls}
                </MenuItem>
            
              ))}
            </TextField>
            <TextField
              select
              name="section"
              label="Section"
              value={formData.section || ""}
              onChange={handleChange}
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
              sx={{
                width: { xs: "100%", sm: "auto" },
                flex: 1,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  backgroundColor: isDark
                    ? theme.palette.background.default
                    : "#ffffff",
                  "& fieldset": {
                    borderColor: isDark ? "#ffffff" : "#7b1fa2",
                  },
                  "&:hover fieldset": { borderColor: "#7b1fa2" },
                  "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                },
                "& .MuiInputBase-input": {
                  py: 0.5,
                  color: theme.palette.text.primary,
                },
              }}
            >
              <MenuItem value="">Select</MenuItem>
              {sectionsList.map((sec) => (
                <MenuItem key={sec} value={sec}>
                  {sec}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              type="number"
              label="Weekday Periods"
              value={slotsPerDay.weekday}
              onChange={(e) =>
                setSlotsPerDay({ ...slotsPerDay, weekday: Number(e.target.value) })
              }
              // inputProps={{ min: 1, max: 12 }}
              // size="small"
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
              sx={{
                width: { xs: "100%", sm: "auto" },
                flex: 1,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  backgroundColor: isDark
                    ? theme.palette.background.default
                    : "#ffffff",
                  "& fieldset": {
                    borderColor: isDark ? "#ffffff" : "#7b1fa2",
                  },
                  "&:hover fieldset": { borderColor: "#7b1fa2" },
                  "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                },
                "& .MuiInputBase-input": {
                  py: 0.5,
                  color: theme.palette.text.primary,
                },
              }}
            />
            <TextField
              type="number"
              label="Saturday Slots"
              value={slotsPerDay.saturday}
              onChange={(e) =>
                setSlotsPerDay({ ...slotsPerDay, saturday: Number(e.target.value) })
              }
              // inputProps={{ min: 1, max: 12 }}
              // size="small"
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
              sx={{
                width: { xs: "100%", sm: "auto" },
                flex: 1,
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  backgroundColor: isDark
                    ? theme.palette.background.default
                    : "#ffffff",
                  "& fieldset": {
                    borderColor: isDark ? "#ffffff" : "#7b1fa2",
                  },
                  "&:hover fieldset": { borderColor: "#7b1fa2" },
                  "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                },
                "& .MuiInputBase-input": {
                  py: 0.5,
                  color: theme.palette.text.primary,
                },
              }}
            />
            <Button
              variant="contained"
              sx={{
                width: { xs: "100%", sm: "auto" },
                backgroundColor: "#6d70f9",
                textTransform: "none",
                borderRadius: "30px",
                px: 3,
                py: 1,
                fontFamily: "'Poppins', sans-serif",
              }}
              onClick={() => {
                if (!formData.className || !formData.section) return;
                setAddedClassSection({
                  className: formData.className,
                  section: formData.section,
                });
              }}
            >
              Add
            </Button>
          </Box>
        </Box>
      )}

      {/* Timetable Table */}
      {addedClassSection && (
        <Box textAlign="center" mt={3}>
          <Typography variant="h6" fontWeight={600}>
            Class: {addedClassSection.className} | Section: {addedClassSection.section}
          </Typography>

          <Box mt={3}>
            <TableWrapper>
              {/* Header (Use Monday as the template for weekday timings) */}
              <HeaderCell>Days</HeaderCell>
              {Array.from({ length: maxPeriods }).map((_, idx) => {
                const mondaySlot = dayWiseSlots["Monday"]?.[idx] || {
                  start: "",
                  end: "",
                };
                return (
                  <HeaderCell
                    key={idx}
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <TimePicker
                        label="Start Time"
                        value={
                          mondaySlot.start
                            ? dayjs(mondaySlot.start, "hh:mm A")
                            : null
                        }
                        onChange={(newValue) =>
                          ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].forEach((day) =>
                            handleSlotChange(
                              day,
                              idx,
                              "start",
                              newValue ? newValue.format("hh:mm A") : ""
                            )
                          )
                        }
                        ampm
                        slotProps={{
                          textField: {
                            size: "small",
                            sx: { width: "100px", borderRadius: 2 },
                            InputLabelProps: {
                              sx: {
                                fontSize: "12px",
                                fontWeight: "700",
                                top: "2px",
                                left: "-3px",
                              },
                            },
                          },
                          openPickerButton: { sx: { "& svg": { fontSize: 18 } } },
                        }}
                      />

                      <TimePicker
                        label="End Time"
                        value={
                          mondaySlot.end
                            ? dayjs(mondaySlot.end, "hh:mm A")
                            : null
                        }
                        onChange={(newValue) =>
                          ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].forEach((day) =>
                            handleSlotChange(
                              day,
                              idx,
                              "end",
                              newValue ? newValue.format("hh:mm A") : ""
                            )
                          )
                        }
                        ampm
                        slotProps={{
                          textField: {
                            size: "small",
                            sx: { width: "100px", borderRadius: 2 },
                            InputLabelProps: {
                              sx: {
                                fontSize: "12px",
                                fontWeight: "700",
                                top: "2px",
                                left: "-3px",
                              },
                            },
                          },
                          openPickerButton: { sx: { "& svg": { fontSize: 18 } } },
                        }}
                      />
                    </LocalizationProvider>
                  </HeaderCell>
                );
              })}

              {/* Weekday Rows */}
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(
                (day, rowIdx) => (
                  <React.Fragment key={rowIdx}>
                    <Cell sx={{ fontWeight: 600, color: "#6d70f9" }}>{day}</Cell>
                    {Array.from({ length: maxPeriods }).map((_, colIdx) => {
                      const slot = dayWiseSlots[day][colIdx] || {
                        subject: "",
                      };
                      return (
                        // <Cell key={colIdx}>
                        //   <Select
                        //     size="small"
                        //     value={slot.subject || ""}
                   
                        //     onChange={(e) => {
                        //       if (!slot.start || !slot.end) {

                        //         setSnackbar({
                        //           open: true,
                        //           message: "Please select Start & End time before assigning a subject!",
                        //           severity: "error",
                        //         });
                        //         return;
                        //       }
                        //       handleSlotChange(day, colIdx, "subject", e.target.value);
                        //     }}
                        //     displayEmpty
                        //     sx={{ minWidth: 100, borderRadius: 2 }}
                        //   >
                        //     <MenuItem value="">Select</MenuItem>
                        //     {subjectsList.map((subj) => (
                        //       <MenuItem key={subj} value={subj}>
                        //         {subj}
                        //       </MenuItem>
                        //     ))}
                        //   </Select>
                        // </Cell>
                        <Cell
  key={colIdx}
  sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}
>
  <Select
    size="small"
    value={slot.subject || ""}
    onChange={(e) => {
      if (!slot.start || !slot.end) {
        setSnackbar({
          open: true,
          message: "Please select Start & End time before assigning a subject!",
          severity: "error",
        });
        return;
      }
      handleSlotChange(day, colIdx, "subject", e.target.value);
    }}
    displayEmpty
    sx={{ minWidth: 100, borderRadius: 2 }}
  >
    <MenuItem value="">Select</MenuItem>
    {subjectsList.map((subj) => (
      <MenuItem key={subj} value={subj}>
        {subj}
      </MenuItem>
    ))}
  </Select>

  {/* Editable Start & End Times in Row */}
  <LocalizationProvider dateAdapter={AdapterDayjs}>
    <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}> 
      {/* Row layout */}
      <TimePicker
        label="Start"
        value={slot.start ? dayjs(slot.start, "hh:mm A") : null}
        onChange={(newValue) =>
          handleSlotChange(day, colIdx, "start", newValue ? newValue.format("hh:mm A") : "")
        }
        ampm
        slotProps={{
          textField: {
            size: "small",
            sx: {
              width: 100, 
              fontSize: 10,
              "& .MuiInputBase-input": { padding: "4px 6px" },
            },
          },
          openPickerButton: { sx: { "& svg": { fontSize: 16, color: "#6d70f9" } } },
        }}
      />

      <TimePicker
        label="End"
        value={slot.end ? dayjs(slot.end, "hh:mm A") : null}
        onChange={(newValue) =>
          handleSlotChange(day, colIdx, "end", newValue ? newValue.format("hh:mm A") : "")
        }
        ampm
        slotProps={{
          textField: {
            size: "small",
            sx: {
              width: 100,
              fontSize: 10,
              "& .MuiInputBase-input": { padding: "4px 6px" },
            },
          },
          openPickerButton: { sx: { "& svg": { fontSize: 16, color: "#6d70f9" } } },
        }}
      />
    </Box>
  </LocalizationProvider>
</Cell>

                      );
                    })}
                  </React.Fragment>
                )
              )}

              {/* Saturday Timings */}
              <React.Fragment>
                <Cell sx={{ fontWeight: 600, color: "#6d70f9" }}>
                  Saturday Timings
                </Cell>                 {Array.from({ length: maxPeriods }).map((_, idx) => {
                  const satSlot = dayWiseSlots["Saturday"]?.[idx] || {
                    start: "",
                    end: "",
                  };
                  return (
                    <HeaderCell
                      key={idx}
                      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                    >
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <TimePicker
                          label="Start Time"
                          value={
                            satSlot.start
                              ? dayjs(satSlot.start, "hh:mm A")
                              : null
                          }
                        onChange={(newValue) =>
    handleSlotChange("Saturday", idx, "start", newValue ? newValue.format("hh:mm A") : "")
}

                          ampm
                          slotProps={{
                            textField: {
                              size: "small",
                              sx: { width: "100px", borderRadius: 2 },
                              InputLabelProps: {
                                sx: {
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  top: "2px",
                                  left: "-3px",
                                },
                              },
                            },
                            openPickerButton: {
                              sx: { "& svg": { fontSize: 18 } },
                            },
                          }}
                        />

                        <TimePicker
                          label="End Time"
                          value={
                            satSlot.end ? dayjs(satSlot.end, "hh:mm A") : null
                          }
                                           onChange={(newValue) =>
    handleSlotChange("Saturday", idx, "end", newValue ? newValue.format("hh:mm A") : "")
}
                          ampm
                          slotProps={{
                            textField: {
                              size: "small",
                              sx: { width: "100px", borderRadius: 2 },
                              InputLabelProps: {
                                sx: {
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  top: "2px",
                                  left: "-3px",
                                },
                              },
                            },
                            openPickerButton: {
                              sx: { "& svg": { fontSize: 18 } },
                            },
                          }}
                        />
                      </LocalizationProvider>
                    </HeaderCell>
                  );
                })}
              </React.Fragment>

              {/* Saturday Periods */}
              <React.Fragment>
                <Cell sx={{ fontWeight: 600, color: "#6d70f9" }}>Saturday</Cell>
                {Array.from({ length: maxPeriods }).map((_, colIdx) => {
                  const slot = dayWiseSlots["Saturday"][colIdx] || {
                    subject: "",
                  };
                  return (
                    <Cell key={colIdx}>
                      <Select
                        size="small"
                        value={slot.subject || ""}


                        onChange={(e) => {
                          if (!slot.start || !slot.end) {

                            setSnackbar({
                              open: true,
                              message: "Please select Start & End time before assigning a subject!",
                              severity: "error",
                            });
                            return;
                          }
                          handleSlotChange("Saturday", colIdx, "subject", e.target.value);
                        }}
                        displayEmpty
                        sx={{ minWidth: 100, borderRadius: 2 }}
                      >
                        <MenuItem value="">Select</MenuItem>
                        {subjectsList.map((subj) => (
                          <MenuItem key={subj} value={subj}>
                            {subj}
                          </MenuItem>
                        ))}
                      </Select>
                    </Cell>
                  );
                })}
              </React.Fragment>

              {/* Sunday */}
              <React.Fragment>
                <Cell sx={{ fontWeight: 700, color: "red" }}>Sunday</Cell>
                <Cell
                  sx={{
                    fontWeight: 700,
                    fontSize: "18px",
                    letterSpacing: 10,
                    color: "gray",
                    gridColumn: `span ${maxPeriods}`,
                  }}
                >
                  HOLIDAY
                </Cell>
              </React.Fragment>
            </TableWrapper>
          </Box>

          {/* Action Buttons */}
          <Box mt={3} display="flex" gap={2} justifyContent="center">
            <Button
              variant="contained"
              sx={{ backgroundColor: "#6d70f9", px: 4 }}
              onClick={handleSubmit}
            >
              {isEditMode ? "Update Time Table" : "Submit"}
            </Button>
            {!isEditMode && (
              <Button
                variant="contained"
                sx={{ backgroundColor: "#f74541", px: 4 }}
                onClick={handleReset}
              >
                Reset
              </Button>
            )}
          </Box>
        </Box>
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <MuiAlert
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Container>
  );
};

export default Timetable; 