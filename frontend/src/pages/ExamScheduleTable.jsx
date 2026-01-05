// ExamScheduleTable.js  (PART 1)

import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Snackbar,
  Alert,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  useTheme,
  Dialog,
  DialogTitle,
  DialogActions,
} from "@mui/material";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function ExamScheduleTable() {
  const [className, setClassName] = useState("");
  const [year, setYear] = useState("");
  const [examType, setExamType] = useState("");
  const [examName, setExamName] = useState("");
  const [schedule, setSchedule] = useState(null);

  const [allClasses, setAllClasses] = useState([]);
  const [allYears, setAllYears] = useState([]);
  const [allExamTypes, setAllExamTypes] = useState([]);

  // 👇 FULL LIST FROM API (exam_names & exam)
  const [masterExamNames, setMasterExamNames] = useState([]); // all examNames from API
  const [masterExams, setMasterExams] = useState([]);         // all exam codes from API

  // 👇 FILTERED FOR DROPDOWNS
  const [allExamNames, setAllExamNames] = useState([]);       // examNames after filtering by selected exam
  const [exam, setExam] = useState("");                       // selected exam (like "exam-SA1")

  const [schedulesList, setSchedulesList] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const formatDate = (value) =>
    value ? dayjs(value).format("YYYY-MM-DD") : "";

  const formatTime = (value) => {
    if (!value) return "";
    if (dayjs.isDayjs(value)) return value.format("hh:mm A");
    if (typeof value === "string") {
      const parsed = dayjs(value, ["hh:mm A", "HH:mm", "HH:mm:ss"]);
      return parsed.isValid() ? parsed.format("hh:mm A") : value;
    }
    return "";
  };

  // --------------------------------------------------
  // 1️⃣ FETCH FILTER DATA  (same logic as MarksFormPage)
  // --------------------------------------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get("/exam-timetable-filters");

        if (res.data) {
          // Classes
          setAllClasses(res.data.classes || []);

          // Years (stringify like MarksFormPage)
          setAllYears((res.data.years || []).map(String));

          // Exam Types
          setAllExamTypes(res.data.examTypes || []);

          // Store full exam + examNames from backend
          setMasterExamNames(res.data.examNames || []);
          setMasterExams(res.data.exam || []);
        }
      } catch (err) {
        console.error("Error fetching filter data:", err);
        setAllClasses([]);
        setAllYears([]);
        setAllExamTypes([]);
        setMasterExamNames([]);
        setMasterExams([]);
      }
    };

    fetchData();
  }, []);

  // --------------------------------------------------
  // 2️⃣ FILTER examNames BASED ON SELECTED exam
  //     Example: exam = "exam-SA1"
  //     → prefix = "exam"
  //     → match examNames: "exam", "exam1", "exam5"
  // --------------------------------------------------
// Show exam names based ONLY on examType, not exam
// useEffect(() => {
//   if (!examType) {
//     setAllExamNames([]);
//     setExamName("");
//     return;
//   }

//   // Exam Type = Exam → show all examNames
//   if (examType === "Exam") {
//     setAllExamNames(masterExamNames);
//   }

//   // Exam Type = Test → show only test-based names
//   else if (examType === "Test") {
//     const filtered = masterExamNames.filter((name) =>
//       name.toLowerCase().includes("test")
//     );
//     setAllExamNames(filtered);
//   }

//   // Reset examName if not allowed
//   if (!allExamNames.includes(examName)) setExamName("");

// }, [examType, masterExamNames]);













