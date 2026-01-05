import React, { useState, useRef, useEffect } from "react";
import API from "../api";
import {
  Box,
  Grid,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  MenuItem,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import TextareaAutosize from "@mui/material/TextareaAutosize";



export default function CertificateGenerator() {
  const [certificateType, setCertificateType] = useState("");
  const [viewing, setViewing] = useState(null);
  const previewRef = useRef();

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // Rounded Input Style
  const inputStyle = {
    mb: 2,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
      "& fieldset": { borderColor: isDark ? "#ffffff" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
      minHeight: "40px",
      height: "40px",
    },
    "& .MuiInputBase-input": {
      fontFamily: "Poppins, sans-serif",
      padding: "8px 12px",
    },
    "& .MuiSelect-select": {
      fontFamily: "Poppins, sans-serif",
      padding: "8px 12px",
      width: "100%",
      display: "flex",
      alignItems: "center",
    },
    "& .MuiInputLabel-root": {
      fontFamily: "Poppins, sans-serif",
      "&.Mui-focused": { color: "#7b1fa2" },
    },
    "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
    "& .MuiSelect-outlined": { borderRadius: "30px" },
  };

  // === Common school info ===
  const schoolDefaults = {
    schoolName: "ABC Public School",
    schoolAddress: "123 Main Street, City, Country",
    adminSign: "Admin",
    sign: "Signature",
    principalSign: "Principal",
    date: new Date().toLocaleDateString(),
    backgroundImage: "",
  };

  // === Transfer Certificate ===
  const [transferForm, setTransferForm] = useState({
    studentName: "",
    admissionNo: "",
    className: "",
    dob: "",
    // gender: "",
    joiningDate: "",
    leavingDate: "",
    reasonLeaving: "",
    remarks: "",
    bodyHtml: "",
    ...schoolDefaults,
  });

  const transferTemplate = `
This is to certify that [studentName], bearing Admission No. [admissionNo], was a bonafide student of [schoolName], studying in Class [className].
He/She was born on [dob] and attended this institution from [joiningDate] to [leavingDate].

During this period, the student maintained good conduct and behavior.
The reason for leaving is [reasonLeaving].

We extend our best wishes to [studentName] for continued success in future endeavors.

Remarks: [remarks]
  `;

  // === Study Certificate ===
  const [studyForm, setStudyForm] = useState({
    studentName: "",
    admissionNo: "",
    className: "",
    dob: "",
    academicYear: "",
    fatherName: "",
    address: "",
    purpose: "",
    bodyHtml: "",
    ...schoolDefaults,
  });

  const studyTemplate = `
This is to certify that [studentName], Admission No. [admissionNo],
S/o/D/o [fatherName], residing at [address], is a bonafide student of [schoolName].

He/She is studying in Class [className] during the academic year [academicYear].
To the best of our knowledge, the information furnished above is true and correct.

This certificate is issued upon the request of the student for the purpose of [purpose].

We wish [studentName] success in all future endeavors.
  `;

  // === Replace placeholders dynamically ===
  const renderBodyText = (data, template) => {
    if (!data || !template) return "";
    let output = template;
    Object.entries(data).forEach(([key, value]) => {
      const regex = new RegExp(`\\[${key}\\]`, "gi");
      output = output.replace(regex, value || "");
    });
    return output;
  };

  // === Auto-update bodyHtml dynamically ===
  useEffect(() => {
  if (certificateType === "Transfer Certificate" && !transferForm.bodyHtml) {
    setTransferForm((prev) => ({
      ...prev,
      bodyHtml: renderBodyText(prev, transferTemplate),
    }));
  } else if (certificateType === "Study Certificate" && !studyForm.bodyHtml) {
    setStudyForm((prev) => ({
      ...prev,
      bodyHtml: renderBodyText(prev, studyTemplate),
    }));
  }
}, [certificateType]);


  // === Fetch student details by ID ===
const fetchStudentDetails = async (studentId) => {
  if (!studentId) return;

  try {
    const response = await API.get(`/student-details/${studentId}`);
    const found = response.data; // ✅ Single object, not array

    if (!found || !found.student_id) {
      alert("No student found with this ID!");
      return;
    }

    if (certificateType === "Transfer Certificate") {
      setTransferForm((prev) => ({
        ...prev,
        studentName: found.student_name || "",
        className: found.class_name || "",
        dob: found.dob || "",
        // gender: found.gender || "",
        joiningDate: found.admission_date || "",
        bodyHtml: renderBodyText(
          {
            ...prev,
            studentName: found.student_name,
            className: found.class_name,
            dob: found.dob,
            // gender: found.gender,
            joiningDate: found.admission_date,
          },
          transferTemplate
        ),
      }));
    } else if (certificateType === "Study Certificate") {
      setStudyForm((prev) => ({
        ...prev,
        studentName: found.student_name || "",
        className: found.class_name || "",
        dob: found.dob || "",
        academicYear: found.academicYear || "",
        fatherName: found.fatherName || "",
        address: found.address || "",
        bodyHtml: renderBodyText(
          {
            ...prev,
            studentName: found.student_name,
            className: found.class_name,
            dob: found.dob,
            academicYear: found.academicYear,
            fatherName: found.fatherName,
            address: found.address,
          },
          studyTemplate
        ),
      }));
    }
  } catch (error) {
    console.error("Error fetching student details:", error);
    alert("Failed to fetch student details. Please check API connection.");
  }
};
    // useEffect(() => {
     
    //     fetchStudentDetails();
    // })


  // === Handle form input changes ===
  const handleChange = (e, formSetter, template) => {
    const { name, value } = e.target;
    formSetter((prev) => {
      const updated = { ...prev, [name]: value };
      updated.bodyHtml = renderBodyText(updated, template);
      return updated;
    });
  };

  // === Preview ===
  const handleOpenPreview = () => {
    if (certificateType === "Transfer Certificate") {
      setViewing({ form: transferForm, template: transferTemplate });
    } else if (certificateType === "Study Certificate") {
      setViewing({ form: studyForm, template: studyTemplate });
    } else {
      alert("Please select a certificate type first!");
    }
  };

  // === Print Function ===
  const handlePrint = (data, template) => {
    if (!data || !template) {
      alert("Please fill in the certificate details first.");
      return;
    }

    const borderImg = data.backgroundImage || "/certificate_border.jpg";
    const bodyHtml = (data.bodyHtml || renderBodyText(data, template)).replace(
      /\n/g,
      "<br>"
    );

    const printWindow = window.open("", "PRINT", "height=1000,width=800");
    printWindow.document.write(`
      <html>
        <head>
          <title>${certificateType} - ${data.studentName}</title>
          <style>
            @page { size: A4 portrait; margin: 0; }
            body { font-family: 'Times New Roman', serif; margin: 0; padding: 0; background: #fff; }
            .certificate-container { width: 210mm; height: 297mm; display: flex; align-items: center; justify-content: center; box-sizing: border-box; }
            .certificate-inner {
              width: 85%; height: 90%; padding: 25mm 20mm;
              background-image: url('${borderImg}');
              background-size: cover; background-position: center; background-repeat: no-repeat;
              box-sizing: border-box; text-align: center; color: #000;
            }
            .school-name { font-size: 34px; font-weight: bold; color: #6b1b1b; text-transform: uppercase; }
            .certificate-title { font-size: 26px; font-weight: bold; text-decoration: underline; margin-top: 10px; color: #333; }
            .school-address { font-size: 15px; margin-bottom: 30px; }
            .body-text {
              width: 90%;
              margin: 0 auto;
              font-size: 18px;
              line-height: 1.8;
              text-align: justify;
              padding-top: 30px;
              white-space: pre-wrap;
              word-wrap: break-word;
            }
            .signatures { display: flex; justify-content: space-between; margin-top: 100px; padding: 0 50px; }
            .sign-box { width: 200px; text-align: center; font-size: 16px; }
            .sign-line { border-top: 1px solid #000; margin-bottom: 6px; width: 100%; }
            .date-field {
  position: absolute;
  bottom: 50px;
  right: 100px;
  font-size: 16px;
  font-weight: 600;
}

          </style>
        </head>
        <body>
          <div class="certificate-container">
            <div class="certificate-inner">
              <div class="school-name">${data.schoolName}</div>
              <div class="school-address">${data.schoolAddress}</div>
              <div class="certificate-title">${certificateType}</div>
              <div class="body-text">${bodyHtml}</div>
              <div class="signatures">
  <div class="sign-box"><div class="sign-line"></div><div>${data.adminSign}</div></div>
  <div class="sign-box"><div class="sign-line"></div><div>${data.sign}</div></div>
  <div class="sign-box"><div class="sign-line"></div><div>${data.principalSign}</div></div>
</div>
<div class="date-field">
  Date: ${new Date().toLocaleDateString()}
</div>

            </div>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  // === Layout ===
  return (
    <Box sx={{ p: 3 }}>
      {/* <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, color: "#1a2faa" }}>
        Student Certificate Generator
      </Typography> */}

      {/* Certificate Type Selection */}
<Grid container spacing={2} sx={{ mb: 3 }}>
  {/* Certificate Type Dropdown */}
  <Grid item xs={12} sm={6}  width={{ xs: "100%", md: "23.5%" }}>
    <TextField
      select
      label="Certificate Type"
      value={certificateType}
      onChange={(e) => setCertificateType(e.target.value)}
      fullWidth
      size="small"
      sx={{ ...inputStyle, minWidth: 230 }}
    >
      <MenuItem value="Transfer Certificate">Transfer Certificate</MenuItem>
      <MenuItem value="Study Certificate">Study Certificate</MenuItem>
    </TextField>
  </Grid>

  {/* Student ID Input */}
  <Grid item xs={12} sm={6} width={{ xs: "100%", md: "23.5%" }}>
    <TextField
      label="Student ID"
      name="studentId"
      size="small"
      fullWidth
      sx={{...inputStyle, minWidth: 228}}
      placeholder="Enter Student ID"
     onBlur={(e) => fetchStudentDetails(e.target.value)}
      
    />
  </Grid>

  {/* School Name Input */}
  <Grid item xs={12} sm={6}  width={{ xs: "100%", md: "23.5%" }}>
    <TextField
      label="School Name"
      name="schoolName"
      size="small"
      fullWidth
      value={
        certificateType === "Transfer Certificate"
          ? transferForm.schoolName
          : studyForm.schoolName
      }
      onChange={(e) =>
        certificateType === "Transfer Certificate"
          ? setTransferForm((prev) => ({
              ...prev,
              schoolName: e.target.value,
            }))
          : setStudyForm((prev) => ({
              ...prev,
              schoolName: e.target.value,
            }))
      }
      sx={{...inputStyle, minWidth: 228}}
    />
  </Grid>

  {/* School Address Input */}
  <Grid item xs={12} sm={6}  width={{ xs: "100%", md: "23.5%" }}>
    <TextField
      label="School Address"
      name="schoolAddress"
      size="small"
      fullWidth
      value={
        certificateType === "Transfer Certificate"
          ? transferForm.schoolAddress
          : studyForm.schoolAddress
      }
      onChange={(e) =>
        certificateType === "Transfer Certificate"
          ? setTransferForm((prev) => ({
              ...prev,
              schoolAddress: e.target.value,
            }))
          : setStudyForm((prev) => ({
              ...prev,
              schoolAddress: e.target.value,
            }))
      }
      sx={{...inputStyle, minWidth: 228}}
    />
  </Grid>
</Grid>

      {/* <TextField
        select
        label="Select Certificate Type"
        value={certificateType}
        onChange={(e) => setCertificateType(e.target.value)}
        fullWidth
        sx={{...inputStyle, minWidth: 230}}
      >
        <MenuItem value="Transfer Certificate">Transfer Certificate</MenuItem>
        <MenuItem value="Study Certificate">Study Certificate</MenuItem>
      </TextField> */}

      {/* Conditional Input Fields */}
      {certificateType &&
        (certificateType === "Transfer Certificate" ? (
          <Grid container spacing={2}>
            {Object.keys(transferForm).map((key) =>
  [
    "schoolName",
    "schoolAddress",
    "adminSign",
    "sign",
    "principalSign",
    "date",
    "backgroundImage",
    "bodyHtml",
  ].includes(key) ? null : (
    <Grid item xs={12} sm={6}  width={{ xs: "100%", md: "23.5%" }}  key={key}>
      {/* {key === "gender" ? (
        // Gender Dropdown
        <TextField
          select
          fullWidth
          size="small"
          label="Gender"
          name="gender"
          value={transferForm.gender}
          onChange={(e) =>
            handleChange(e, setTransferForm, transferTemplate)
          }
         sx={{...inputStyle,minWidth:230}}
        >
          <MenuItem value="">Select Gender</MenuItem>
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      )  */}
      
       {key === "dob" || key === "joiningDate" || key === "leavingDate" ? (
        // 📅 Date Fields
        <TextField
          fullWidth
          size="small"
          type="date"
          InputLabelProps={{ shrink: true }}
          label={key.replace(/([A-Z])/g, " $1").toUpperCase()}
          name={key}
          value={transferForm[key]}
          onChange={(e) =>
            handleChange(e, setTransferForm, transferTemplate)
          }
         sx={{...inputStyle,minWidth:230}}
        />
      ) : (
        // 🧾 Default Input
        <TextField
          fullWidth
          size="small"
          label={key.replace(/([A-Z])/g, " $1").toUpperCase()}
          name={key}
          value={transferForm[key]}
          onChange={(e) =>
            handleChange(e, setTransferForm, transferTemplate)
          }
          sx={inputStyle}
        />
      )}
    </Grid>
  )
)}

            {/* ✅ Replaced with Textarea */}
            {/* <Grid item xs={12}>
              <Typography sx={{ mb: 1, fontWeight: 600 }}>Body Text</Typography>
              <Box
                component="textarea"
                name="bodyHtml"
                value={transferForm.bodyHtml}
                onChange={(e) => handleChange(e, setTransferForm, transferTemplate)}
                style={{
                  width: "100%",
                  minHeight: "400px",
                  fontFamily: "Times New Roman, serif",
                  fontSize: "16px",
                  lineHeight: 1.6,
                  borderRadius: "15px",
                  border: "1px solid #7b1fa2",
                  padding: "15px",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </Grid> */}
            {/*  Body Text Section */}
<Grid item xs={12}  width={{ xs: "100%", md: "98%" }} >
    <TextField
      fullWidth
      multiline
      minRows={6}
      maxRows={6}
      label="Body Text"
      name="bodyHtml"
      placeholder="Type or edit the certificate body here..."
      value={certificateType === "Transfer Certificate"
        ? transferForm.bodyHtml
        : studyForm.bodyHtml}
      onChange={(e) =>
        certificateType === "Transfer Certificate"
          ? handleChange(e, setTransferForm, transferTemplate)
          : handleChange(e, setStudyForm, studyTemplate)
      }
      size="small"
      sx={{
        "& .MuiOutlinedInput-root": {
          borderRadius: "16px",
          backgroundColor: isDark
            ? theme.palette.background.paper
            : "#ffffff",
          "& fieldset": { borderColor: "#7b1fa2" },
          "&:hover fieldset": { borderColor: "#7b1fa2" },
          "&.Mui-focused fieldset": {
            borderColor: "#7b1fa2",
            borderWidth: "2px",
          },
        },
        "& .MuiInputBase-input": {
          fontFamily: "Times New Roman, serif",
          fontSize: "16px",
          lineHeight: 1.6,
          whiteSpace: "pre-wrap",
          textAlign: "justify",
          overflowY: "auto",
        },
      }}
    />

  <Typography
    variant="body2"
    sx={{ color: "#1a3cc1", mt: 1, lineHeight: 1.6 }}
  >
    Available placeholders:{" "}
    {certificateType === "Transfer Certificate"
      ? [
          "studentName",
          "admissionNo",
          "className",
          "dob",
          // "gender",
          "joiningDate",
          "leavingDate",
          "reasonLeaving",
          "remarks",
        ].map((f, i) => (
          <span key={i} style={{ marginRight: 8 }}>
            [{f}]
          </span>
        ))
      : [
          "studentName",
          "admissionNo",
          "className",
          "dob",
          "academicYear",
          "fatherName",
          "address",
          "purpose",
        ].map((f, i) => (
          <span key={i} style={{ marginRight: 8 }}>
            [{f}]
          </span>
        ))}
  </Typography>
</Grid>

          </Grid>
        ) : (
          <Grid container spacing={2}>
            {Object.keys(studyForm).map((key) =>
  [
    "schoolName",
    "schoolAddress",
    "adminSign",
    "sign",
    "principalSign",
    "date",
    "backgroundImage",
    "bodyHtml",
  ].includes(key) ? null : (
    <Grid item xs={12} sm={6} md={4} key={key}>
      {key === "dob" ? (
        // 📅 Date Picker for DOB
        <TextField
          fullWidth
          size="small"
          type="date"
          InputLabelProps={{ shrink: true }}
          label="Date of Birth"
          name="dob"
          value={studyForm.dob}
          onChange={(e) => handleChange(e, setStudyForm, studyTemplate)}
         sx={{...inputStyle,minWidth:230}}
        />
      ) : (
        // 🧾 Default Input
        <TextField
          fullWidth
          size="small"
          label={key.replace(/([A-Z])/g, " $1").toUpperCase()}
          name={key}
          value={studyForm[key]}
          onChange={(e) =>
            handleChange(e, setStudyForm, studyTemplate)
          }
          sx={inputStyle}
        />
      )}
    </Grid>
  )
)}

            {/* ✅ Replaced with Textarea */}
            {/* <Grid item xs={12}>
              <Typography sx={{ mb: 1, fontWeight: 600 }}>Body Text</Typography>
              <Box
                component="textarea"
                name="bodyHtml"
                value={studyForm.bodyHtml}
                onChange={(e) => handleChange(e, setStudyForm, studyTemplate)}
                style={{
                  width: "100%",
                  minHeight: "400px",
                  fontFamily: "Times New Roman, serif",
                  fontSize: "16px",
                  lineHeight: 1.6,
                  borderRadius: "15px",
                  border: "1px solid #7b1fa2",
                  padding: "15px",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </Grid> */}
            {/*  Body Text Section */}
<Grid item xs={12}>
  <TextField
    fullWidth
    multiline
    minRows={6}
    maxRows={6}
    label="Body Text"
    name="bodyHtml"
    placeholder="Type or edit the certificate body here (use placeholders like [studentName], [dob], [className], etc.)"
    value={
      certificateType === "Transfer Certificate"
        ? transferForm.bodyHtml
        : studyForm.bodyHtml
    }
    onChange={(e) =>
      certificateType === "Transfer Certificate"
        ? handleChange(e, setTransferForm, transferTemplate)
        : handleChange(e, setStudyForm, studyTemplate)
    }
    size="small"
    sx={{
      "& .MuiOutlinedInput-root": {
        borderRadius: "16px",
        backgroundColor: isDark
          ? theme.palette.background.paper
          : "#ffffff",
        "& fieldset": {
          borderColor: "#7b1fa2",
        },
        "&:hover fieldset": {
          borderColor: "#7b1fa2",
        },
        "&.Mui-focused fieldset": {
          borderColor: "#7b1fa2",
          borderWidth: "2px",
        },
      },
      "& .MuiInputBase-input": {
        fontFamily: "Times New Roman, serif",
        fontSize: "16px",
        lineHeight: 1.6,
        whiteSpace: "pre-wrap",
        textAlign: "justify",
        overflowY: "auto",
      },
    }}
  />

  <Typography
    variant="body2"
    sx={{ color: "#1a3cc1", mt: 1, lineHeight: 1.6 }}
  >
    Available placeholders:{" "}
    {certificateType === "Transfer Certificate"
      ? [
          "studentName",
          "admissionNo",
          "className",
          "dob",
          // "gender",
          "joiningDate",
          "leavingDate",
          "reasonLeaving",
          "remarks",
        ].map((f, i) => (
          <span key={i} style={{ marginRight: 8 }}>
            [{f}]
          </span>
        ))
      : [
          "studentName",
          "admissionNo",
          "className",
          "dob",
          "academicYear",
          "fatherName",
          "address",
          "purpose",
        ].map((f, i) => (
          <span key={i} style={{ marginRight: 8 }}>
            [{f}]
          </span>
        ))}
  </Typography>
</Grid>

          </Grid>
        ))}

      {/* Buttons */}
      {certificateType && (
        <Box sx={{ mt: 4 }}>
          <Button
            variant="contained"
            sx={{
              mr: 2,
              borderRadius: "25px",
              px: 3,
              py: 1,
              textTransform: "none",
              fontWeight: 600,
              bgcolor: "#1a3cc1",
              "&:hover": { bgcolor: "#162c99" },
            }}
            onClick={handleOpenPreview}
          >
            Preview Certificate
          </Button>
          <Button
            variant="contained"
            sx={{
              borderRadius: "25px",
              px: 3,
              py: 1,
              textTransform: "none",
              fontWeight: 600,
              bgcolor: "#7b1fa2",
              "&:hover": { bgcolor: "#5e1580" },
            }}
            onClick={() =>
              handlePrint(
                certificateType === "Transfer Certificate"
                  ? transferForm
                  : studyForm,
                certificateType === "Transfer Certificate"
                  ? transferTemplate
                  : studyTemplate
              )
            }
          >
            Print Certificate
          </Button>
        </Box>
      )}

      {/* Preview Dialog */}
      <Dialog
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>
          Certificate Preview
          <Box sx={{ float: "right" }}>
            <Button onClick={() => setViewing(null)}>Close</Button>
          </Box>
          <Button
            variant="contained"
            color="primary"
            sx={{ ml: 2 }}
            onClick={() => handlePrint(viewing.form, viewing.template)}
          >
            Print
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          {viewing && (
            <Box
              ref={previewRef}
              sx={{
                p: 4,
                width: "100%",
                minHeight: 600,
                backgroundImage: `url(${
                  viewing.form.backgroundImage || "/certificate_border.jpg"
                })`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                backgroundPosition: "center",
                textAlign: "center",
              }}
            >
              <Typography
                variant="h3"
                sx={{ fontWeight: 800, color: "#6b1b1b" }}
              >
                {viewing.form.schoolName}
              </Typography>
              <Typography
                variant="body2"
                sx={{ mb: 3, maxWidth: 500, mx: "auto" }}
              >
                {viewing.form.schoolAddress}
              </Typography>
              <Typography
                variant="h5"
                sx={{ mb: 3, textDecoration: "underline" }}
              >
                {certificateType}
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.8,
                  maxWidth: "90%",
                  mx: "auto",
                  textAlign: "justify",
                  fontSize: "18px",
                  wordBreak: "break-word",
                }}
              >
                {viewing.form.bodyHtml}
              </Typography>

              <Typography
  variant="body1"
  sx={{
    position: "absolute",
    bottom: 40,
    right: 100,
    fontWeight: 600,
    fontSize: "16px",
  }}
>
  Date: {new Date().toLocaleDateString()}
</Typography>


              <Grid
                container
                spacing={2}
                sx={{ mt: 10, justifyContent: "space-between" }}
              >
                <Grid item xs={4} sx={{ textAlign: "center" }}>
                  <Typography>________________</Typography>
                  <Typography>{viewing.form.adminSign}</Typography>
                </Grid>
                <Grid item xs={4} sx={{ textAlign: "center" }}>
                  <Typography>________________</Typography>
                  <Typography>{viewing.form.sign}</Typography>
                </Grid>
                <Grid item xs={4} sx={{ textAlign: "center" }}>
                  <Typography>________________</Typography>
                  <Typography>{viewing.form.principalSign}</Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}

