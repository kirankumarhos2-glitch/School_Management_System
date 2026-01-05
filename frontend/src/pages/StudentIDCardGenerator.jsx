
import React, { useState, useRef ,useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  useTheme,
} from "@mui/material";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import API from "../api"; // ✅ using same API instance as StudentList
const BASE_URL = import.meta.env.VITE_API_BASE_URL.replace("/api", "");

export default function StudentIDCardGenerator() {
  const theme = useTheme();
   const isDark = theme.palette.mode === "dark";
  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState(
    null
  );
  const cardRef = useRef();
  const [currentYear, setCurrentYear] = useState("");

useEffect(() => {
  const now = new Date();
  const year = now.getFullYear();
  const next = year + 1;

  const ay = `${year}-${next.toString().slice(-2)}`;
  setCurrentYear(ay);
}, []);


  // 🧠 Fetch student details by ID from same API as StudentList
  const handleApply = async () => {
    if (!studentId.trim()) {
      alert("Please enter a Student ID");
      return;
    }

    try {
     const response = await API.get(`/studentsID/${studentId.trim()}/${currentYear}`);
     const fetched = response.data;
  

      if (fetched) {
        const studentData = {
          student_id: fetched.student_id,
          name: `${fetched.first_name || ""} ${fetched.middle_name || ""} ${fetched.last_name || ""}`.trim(),
          class_name: fetched.currentClass,
          section: fetched.section,
          dob: fetched.DOB,
          father_name: fetched.fatherName,
          mother_name: fetched.motherName,
          phone: fetched.phone,
          address: fetched.address,
          academic_year: fetched.academicYear,
        //  photo: fetched.photo
        //     ? `${import.meta.env.VITE_API_BASE_URL.replace("/api", "")}/${fetched.photo
        //         .replace("../", "")
        //         .replace(/^\/+/, "")}`
        //     : "/default_student.avif",
        // };
 photo: fetched.photo
};

        setStudent(studentData);
        localStorage.setItem("studentId", studentId.trim());
        localStorage.setItem("studentData", JSON.stringify(studentData));
      } else {
        alert("Student not found!");
      }
    } catch (error) {
      console.error("Error fetching student:", error);
      alert("Failed to fetch student details. Please check if the ID exists.");
    }
  };





  // 📄 Export PDF
  const handleExportPDF = async () => {
    const canvas = await html2canvas(cardRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
   const imgWidth = 54;
    const imgHeight =  85.6;
    pdf.addImage(imgData, "PNG", 65, 40, imgWidth, imgHeight);
    pdf.save(`${student?.name}_ID_Card.pdf`);
  };

  // 🖨️ Print ID Card (centered on A4 page)
  const handlePrint = async () => {
    const printWindow = window.open("", "_blank");
    const canvas = await html2canvas(cardRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    // Create a printable HTML layout
    printWindow.document.write(`
      <html>
        <head>
          <title>${student?.name} - ID Card</title>
          <style>
            @page {
              size: A4;
              margin: 20mm;
            }
            body {
              display: flex;
              justify-content: center;
              align-items: flex-start;
              height: 100vh;
              margin: 0;
              padding-top: 40px;
              background-color: #fff;
            }
            img {
              width: 280px;
              height: auto;
              border: 2px solid #1a3cc1;
              border-radius: 12px;
            }
          </style>
        </head>
        <body>
          <img src="${imgData}" alt="Student ID Card" />
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };
  const commonTextFieldStyle = {
  flex: 1,
  width: { xs: "100%", sm: "auto" },
  fontFamily: "'Poppins', sans-serif",
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    '& fieldset': {
      borderColor: isDark ? '#a4a3a5ff' : '#7b1fa2',
    },
    '&:hover fieldset': {
      borderColor: isDark ? '#c19fff' : '#9c27b0',
    },
    '&.Mui-focused fieldset': {
      borderColor: isDark ? '#b265f3' : '#b265f3',
      borderWidth: '2px',
    },
    backgroundColor: isDark ? '#1c1c1e' : '#fff',
    fontFamily: "'Poppins', sans-serif",
  },
  '& .MuiInputBase-input': {
    color: isDark ? '#fff' : '#000',
    fontFamily: "'Poppins', sans-serif",
  },
  '& .MuiInputLabel-root': {
    color: isDark ? '#ccc' : '#555',
    fontFamily: "'Poppins', sans-serif",
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: isDark ? '#e0b3ff' : '#7b1fa2',
    fontFamily: "'Poppins', sans-serif",
  },
};

  return (
    <Box
      sx={{
        p: 3,
        bgcolor: theme.palette.mode === "dark" ? "#121212" : "#f5f6ff",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, color: "#1a2faa" }}>
        🎓 Student ID Card Generator
      </Typography> */}
      <Box
  sx={{
    display: "flex",
    justifyContent: "space-between", 
    alignItems: "center",
    mb: 4,
  }}
>
      {/* Student ID Input */}
      <Box sx={{ display: "flex", gap: 2 ,mr:2}}>
        <TextField
          label="Enter Student ID"
          variant="outlined"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          size="small"
               sx={{ ...commonTextFieldStyle, width: { xs: "100%", sm: 250 } }}
        />
        <Button
          variant="contained"
         sx={{ bgcolor: "#1a3cc1", "&:hover": { bgcolor: "#162c99" } }}
          disabled={!studentId}
          onClick={handleApply}
        >
          Apply
        </Button>
      </Box>

       <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="contained"
              sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
              onClick={handleExportPDF}
            >
              Export as PDF
            </Button>

            <Button
              variant="contained"
              sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
              onClick={handlePrint}
            >
              Print ID Card
            </Button>
          </Box>
      </Box>

      {student && (
        <>
          {/* 📘 ID Card */}
          <Paper
            ref={cardRef}
            elevation={6}
            sx={{
              width: 280,
              height: 430,
              mx: "auto",
              borderRadius: 3,
              overflow: "hidden",
              border: "2px solid #1a3cc1",
              position: "relative",
              backgroundColor: "#fff",
            }}
          >
            {/* Header */}
            <Box
              sx={{
                bgcolor: "#1a3cc1",
                color: "#fff",
                textAlign: "center",
                pt: 1.5,
                pb: 8,
                px: 1,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
                School Name
              </Typography>
              <Typography sx={{ fontSize: 10 }}>
                123, School Street, City, State - 12345
              </Typography>
              <Typography sx={{ fontSize: 10 }}>Ph: 0821-2546781</Typography>
              <Typography sx={{ fontSize: 11, fontWeight: 600, mt: 0.5 }}>
                {student.academic_year}
              </Typography>

              <Box
                sx={{
                  position: "absolute",
                  bottom: -45,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 280,
                  height: 100,
                  background: "linear-gradient(to bottom, #bcd4ff, #e4eeff)",
                  borderTopLeftRadius: "55%",
                  borderTopRightRadius: "55%",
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
                                        student.photo
                                          ? `${BASE_URL}/${student.photo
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

            {/* Student Info */}
            <Typography
              sx={{
                textAlign: "center",
                fontWeight: 700,
                fontSize: 15,
                color: "#1a2faa",
                mt: 1,
              }}
            >
              {student.name}
            </Typography>

            <Box sx={{ px: 2, py: 0.5 }}>
              <Typography sx={{ fontSize: 11 }}>
                <strong>ID:</strong> {student.student_id || "-"}
              </Typography>
              <Typography sx={{ fontSize: 11 }}>
                <strong>Class:</strong> {student.class_name || "-"}{" "}
                {student.section ? `(${student.section})` : ""}
              </Typography>
              <Typography sx={{ fontSize: 11 }}>
                <strong>DOB:</strong> {student.dob || "-"}
              </Typography>
              <Typography sx={{ fontSize: 11 }}>
                <strong>Father:</strong> {student.father_name || "-"}
              </Typography>
              <Typography sx={{ fontSize: 11 }}>
                <strong>Mother:</strong> {student.mother_name || "-"}
              </Typography>
              <Typography sx={{ fontSize: 11 }}>
                <strong>Phone:</strong> {student.phone || "-"}
              </Typography>
              <Typography sx={{ fontSize: 11 }}>
                <strong>Address:</strong> {student.address || "-"}
              </Typography>
            </Box>

            {/* Signature */}
            <Box sx={{ textAlign: "right", px: 2, mt: 1.5 }}>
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
        
        </>
      )}
    </Box>
  );
}