useEffect(() => {
  if (!examType || !year || !className) {
    setAllExamNames([]);
    setExamName("");
    return;
  }

  API.get("/exam-schedules-year", {
    params: {
      className: className,  // ✔ FIXED
      year,
      examType,
      examName: "",
      exam: exam,
    }
  })
    .then(res => {
      const allotments = res.data.allotments || [];

      const names = allotments.map(a => a.examName);

      setAllExamNames(names);

      if (!names.includes(examName)) {
        setExamName("");
      }
    })
    .catch(err => {
      console.error(err);
      setAllExamNames([]);
    });
}, [className, year, examType, exam]); // ✔ FIXED dependency


  // --------------------------------------------------
  // 3️⃣ NORMALIZE SCHEDULE DATA
  // --------------------------------------------------
  const normalizeSchedule = (raw) => {
    if (!raw) return null;
    const normalized = { ...raw };
    const subjectsArr = [];

    if (Array.isArray(raw.subjects) && raw.subjects.length > 0) {
      raw.subjects.forEach((s) => {
        subjectsArr.push({
          subject: s.subject || "",
          date: s.date || "",
          start_time: s.start_time
            ? dayjs(s.start_time, ["hh:mm A", "HH:mm"]).format("hh:mm A")
            : s.fromTime
            ? dayjs(s.fromTime, ["hh:mm A", "HH:mm"]).format("hh:mm A")
            : "",
          end_time: s.end_time
            ? dayjs(s.end_time, ["hh:mm A", "HH:mm"]).format("hh:mm A")
            : s.toTime
            ? dayjs(s.toTime, ["hh:mm A", "HH:mm"]).format("hh:mm A")
            : "",
          totalMarks: s.totalMarks || 0,
          passingMarks: s.passingMarks || 0,
        });
      });
    }

    normalized.subjects = subjectsArr;
    return normalized;
  };
 // ExamScheduleTable.js  (PART 2)
