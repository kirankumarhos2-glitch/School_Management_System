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
  Stack,
  TextField, 
  MenuItem
} from "@mui/material";

export default function ViewStudentId() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [classes, setClasses] = useState([]);
const [sections, setSections] = useState([]);
const [selectedClass, setSelectedClass] = useState("");
const [selectedSection, setSelectedSection] = useState("");
const [allClassData, setAllClassData] = useState([]);


  const cardRef = useRef();

 
  // useEffect(() => {
  //   const loadClasses = async () => {
  //     try {
  //       const res = await API.get("/classes");
  //       const data = res.data || [];
  
  //       // ✅ Unique classes (based on "name")
  //       const uniqueClassNames = [...new Set(data.map((item) => item.name))];
  //       const classList = uniqueClassNames.map((clsName) => {
  //         const classObj = data.find((t) => t.name === clsName);
  //         return { id: classObj.id, name: clsName };
  //       });
  //       setClasses(classList);
  
  //       // ✅ Load sections for selected class
  //       if (selectedClass) {
  //         const filteredSections = data
  //           .filter((t) => String(t.name) === String(selectedClass))
  //           .map((t) => t.section);
  //         setSections([...new Set(filteredSections)]);
  //       } else {
  //         setSections([]); // no class selected → clear section list
  //       }
  //     } catch (err) {
  //       console.error("Error fetching classes:", err);
  //     }
  //   };
  
  //   loadClasses();
  // }, [selectedClass]);


  useEffect(() => {
  const loadClasses = async () => {
    try {
      const res = await API.get("/classes");
      const data = res.data || [];

      setAllClassData(data); // ⭐ FIX: Save full dataset here

      const uniqueClassNames = [...new Set(data.map((item) => item.name))];
      const classList = uniqueClassNames.map((clsName) => {
        const classObj = data.find((t) => t.name === clsName);
        return { id: classObj.id, name: clsName };
      });
      setClasses(classList);

      if (selectedClass) {
        const filteredSections = data
          .filter((t) => String(t.name) === String(selectedClass))
          .map((t) => t.section);

        setSections([...new Set(filteredSections)]);
      } else {
        setSections([]);
      }
    } catch (err) {
      console.error("Error fetching classes:", err);
    }
  };

  loadClasses();
}, [selectedClass]);

  


  // const fetchAllStudents = async () => {
  //   setLoading(true);
  //   setError("");
  //   try {
  //     const res = await API.get("/studentsID");
  //     const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
  //     setStudents(data);
  //   } catch (e) {
  //     console.error("Fetch students error:", e?.response?.data || e.message);
  //     setError("Failed to load student data.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   fetchAllStudents();
  // }, []);

const fetchAllStudents = async () => {
  setLoading(true);
  setError("");

  try {
    const res1 = await API.get("/students");
    const studentsList = Array.isArray(res1.data) ? res1.data : res1.data?.data || [];

    const res2 = await API.get("/student_additional_details");
    const additionalList = Array.isArray(res2.data) ? res2.data : res2.data?.data || [];

    const additionalMap = {};
    additionalList.forEach((a) => {
      additionalMap[a.student_id] = a;
    });

    const mergedStudents = studentsList.map((s) => {
      const extra = additionalMap[s.id] || additionalMap[s.student_id] || {};

      const { cls, sec } = getCurrentClassAndSection(
        s.currentClass,
        s.section,
        s.academicYear
      );

      return {
        student_id: s.student_id || s.id,
        name: `${s.first_name || ""} ${s.middle_name || ""} ${s.last_name || ""}`.trim(),
        class_name: cls,
        section: sec,
        academic_year: getCurrentAcademicYear(),
        dob: s.DOB || s.dob || "-",
        father_name: s.fatherName || "-",
        mother_name: s.motherName || "-",
        phone: s.FatherContact || s.phone || "-",
        address:
          [s.address, s.city, s.state].filter(Boolean).join(", ") || "-",
        photo: s.photo,
      };
    });

    setStudents(mergedStudents);

  } catch (e) {
    console.error("Error:", e);
    setError("Failed to load student data.");
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  // fetchAllStudents();
  getCurrentAcademicYear();
}, []);


const safeParseArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return [value];
    }
  }

  return [];
};

