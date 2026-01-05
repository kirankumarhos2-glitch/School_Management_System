
import React, { useState, useRef } from "react";
import API from "../api";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Grid,
  useTheme,
  Divider,
} from "@mui/material";
import { useReactToPrint } from "react-to-print";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
// import axios from "axios";
import { useEffect } from "react";
const BASE_URL = import.meta.env.VITE_API_BASE_URL.replace("/api", "");


export default function StudentIDCardGenerator() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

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

  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState(null);
  const cardRef = useRef();
    const [currentYear, setCurrentYear] = useState("");
  

  // 🧠 Mock data (replace with API fetch)
  const studentList = {
    STU001: {
      name: "Rajan",
      father: "Mr. Deepak ",
      mother: "Mrs. Megana",
      dob: "23-09-2025",
      phone: "9339400600",
      address: "H.No.-74, Nehru Market, Chennai",
      class: "1",
      section: "A",
      photo: "/images/student1.jpg", // replace with actual file path
    },
    STU002: {
      name: "Amith",
      father: "Mr. Janardhan",
      mother: "Mrs. Rohini",
      dob: "23-10-2025",
      phone: "9334400600",
      address: "H.No.-74, Nehru Market, Chennai",
      class: "2",
      section: "A",
      photo: "/images/student1.jpg", // replace with actual file path
    },
  };

  // const handleApply = () => {
  //   const data = studentList[studentId.trim()];
  //   if (data) {
  //     setStudent(data);
  //   } else {
  //     alert("Student not found!");
  //   }
  // };

//  const handleApply = async () => {
//   try {
//     const response = await API.get(`/studentID/${studentId.trim()}`);
//     if (response.data && response.data.success && response.data.data) {
//       const fetched = response.data.data;

//       const studentData = {
//         student_id: fetched.student_id,
//         name: fetched.name,
//         father_name: fetched.father_name,
//         mother_name: fetched.mother_name,
//         dob: fetched.dob,
//         phone: fetched.phone,
//         address: fetched.address,
//         class_name: fetched.class_name,
//         section: fetched.section,
//         academic_year: fetched.academic_year,
//         blood_group: fetched.blood_group,
//         photo: fetched.photo || "/images/default.png",
//         school_name: fetched.school_name,
//         school_address: fetched.school_address,
//       };

//       setStudent(studentData);

//       // ✅ Save to local storage
//       localStorage.setItem("studentId", studentId.trim());
//       localStorage.setItem("studentData", JSON.stringify(studentData));
//     } else {
//       alert("Student not found in database!");
//     }
//   } catch (error) {
//     console.error("Error fetching student:", error);
//     alert("Error fetching student details!");
//   }
// };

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
          photo: fetched.photo
            ? `${import.meta.env.VITE_API_BASE_URL.replace("/api", "")}/${fetched.photo
                .replace("../", "")
                .replace(/^\/+/, "")}`
            : "/default_student.avif",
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



  // // 🖨️ Print logic
  // const handlePrint = useReactToPrint({
  //   content: () => cardRef.current,
  //   documentTitle: `${student?.name}_ID_Card`,
  // });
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


  // 📄 Export PDF logic
  const handleExportPDF = async () => {
    const canvas = await html2canvas(cardRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 54;
    const imgHeight =  85.6;
    pdf.addImage(imgData, "PNG", 65, 40, imgWidth, imgHeight);
    pdf.save(`${student?.name}_ID_Card.pdf`);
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
   
      <Box
  sx={{
    display: "flex",
    justifyContent: "space-between", 
    alignItems: "center",
    mb: 4,
  }}
>
  <Box sx={{ display: "flex", gap: 2 }}>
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
      onClick={handlePrint}
    >
      Print ID Card
    </Button>

    <Button
      variant="outlined"
      sx={{
        borderColor: "#1a3cc1",
        color: "#1a3cc1",
        "&:hover": { borderColor: "#162c99", color: "#162c99" },
        textTransform: "none",
        fontWeight: 600,
        
      }}
      onClick={handleExportPDF}
    >
      Export as PDF
    </Button>
  </Box>
</Box>

      
      {student && (
        <>
          {/* 📘 ID Card Layout */}
          <Paper
            ref={cardRef}
            elevation={5}
            sx={{
              width: 230,
              minHeight: 180,
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "#fff",
              border: "2px solid #364dd5ff",
              position: "relative",
              fontSize: 11,
              // m: 0.5,
              mx: "auto",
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
                                      {student.academic_year}
                                    </Typography>

              {/* Curved Divider */}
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
                                                                       

            {/* Name */}
            <Typography
             sx={{
              textAlign: "center",
              fontWeight: 700,
              fontSize: 14,
              color: "#1a2faa",
              mt: 1,
            }}
            >
              {student.name}
            </Typography>

            {/* Info Section */}
            <Box sx={{ px: 2, py: 0.5, flexGrow: 1 }}>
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