// (Continue directly after PART 1)

  // --------------------------------------------------
  // 4️⃣ FETCH SCHEDULES FROM BACKEND (class + year + filters)
  // --------------------------------------------------
  useEffect(() => {
    if (!className || !year) {
      setSchedulesList([]);
      return;
    }

    let mounted = true;

    const fetchSchedules = async () => {
      try {
        const params = {
          className,
          year,
          examType: examType || undefined,
          examName: examName || undefined,
        };

        const res = await API.get("/exam-schedules-year", { params });

        if (res.data) {
          const allotments = res.data.allotments || res.data || [];

          const apiSchedules = Array.isArray(allotments)
            ? allotments.map(normalizeSchedule)
            : [normalizeSchedule(allotments)];

          if (mounted) {
            setSchedulesList(apiSchedules);
            setSchedule(apiSchedules.length > 0 ? apiSchedules[0] : null);
          }
        }
      } catch (err) {
        console.error("Failed to fetch exam schedules:", err);
        if (mounted) setSchedulesList([]);
      }
    };

    fetchSchedules();

    return () => {
      mounted = false;
    };
  }, [className, year, examType, examName]);

  // --------------------------------------------------
  // 5️⃣ Legacy single schedule fetch (kept)
  // --------------------------------------------------
  const fetchScheduleFromAPI = async (cls, yr, type, name) => {
    try {
      const params = { className: cls, year: yr, examType: type };
      if (name) params.examName = name;

      const res = await API.get("/exam-schedules", { params });

      if (res.data && Array.isArray(res.data.subject) && res.data.subject.length > 0) {
        const scheduleData = {
          ...res.data,
          subjects: res.data.subject.map((subj, idx) => ({
            subject: subj,
            date: res.data.date ? dayjs(res.data.date, "YYYY-MM-DD") : null,
            fromTime: res.data.start_time[idx] || "",
            toTime: res.data.end_time[idx] || "",
          })),
        };

        const allSchedules = JSON.parse(localStorage.getItem("examSchedules")) || [];
        allSchedules.push(scheduleData);
        localStorage.setItem("examSchedules", JSON.stringify(allSchedules));

        setSchedule(scheduleData);
      } else {
        setSchedule(null);
        setSnackbar({
          open: true,
          message: "No schedule data found for selected criteria.",
          severity: "info",
        });
      }
    } catch (err) {
      console.error("Error fetching schedule:", err.message);
      setSnackbar({
        open: true,
        message: "Failed to fetch from backend.",
        severity: "warning",
      });
    }
  };

  // --------------------------------------------------
  // 6️⃣ Search button (optional) – relies on schedulesList
  // --------------------------------------------------
  const handleSearch = () => {
    if (!className || !year || !examType || !examName) {
      setSnackbar({
        open: true,
        message: "Please select Class, Year, Exam/Test Type and Name.",
        severity: "error",
      });
      return;
    }

    const foundInList = schedulesList.find(
      (s) =>
        String(s.className) === String(className) &&
        String(s.year) === String(year) &&
        s.examType === examType &&
        (s.examName === examName || s.testName === examName)
    );

    if (foundInList) {
      setSchedule(foundInList);
    } else {
      fetchScheduleFromAPI(className, year, examType, examName);
      setSnackbar({
        open: true,
        message: "Fetching data from backend...",
        severity: "info",
      });
    }
  };

  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  // --------------------------------------------------
  // 7️⃣ LocalStorage helpers for update/delete
  // --------------------------------------------------
  const saveSchedulesToLocal = (list) => {
    localStorage.setItem("examSchedules", JSON.stringify(list));
  };

  const updateScheduleInParent = (updated) => {
    const list = JSON.parse(localStorage.getItem("examSchedules")) || [];
    const idx = list.findIndex(
      (s) =>
        s.examName === updated.examName &&
        s.className === updated.className &&
        s.examType === updated.examType
    );

    if (idx !== -1) {
      list[idx] = updated;
    } else {
      list.push(updated);
    }

    saveSchedulesToLocal(list);

    setSchedulesList((prev) => {
      const copy = [...prev];
      const i = copy.findIndex(
        (s) =>
          s.examName === updated.examName &&
          s.className === updated.className &&
          s.examType === updated.examType
      );
      if (i !== -1) copy[i] = updated;
      else copy.push(updated);
      return copy;
    });

    setSchedule((curr) => {
      if (
        curr &&
        curr.examName === updated.examName &&
        curr.className === updated.className &&
        curr.examType === updated.examType
      ) {
        return updated;
      }
      return curr;
    });
  };

  const removeScheduleFromParent = (removed) => {
    let list = JSON.parse(localStorage.getItem("examSchedules")) || [];
    list = list.filter(
      (s) =>
        !(
          s.examName === removed.examName &&
          s.className === removed.className &&
          s.examType === removed.examType
        )
    );
    saveSchedulesToLocal(list);

    setSchedulesList((prev) =>
      prev.filter(
        (s) =>
          !(
            s.examName === removed.examName &&
            s.className === removed.className &&
            s.examType === removed.examType
          )
      )
    );

    setSchedule((curr) => {
      if (
        curr &&
        curr.examName === removed.examName &&
        curr.className === removed.className &&
        curr.examType === removed.examType
      ) {
        return null;
      }
      return curr;
    });
  };

  // This is just the list to show
  const displayedSchedules = schedulesList;

  // Helper – find class name from id
  const getSelectedClassName = (classId) => {
    const selectedClassObj = allClasses.find(
      (cls) => String(cls.id) === String(classId)
    );
    return selectedClassObj ? selectedClassObj.name : "Unknown Class";
  };

  // --------------------------------------------------
  // 8️⃣ ScheduleCard component (per schedule)
  // --------------------------------------------------
  function ScheduleCard({ schedule: sched, index }) {
    const [editingIndex, setEditingIndex] = useState(null);
    const [editingData, setEditingData] = useState({
      subject: "",
      date: "",
      fromTime: null,
      toTime: null,
    });
    const [openDelete, setOpenDelete] = useState(false);

    if (!sched) return null;

    const scheduleIdForDom =
      sched.id || `${sched.classId}_${sched.examName || sched.testName}_${index}`;

    const currentClassName = getSelectedClassName(sched.classId);

    const handleEditRow = (idx) => {
      const s = sched.subjects[idx];
      setEditingIndex(idx);

      const startTimeString = s.start_time || s.fromTime || null;
      const endTimeString = s.end_time || s.toTime || null;

      setEditingData({
        date: s.date ? dayjs(s.date).format("YYYY-MM-DD") : "",
        fromTime: startTimeString
          ? dayjs(startTimeString, ["hh:mm A", "HH:mm"])
          : dayjs().hour(0).minute(0),
        toTime: endTimeString
          ? dayjs(endTimeString, ["hh:mm A", "HH:mm"])
          : dayjs().hour(0).minute(0),
      });
    };

    const handleCancelEdit = () => {
      setEditingIndex(null);
    };

    const handleSaveRow = async (idx) => {
      if (!editingData) return;

      const updatedSubjects = [...(sched.subjects || [])];
      const current = updatedSubjects[idx] || {};

      const newStartTime =
        editingData.fromTime &&
        dayjs.isDayjs(editingData.fromTime) &&
        editingData.fromTime.isValid()
          ? editingData.fromTime.format("hh:mm A")
          : current.start_time || current.fromTime || null;

      const newEndTime =
        editingData.toTime &&
        dayjs.isDayjs(editingData.toTime) &&
        editingData.toTime.isValid()
          ? editingData.toTime.format("hh:mm A")
          : current.end_time || current.toTime || null;

      updatedSubjects[idx] = {
        ...current,
        date: editingData.date
          ? dayjs(editingData.date).format("YYYY-MM-DD")
          : current.date || null,
        fromTime: newStartTime,
        start_time: newStartTime,
        toTime: newEndTime,
        end_time: newEndTime,
      };

      const updatedSchedule = { ...sched, subjects: updatedSubjects };

      updateScheduleInParent(updatedSchedule);
      setEditingIndex(null);

      try {
        if (sched.classId) {
          await API.put(
            `/exam-schedules-update/${sched.classId}`,
            updatedSchedule,
            { headers: { "Content-Type": "application/json" } }
          );
        }
        setSnackbar({
          open: true,
          message: "Subject updated successfully",
          severity: "success",
        });
      } catch (err) {
        console.error("Error updating backend:", err.message);
        setSnackbar({
          open: true,
          message: "Failed to update subject on backend.",
          severity: "error",
        });
      }
    };

    const handleDeleteSchedule = async () => {
      try {
        if (sched?.classId && sched?.examType && sched?.examName) {
          await API.delete(`/exam-schedules-delete/${sched.classId}`, {
            data: {
              examType: sched.examType,
              examName: sched.examName,
            },
          });

          setSnackbar({
            open: true,
            message: "Selected exam schedule deleted successfully",
            severity: "success",
          });

          removeScheduleFromParent(sched);
        } else {
          console.warn("Missing schedule details for deletion!");
        }
      } catch (err) {
        console.error("Error deleting schedule:", err);
        setSnackbar({
          open: true,
          message: "Failed to delete selected schedule.",
          severity: "error",
        });
      } finally {
        setOpenDelete(false);
      }
    };
 // ExamScheduleTable.js  (PART 3)
// (Continue directly after PART 2)

    const exportToPDFLocal = () => {
      const element = document.getElementById(
        `schedule-pdf-${scheduleIdForDom}`
      );
      if (!element) {
        setSnackbar({
          open: true,
          message: "Unable to find schedule element for PDF export",
          severity: "error",
        });
        return;
      }

      const clone = element.cloneNode(true);
      clone.querySelectorAll(".no-pdf").forEach((el) => el.remove());
      clone.style.position = "absolute";
      clone.style.top = "-9999px";
      clone.style.left = "-9999px";
      document.body.appendChild(clone);

      html2canvas(clone, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
      })
        .then((canvas) => {
          const imgData = canvas.toDataURL("image/png");
          const pdf = new jsPDF("p", "mm", "a4");
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const imgWidth = pageWidth - 20;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          let y = 10;
          let heightLeft = imgHeight;

          while (heightLeft > 0) {
            pdf.addImage(imgData, "PNG", 10, y, imgWidth, imgHeight);
            heightLeft -= pageHeight;
            if (heightLeft > 0) {
              pdf.addPage();
              y = 0;
            }
          }

          pdf.save(
            `${currentClassName}_${sched?.examName || sched?.testName || "Exam"
            }.pdf`
          );
        })
        .catch((err) => console.error("PDF export error:", err))
        .finally(() => document.body.removeChild(clone));
    };

    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Paper
          id={`schedule-pdf-${scheduleIdForDom}`}
          elevation={0}
          sx={{
            width: { xs: "100%", sm: 1000 },
            borderRadius: "20px",
            border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
            backgroundColor: isDark ? "#1e1e2f" : "#f9f9ff",
            color: isDark ? "#ffffff" : "#000000",
            mb: 2,
          }}
        >
          <Box
            sx={{
              backgroundColor: isDark ? "#2c2c3e" : "#ede9fe",
              py: 1,
              textAlign: "center",
              position: "relative",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: isDark ? "#f9f9ff" : "#4f46e5",
              }}
            >
              {currentClassName} ({sched.year})
            </Typography>

            {sched.examType && (
              <Typography
                variant="subtitle1"
                sx={{ color: isDark ? "#cfcfcf" : "#6b7280" }}
              >
                {sched.examName || sched.testName}
              </Typography>
            )}

            <Box
              className="no-pdf"
              sx={{
                position: "absolute",
                right: 16,
                top: 8,
                display: "flex",
                gap: 1,
              }}
            >
              <Button
                variant="contained"
                size="small"
                sx={{
                  borderRadius: "20px",
                  textTransform: "none",
                  fontFamily: "Poppins",
                  bgcolor: "#6366f1",
                  "&:hover": { bgcolor: "#4f46e5" },
                }}
                onClick={exportToPDFLocal}
              >
                Export to PDF
              </Button>
              <Button
                variant="contained"
                color="error"
                size="small"
                sx={{
                  borderRadius: "20px",
                  textTransform: "none",
                  fontFamily: "Poppins",
                }}
                onClick={() => setOpenDelete(true)}
              >
                Delete Schedule
              </Button>
            </Box>
          </Box>

          <Box sx={{ p: 2 }}>
            <Table sx={{ borderCollapse: "collapse", width: "100%" }}>
              <TableHead
                sx={{
                  backgroundColor: isDark ? "#2c2c3e" : "#ede9fe",
                }}
              >
                <TableRow>
                  <TableCell
                    sx={{
                      color: isDark ? "#ffffff" : "#000000",
                      border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
                    }}
                  >
                    Subject
                  </TableCell>
                  <TableCell
                    sx={{
                      color: isDark ? "#ffffff" : "#000000",
                      border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
                    }}
                  >
                    Date
                  </TableCell>
                  <TableCell
                    sx={{
                      color: isDark ? "#ffffff" : "#000000",
                      border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
                    }}
                  >
                    Day
                  </TableCell>
                  <TableCell
                    sx={{
                      color: isDark ? "#ffffff" : "#000000",
                      border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
                    }}
                  >
                    From
                  </TableCell>
                  <TableCell
                    sx={{
                      color: isDark ? "#ffffff" : "#000000",
                      border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
                    }}
                  >
                    To
                  </TableCell>
                  <TableCell
                    sx={{
                      color: isDark ? "#ffffff" : "#000000",
                      border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
                    }}
                    className="no-pdf"
                    align="center"
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {(sched.subjects || []).map((subj, idx) => (
                  <TableRow
                    key={idx}
                    sx={{
                      backgroundColor: isDark ? "#1e1e2f" : "#ffffff",
                    }}
                  >
                    <TableCell
                      sx={{
                        border: isDark
                          ? "1px solid #555"
                          : "1px solid #d4c4f3",
                      }}
                    >
                      {subj.subject}
                    </TableCell>

                    <TableCell
                      sx={{
                        border: isDark
                          ? "1px solid #555"
                          : "1px solid #d4c4f3",
                      }}
                    >
                      {editingIndex === idx ? (
                        <TextField
                          type="date"
                          value={editingData.date}
                          onChange={(e) =>
                            setEditingData((prev) => ({
                              ...prev,
                              date: e.target.value,
                            }))
                          }
                          size="small"
                          sx={{
                            input: {
                              color: isDark ? "#ffffff" : "#000000",
                              fontSize: "0.9rem",
                            },
                          }}
                        />
                      ) : subj.date ? (
                        dayjs(subj.date).format("YYYY-MM-DD")
                      ) : (
                        "-"
                      )}
                    </TableCell>

                    <TableCell
                      sx={{
                        border: isDark
                          ? "1px solid #555"
                          : "1px solid #d4c4f3",
                      }}
                    >
                      {subj.date
                        ? new Date(subj.date).toLocaleDateString("en-US", {
                            weekday: "long",
                          })
                        : "-"}
                    </TableCell>

                    <TableCell
                      sx={{
                        border: isDark
                          ? "1px solid #555"
                          : "1px solid #d4c4f3",
                      }}
                    >
                      {editingIndex === idx ? (
                        <TimePicker
                          value={editingData.fromTime}
                          onChange={(newValue) =>
                            setEditingData((prev) => ({
                              ...prev,
                              fromTime: newValue,
                            }))
                          }
                          ampm
                          slotProps={{
                            textField: {
                              size: "small",
                              sx: {
                                input: {
                                  color: isDark ? "#ffffff" : "#000000",
                                  fontSize: "0.9rem",
                                },
                              },
                            },
                          }}
                        />
                      ) : (
                        subj.start_time || sched.start_time
                      )}
                    </TableCell>

                    <TableCell
                      sx={{
                        border: isDark
                          ? "1px solid #555"
                          : "1px solid #d4c4f3",
                      }}
                    >
                      {editingIndex === idx ? (
                        <TimePicker
                          value={editingData.toTime}
                          onChange={(newValue) =>
                            setEditingData((prev) => ({
                              ...prev,
                              toTime: newValue,
                            }))
                          }
                          ampm
                          slotProps={{
                            textField: {
                              size: "small",
                              sx: {
                                input: {
                                  color: isDark ? "#ffffff" : "#000000",
                                  fontSize: "0.9rem",
                                },
                              },
                            },
                          }}
                        />
                      ) : (
                        subj.end_time || sched.end_time
                      )}
                    </TableCell>

                    <TableCell
                      className="no-pdf"
                      align="center"
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 1,
                        border: isDark
                          ? "1px solid #555"
                          : "1px solid #d4c4f3",
                      }}
                    >
                      {editingIndex === idx ? (
                        <>
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            sx={{
                              textTransform: "none",
                              borderRadius: "20px",
                              fontFamily: "Poppins",
                            }}
                            onClick={() => handleSaveRow(idx)}
                          >
                            Save
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            sx={{
                              textTransform: "none",
                              borderRadius: "20px",
                              fontFamily: "Poppins",
                            }}
                            onClick={handleCancelEdit}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            sx={{
                              textTransform: "none",
                              borderRadius: "20px",
                              fontFamily: "Poppins",
                            }}
                            onClick={() => handleEditRow(idx)}
                          >
                            Edit
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>

          <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
            <DialogTitle>
              Are you sure you want to delete this record?
            </DialogTitle>
            <DialogActions>
              <Button
                onClick={() => setOpenDelete(false)}
                sx={{ borderRadius: "30px", textTransform: "none" }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteSchedule}
                sx={{
                  backgroundColor: "#ef4444",
                  color: "#fff",
                  borderRadius: "30px",
                  textTransform: "none",
                  "&:hover": { backgroundColor: "#dc2626" },
                }}
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Paper>
      </LocalizationProvider>
    );
  }

  // -------------------------
  // Input style
  // -------------------------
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
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
          alignItems: "center",
          fontFamily: "Poppins, sans-serif",
          backgroundColor: isDark
            ? theme.palette.background.default
            : "#f5f3f9",
          minHeight: "100vh",
          p: 1,
        }}
      >
        {/* Search Form */}
        <Paper
          elevation={0}
          sx={{
            width: { xs: "100%" },
            borderRadius: "12px",
            border: "1px solid #d4c4f3",
            backgroundColor: isDark
              ? theme.palette.background.paper
              : "#f9f9ff",
            p: 3,
          }}
        >
          <Box
            sx={{
              display: { xs: "row", sm: "flex" },
              gap: 1,
              flexWrap: "wrap",
              mb: 0,
              width: { xs: "100%" },
            }}
          >
            <TextField
              select
              label="Select Class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
            >
              <MenuItem value="">Select Class</MenuItem>
              {allClasses.map((cls, idx) => (
                <MenuItem key={idx} value={cls.id}>
                  {cls.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
            >
              <MenuItem value="">Select Year</MenuItem>
              {allYears.map((yr, idx) => (
                <MenuItem key={idx} value={yr}>
                  {yr}
                </MenuItem>
              ))}
            </TextField>

            {/* Exam/Test Type Dropdown */}
            <TextField
              select
              label="Exam/Test Type"
              value={examType}
              onChange={(e) => {
                setExamType(e.target.value);
                setExam("");
                setExamName("");
              }}
              sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
            >
              <MenuItem value="">Select Type</MenuItem>
              {allExamTypes.map((t, idx) => (
                <MenuItem key={idx} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>

            {/* Exams Dropdown (from masterExams) */}
            {examType && (
              <TextField
                select
                label="Exam"
                value={exam}
                onChange={(e) => setExam(e.target.value)}
                sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
              >
                <MenuItem value="">Select Exam</MenuItem>
                {masterExams.map((ex, idx) => (
                  <MenuItem key={idx} value={ex}>
                    {ex}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {/* Exam Name Dropdown — filtered by selected exam */}
            {examType && exam && (
              <TextField
                select
                label="Exam Name"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                sx={{ flex: 1, ...inputStyle }}
              >
                <MenuItem value="">Select Exam Name</MenuItem>
                {Array.isArray(allExamNames) &&
                  allExamNames.map((name, idx) => (
                    <MenuItem key={idx} value={name}>
                      {name}
                    </MenuItem>
                  ))}
              </TextField>
            )}
          </Box>
        </Paper>

        {/* SCHEDULE CARDS */}
        <Box sx={{ width: "100%", maxWidth: 1100 }}>
          {displayedSchedules.length === 0 ? (
            <Paper
              elevation={0}
              sx={{ p: 3, borderRadius: 2, textAlign: "center" }}
            >
              <Typography
                variant="body1"
                sx={{ color: isDark ? "#cfcfcf" : "#6b7280" }}
              >
                No schedules for selected criteria.
              </Typography>
            </Paper>
          ) : (
            displayedSchedules.map((s, idx) => (
              <ScheduleCard key={idx} schedule={s} index={idx} />
            ))
          )}
        </Box>

        {/* Legacy single view (hidden) */}
        {schedule && false && (
          <Paper
            id="schedule-pdf"
            elevation={0}
            sx={{
              width: { xs: "100%", sm: 1000 },
              borderRadius: "20px",
              border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
              backgroundColor: isDark ? "#1e1e2f" : "#f9f9ff",
              color: isDark ? "#ffffff" : "#000000",
            }}
          />
        )}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbar.severity}
            variant="filled"
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
}