const getCurrentAcademicYear = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const start = month >= 6 ? year : year - 1;
  const end = (start + 1).toString().slice(-2);
  return `${start}-${end}`;
};

const getCurrentClassAndSection = (classArray, sectionArray, yearArray) => {
  const clsArr = safeParseArray(classArray);
  const secArr = safeParseArray(sectionArray);
  const yrArr = safeParseArray(yearArray);

  const currentYear = getCurrentAcademicYear();
  const idx = yrArr.findIndex((y) => String(y).trim() === currentYear);

  return {
    cls: idx !== -1 ? clsArr[idx] : clsArr[clsArr.length - 1],
    sec: idx !== -1 ? secArr[idx] : secArr[secArr.length - 1],
  };
};









  // const handleFilter = async () => {
  //   if (!selectedClass || !selectedSection) {
  //     setStudents([]); // clear previous list if invalid
  //     return;
  //   }
  
  //   setLoading(true);
  //   setError("");
  
  //   try {
  //     const res = await API.get("/add_students");
  //     const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
  
  //     // ✅ Filter students based on selected Class and Section
  //     const filtered = data.filter((stu) => {
  //       const matchClass =
  //         String(stu.class_name || stu.class_id) === String(selectedClass);
  //       const matchSection = String(stu.section) === String(selectedSection);
  //       return matchClass && matchSection;
  //     });
  
  //     setStudents(filtered);
  //   } catch (e) {
  //     console.error("Filter students error:", e);
  //     setError("Failed to filter students.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const getCurrentValue = (val) => {
  if (!val) return "";

  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[parsed.length - 1]; // ✅ latest value
    }
    return parsed;
  } catch (err) {
    // If already array or stringified weirdly like "[""A""]"
    const cleaned = val
      .replaceAll('"', "")
      .replaceAll("[", "")
      .replaceAll("]", "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    return cleaned.length ? cleaned[cleaned.length - 1] : val;
  }
};


// const handleFilter = async () => {
//   if (!selectedClass || !selectedSection) {
//     setStudents([]);
//     return;
//   }

//   setLoading(true);
//   setError("");

//   try {
//     const res1 = await API.get("/students");
//     const studentsList = Array.isArray(res1.data) ? res1.data : res1.data?.data || [];

//     const res2 = await API.get("/student_additional_details");
//     const additionalList = Array.isArray(res2.data)
//       ? res2.data
//       : res2.data?.data || [];



//     const additionalMap = {};
//     additionalList.forEach((a) => (additionalMap[a.student_id] = a));

//     const formatted = studentsList.map((s) => {
//       const extra = additionalMap[s.id] || additionalMap[s.student_id] || {};

//       const { cls, sec } = getCurrentClassAndSection(
//         s.currentClass,
//         s.section,
//         s.academicYear
//       );

//       return {
//         student_id: s.student_id || s.id,
//         name: `${s.first_name || ""} ${s.middle_name || ""} ${s.last_name || ""}`.trim(),
//         class_name: cls,
//         section: sec,
//         academic_year: getCurrentAcademicYear(),
//         dob: s.DOB || s.dob,
//         father_name: s.fatherName || "-",
//         mother_name: s.motherName || "-",
//         phone: s.FatherContact || s.phone || "-",
//         address:
//           [s.address, s.city, s.state].filter(Boolean).join(", ") || "-",
//         photo: s.photo,
//       };
//     });
//     fetchAllStudents();
//     const filtered = formatted.filter(
//       (stu) =>
//         stu.class_name === selectedClass &&
//         stu.section?.toUpperCase() === selectedSection.toUpperCase()
//     );

//     setStudents(filtered);
  
//   } catch (e) {
//     console.error(e);
//     setError("Failed to filter students.");
//   } finally {
//     setLoading(false);
//   }
// };

