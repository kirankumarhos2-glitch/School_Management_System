import React, { useEffect, useState, useRef } from "react";
import API from "../api";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const BASE_URL = import.meta.env.VITE_API_BASE_URL.replace("/api", "");

import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Button,
  useTheme,
  Stack,Tooltip,IconButton
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";


export default function ViewStudentId() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cardRef = useRef();

  
  // Fetch student data
  const fetchAllStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/studentsID");
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setStudents(data);
    } catch (e) {
      console.error("Fetch students error:", e?.response?.data || e.message);
      setError("Failed to load student data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllStudents();
  }, []);

  // 📄 Export to PDF (A4)
  // const handleExportPDF = async () => {
  //   const input = cardRef.current;
  //   const canvas = await html2canvas(input, {
  //     scale: 2,
  //     useCORS: true,
  //     backgroundColor: "#fff",
  //   });

  // 📄 Export to PDF (A4) //ID card size: Width: 638 px Height: 1012 px
  
const handleExportPDF = async () => {
  const input = cardRef.current;
  
  // 🔹 This is the correct and complete version
  const canvas = await html2canvas(input, {
    scale: 2,            // higher quality
    useCORS: true,       // allow CORS images
    allowTaint: true,    // allow cross-domain tainted images
    backgroundColor: "#fff", // white background
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save("Student_ID_Cards.pdf");
};


  // 🖨️ Print A4
  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    const content = cardRef.current.innerHTML;
    printWindow.document.write(`
      <html>
        <head>
          <title>Student ID Cards</title>
          <style>
            body {
              font-family: 'Poppins', sans-serif;
              background: white;
              padding: 20px;
            }
            .page {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 12px;
            }
            @media print {
              @page {
                size: A4;
                margin: 10mm;
              }
              body {
                background: white;
                -webkit-print-color-adjust: exact;
              }
              .page {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 10px;
              }
            }
          </style>
        </head>
        <body>
          <div class="page">${content}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  

  return (
    <Box
      sx={{
        p: 0,
        bgcolor: isDark ? "#121212" : "#f0f1ff",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
        color: isDark ? "#ddd" : "#484848",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>
        <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mb: 2 }}>
          {/* <Button
            variant="contained"
            sx={{ bgcolor: "#4666ff", textTransform: "none", fontWeight: 600 }}
            onClick={fetchAllStudents}
          >
            Reload
          </Button> */}
                <Tooltip title="Reload all" sx={{ float:"right"}}>
              <IconButton onClick={fetchAllStudents} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          <Button
            variant="outlined"
            onClick={handleExportPDF}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Export PDF
          </Button>
          {/* <Button
            variant="outlined"
            color="success"
            onClick={handlePrint}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Print
          </Button> */}
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          ref={cardRef}
          sx={{
            bgcolor: isDark ? "#1e1e2f" : "rgba(255,255,255,0.8)",
            borderRadius: 3,
            p: 2,
          }}
        >
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={2} justifyContent="center">
              {students.map((stu) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={3}
                  lg={3}
                  key={stu.student_id}
                  sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Paper
                    elevation={5}
                    sx={{
                      width: 230,
                      minHeight: 180,
                      borderRadius: 2,
                      overflow: "hidden",
                      bgcolor: "#fff",
                      border: "2px solid #364dd5ff",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      fontSize: 11,
                      m: 0.5,
                    }}
                  >
                    {/* Header */}
                    <Box
                      sx={{
                        position: "relative",
                        bgcolor: "#1a3cc1",
                        color: "#fff",
                        textAlign: "center",
                        pt: 1.5,
                        pb: 8,
                        px: 1,
                        overflow: "hidden",
                      }}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                        School Name
                      </Typography>
                      <Typography sx={{ fontSize: 9 }}>
                        123, School Street, City, State - 12345
                      </Typography>
                      <Typography sx={{ fontSize: 9 }}>Ph: 0821-2546781</Typography>
                      <Typography sx={{ fontSize: 11, fontWeight: 600, mt: 0.6 }}>
                        {stu.academic_year}
                      </Typography>
                      <Box
                        sx={{
                          position: "absolute",
                          bottom: -40,
                          left: "50%",
                          transform: "translateX(-50%)",
                          width: 240,
                          height: 100,
                          background:
                            "linear-gradient(to bottom, #bcd4ff, #e4eeff)",
                          borderTopLeftRadius: "50%",
                          borderTopRightRadius: "50%",
                          zIndex: 1,
                        }}
                      />
                    </Box>

                    {/* Photo */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        mt: -6.5,
                        position: "relative",
                        zIndex: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 80,
                          height: 95,
                          border: "2px solid #1a2faa",
                          borderRadius: 1,
                          overflow: "hidden",
                          backgroundColor: "#fff",
                        }}
                      >
                        <img
                          src={
                            stu.photo
                              ? `${BASE_URL}/${stu.photo
                                  .replace("../", "")
                                  .replace(/^\/+/, "")}`
                              : "/default_student.avif"
                          }
                         

                          alt="Student"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </Box>
                    </Box>

                    <Typography
                      sx={{
                        textAlign: "center",
                        fontWeight: 700,
                        fontSize: 14,
                        color: "#1a2faa",
                        mt: 1,
                      }}
                    >
                      {stu.name || "Student Name"}
                    </Typography>

                    <Box sx={{ px: 2, py: 0.5, flexGrow: 1 }}>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>ID:</strong> {stu.student_id || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Class:</strong> {stu.class_name || "-"}{" "}
                        {stu.section ? `(${stu.section})` : ""}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>DOB:</strong> {stu.dob || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Father:</strong> {stu.father_name || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Mother:</strong> {stu.mother_name || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Phone:</strong> {stu.phone || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 11 }}>
                        <strong>Address:</strong> {stu.address || "-"}
                      </Typography>
                    </Box>

                     {/* Signature */}
                                <Box
                                  sx={{
                                    textAlign: "right",
                                    px: 2,
                                    mt: 1.5,
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: 11,
                                      borderTop: "1px solid #000",
                                      display: "inline-block",
                                    }}
                                  >
                                    Principal Sign.
                                  </Typography>
                                </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Box>
    </Box>
  );
}


