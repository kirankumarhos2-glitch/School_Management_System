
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
  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState(null);
  const cardRef = useRef();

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

 const handleApply = async () => {
  try {
    const response = await API.get(`/studentID/${studentId.trim()}`);
    if (response.data && response.data.success && response.data.data) {
      const fetched = response.data.data;

      const studentData = {
        student_id: fetched.student_id,
        name: fetched.name,
        father_name: fetched.father_name,
        mother_name: fetched.mother_name,
        dob: fetched.dob,
        phone: fetched.phone,
        address: fetched.address,
        class_name: fetched.class_name,
        section: fetched.section,
        academic_year: fetched.academic_year,
        blood_group: fetched.blood_group,
        photo: fetched.photo || "/images/default.png",
        school_name: fetched.school_name,
        school_address: fetched.school_address,
      };

      setStudent(studentData);

      // ✅ Save to local storage
      localStorage.setItem("studentId", studentId.trim());
      localStorage.setItem("studentData", JSON.stringify(studentData));
    } else {
      alert("Student not found in database!");
    }
  } catch (error) {
    console.error("Error fetching student:", error);
    alert("Error fetching student details!");
  }
};



  // 🖨️ Print logic
  const handlePrint = useReactToPrint({
    content: () => cardRef.current,
    documentTitle: `${student?.name}_ID_Card`,
  });

  // 📄 Export PDF logic
  const handleExportPDF = async () => {
    const canvas = await html2canvas(cardRef.current);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 80;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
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
      {/* <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, color: "#1a2faa" }}>
        🎓 Student ID Card Generator
      </Typography> */}

      <Box sx={{ display: "flex", gap: 2, mb: 4 }}>
        <TextField
          label="Enter Student ID"
          variant="outlined"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          size="small"
          sx={{ width: 250 }}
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

      {student && (
        <>
          {/* 📘 ID Card Layout */}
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
                fontSize: 15,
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

          {/* Print & Export Buttons */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 2,
              mt: 3,
            }}
          >
            <Button
              variant="contained"
              sx={{
                bgcolor: "#28a745",
                "&:hover": { bgcolor: "#218838" },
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
        </>
      )}
    </Box>
  );
}