const handleFilter = async () => {
  if (!selectedClass || !selectedSection) {
    setStudents([]);
    return;
  }

  setLoading(true);
  setError("");

  try {
    const res1 = await API.get("/students");
    const studentsList = Array.isArray(res1.data) ? res1.data : res1.data?.data || [];

    const res2 = await API.get("/student_additional_details");
    const additionalList = Array.isArray(res2.data)
      ? res2.data
      : res2.data?.data || [];

    const additionalMap = {};
    additionalList.forEach((a) => (additionalMap[a.student_id] = a));

    // MERGE PROPERLY
    const merged = studentsList.map((s) => {
      const extra = additionalMap[s.student_id] || {};

      const { cls, sec } = getCurrentClassAndSection(
        s.currentClass,
        s.section,
        s.academicYear
      );

      return {
        student_id: s.student_id || s.id,
        name: `${s.first_name || ""} ${s.middle_name || ""} ${s.last_name || ""}`.trim(),
        class_name: String(cls).trim(),
        section: String(sec).trim().toUpperCase(),
        academic_year: getCurrentAcademicYear(),
        dob: s.DOB || "-",
        father_name: s.fatherName || "-",
        mother_name: s.motherName || "-",
        phone: s.phone || "-",
        address:s.address ||"-",
        photo: s.photo,
      };
    });

    // FINAL FILTER
    const filtered = merged.filter(
      (stu) =>
        String(stu.class_name) === String(selectedClass) &&
        String(stu.section).toUpperCase() === String(selectedSection).toUpperCase()
    );

    setStudents(filtered);
  } catch (e) {
    console.error(e);
    setError("Failed to filter students.");
  } finally {
    setLoading(false);
  }
};


// ⭐ Group sections for each class for CURRENT academic year only
const getClassSectionMap = (data) => {
  const currentYear = getCurrentAcademicYear();
  const map = {};

  data.forEach((item) => {
    const className = String(item.name).trim();
    const sections = safeParseArray(item.section);
    const years = safeParseArray(item.academicYear);

    // find index of current academic year
    const idx = years.findIndex((y) => String(y).trim() === currentYear);
    if (idx !== -1) {
      const sec = sections[idx];

      if (!map[className]) {
        map[className] = new Set();
      }

      map[className].add(sec);
    }
  });

  return map;
};





  
const handleClassChange = (clsName) => {
  setSelectedClass(clsName);
  setSelectedSection("");

  const map = getClassSectionMap(allClassData);

  const sectionsForClass = map[clsName] ? Array.from(map[clsName]) : [];
  setSections(sectionsForClass.sort());
};




  

  // 📄 Export to PDF (A4)
  // const handleExportPDF = async () => {
  //   const input = cardRef.current;
  //   const canvas = await html2canvas(input, {
  //     scale: 2,
  //     useCORS: true,
  //     backgroundColor: "#fff",
  //   });

  // 📄 Export to PDF (A4) //ID card size: Width: 638 px Height: 1012 px
  
  // const handleExportPDF = async () => {
  //   const input = cardRef.current;
    
  //   // 🔹 This is the correct and complete version
  //   const canvas = await html2canvas(input, {
  //     scale: 2,            // higher quality
  //     useCORS: true,       // allow CORS images
  //     allowTaint: true,    // allow cross-domain tainted images
  //     backgroundColor: "#fff", // white background
  //   });
  
  //   const imgData = canvas.toDataURL("image/png");
  //   const pdf = new jsPDF("p", "mm", "a4");
  
  //   const pageWidth = pdf.internal.pageSize.getWidth();
  //   const pageHeight = pdf.internal.pageSize.getHeight();
  //   // const imgWidth = pageWidth;
  //   const imgWidth = 365;
  //   const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  //   let heightLeft = imgHeight;
  //   let position = 0;
  
  //   pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
  //   heightLeft -= pageHeight;
  
  //   while (heightLeft > 0) {
  //     position = heightLeft - imgHeight;
  //     pdf.addPage();
  //     pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
  //     heightLeft -= pageHeight;
  //   }
  
  //   pdf.save("Student_ID_Cards.pdf");
  // };

  const handleExportPDF = async () => {
    if (!students.length) return alert("No students to export!");
  
    const cardsPerPage = 4; // 4 per page (2x2 grid)
    const pdf = new jsPDF("p", "mm", "a4");
  
    const cardWidth = 65; // CR80 card width
    const cardHeight = 90;  // CR80 card height
    const marginX = 15;     // left-right margin
    const marginY = 15;     // top-bottom margin
    const gapX = 10;        // horizontal gap between cards
    const gapY = 10;        // vertical gap between cards
  
    let x = marginX;
    let y = marginY;
    let cardCount = 0;
  
    for (let i = 0; i < students.length; i++) {
      const cardEl = document.getElementById(`idcard-${students[i].student_id}`);
      if (!cardEl) continue;
  
      const canvas = await html2canvas(cardEl, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#fff",
      });
  
      const imgData = canvas.toDataURL("image/png");
      pdf.addImage(imgData, "PNG", x, y, cardWidth, cardHeight);
  
      cardCount++;
      if (cardCount % 2 === 0) {
        x = marginX;
        y += cardHeight + gapY;
      } else {
        x += cardWidth + gapX;
      }
  
      if (cardCount % cardsPerPage === 0 && i !== students.length - 1) {
        pdf.addPage();
        x = marginX;
        y = marginY;
      }
    }
  
    pdf.save("Student_ID_Cards.pdf");
  };
  
  const handleFullRefresh = () => {
  setStudents([]); // clear current list
  setSelectedClass("");
  setSelectedSection("");
  setError("");
};

