// StudentView.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Avatar,
  CircularProgress,
  Button,
} from "@mui/material";
import API from "../api"; // your axios instance
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ArrowRightAlt, ArrowBack } from "@mui/icons-material";

export default function StudentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendanceStats, setAttendanceStats] = useState({
    overall: 0,
    currentMonth: 0,
    totalPresent: 0,
    totalAbsent: 0,
  });
  const [fees, setFees] = useState({ paid: 0, pending: 0 });
  const [docs, setDocs] = useState([]);

  const BASE_URL =
    (import.meta && import.meta.env && import.meta.env.VITE_API_BASE_URL
      ? import.meta.env.VITE_API_BASE_URL.replace("/api", "")
      : "") || "";

  // Compute current academic year (format: YYYY-YY)
  const getCurrentAcademicYear = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const startYear = month >= 6 ? year : year - 1;
    const endYear = (startYear + 1).toString().slice(-2);
    return `${startYear}-${endYear}`;
  };

  const location = useLocation();

  // Selected year from StudentList → fallback to current academic year
  const selectedYear = location.state?.academicYear || getCurrentAcademicYear();

  // Now pass selectedYear as currentYear in state
  const [currentYear] = useState(selectedYear);
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = Number(userData.role);

  // ===== load documents =====
  const loadDocs = async () => {
    try {
      const res = await API.get(`/student-documents/${id}`);
      const documents = res?.data?.documents || [];
      setDocs(documents);
    } catch (error) {
      console.error("Error loading documents", error);
    }
  };

  useEffect(() => {
    if (id) loadDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ===== fetch fees =====
  useEffect(() => {
    const fetchFees = async () => {
      try {
        const res = await API.get(`/fees/student/${id}?year=${currentYear}`);
        const data = res?.data;

        setFees({
          paid: parseFloat(data?.total_paid || 0),
          pending: parseFloat(data?.yet_to_pay || 0),
        });
      } catch (err) {
        console.error("Error fetching fees:", err);
        setFees({ paid: 0, pending: 0 });
      }
    };

    if (id) fetchFees();
  }, [id, currentYear]);

  // ===== fetch attendance =====
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const res = await API.get(
          `/attendance/student/${id}?year=${currentYear}`
        );
        const data = res?.data || {};
        setAttendanceStats({
          overall: data.overall_percentage ?? 0,
          currentMonth: data.month_percentage ?? 0,
          totalPresent: data.month_present ?? 0,
          totalAbsent: data.month_absent ?? 0,
        });
      } catch (err) {
        console.error("Error fetching attendance:", err);
      }
    };

    if (id) fetchAttendance();
  }, [id, currentYear]);

  // ///////// Examination Report\\\\\\
  const [examReport, setExamReport] = useState([]);

  useEffect(() => {
    const fetchExamReport = async () => {
      try {
        const res = await API.get(`/exams/student/${id}`, {
          params: { year: student?.matchedYear },
        });

        setExamReport(res.data.exams || []);
      } catch (err) {
        console.error("Error fetching exam report", err);
      }
    };

    if (id && student?.matchedYear) {
      fetchExamReport();
    }
  }, [id, student]);

  // 5. NEW: Fetch Test Results
  const [testStats, setTestStats] = useState([]);

  useEffect(() => {
    const fetchTestResults = async () => {
      try {
        const res = await API.get(`/tests/student/${id}`, {
          params: { year: currentYear }, // optional filter
        });

        setTestStats(res.data.tests || []);
      } catch (err) {
        console.error("Error fetching test results:", err);
      }
    };

    if (id) fetchTestResults();
  }, [id, currentYear]);

  // ===== fetch student profile =====
  useEffect(() => {
    const fetchStudent = async () => {
      setLoading(true);
      try {
        const response = await API.get(
          `/student/profile/${id}?year=${selectedYear}`
        );

        const data = response?.data || {};

        const safeParse = (value) => {
          try {
            return typeof value === "string" ? JSON.parse(value) : value;
          } catch {
            return value;
          }
        };

        const classes = safeParse(data.currentClass) || [];
        const sections = safeParse(data.section) || [];
        const years = safeParse(data.academicYear) || [];

        const yearIndex = Array.isArray(years)
          ? years.findIndex((y) => y === currentYear)
          : -1;

        if (
          yearIndex !== -1 &&
          Array.isArray(classes) &&
          Array.isArray(sections)
        ) {
          data.matchedClass = classes[yearIndex] ?? "-";
          data.matchedSection = sections[yearIndex] ?? "-";
          data.matchedYear = years[yearIndex] ?? currentYear;
        } else {
          data.matchedClass = data.matchedClass ?? "-";
          data.matchedSection = data.matchedSection ?? "-";
          data.matchedYear = currentYear;
        }

        setStudent(data);
      } catch (error) {
        console.error("Error fetching student data:", error);
        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchStudent();
  }, [id, currentYear, selectedYear]);

  // Loading UI
  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!student) {
    return (
      <Typography variant="h6" sx={{ textAlign: "center", mt: 5 }}>
        No student data found.
      </Typography>
    );
  }

  // Pie chart data
  const feePieData =
    fees.paid === 0 && fees.pending === 0
      ? [{ name: "No Data", value: 1 }]
      : [
          { name: "Paid", value: fees.paid },
          { name: "Pending", value: fees.pending },
        ];

  // ============================
  // Render
  // ============================
  return (
    <Box sx={{ p: 3, backgroundColor: "#f4f6fb", minHeight: "100vh" }}>
      {userRole !== 4 && (
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/StudentList")}
          sx={{
            mb: 2,
            color: "#8e24aa",
            fontWeight: "bold",
            textTransform: "none",
            borderColor: "#8e24aa",
            "&:hover": {
              backgroundColor: "#f3e5f5",
            },
          }}
          variant="outlined"
        >
          Back to Student List
        </Button>
      )}

      {/* NEW OUTER FLEX CONTAINER: COLUMN */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
          width: "100%",
        }}
      >
        {/* ================= ROW 1: Student Info + Attendance/Fees ================= */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            alignItems: "flex-start",
            width: "100%",
          }}
        >
          {/* 1. LEFT: Student Info Card (30%) */}
          <Paper
            elevation={3}
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              borderRadius: 4,
              background: "linear-gradient(90deg, #e3f2fd, #f3e5f5)",
              width: "100%",
              flexGrow: 1,
              flexBasis: { xs: "100%", md: "30%" },
              maxWidth: { md: 450 },
            }}
          >
            <Avatar
              src={student.photo ? `${BASE_URL}/${student.photo}` : ""}
              sx={{ width: 100, height: 100 }}
            />

            <Box>
              <Typography
                variant="h5"
                sx={{ fontWeight: "bold", color: "#8e24aa" }}
              >
                {student.first_name} {student.last_name || ""}
              </Typography>
            </Box>

            <Box sx={{ mt: 1, width: "100%" }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mb: 2, color: "#8e24aa" }}
              >
                Student Information
              </Typography>

              <Grid container spacing={1}>
                <Grid item xs={12}>
                  {[
                    { label: "Roll No", value: student.student_id },
                    { label: "Class", value: student.matchedClass },
                    { label: "Section", value: student.matchedSection },
                    { label: "Academic Year", value: student.matchedYear },
                    { label: "Gender", value: student.Gender },
                    { label: "DOB", value: student.DOB },
                    { label: "Nationality", value: student.Nationality },
                    { label: "Religion", value: student.religion },
                    { label: "Blood Group", value: student.Blood_group },
                    { label: "Category", value: student.category },
                    { label: "Phone", value: student.phone },
                    { label: "Email", value: student.email },
                  ].map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 0.8,
                        fontSize: "0.85rem",
                        color: "#333",
                      }}
                    >
                      <ArrowRightAlt
                        sx={{
                          color: "#8e24aa",
                          fontSize: "1rem",
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                        <strong>{item.label}:</strong> {item.value || "-"}
                      </Typography>
                    </Box>
                  ))}
                </Grid>
              </Grid>

              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mt: 3, mb: 2, color: "#8e24aa" }}
              >
                Parent Details
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  {[
                    { label: "Father Name", value: student.fatherName },
                    { label: "Mother Name", value: student.motherName },
                    { label: "Parent Email", value: student.parentEmail },
                    {
                      label: "Address",
                      value: `${student.address || "-"}, ${
                        student.city || "-"
                      }, ${student.state || "-"}`,
                    },
                  ].map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 0.8,
                        fontSize: "0.85rem",
                        color: "#333",
                      }}
                    >
                      <ArrowRightAlt
                        sx={{
                          color: "#8e24aa",
                          fontSize: "1rem",
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                        <strong>{item.label}:</strong> {item.value || "-"}
                      </Typography>
                    </Box>
                  ))}
                </Grid>
              </Grid>
            </Box>
          </Paper>

          {/* 2 & 3. RIGHT: Attendance + Fees (70%) */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
              flex: 1,
              flexBasis: { xs: "100%", md: "70%" },
              minWidth: 0,
              width: "100%",
            }}
          >
            {/* Attendance Report */}
            <Box
              sx={{
                backgroundColor: "#f9f9fb",
                borderRadius: 4,
                p: 3,
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                width: "100%",
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  mb: 3,
                  fontWeight: "bold",
                  color: "transparent",
                  backgroundImage:
                    "linear-gradient(90deg, #8e24aa, #00bcd4)",
                  backgroundClip: "text",
                }}
              >
                Attendance Report
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-around",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 2,
                  mb: 3,
                }}
              >
                {[
                  { label: "Overall", value: attendanceStats.overall || 0 },
                  {
                    label: new Date().toLocaleString("default", {
                      month: "long",
                      year: "numeric",
                    }),
                    value: attendanceStats.currentMonth || 0,
                  },
                ].map((item, i) => (
                  <Box key={i} textAlign="center">
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        border: "7px solid #f8cdd1",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        mx: "auto",
                      }}
                    >
                      <Typography
                        sx={{ color: "#f06292", fontWeight: "bold" }}
                      >
                        {item.value}%
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ mt: 1, color: "#555" }}>
                      {item.label}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-around",
                  flexWrap: "wrap",
                  gap: 2,
                }}
              >
                {[
                  {
                    title: "PRESENTS",
                    color: "#4a90e2",
                    value: attendanceStats.totalPresent,
                  },
                  {
                    title: "ABSENTS",
                    color: "#f06292",
                    value: attendanceStats.totalAbsent,
                  },
                ].map((item, i) => (
                  <Paper
                    key={i}
                    sx={{
                      flex: 1,
                      textAlign: "center",
                      p: 2,
                      borderRadius: 3,
                      background: item.color,
                      color: "#fff",
                      minWidth: 120,
                      mx: 1,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: "bold" }}
                    >
                      {item.title}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                      {item.value ?? 0}
                    </Typography>
                    <Typography variant="caption">This Month</Typography>
                  </Paper>
                ))}
              </Box>
            </Box>

            {/* Fee Report */}
            <Box sx={{ flexGrow: 1 }}>
              <Box
                sx={{
                  backgroundColor: "#f9f9fb",
                  borderRadius: 4,
                  p: 3,
                  textAlign: "center",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                  height: "100%",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    mb: 2,
                    fontWeight: "bold",
                    color: "transparent",
                    backgroundImage:
                      "linear-gradient(90deg, #8e24aa, #00bcd4)",
                    backgroundClip: "text",
                  }}
                >
                  Fee Report
                </Typography>

                <Box sx={{ height: 250, width: "100%" }}>
                  {fees.paid === 0 && fees.pending === 0 ? (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "100%",
                        color: "#999",
                      }}
                    >
                      No Fee Data Available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={feePieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {feePieData.map((entry, idx) => (
                            <Cell
                              key={`cell-${idx}`}
                              fill={
                                entry.name === "Paid"
                                  ? "#8e24aa"
                                  : "#00bcd4"
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `₹${value}`} />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </Box>

                <Typography
                  variant="body2"
                  sx={{ mt: 2, color: "#555", fontWeight: "bold" }}
                >
                  Paid: ₹{fees.paid} | Pending: ₹{fees.pending}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* ================= ROW 2: Examination Report (50%) + Performance Report (50%) ================= */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            width: "100%",
            alignItems: "flex-start",
          }}
        >
          {/* Left: Examination Report */}
          <Box
            sx={{
              flex: 1, // 50% width
              backgroundColor: "#f9f9fb",
              borderRadius: 4,
              p: 3,
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 3,
                fontWeight: "bold",
                color: "transparent",
                backgroundImage:
                  "linear-gradient(90deg, #8e24aa, #00bcd4)",
                backgroundClip: "text",
              }}
            >
              Examination Report
            </Typography>

            {examReport.length > 0 ? (
              examReport.map((exam, i) => (
                <Box
                  key={i}
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    alignItems: "flex-start",
                    mb: 1,
                    p: 1,
                    borderRadius: 2,
                    border: "1px solid #e0e0e0", // Fixed: consistent light gray
                    backgroundColor: "#fff", // Fixed: White background
                    gap: 1,
                  }}
                >
                  <Box key={i} sx={{ mb: 2 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: "bold" }}
                    >
                      📝 {exam.name}
                    </Typography>
                    <Typography variant="body2">
                      Marks Obtained: {exam.obtained_marks} / {exam.total_marks}
                    </Typography>
                    <Typography variant="body2">
                      Percentage: {exam.percentage}%
                    </Typography>
                  </Box>
                  {/* Right: Overall Circular Score */}
                  <Box sx={{ textAlign: "center", width: 100, ml: 26 }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        border: "7px solid #f5f5f5", // Fixed: standard light gray
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        mx: "auto",
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: "bold",
                          color:
                            exam.percentage >= 40 ? "#4caf50" : "#f48fb1",
                        }}
                      >
                        {exam.percentage}%
                      </Typography>
                    </Box>
                    <Typography variant="caption">Overall</Typography>
                  </Box>
                </Box>
              ))
            ) : (
              <Typography variant="body2" sx={{ color: "#999" }}>
                No examination records found.
              </Typography>
            )}
          </Box>

          {/* Right: Performance Report */}
          <Box
            sx={{
              flex: 1, // 50% width
              backgroundColor: "#f9f9fb",
              borderRadius: 4,
              p: 3,
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 3,
                fontWeight: "bold",
                color: "transparent",
                backgroundImage:
                  "linear-gradient(90deg, #8e24aa, #00bcd4)",
                backgroundClip: "text",
              }}
            >
              Performance Report
            </Typography>

            {testStats.length > 0 ? (
              testStats.map((test, i) => (
                <Box
                  key={i}
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    alignItems: "flex-start",
                    mb: 1,
                    p: 1,
                    borderRadius: 2,
                    border: "1px solid #e0e0e0", // Fixed: consistent light gray
                    backgroundColor: "#fff", // Fixed: White background
                    gap: 1,
                  }}
                >
                  {/* Left: Subject-wise Marks */}
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: "bold", color: "#4a4a4a" }}
                    >
                      📝 {test.name}
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Total Marks: {test.total_marks} | Obtained Marks:{" "}
                      {test.obtained_marks}
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      Percentage: {test.percentage}%
                    </Typography>
                  </Box>

                  {/* Right: Overall Circular Score */}
                  <Box sx={{ textAlign: "center", width: 100 }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        border: "7px solid #f5f5f5", // Fixed: standard light gray
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        mx: "auto",
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: "bold",
                          color:
                            test.percentage >= 40 ? "#4caf50" : "#f48fb1",
                        }}
                      >
                        {test.percentage}%
                      </Typography>
                    </Box>
                    <Typography variant="caption">Overall</Typography>
                  </Box>
                </Box>
              ))
            ) : (
              <Typography
                variant="body2"
                sx={{ color: "#999", textAlign: "center", mt: 2 }} // Fixed color
              >
                No performance records found.
              </Typography>
            )}
          </Box>
        </Box>

        {/* ================= ROW 3: Documents (Full Width) ================= */}
        <Box
          sx={{
            width: "100%", // Fixed: Changed from 50% to 100% to fill row
            backgroundColor: "#f9f9fb",
            borderRadius: 4,
            p: 3,
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              fontWeight: "bold",
              color: "transparent",
              backgroundImage:
                "linear-gradient(90deg, #8e24aa, #00bcd4)",
              backgroundClip: "text",
            }}
          >
            Documents
          </Typography>

          {docs.length > 0 ? (
            docs.map((doc, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid #eee",
                  py: 1.2,
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    color: "#333",
                  }}
                >
                  📄 {doc.name}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  component="a"
                  href={doc.file_url}
                  target="_blank"
                  download
                  sx={{
                    textTransform: "none",
                    borderColor: "#8e24aa",
                    color: "#8e24aa",
                    "&:hover": { backgroundColor: "#f3e5f5" },
                  }}
                >
                  Download
                </Button>
              </Box>
            ))
          ) : (
            <Typography variant="body2" sx={{ color: "#999", mt: 1 }}>
              No documents uploaded yet.
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}