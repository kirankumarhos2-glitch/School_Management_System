// ======================== IMPORTS ========================
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  useTheme,
  Snackbar,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
} from "@mui/material";

import { styled } from "@mui/material/styles";
import DeleteIcon from "@mui/icons-material/Delete";

// Time Picker
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";

// PDF
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// ======================== API SETUP ========================
const API = axios.create({ baseURL: "http://127.0.0.1:8000/api" });

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("authToken");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// ======================== STYLED TABLE COMPONENTS ========================
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontFamily: "Poppins, sans-serif",
  fontSize: "0.9rem",
  fontWeight: 500,
  color: theme.palette.mode === "dark" ? "#fff" : "#111827",
  borderBottom: "1px solid #e5dbff",
  padding: "10px 16px",
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.mode === "dark" ? "#1f1f2e" : "#ffffff",
  },
  "&:nth-of-type(even)": {
    backgroundColor: theme.palette.mode === "dark" ? "#111827" : "#f9f5ff",
  },
}));

// ======================== TIME HELPERS ========================
const to24h = (time12) => {
  if (!time12) return "";
  if (!time12.includes("M")) return time12; // already 24h format
  const [time, mod] = time12.split(" ");
  let [h, m] = time.split(":");
  if (h === "12") h = "00";
  if (mod === "PM") h = String(parseInt(h, 10) + 12);
  return `${String(h).padStart(2, "0")}:${m}`;
};

const to12h = (t) => {
  if (!t) return "";
  if (t.includes("M")) return t; // already 12h
  const [rawH, m] = t.split(":");
  const hNum = parseInt(rawH, 10);
  const suffix = hNum >= 12 ? "PM" : "AM";
  const hour12 = ((hNum + 11) % 12) + 1;
  return `${String(hour12).padStart(2, "0")}:${m} ${suffix}`;
};