// Clear students whenever class or section changes
// useEffect(() => {
//   setStudents([])
//   setError("");
 
// }, [selectedClass]);;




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
        p: 0,
        bgcolor: isDark ? "#121212" : "#f0f1ff",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
        color: isDark ? "#ddd" : "#484848",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>

      
        <Stack
  direction={{ xs: "column", sm: "row" }}
  spacing={2}
  justifyContent="flex-start"
  alignItems="center"
  sx={{ mb: 3 }}
>
<TextField
  select
  label="Select Class"
  size="small"
  value={selectedClass}
  onChange={(e) => handleClassChange(e.target.value)}
  InputProps={{
    style: { fontFamily: "Poppins, sans-serif", height: 42 },
  }}
  InputLabelProps={{
    sx: {
      fontFamily: "Poppins, sans-serif",
      color: theme.palette.text.secondary,
      "&.Mui-focused": { color: "#7b1fa2" },
    },
  }}
  sx={commonTextFieldStyle}
>
  <MenuItem value="">All Classes</MenuItem>
  {classes.map((cls) => (
    <MenuItem key={cls.id} value={cls.name}>
      {cls.name}
    </MenuItem>
  ))}
</TextField>



 <TextField
  select
  label="Select Section"
  size="small"
  value={selectedSection}
  onChange={(e) => setSelectedSection(e.target.value)}
  InputProps={{
    style: { fontFamily: "Poppins, sans-serif", height: 42 },
  }}
  InputLabelProps={{
    sx: {
      fontFamily: "Poppins, sans-serif",
      color: theme.palette.text.secondary,
      "&.Mui-focused": { color: "#7b1fa2" },
    },
  }}
  sx={commonTextFieldStyle}
  disabled={!selectedClass}
>
  <MenuItem value="">All Sections</MenuItem>
  {sections.length > 0 ? (
    sections.map((sec, i) => (
      <MenuItem key={i} value={sec}>
        {sec}
      </MenuItem>
    ))
  ) : (
    <MenuItem disabled>No Sections</MenuItem>
  )}
</TextField>

<Button
  variant="contained"
  sx={{ bgcolor: "#1a3cc1", textTransform: "none", fontWeight: 600 }}
  onClick={handleFilter}
>
  Search
</Button>

  </Stack>

<Stack
direction={{ xs: "column", sm: "row" }}
  spacing={2}
  justifyContent="flex-end"
  alignItems="center"
  sx={{ mb: 3 }}>
  <Button
    variant="contained"
     sx={{ bgcolor: "#1a3cc1", textTransform: "none", fontWeight: 600 }}
    onClick={ handleFullRefresh }
  >
    Reload
  </Button>

  <Button
    variant="contained"
    onClick={handleExportPDF}
    sx={{ bgcolor: "#1a3cc1", textTransform: "none", fontWeight: 600 }}
  >
    Export PDF
  </Button>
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
          {!selectedClass || !selectedSection ? (
  <Typography sx={{ textAlign: "center", py: 5, color: "#777" }}>
    Please select a Class and Section to view ID cards.
  </Typography>
) : loading ? (
  <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
    <CircularProgress />
  </Box>
) : students.length === 0 ? (
  <Typography sx={{ textAlign: "center", py: 5, color: "#777" }}>
    No students found for selected Class and Section.
  </Typography>
): (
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
  id={`idcard-${stu.student_id}`} // ✅ Unique ID for each card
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
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Box>
    </Box>
  );
}

