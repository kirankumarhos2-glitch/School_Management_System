// StudentAdmission.jsx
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
  Avatar,
} from "@mui/material";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { motion, AnimatePresence } from "framer-motion";
import { Email, Phone, Person, School, UploadFile } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { useLocation, useNavigate } from "react-router-dom";
import { Add, Remove } from "@mui/icons-material";
import dayjs from "dayjs";

// import axios from "axios";
import * as XLSX from "xlsx";
import API from "../api";

const steps = ["Personal Info", "Contact Info", "Academic Info","Medical Info"];

const getAcademicYear = () => {
  const year = new Date().getFullYear();
  const month = new Date().getMonth();
  return month >= 6 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
};


const requiredFields = {
  0: ["firstName","dob", "gender"],
  1: ["city", "phone", "email", "address", "parentsEmail"], 
  2: ["admissionDate", "currentClass", "section"],
  3: ["admissionDate", "currentClass", "section"],
  4: ["bloodGroup"],
};



const StudentAdmission = ({ darkMode }) => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [photoError, setPhotoError] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [classOptions, setClassOptions] = useState([]);
  const [selectedSection, setSelectedSection] = useState("");
  const [transferCertPreviews, setTransferCertPreviews] = useState([]);
  const [feeDiscountOptions, setFeeDiscountOptions] = useState([]);
  const [loadingDiscounts, setLoadingDiscounts] = useState(false);
  const [documents, setDocuments] = useState([{ name: "", file: null }]);
  const [bloodGroup, setBloodGroup] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error", 
  });

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const [formData, setFormData] = useState({
    studentId: "",
    firstName: "",
    middleName: "",
    lastName: "",
    dob: null,
    gender: "",
    nationality: "",
    religion: "",
    category: "General",
    city: "",
    phone: "",
    email: "",
    fatherName: "",
    motherName: "",
    guardianName:"",
    FatherContact: "",
    MotherContact: "",
    GuardianContact:"",
    parentsEmail: "",
    state: "",
    address: "",
    admissionDate: null,
    rollNumber: "",
    academicYear: getAcademicYear(),
    previousSchool: "",
    currentClass: "",
    section: "",
    admissionType: "Regular",
    // transferCertificate: "[]",
    photo: null,
    feeDiscount:"",
    //
    bloodGroup: "",
    height: "",
    weight: "",
    hasMedicalCondition: "",
    medicalConditions: "",
    physicallyHandicapped: "",
    disabilityType: "",
    RTE: "No",            
    RTEnumber: "",
    documents: [
    { name: "", file: null } ],
    transportation: "No",
  });


const handleDocumentChange = (index, field, value) => {
  const updatedDocs = [...documents];
  updatedDocs[index][field] = value;
  setDocuments(updatedDocs);
  setFormData((prev) => ({ ...prev, documents: updatedDocs }));
};

const addDocumentRow = () => {
  setDocuments([...documents, { name: "", file: null }]);
};

const removeDocumentRow = (index) => {
  const updatedDocs = documents.filter((_, i) => i !== index);
  setDocuments(updatedDocs);
  setFormData((prev) => ({ ...prev, documents: updatedDocs }));
};


useEffect(() => {
  API
    .get("/classes") 
    .then((res) => setClassOptions(res.data))
    .catch((err) => console.error("Error fetching classes:", err));
}, []);