// ================================================================
// ======================== MAIN COMPONENT =========================
// ================================================================
export default function ViewTestSchedule() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const teacherId = user.id;

  const [classes, setClasses] = useState([]);
  const [testNames, setTestNames] = useState([]);

  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(
    `${currentYear}-${(currentYear + 1).toString().slice(-2)}`
  );

  const [testName, setTestName] = useState("");

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "",
  });

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);

  const inputStyle = {
        mb: 2,
        "& .MuiOutlinedInput-root": {
            borderRadius: "30px",
            backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
            "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
            "&:hover fieldset": { borderColor: "#7b1fa2" },
            "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
        },
        "& .MuiInputBase-input": { fontFamily: "Poppins, sans-serif", padding: "10px 14px" },
        "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif", "&.Mui-focused": { color: "#7b1fa2" } },
        "& .MuiSelect-select": { fontFamily: "Poppins, sans-serif", padding: "10px 14px" },
    };

  // -------- Fetch Classes --------
  useEffect(() => {
    if (!teacherId) return;
    API.post("/teacher-classes-for-exam", { teacher_id: teacherId })
      .then((res) => setClasses(res.data || []))
      .catch(() => {});
  }, [teacherId]);

  // -------- On class change, auto-load section + tests --------
  useEffect(() => {
    const cls = classes.find((c) => c.id === className);
    if (cls) setSection(cls.section || "");

    if (className && year) {
      API.post("/get-exam-names", { class_id: className, year })
        .then((res) =>
          setTestNames((res.data.data || []).map((x) => x.testName))
        )
        .catch(() => {});
    }
  }, [className, year, classes]);

  // -------- Fetch schedule --------
  const loadSchedules = () => {
    if (!className || !year) return;

    setLoading(true);
    API.get("/teacher-test-schedules", {
      params: { teacher_id: teacherId, className, year, testName },
    })
      .then((res) => setSchedules(res.data.data || []))
      .catch(() =>
        setSnackbar({
          open: true,
          message: "Error loading schedules",
          severity: "error",
        })
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (className && year) loadSchedules();
  }, [className, testName]); // year normally fixed

  // -------- Delete Confirm --------
  const confirmDelete = async () => {
    try {
      await API.delete(`/teacher-schedule-delete/${deleteItem.classId}`, {
        data: { testName: deleteItem.testName, year: deleteItem.year },
      });
      setSchedules((prev) => prev.filter((s) => s.id !== deleteItem.id));
      setSnackbar({
        open: true,
        message: "Deleted successfully",
        severity: "success",
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Delete failed",
        severity: "error",
      });
    }
    setDeleteDialog(false);
  };

  // -------- PDF Export (real function) --------
  const exportToPDF = (scheduleIdForDom, sched) => {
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
          `${sched.className}_${sched.examName || sched.testName || "Exam"}.pdf`
        );
      })
      .catch((err) => console.error("PDF export error:", err))
      .finally(() => document.body.removeChild(clone));
  };

  // ============================================================
  // ====================== UI START ==============================
  // ============================================================

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          p: 3,
          minHeight: "100vh",
          backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: "Poppins, sans-serif",
        }}
      >
        {/* FILTERS CARD */}
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 1000,
            p: 3,
            borderRadius: "16px",
            border: "1px solid #d4c4f3",
            mb: 3,
            backgroundColor: isDark
              ? theme.palette.background.paper
              : "#ffffff",
          }}
        >
        

          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <TextField
              select
              label="Class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              sx={{ flex: 1, minWidth: 150, ...inputStyle }}
            >
              <MenuItem value="">Select</MenuItem>
              {classes.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name} ({c.section})
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Section"
              value={section}
              InputProps={{ readOnly: true }}
              sx={{ flex: 1, minWidth: 150, ...inputStyle }}
            />

            <TextField
              label="Year"
              value={year}
              InputProps={{ readOnly: true }}
              sx={{ flex: 1, minWidth: 150, ...inputStyle }}
            />

            <TextField
              select
              label="Test Name"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              disabled={!className}
              sx={{ flex: 1, minWidth: 150, ...inputStyle }}
            >
              <MenuItem value="">All Tests</MenuItem>
              {testNames.map((t, i) => (
                <MenuItem key={i} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </Paper>

        {/* SCHEDULE CARDS */}
        <Box sx={{ width: "100%", maxWidth: 1000 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
              <CircularProgress />
            </Box>
          ) : schedules.length === 0 ? (
            <Typography align="center" color="text.secondary">
              No schedules available.
            </Typography>
          ) : (
            schedules.map((item, index) => (
              <ScheduleCard
                key={index}
                idx={index}
                data={item}
                isDark={isDark}
                year={year}
                onDelete={() => {
                  setDeleteItem(item);
                  setDeleteDialog(true);
                }}
                onRefresh={loadSchedules}
                onExport={() => exportToPDF(index, item)}
              />
            ))
          )}
        </Box>

        {/* DELETE POPUP */}
        <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
          <DialogTitle>Delete Schedule?</DialogTitle>
          <DialogContent>
            Are you sure you want to delete the test{" "}
            <b>{deleteItem?.testName}</b>?
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
            <Button color="error" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* SNACKBAR */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() =>
            setSnackbar((prev) => ({ ...prev, open: false }))
          }
        >
          <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
}

// =================================================================
// ======================== SCHEDULE CARD ==========================
// =================================================================
function ScheduleCard({ data, idx, isDark, year, onDelete, onRefresh, onExport }) {
  const [editMode, setEditMode] = useState(false);
  const [subjects, setSubjects] = useState(data.subjects || []);
  const [saving, setSaving] = useState(false);

  const handleChange = (i, field, value) => {
    setSubjects((prev) => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  // -------- Save updated schedule --------
  const saveChanges = async () => {
    try {
      setSaving(true);
      const payload = {
        testName: data.testName,
        year: data.year,
        subjects: subjects.map((s) => ({
          ...s,
          start_time: to12h(s.start_time),
          end_time: to12h(s.end_time),
        })),
      };

      await API.put(`/teacher-schedule-update/${data.classId}`, payload);
      setEditMode(false);
      onRefresh();
    } catch (err) {
      alert("Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper
      id={`schedule-pdf-${idx}`}
      elevation={0}
      sx={{
        mb: 3,
        borderRadius: "16px",
        border: isDark ? "1px solid #555" : "1px solid #d4c4f3",
        overflow: "hidden",
        backgroundColor: isDark ? "#1e1e2f" : "#ffffff",
      }}
    >
      {/* CARD HEADER (like screenshot) */}
      <Box
        sx={{
          bgcolor: isDark ? "#2c2c3e" : "#f4ebff",
          py: 2,
          px: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
        className="no-pdf"
      >
        {/* Centered title + subtitle */}
        <Box sx={{ textAlign: "center", flex: 1 }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: "#4c1d95", mb: 0.5 }}
          >
            {data.className} ({year})
          </Typography>
          <Typography
            variant="subtitle2"
            sx={{ color: "#6b21a8", fontWeight: 500 }}
          >
            {data.testName}
          </Typography>
        </Box>

        {/* Right side buttons */}
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            variant="contained"
            size="small"
            onClick={onExport}
            sx={{
              borderRadius: "999px",
              textTransform: "none",
              px: 3,
              bgcolor: "#6366f1",
              boxShadow: "0 4px 10px rgba(99,102,241,0.45)",
              "&:hover": { bgcolor: "#4f46e5" },
            }}
          >
            Export to PDF
          </Button>

          <Button
            variant="contained"
            size="small"
            color="error"
            onClick={onDelete}
            sx={{
              borderRadius: "999px",
              textTransform: "none",
              px: 3,
              bgcolor: "#ef4444",
              boxShadow: "0 4px 10px rgba(239,68,68,0.45)",
              "&:hover": { bgcolor: "#dc2626" },
            }}
          >
            Delete Schedule
          </Button>
        </Box>
      </Box>

    

      {/* TABLE */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow
              sx={{
                backgroundColor: "#a855f7",
              }}
            >
              <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
                Subject
              </StyledTableCell>
              <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
                Date
              </StyledTableCell>
              <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
                Day
              </StyledTableCell>
              <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
                From
              </StyledTableCell>
              <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
                To
              </StyledTableCell>
              <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
                Marks 
              </StyledTableCell>
                 <StyledTableCell sx={{ color: "#ffffff", fontWeight: 600 }}>
               Actions
              </StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {subjects.map((row, i) => {
              const dayName = row.date
                ? dayjs(row.date).format("dddd")
                : "";
              return (
                <StyledTableRow key={i}>
                  <StyledTableCell>{row.subject}</StyledTableCell>

                  {/* DATE */}
                  <StyledTableCell>
                    {editMode ? (
                      <TextField
                        type="date"
                        size="small"
                        value={row.date}
                        onChange={(e) =>
                          handleChange(i, "date", e.target.value)
                        }
                        sx={{ width: 150 }}
                        InputLabelProps={{ shrink: true }}
                      />
                    ) : (
                      row.date
                    )}
                  </StyledTableCell>

                  {/* DAY */}
                  <StyledTableCell>{dayName}</StyledTableCell>

                  {/* START TIME */}
                  <StyledTableCell>
                    {editMode ? (
                      <TimePicker
                        value={
                          row.start_time
                            ? dayjs(to24h(row.start_time), "HH:mm")
                            : null
                        }
                        onChange={(val) =>
                          handleChange(
                            i,
                            "start_time",
                            val ? val.format("HH:mm") : ""
                          )
                        }
                        slotProps={{
                          textField: {
                            size: "small",
                            sx: { width: 130 },
                          },
                        }}
                      />
                    ) : (
                      row.start_time
                    )}
                  </StyledTableCell>

                  {/* END TIME */}
                  <StyledTableCell>
                    {editMode ? (
                      <TimePicker
                        value={
                          row.end_time
                            ? dayjs(to24h(row.end_time), "HH:mm")
                            : null
                        }
                        onChange={(val) =>
                          handleChange(
                            i,
                            "end_time",
                            val ? val.format("HH:mm") : ""
                          )
                        }
                        slotProps={{
                          textField: {
                            size: "small",
                            sx: { width: 130 },
                          },
                        }}
                      />
                    ) : (
                      row.end_time
                    )}
                  </StyledTableCell>

                  {/* MARKS */}
                  <StyledTableCell>
                    {editMode ? (
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <TextField
                          label="Total"
                          size="small"
                          type="number"
                          value={row.total_marks}
                          onChange={(e) =>
                            handleChange(i, "total_marks", e.target.value)
                          }
                          sx={{ width: 80 }}
                        />
                        
                      </Box>
                    ) : (
                      `${row.total_marks} `
                    )}
                  </StyledTableCell>
                  <StyledTableCell>
                    {editMode ? (
          <>
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={saveChanges}
              disabled={saving}
              sx={{
                borderRadius: "999px",
                textTransform: "none",
                px: 3,
                mr: 1,
              }}
            >
              Save
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={() => setEditMode(false)}
              sx={{
                borderRadius: "999px",
                textTransform: "none",
                px: 3,
              }}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            variant="contained"
            size="small"
            onClick={() => setEditMode(true)}
            sx={{
              borderRadius: "999px",
              textTransform: "none",
              px: 4,
              bgcolor: "#4f46e5",
              "&:hover": { bgcolor: "#4338ca" },
            }}
          >
            Edit
          </Button>
        )}
                  </StyledTableCell>
                </StyledTableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
