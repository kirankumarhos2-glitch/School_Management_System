
import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Paper,
  InputLabel,
  Select,
  FormControl,
  InputAdornment,
  Container,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { Email, Phone, Person, School } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import "@fontsource/poppins";
import API from "../api";

const steps = ["Personal Info", "Contact Info", "Academic Info"];

const getAcademicYear = () => {
  const year = new Date().getFullYear();
  const month = new Date().getMonth();
  return month >= 6 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
};

const EditStudentAdmission = ({ darkMode }) => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(0);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [selectedIndex, setSelectedIndex] = useState(null);


  const [formData, setFormData] = useState({
    studentId: "",
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    gender: "Male",
    nationality: "",
    bloodGroup: "",
    religion: "",
    category: "General",
    city: "",
    phone: "",
    email: "",
    fatherName: "",
    motherName: "",
    parentContact: "",
    state: "",
    address: "",
    admissionDate: "",
    rollNumber: "",
    academicYear: getAcademicYear(),
    previousSchool: "",
    currentClass: "",
    section: "",
    admissionType: "Regular",
    transferCertificate: "",
    photo: null,
    feeDiscount: "",
  });

  // useEffect(() => {
  //   if (location?.state?.studentData) {
  //     const data = location.state.studentData;
      
  //     setFormData((prev) => ({
  //       ...prev,
  //       ...data,
  //       dob: data.dob || "",
  //       admissionDate: data.admissionDate || "",
  //       firstName: data.firstName || "",
       
  //     }));
  //     if (data.photo) {
  //       setPhotoPreview(data.photo);
  //     }
  //   }
  // }, [location.state]);

  useEffect(() => {
  if (location?.state?.studentData) {
    const data = location.state.studentData;
    let promotionIndex = location.state.promotionIndex;

    // Only set selectedIndex if editing an existing promotion
    if (promotionIndex === undefined || promotionIndex === null) {
     const data = location.state.studentData;
  promotionIndex = (data.admissionDate?.length || 1) - 1;
    }

    setFormData((prev) => ({
      ...prev,
      ...data,
      dob: data.dob || "",
      admissionDate: data.admissionDate[promotionIndex] || "",
      currentClass: data.currentClass[promotionIndex] || "",
      section: data.section[promotionIndex] || "",
      feeDiscount: data.discount_in_fee[promotionIndex] || "No Discount",
      academicYear: data.academicYear[promotionIndex] || getAcademicYear(),
    }));

    setSelectedIndex(promotionIndex);

    if (data.photo) setPhotoPreview(data.photo);
  }
}, [location.state]);

  const handleChange = (field) => (event) => {
    let value;
    if (event?.$d) {
      value = dayjs(event.$d).format("YYYY-MM-DD");
    } else if (event?.target) {
      value = event.target.value;
    } else {
      value = event;
    }

    if (["phone", "parentContact"].includes(field)) {
      value = value.replace(/\D/g, "");
    }
    if (field === "academicYear") {
  setFormData((prev) => ({
    ...prev,
    academicYear: value,
    feeDiscount: "No Discount", // reset discount on promotion
  }));
  return;
}


    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, photo: file }));
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const validateStep = () => {
    let newErrors = {};
    if (activeStep === 0) {
      if (!formData.studentId.trim()) newErrors.studentId = "Student ID is required";
      if (!formData.firstName.trim()) newErrors.firstName = "First Name is required";
    } else if (activeStep === 1) {
      if (!formData.email.trim()) newErrors.email = "Email is required";
      if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => setActiveStep((prev) => prev - 1);



//   const handleSubmit = async () => {
//   try {
 
//     const saveData = {
//       ...formData,
//       photo: photoPreview || null,
//     };

//        const response = await API.put(`/students/${formData.studentId}`, // adjust API endpoint
//       saveData,
//       { headers: { "Content-Type": "application/json" } }
//     );

//     if (response.status === 200) {
//       alert("🎉 Updated & Saved Successfully!");
//     }
//   } catch (error) {
//     console.error("Update failed:", error);
//     alert("❌ Update failed. Please try again.");
//   }
// };

const handleSubmit = async () => {
  if (selectedIndex === null || selectedIndex === undefined) {
    alert("⚠️ Cannot submit: invalid promotion index.");
    return;
  }
  try {
    const saveData = {
      ...formData,
      photo: photoPreview || null,
      index: selectedIndex, // 👈 make sure this is set properly
    };

    const response = await API.put(
      `/students/${formData.studentId}`,
      saveData,
      { headers: { "Content-Type": "application/json" } }
    );

    if (response.status === 200) {
      alert("🎉 Updated & Saved Successfully!");
    }
  } catch (error) {
    console.error("Update failed:", error);
    alert("❌ Update failed. Please try again.");
  }
};

 
  const commonInputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 25,
      backgroundColor: darkMode ? "#1e1e1e" : "#fff",
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#8b68c7ff",
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3",
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3",
        borderWidth: 2,
      },
    },
    "& .MuiInputBase-input": {
      fontSize: "0.9rem",
      fontFamily: "Poppins, sans-serif",
      padding: "10px",
    },
    "& .MuiInputLabel-root": {
      color: "#6a3fb3",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#6a3fb3",
    },
  };
  
  const commonInputStylee = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 5,
      backgroundColor: darkMode ? "#1e1e1e" : "#fff",
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#8b68c7ff",
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3",
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3",
        borderWidth: 2,
      },
    },
    "& .MuiInputBase-input": {
      fontSize: "0.9rem",
      fontFamily: "Poppins, sans-serif",
      padding: "10px",
    },
    "& .MuiInputLabel-root": {
      color: "#6a3fb3",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#6a3fb3",
    },
  };


  const sectionStyle = {
    mb: 4,
    borderRadius: 4,
    p: { xs: 2, sm: 3 },
    backgroundColor: darkMode ? "#1e1e1e" : "#fdfdfd",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
  };

  const fieldWrapperStyle = {
    width: { xs: "100%", sm: "47%", md: "30%", lg: "23%" },
  };

  const renderInput = (label, field, icon = null, type = "text") => (
    <Grid item xs={12} sx={fieldWrapperStyle}>
      <InputLabel sx={{ color:darkMode ? "#FFFFFF" : "rgba(42, 6, 129, 1)"  }}>{label}</InputLabel>
      <TextField
        size="small"
        sx={commonInputStyle}
        type={type}
        value={formData[field] || ""}
        onChange={handleChange(field)}
        fullWidth
        error={Boolean(errors[field])}
        helperText={errors[field] || ""}
        InputProps={
          icon
            ? {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 0.5 }}>
                    {icon}
                  </InputAdornment>
                ),
              }
            : undefined
        }
      />
    </Grid>
  );
  const renderAddress = () => (
  <Grid item xs={12} sx={{ flexBasis: "100%", display: "block" }}>
    <InputLabel sx={{ color:darkMode ? "#FFFFFF" : "rgba(42, 6, 129, 1)"  }}>Address</InputLabel>
    <TextField
      fullWidth
      multiline
      minRows={3}
      size="small"
      value={formData.address}
      onChange={handleChange("address")}
      sx={{...commonInputStylee}}

      error={Boolean(errors.address)}
      helperText={errors.address || ""}
    />
  </Grid>
);

  const renderSelect = (label, field, options) => (
    <Grid item sx={fieldWrapperStyle} key={field}>
      <InputLabel sx={{ color:darkMode ? "#FFFFFF" : "rgba(42, 6, 129, 1)"  }}>{label}</InputLabel>
      <FormControl fullWidth size="small" sx={commonInputStyle}>
        <Select value={formData[field]} onChange={handleChange(field)}>
          {options.map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>
  );

  const renderDate = (label, field) => (
    <Grid item sx={fieldWrapperStyle} key={field}>
      <InputLabel sx={{color:darkMode ? "#FFFFFF" : "rgba(42, 6, 129, 1)"  }}>{label}</InputLabel>
      <TextField
        type="date"
        fullWidth
        size="small"
        sx={commonInputStyle}
        value={formData[field] || ""}
        onChange={handleChange(field)}
        InputLabelProps={{ shrink: true }}
      />
    </Grid>
  );

  
 const renderPhotoUpload = () => (
    <Grid item sx={fieldWrapperStyle}>
      <InputLabel sx={{ color:darkMode ? "#FFFFFF" : "rgba(42, 6, 129, 1)" }}>Upload Picture (Optional)</InputLabel>
      <Button
        variant="outlined"
        component="label"
        fullWidth
        size="small"
        sx={{ ...commonInputStyle, height: "40px", borderRadius: 5 }}
      >
        Choose Picture
        <input hidden type="file" accept="image/*" onChange={handlePhotoUpload} />
      </Button>
      {photoPreview && (
        <img
          src={photoPreview}
          alt="Preview"
          style={{
            marginTop: 8,
            width: "100px",
            height: "100px",
            objectFit: "cover",
          }}
        />
      )}
    </Grid>
  );


  const renderPersonalInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderInput("Student ID", "studentId", <Person />)}
      {renderInput("First Name", "firstName")}
      {renderInput("Middle Name", "middleName")}
      {renderInput("Last Name", "lastName")}
      {renderDate("Date of Birth", "dob")}
      {renderSelect("Gender", "gender", ["Male", "Female", "Other"])}
      {renderInput("Nationality", "nationality")}
      {renderInput("Blood Group", "bloodGroup")}
      {renderInput("Religion", "religion")}
      {renderSelect("Category", "category", ["General", "SC", "ST", "OBC"])}
      {renderPhotoUpload()}
      {renderInput("Fee Discount", "feeDiscount")}
    </Grid>
  );

  const renderContactInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderInput("State", "state")}
      {renderInput("City", "city")}
      {renderInput("Email", "email", <Email />)}
      {renderInput("Father's Name", "fatherName")}
      {renderInput("Mother's Name", "motherName")}
      {renderInput("Parent Contact", "parentContact", <Phone />, "tel")}
      {renderInput("Phone", "phone", <Phone />, "tel")}
      {renderAddress()}
    </Grid>
  );

  const renderAcademicInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderDate("Admission Date", "admissionDate")}
      {renderInput("Roll Number", "rollNumber")}
      {renderInput("Academic Year", "academicYear")}
      {renderInput("Previous School", "previousSchool", <School />)}
      {renderInput("Current Class", "currentClass")}
      {renderInput("Section", "section")}
      {renderSelect("Admission Type", "admissionType", ["Regular", "Transfer"])}
      {renderInput("Transfer Certificate", "transferCertificate")}
    </Grid>
  );

  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 4, borderRadius: 4, backgroundColor: darkMode ? "#121212" : "#f5f7ff" }}>
        <Typography
          variant="h5"
          align="center"
          sx={{
            fontFamily: "Poppins, sans-serif",
            fontWeight: 700,
            background: "linear-gradient(to right, #bca7f3, #6a3fb3)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          📝 Student Admission Form
        </Typography>

        <Stepper activeStep={activeStep} alternativeLabel sx={{ my: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.5 }}
          >
            {activeStep === 0 && renderPersonalInfo()}
            {activeStep === 1 && renderContactInfo()}
            {activeStep === 2 && renderAcademicInfo()}
          </motion.div>
        </AnimatePresence>

        <Box display="flex" justifyContent="space-between" mt={4}>
          <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined" size="small">
            Back
          </Button>
          {activeStep === steps.length - 1 ? (
            <Button
              onClick={handleSubmit}
              variant="contained"
              size="small"
              sx={{
                background:
                  theme.palette.mode === "dark"
                    ? "linear-gradient(to right, #3b3054, #5f4b8b)"
                    : "linear-gradient(180deg, #bca7f3, #6a3fb3)",
                color: "#fff",
              }}
            >
             Update
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              variant="contained"
              size="small"
              sx={{
                background:
                  theme.palette.mode === "dark"
                    ? "linear-gradient(to right, #3b3054, #5f4b8b)"
                    : "linear-gradient(180deg, #bca7f3, #6a3fb3)",
                color: "#fff",
              }}
            >
              Next
            </Button>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default EditStudentAdmission;