useEffect(() => {
  const fetchFeeDiscounts = async () => {
    try {
      const res = await API.get("/discounts-list");
      setFeeDiscountOptions(res.data); // ✅ use res.data directly
    } catch (error) {
      console.error("Error fetching fee discounts:", error);
    } finally {
      setLoadingDiscounts(false);
    }
  };

  fetchFeeDiscounts();
}, []);

  useEffect(() => {
    if (location.state && location.state.studentData) {
      const { id } = location.state.studentData;

      // ✅ fetch full student details from API
      const fetchStudent = async () => {
        try {
          const token = localStorage.getItem("authToken") || sessionStorage.getItem("authToken");
          const res = await API.get(`/studentsEdit/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          const data = res.data.student;

          if (data.DOB) data.DOB = dayjs(data.DOB);
          if (data.admissionDate) data.admissionDate = dayjs(data.admissionDate);

          setFormData({
            Id: data.student_table_id,
            studentId: data.student_id || "",
            firstName: data.first_name || data.name?.split(" ")[0] || "",
            middleName: data.middle_name || data.name?.split(" ")[1] || "",
            lastName: data.last_name || data.name?.split(" ")[2] || "",
            dob: data.DOB || null,
            gender: data.Gender || "Male",
            nationality: data.Nationality || "",
            bloodGroup: data.Blood_group || "",
            religion: data.religion || "",
            category: data.category || "General",
            city: data.city || "",
            phone: data.phone || "",
            email: data.email || "",
            fatherName: data.fatherName || "",
            motherName: data.motherName || "",
            guardianName: data.guardianName || "",
            FatherContact: data.FatherContact || "",
            MotherContact: data.MotherContact || "",
            GuardianContact: data.guardianContact || "",
            parentsEmail: data.parentEmail || "",
            state: data.state || "",
            address: data.address || "",
            admissionDate: data.admissionDate || null,
            rollNumber: data.rollNumber || "",
            academicYear: data.academicYear || getAcademicYear(),
            previousSchool: data.previousSchool || "",
            currentClass: data.currentClass || data.class || "",
            section: data.section || "",
            admissionType: data.admissionType || "Regular",
            // transferCertificate: data.transferCertificate || "",
            photo: data.photo || null,
            feeDiscount: data.discount_in_fee,

            height: data.height,
            weight:data.weight,
            hasMedicalCondition: data.MedicalCondition,
            medicalConditions: data.MedicalConditionType,
            physicallyHandicapped: data.physicallyHandicapped,
            disabilityType: data.disabilityType,
            RTE: data.RTE,
            RTEnumber:data.RTE_no,
            // documents: [
            //   { name: data.document.name, file:data.document.file }],
           
          });

          if (data.photo_url) {
            setPhotoPreview(typeof data.photo === "string" ? data.photo_url : data.photo_url);
          }
           if (data.documents && data.documents.length > 0) {
      setDocuments(data.documents.map(doc => ({
        name: doc.name,
        file_url: doc.file_url,
        file: null, 
      })));
           
          }

        } catch (err) {
          console.error(" Failed to fetch student", err);
        }
      };

      fetchStudent();

    }
  }, [location.state]);

  const handleChange = (field) => (event) => {
    let value = event?.$d ? event : event.target.value;
    if (["phone", "parentContact"].includes(field)) {
      value = value.replace(/\D/g, "");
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
  

   const handleTransferCertificateChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, photo: file }));
      setTcPreview(URL.createObjectURL(file));
    }
  };
  

const handleMultipleTransferCertificatesChange = (e) => {
  const files = Array.from(e.target.files);
  const filePreviews = files.map((file) => ({
    name: file.name,
    type: file.type,
    preview: file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : null,
    file: file,
  }));

  setTransferCertPreviews(filePreviews);
  // Optionally, store in formData if needed:
  setFormData((prev) => ({ ...prev, transferCertificates: files }));
};






  const fetchNextStudentId = async () => {
    try {
      const res = await API.get("/next-student-id");
      if (res.status === 200) {
        setFormData((prev) => ({ ...prev, studentId: res.data.nextStudentId }));
      }
    } catch (err) {
      console.error("Failed to fetch next student ID", err);
    }
  };

  useEffect(() => {
    const isEditMode = !!(location.state && location.state.studentData);
    if (isEditMode) return;

    fetchNextStudentId();

  }, [location.state]);

  const handleNext = () => {
    if (!validateStep(activeStep)) return;
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => setActiveStep((prev) => prev - 1);


  const validateStep = (step) => {
    const fields = requiredFields[step];
    for (let field of fields) {
      if (!formData[field] || formData[field] === "") {
        setSnackbar({
          open: true,
          message: `⚠️ ${field.replace(/([A-Z])/g, " $1")} is required!`,
          severity: "error",
        });
        return false;
      }
    }
    return true;
  };

  const checkEmailExists = async (email) => {
    try {
      const res = await API.post("/check-email", { email });
      return res.data.exists; // true if email exists
    } catch (err) {
      console.error("Error checking email", err);
      return false;
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(activeStep)) return;

    // also validate all steps before submission
    for (let i = 0; i < steps.length; i++) {
      if (!validateStep(i)) {
        setActiveStep(i);
        return;
      }
    }



    if (formData.email) {
      const exists = await checkEmailExists(formData.email);
      if (exists && !(location.state && location.state.studentData)) {
        setSnackbar({
          open: true,
          message: "⚠️ This student email is already registered!",
          severity: "error",
        });
        return;
      }
    }

    if (formData.parentsEmail) {
      const existsParent = await checkEmailExists(formData.parentsEmail);
      if (existsParent && !(location.state && location.state.studentData)) {
        setSnackbar({
          open: true,
          message: "⚠️ This parent email is already registered!",
          severity: "error",
        });
        return;
      }
    }


    const isEditMode = !!(location.state && location.state.studentData);

    if (!formData.firstName) {
      setActiveStep(0);
      setPhotoError(true);
      return;
    }

    const data = new FormData();

    // Append all fields except 'documents'
    for (const key in formData) {
      if (key === "documents") continue;

      let value = formData[key];
      if (value?._isAMomentObject || value?.$d) {
        value = value.format("YYYY-MM-DD");
      }

      data.append(key, value ?? "");
    }


    documents.forEach((doc, i) => {
      data.append(`documents[${i}][name]`, doc.name);

      if (doc.file) {
        // ✅ New file uploaded
        data.append(`documents[${i}][file]`, doc.file);
      } else if (doc.file_url) {
        // ✅ Keep existing file (don’t overwrite)
        data.append(`documents[${i}][file_url]`, doc.file_url);
      }
    });
    try {
      let response;

      if (isEditMode) {
        // EDIT mode: send PUT
        response = await API.post(
          `/studentsUpdate/${formData.studentId}`,
          data,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              "X-HTTP-Method-Override": "PUT",
            },
          }
        );
      } else {
        // ADD mode: send POST
        const token =
          localStorage.getItem("authToken") || sessionStorage.getItem("authToken");

        if (!token) {
          // alert("You are not logged in!");
          setSnackbar({
            open: true,
            message: "You are not logged in!",
            severity: "error",
          });
          navigate("/login");
          return;
        }

        response = await API.post(
          "/student-admission",
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      if (response.status === 200 || response.status === 201) {
        setSnackbar({
          open: true,
          message: isEditMode
            ? "✅ Student updated successfully!"
            : "✅ Admission Form Submitted Successfully!",
          severity: "success",
        });



        resetForm();
        fetchNextStudentId();

      }

  } catch (error) {
  if (error.response) {
    const errData = error.response.data;
    const rawError = errData.error || errData.message || "";

    if (error.response.status === 422 && errData.errors) {
      // Laravel validation errors
      const validationErrors = Object.values(errData.errors).flat().join("\n");
      setSnackbar({
        open: true,
        message: validationErrors,
        severity: "error",
      });
    } 
    else if (rawError.includes("Duplicate entry")) {
      // ✅ Handle duplicate email gracefully
      setSnackbar({
        open: true,
        message: "⚠️ This email is already registered!",
        severity: "error",
      });
    } 
    else if (rawError) {
      // Generic backend error
      setSnackbar({
        open: true,
        message: rawError,
        severity: "error",
      });
    } 
    else {
      setSnackbar({
        open: true,
        message: "Something went wrong. Please try again.",
        severity: "error",
      });
    }
  } else {
    setSnackbar({
      open: true,
      message: "Network error. Please try again.",
      severity: "error",
    });
  }
}



  };

  // console.log("Current Class ID:", formData.currentClass);

const filteredClasses = classOptions.filter(
  (cls) => cls.name === formData.currentClass
);



  const resetForm = () => {
    setFormData({
      studentId: "",
      firstName: "",
      middleName: "",
      lastName: "",
      dob: null,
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
      parentsEmail: "",
      transportation: "",
      state: "",
      address: "",
      admissionDate: null,
      rollNumber: "",
      academicYear: "",
      previousSchool: "",
      currentClass: "",
      section: "",
      feeDiscount: 0,
      admissionType: "Regular",
      transferCertificate: "",
      photo: null,
    });

    setPhotoPreview(null);
    setPhotoError(false);
    setActiveStep(0);
  };


  const commonInputStyle = {
    fontFamily: "Poppins, sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: 20,
      height: 42,
      backgroundColor: darkMode ? "#1e1e1e" : "#fff",
      "& fieldset": {
        borderColor: "#6a3fb3",
        borderWidth: 1.5, 
      },
      "&:hover fieldset": {
        borderColor: "#6a3fb3", // hover purple border
      },
      "&.Mui-focused fieldset": {
        borderColor: "#6a3fb3", // focused purple border
        borderWidth: 2,
      },
    },
    "& .MuiInputBase-input": { fontSize: "0.9rem", height: "100%", padding: "10px" },
    "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif" },
    "& .Mui-focused.MuiInputLabel-root": { color: "#6a3fb3" },
  };


  const sectionStyle = {
    mb: 4,
    borderRadius: 4,
    p: { xs: 2, sm: 3 },
    backgroundColor: darkMode ? "#1e1e1e" : "#fdfdfd",
    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
  };

  const fieldWrapperStyle = { width: { xs: "100%", sm: "47%", md: "30%", lg: "23%" } };




  const renderInput = (label, field, icon = null, type = "text") => (
    <Grid item xs={12} sx={fieldWrapperStyle}>
      <TextField
        size="small"
        type={type}
        label={label}
        value={formData[field]}
        onChange={handleChange(field)}
        fullWidth
        sx={commonInputStyle}
        InputProps={
          icon
            ? { startAdornment: <InputAdornment position="start">{icon}</InputAdornment> }
            : undefined
        }
      />
    </Grid>
  );

  const renderSelect = (label, field, options) => (
    <Grid item sx={fieldWrapperStyle} key={field}>
      <FormControl
        fullWidth
        size="small"
        sx={{
          ...commonInputStyle,
          "& .MuiSelect-select": {
            height: 45,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
          },
        }}
      >
        <InputLabel>{label}</InputLabel>
        <Select
          size="small"
          label={label}
          value={formData[field]}
          onChange={handleChange(field)}
          MenuProps={{ PaperProps: { sx: { maxHeight: 200 } } }}
        >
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
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label={label}
          value={formData[field]}
          onChange={handleChange(field)}
          slotProps={{
            textField: {
              fullWidth: true,
              size: "small",
              sx: { ...commonInputStyle, "& .MuiOutlinedInput-root": { border: "1px solid #6a3fb3" } },
            },
          }}
        />
      </LocalizationProvider>
    </Grid>
  );

  const renderPhotoUpload = () => (
    <Grid item sx={fieldWrapperStyle}>
      <Box width="100%">
        <Button
          variant="outlined"
          component="label"
          fullWidth
          size="small"
          startIcon={<UploadFile />}
          sx={{ height: 42, textTransform: "none", fontFamily: "Poppins, sans-serif" }}
        >
          Upload Photo
          <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
        </Button>
        {photoPreview && (
          <Avatar
            src={photoPreview}
            alt="Preview"
            sx={{ width: 70, height: 70, mt: 2, border: "2px solid #ccc", mx: "auto" }}
          />
        )}
      </Box>
    </Grid>
  );

  const renderPersonalInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderInput("Student ID *", "studentId", <Person />)}
      {renderInput("First Name *", "firstName")}
      {renderInput("Middle Name", "middleName")}
      {renderInput("Last Name", "lastName")}
      {renderDate("Date of Birth *", "dob")}
      {renderSelect("Gender *", "gender", ["Male", "Female", "Other"])}
      {renderInput("Nationality", "nationality")}
      {/* {renderInput("Blood Group", "bloodGroup")} */}
      {renderInput("Religion", "religion")}
      {renderSelect("Category", "category", ["General", "SC", "ST", "OBC"])}
      {renderPhotoUpload()}
      <Grid item sx={fieldWrapperStyle}>
        <TextField
          select
          label="Fee Discount(%)"
          name="feeDiscount"
          value={formData.feeDiscount || ""}
          onChange={handleChange("feeDiscount")} // updates formData state
          fullWidth
          size="small"
          required
          sx={{
            ...commonInputStyle, // same styling as your inputs
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#6a3fb3",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#6a3fb3",
            },
          }}
        >
          {feeDiscountOptions.map((discount) => (
            <MenuItem key={discount.id} value={discount.id}>
              {discount.name}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
    </Grid>
  );

  const renderContactInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderInput("Phone *", "phone", <Phone />, "tel")}
      {renderInput("Email *", "email", <Email />)}
      {renderInput("Father's Name", "fatherName")}
      {renderInput("Mother's Name", "motherName")}
      {renderInput("Guardian Name", "guardianName")}
      {renderInput("Father Contact*", "FatherContact", <Phone />, "tel")}
      {renderInput("Mother Contact*", "MotherContact", <Phone />, "tel")}
      {renderInput("Guardian Contact*", "GuardianContact", <Phone />, "tel")}
      {renderInput("Parent Email *", "parentsEmail", <Email />)}
      {renderInput("City *", "city")}
      {renderInput("State", "state")}
      <Grid item xs={12} width="100%">
        <TextField
          fullWidth
          multiline
          minRows={3}
          maxRows={3}
          size="small"
          label="Address *"
          value={formData.address}
          onChange={handleChange("address")}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 5,
              height: 90,
              backgroundColor: darkMode ? "#1e1e1e" : "#fff",
              "& fieldset": {
                borderColor: "#6a3fb3",
                borderWidth: 1.5, // default purple border
              },
              "&:hover fieldset": {
                borderColor: "#6a3fb3", // hover purple border
              },
              "&.Mui-focused fieldset": {
                borderColor: "#6a3fb3", // focused purple border
                borderWidth: 2,
              },
            },
            "& .MuiInputBase-input": { fontSize: "0.9rem", height: "100%", padding: "10px" },
            "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif" },
            "& .Mui-focused.MuiInputLabel-root": { color: "#6a3fb3" },

          }}
        />

      </Grid>
    </Grid>
  );

const renderAcademicInfo = () => (
  <Grid container spacing={2} sx={sectionStyle}>
    {renderDate("Admission Date *", "admissionDate")}
    {/* {renderInput("Roll Number", "rollNumber")} */}
    {renderInput("Academic Year", "academicYear")}
    {renderInput("Previous School", "previousSchool", <School />)}
<Grid item sx={fieldWrapperStyle}>
  <TextField
    select
    size="small"
    label="Current Class *"
    value={formData.currentClass}
    onChange={(e) => {
      handleChange("currentClass")(e);
      handleChange("section")({ target: { value: "" } }); 
    }}
    fullWidth
    sx={commonInputStyle}
  >

    {[...new Set(classOptions.map((cls) => cls.name))].map((clsName, idx) => {
      const clsObj = classOptions.find((cls) => cls.name === clsName);
      return (
        
        <MenuItem key={idx} value={clsName}>
          {clsName}
        </MenuItem>
      );
    })}
  </TextField>
</Grid>

{/* Section Dropdown */}
<Grid item sx={fieldWrapperStyle}>
  <TextField
    select
    size="small"
    label="Section"
    value={formData.section || ""} // leave empty string if not selected
    onChange={handleChange("section")}
    fullWidth
    sx={commonInputStyle}
    disabled={!formData.currentClass}
    required // ✅ mark as required
  >
   
    {filteredClasses.map((cls) => (
      <MenuItem key={cls.name + cls.section} value={cls.section}>
        {cls.section}
      </MenuItem>
    ))}
  </TextField>
</Grid>

{renderSelect("RTE applicable", "RTE", ["Yes", "No"])}

<Grid item sx={fieldWrapperStyle}>
  <Box width="100%">
    <TextField
      label="RTE Number"
      name="RTEnumber"
      value={formData.RTEnumber}
      onChange={handleChange("RTEnumber")}
      fullWidth
      size="small"
      placeholder="Enter RTE Number"
      disabled={formData.RTE !== "Yes"}
      sx={{
        "& .MuiOutlinedInput-root": {
          borderRadius: "30px",
          "& fieldset": {
            borderColor: "#682fd3ff", 
          },
          "&:hover fieldset": {
            borderColor: "#5a25b6ff",
          },
          "&.Mui-focused fieldset": {
            borderColor: "#602cb9ff", 
            borderWidth: "1px",
          },
          "&.Mui-disabled fieldset": {
            borderColor: "#ddd", 
          },
        },
        "& .MuiInputBase-input.Mui-disabled": {
          WebkitTextFillColor: "#999", 
        },
        ...(formData.RTE !== "Yes" && {
          backgroundColor: "#f9f9f9",
          cursor: "not-allowed",
        }),
        fontFamily: "Poppins, sans-serif",
      }}
    />
  </Box>
</Grid>


{renderSelect("Admission Type", "admissionType", ["Regular", "Transfer"])}
{renderSelect("transportation", "transportation", ["Yes", "No"])}
<Grid container spacing={2}>
  {documents.map((doc, index) => (
    <Grid container item spacing={1} key={index}>
      {/* Document Name Input */}
      <Grid item xs={12} sm={5}>
        <TextField
          label="Document Name"
          size="small"
          fullWidth
          value={doc.name}
          onChange={(e) => handleDocumentChange(index, "name", e.target.value)}
          sx={commonInputStyle}
        />
      </Grid>

      

    
      <Grid item xs={12} sm={7}>
        <Button
          variant="outlined"
          component="label"
          fullWidth
          size="small"
          startIcon={<UploadFile />}
          sx={{
            ...commonInputStyle,
            height: 40,
            textTransform: "none",
            borderColor: "#6a3fb3",
            color: "#6a3fb3",
            "&:hover": {
              borderColor: "#6a3fb3",
              backgroundColor: "#f3e5ff",
            },
            display: "flex",
            justifyContent: "flex-start",
            gap: 1,
          }}
        >
          Upload File
          <input
            type="file"
            hidden
            onChange={(e) =>
              handleDocumentChange(index, "file", e.target.files[0])
            }
          />
        </Button>
        {doc.file ? (
          <Typography mt={1} sx={{ fontSize: 13, color: "#555" }}>
            {doc.file.name}
          </Typography>
        ) : doc.file_url ? (
          <Box mt={1}>
            <a
              href={doc.file_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: 13, color: "#6a3fb3", textDecoration: "underline" }}
            >
              View Existing File
            </a>
          </Box>
        ) : null}


        {/* Add/Remove Icons Under Upload */}
        <Box display="flex" gap={1} mt={1}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => addDocumentRow()}
            sx={{
              minWidth: "17px",
              height: "17px",
              borderRadius: "6px",
              padding: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderColor: "#6a3fb3",
              color: "#6a3fb3",
              "&:hover": { borderColor: "#6a3fb3", backgroundColor: "#f3e5ff" },
            }}
          >
            <Add />
          </Button>
          {documents.length > 1 && (
            <Button
              variant="outlined"
              size="small"
              color="error"
              onClick={() => removeDocumentRow(index)}
              sx={{
                minWidth: "17px",
                height: "17px",
                borderRadius: "6px",
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Remove />
            </Button>
          )}
        </Box>
      </Grid>
    </Grid>
  ))}
</Grid>
  </Grid>
);


  const handleExcelUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) {
    alert("Please select a file");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await API.post("/studentAdmission", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    alert(res.data.message);
  } catch (err) {
    console.error(err.response?.data || err);
    alert("Upload failed. Check console for details.");
  }
};




const renderMedicalInfo = () => (
  <Grid container spacing={2} sx={sectionStyle}>
    <Typography
      variant="h6"
      fontWeight="bold"
      sx={{
        width: "100%",
        mb: 2,
        color: "#6a3fb3",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      {/* 🏥 Medical Information */}
    </Typography>
    <Grid item sx={fieldWrapperStyle}>
  <TextField
    select
    size="small"
    label="Blood Group"
    name="bloodGroup"
    value={formData.bloodGroup || ""}
    onChange={(e) =>
      setFormData((prev) => ({
        ...prev,
        bloodGroup: e.target.value,
      }))
    }
    fullWidth
    sx={commonInputStyle}
  >
    <MenuItem value="">Select</MenuItem>
    <MenuItem value="A+">A+</MenuItem>
    <MenuItem value="A−">A−</MenuItem>
    <MenuItem value="B+">B+</MenuItem>
    <MenuItem value="B−">B−</MenuItem>
    <MenuItem value="O+">O+</MenuItem>
    <MenuItem value="O−">O−</MenuItem>
    <MenuItem value="AB+">AB+</MenuItem>
    <MenuItem value="AB−">AB−</MenuItem>
  </TextField>
</Grid>

    {renderInput("Height (cm)", "height")}
    {renderInput("Weight (kg)", "weight")}
   

   {/* 🩺 Any Medical Conditions */}
<Grid item sx={fieldWrapperStyle}>
  <TextField
    select
    size="small"
    label="Any Medical Conditions?"
    value={formData.hasMedicalCondition || ""}
    onChange={(e) =>
      setFormData((prev) => ({
        ...prev,
        hasMedicalCondition: e.target.value,
        medicalConditions: e.target.value === "No" ? "" : prev.medicalConditions,
      }))
    }
    fullWidth
    sx={commonInputStyle}
  >
    <MenuItem value="">Select</MenuItem>
    <MenuItem value="Yes">Yes</MenuItem>
    <MenuItem value="No">No</MenuItem>
  </TextField>
</Grid>


{formData.hasMedicalCondition === "Yes" && (
  <Grid item sx={fieldWrapperStyle}>
    <TextField
      label="Type of Medical Condition"
      value={formData.medicalConditions}
      onChange={handleChange("medicalConditions")}
      size="small"
      fullWidth
      sx={commonInputStyle}
    />
  </Grid>
)}


<Grid item sx={fieldWrapperStyle}>
  <TextField
    select
    size="small"
    label="Physically Handicapped?"
    value={formData.physicallyHandicapped || ""}
    onChange={(e) =>
      setFormData((prev) => ({
        ...prev,
        physicallyHandicapped: e.target.value,
        disabilityType: e.target.value === "No" ? "" : prev.disabilityType,
      }))
    }
    fullWidth
    sx={commonInputStyle}
  >
    <MenuItem value="">Select</MenuItem>
    <MenuItem value="Yes">Yes</MenuItem>
    <MenuItem value="No">No</MenuItem>
  </TextField>
</Grid>

{/* 🦽 If "Yes", show disability type input */}
{formData.physicallyHandicapped === "Yes" && (
  <Grid item sx={fieldWrapperStyle}>
    <TextField
      label="Type of Disability"
      value={formData.disabilityType}
      onChange={handleChange("disabilityType")}
      size="small"
      fullWidth
      sx={commonInputStyle}
    />
  </Grid>
)}


  
  </Grid>
);

  return (
    <Container maxWidth={false} sx={{ width: "100%", px: { xs: 1, sm: 3 }, py: 0, mx: "auto", fontFamily: "Poppins, sans-serif" }}>
      <Paper sx={{ width: "100%", p: 4, borderRadius: 4, backgroundColor: darkMode ? "#121212" : "#f5f7ff" }}>

     

        <Typography
          variant="h5"
          fontWeight="bold"
          align="center"
          sx={{
            fontSize: { xs: "1.4rem", md: "2.125rem" },
            background: darkMode
                  ? "linear-gradient(to right, #3b3054, #5f4b8b)"
                  : "linear-gradient(180deg, #513a8cff, #8e66d3ff)",
                color: "#fff",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 3,
            fontFamily: "Poppins, sans-serif",
          }}
        >
          📝 Student Admission Form
        </Typography>
        {/* Download Button */}
        <Box textAlign="center" mb={3}>
          <Button
            variant="outlined"
            color="primary"
            href="/files/admission_form_template.xlsx"
            download
            sx={{
              textTransform: "none",
              fontWeight: 500,
              borderRadius: 2,
              px: 3,
              py: 1,
              fontFamily: "Poppins, sans-serif",
            }}
          >
            📥 Download admission form template
          </Button>
          {/* <Typography variant="body2" mt={1} color="textSecondary">
            Please download the Excel template, fill it, and submit the details here.
          </Typography> */}
        </Box>
               
               <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
          <Button
            variant="outlined"
            component="label"
            sx={{ textTransform: "none", fontWeight: 500, borderRadius: 2, px: 3, py: 1 }}
          >
            ⬆️ Upload Excel
            <input
              type="file"
              hidden
              accept=".xlsx, .xls"
              onChange={(e) => handleExcelUpload(e)}
            />
          </Button>
          {/* <Typography variant="body2" mt={1} color="textSecondary" align="center">
            Upload the filled Excel to add students automatically.
          </Typography> */}
        </Box>
        

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <MuiAlert
            onClose={handleCloseSnackbar}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {snackbar.message}
          </MuiAlert>
        </Snackbar>

        <Stepper activeStep={activeStep} alternativeLabel sx={{ my: 0 }}>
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
            {activeStep === 3 && renderMedicalInfo()}
          </motion.div>
        </AnimatePresence>

        <Box display="flex" justifyContent="space-between" mt={4}>
          {/* <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined" size="small"> */}
           <Button
              onClick={handleNext}
              variant="contained"
              size="small"
              sx={{
                background: darkMode
                  ? "linear-gradient(to right, #3b3054, #5f4b8b)"
                  : "linear-gradient(180deg, #513a8cff, #9361e9ff)",
                color: "#fff",
                fontWeight: 600,
                px: 3,
                boxShadow: 2,
              }}
            >
              Back
            </Button>                    

          {activeStep === steps.length - 1 ? (
            <Button
              onClick={handleSubmit}
              variant="contained"
              size="small"
              sx={{
                background: darkMode
                  ? "linear-gradient(to right, #3b3054, #5f4b8b)"
                  : "linear-gradient(180deg, #bca7f3, #6a3fb3)",
                color: "#fff",
                fontWeight: 600,
                px: 3,
                boxShadow: 2,
              }}
            >
              {location.state && location.state.studentData ? "Update" : "Submit"}
            </Button>
          ) : (

            <Button
              onClick={handleNext}
              variant="contained"
              size="small"
              sx={{
                background: darkMode
                  ? "linear-gradient(to right, #3b3054, #5f4b8b)"
                  : "linear-gradient(180deg, #513a8cff, #9361e9ff)",
                color: "#fff",
                fontWeight: 600,
                px: 3,
                boxShadow: 2,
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

export default StudentAdmission;