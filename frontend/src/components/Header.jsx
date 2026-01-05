import React, { useEffect, useState } from 'react';
import {
  AppBar, Toolbar, IconButton, Typography, Box,
  InputBase, Avatar, Tooltip, Menu, MenuItem, Button,
  useTheme, Dialog, DialogTitle, DialogContent, Grid, TextField, Select, FormControl, InputLabel, InputAdornment,
  Stepper, Step, StepLabel
} from '@mui/material';
import { styled } from '@mui/system';
import { FaBars, FaMoon, FaSun } from 'react-icons/fa';
import { FiSearch } from 'react-icons/fi';
import { MdOutlineMenuOpen, MdPersonAddAlt, MdPayments } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import NotificationBell from './NotificationBell';
import schoolLogo from '../assets/School logo.png';
import { UploadFile, Person, Phone, Email, School, Add, Remove } from '@mui/icons-material';
import dayjs from 'dayjs';
import axios from "axios";


const SearchBox = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: theme.palette.mode === 'dark' ? '#2a2a2a' : '#e5e8ea',
  padding: '4px 12px',
  borderRadius: '30px',
  marginLeft: theme.spacing(2),
  flexGrow: 1,
  maxWidth: 400,
  color: theme.palette.text.primary,
}));

const GradientButton = styled(IconButton)(({ theme }) => ({
  background:
    theme.palette.mode === 'dark'
      ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
      : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
  color: '#fff',
  width: 40,
  height: 40,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '&:hover': { opacity: 0.9 },
  transition: 'all 0.3s ease',
}));

const GradientTextButton = styled(Button)(() => ({
  background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
  color: '#fff',
  textTransform: 'none',
  fontWeight: 600,
  borderRadius: '30px',
  padding: '6px 18px',
  '&:hover': { opacity: 0.9 },
}));

export default function Header({ onToggleSidebar, darkMode, toggleDarkMode, sidebarOpen, setAuthenticated }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();
  const theme = useTheme();
  const [user, setUser] = useState(null);
  const [openAdmission, setOpenAdmission] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [documents, setDocuments] = useState([{ name: '', file: null, file_url: '' }]);
  
  const [formData, setFormData] = useState({
    studentId: "", firstName: "", middleName: "", lastName: "", dob: null, gender: "Male",
    nationality: "", bloodGroup: "", religion: "", category: "General", feeDiscount: "None",
    city: "", phone: "", email: "", fatherName: "", motherName: "", guardianName: "", fatherContact: "", motherContact: "", parentContact: "",
    state: "", address: "", admissionDate: null, rollNumber: "", academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
    previousSchool: "", currentClass: "", section: "", admissionType: "Regular", transferCertificate: "",
    RTE: "No", RTEnumber: "", photo: null,
    height: "", weight: "", bloodGroup: "", conditions: "", physical: "",
  });

  const [photoPreview, setPhotoPreview] = useState(null);

  

  const handleSubmit = async () => {
  try {
    // Step 1: Prepare form data for API
    const formDataToSend = new FormData();

    // Append all normal fields
    Object.entries(formData).forEach(([key, value]) => {
      if (value instanceof File || value instanceof Blob) {
        formDataToSend.append(key, value);
      } else if (dayjs.isDayjs(value)) {
        formDataToSend.append(key, value.format("YYYY-MM-DD"));
      } else {
        formDataToSend.append(key, value);
      }
    });

    // Append documents (optional)
    documents.forEach((doc, index) => {
      if (doc.file) formDataToSend.append(`documents[${index}]`, doc.file);
      if (doc.name) formDataToSend.append(`document_names[${index}]`, doc.name);
    });

    // Step 2: Save locally in browser storage
    const existingData = JSON.parse(localStorage.getItem("students") || "[]");
    existingData.push({
      ...formData,
      documents,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("students", JSON.stringify(existingData));

    // Step 3: Send to backend API
    const response = await axios.post(
      "http://127.0.0.1:8000/api/students", // <-- adjust to your API
      formDataToSend,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    if (response.status === 200 || response.status === 201) {
      alert("✅ Student record saved successfully!");
      setOpenAdmission(false);
      setActiveStep(0);
    } else {
      alert("⚠️ Failed to save record. Please check server logs.");
    }
  } catch (error) {
    console.error("Error saving student:", error);
    alert("❌ Failed to submit. please fill the required fields");
  }
};


  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleNavigate = (path) => { navigate(path); handleMenuClose(); };
  const handleLogout = () => { localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    
    sessionStorage.removeItem('authToken'); setAuthenticated(false); navigate('/login'); handleMenuClose(); };

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);
  const handleCloseAdmission = () => { setOpenAdmission(false); setActiveStep(0); };

  const handleChange = (field) => (event) => {
    let value = event?.$d ? event : event.target.value;
    if (["phone", "parentContact", "fatherContact", "motherContact"].includes(field)) value = value.replace(/\D/g, "");
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) { setFormData(prev => ({ ...prev, photo: file })); setPhotoPreview(URL.createObjectURL(file)); }
  };

  const handleDocumentChange = (index, field, value) => {
    const newDocs = [...documents];
    newDocs[index][field] = value;
    setDocuments(newDocs);
  };

  const addDocumentRow = () => setDocuments(prev => [...prev, { name: '', file: null, file_url: '' }]);
  const removeDocumentRow = (index) => setDocuments(prev => prev.filter((_, i) => i !== index));

  const commonInputStyle = {
    fontFamily: "Poppins, sans-serif",
    "& .MuiOutlinedInput-root": { borderRadius: 16, height: 38, backgroundColor: darkMode ? "#1e1e1e" : "#fff", "& fieldset": { borderColor: "#6a3fb3", borderWidth: 1.5 }, "&:hover fieldset": { borderColor: "#6a3fb3" }, "&.Mui-focused fieldset": { borderColor: "#6a3fb3", borderWidth: 2 } },
    "& .MuiInputBase-input": { fontSize: "0.9rem", height: "100%", padding: "10px" },
    "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif" },
    "& .Mui-focused.MuiInputLabel-root": { color: "#6a3fb3" },
  };

  const sectionStyle = { mb: 4, borderRadius: 4, p: 3, backgroundColor: darkMode ? "#1e1e1e" : "#fdfdfd", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" };
  const fieldWrapperStyle = { width: { xs: "100%", sm: "47%", md: "30%", lg: "23%" } };

  const renderInput = (label, field, icon = null, type = "text") => (
    <Grid item sx={fieldWrapperStyle}>
      <TextField
        size="small"
        type={type}
        label={label}
        value={formData[field]}
        onChange={handleChange(field)}
        fullWidth
        sx={commonInputStyle}
        InputProps={icon ? { startAdornment: <InputAdornment position="start">{icon}</InputAdornment> } : undefined}
      />
    </Grid>
  );

  const renderSelect = (label, field, options) => (
    <Grid item sx={fieldWrapperStyle}>
      <FormControl fullWidth size="small" sx={{ ...commonInputStyle, "& .MuiSelect-select": { height: 45, display: "flex", alignItems: "center", padding: "0 14px" } }}>
        <InputLabel>{label}</InputLabel>
        <Select size="small" label={label} value={formData[field]} onChange={handleChange(field)} MenuProps={{ PaperProps: { sx: { maxHeight: 200 } } }}>
          {options.map(opt => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
        </Select>
      </FormControl>
    </Grid>
  );

  const renderDate = (label, field) => (
    <Grid item sx={fieldWrapperStyle}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker label={label} value={formData[field]} onChange={handleChange(field)} slotProps={{ textField: { fullWidth: true, size: "small", sx: commonInputStyle } }} />
      </LocalizationProvider>
    </Grid>
  );

  const renderPhotoUpload = () => (
    <Grid item sx={fieldWrapperStyle}>
      <Box width="100%">
        <Button variant="outlined" component="label" fullWidth size="small" startIcon={<UploadFile />} sx={{ height: 45, textTransform: "none", fontFamily: "Poppins, sans-serif" }}>
          Upload Photo
          <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
        </Button>
        {photoPreview && <Avatar src={photoPreview} alt="Preview" sx={{ width: 70, height: 70, mt: 2, border: "2px solid #ccc", mx: "auto" }} />}
      </Box>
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
    {renderInput("Religion", "religion")}
    {renderSelect("Category", "category", ["General", "SC", "ST", "OBC"])}
    {renderSelect("Fee Discount", "feeDiscount", ["None", "5%", "10%", "15%", "20%"])}
    {renderPhotoUpload()}
  </Grid>
);


  const renderContactInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderInput("Phone", "phone", <Phone />, "tel")}
      {renderInput("Email", "email", <Email />)}
      {renderInput("Father's Name", "fatherName")}
      {renderInput("Mother's Name", "motherName")}
      {renderInput("Guardian's Name", "guardianName")}
      {renderInput("Father Contact", "fatherContact", <Phone />, "tel")}
      {renderInput("Mother Contact", "motherContact", <Phone />, "tel")}
      {renderInput("Parent Contact", "parentContact", <Phone />, "tel")}
      {renderInput("Guardian Contact", "guardianContact", <Phone />, "tel")}
      {renderInput("City", "city")}
      {renderInput("State", "state")}
      <Grid item xs={12} width="100%">
  <TextField
    fullWidth
    multiline
    minRows={4}
    maxRows={6}
    size="small"
    label="Address"
    placeholder="Enter full address here..."
    value={formData.address}
    onChange={handleChange("address")}
    sx={{
      ...commonInputStyle,
      "& .MuiOutlinedInput-root": {
        borderRadius: 2,
        backgroundColor: darkMode ? "#1e1e1e" : "#fff",
        "& fieldset": { borderColor: "#6a3fb3" },
        "&:hover fieldset": { borderColor: "#6a3fb3" },
        "&.Mui-focused fieldset": { borderColor: "#6a3fb3", borderWidth: 2 },
      },
      "& .MuiInputBase-input": {
        fontSize: "0.9rem",
        lineHeight: "1.5rem",
        padding: "12px",
        fontFamily: "Poppins, sans-serif",
      },
    }}
  />
</Grid>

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
      {formData.admissionType === "Transfer" && renderInput("Transfer Certificate", "transferCertificate")}

      {/* RTE Fields */}
      {renderSelect("RTE applicable", "RTE", ["Yes", "No"])}
      <Grid item sx={fieldWrapperStyle}>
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
              "& fieldset": { borderColor: "#682fd3ff" },
              "&:hover fieldset": { borderColor: "#5a25b6ff" },
              "&.Mui-focused fieldset": { borderColor: "#602cb9ff", borderWidth: "1px" },
              "&.Mui-disabled fieldset": { borderColor: "#ddd" },
            },
            "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: "#999" },
            ...(formData.RTE !== "Yes" && { backgroundColor: "#f9f9f9", cursor: "not-allowed" }),
            fontFamily: "Poppins, sans-serif",
          }}
        />
      </Grid>

      {/* Documents Upload Section */}
      {documents.map((doc, index) => (
        <Grid container item spacing={1} key={index}>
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
                "&:hover": { borderColor: "#6a3fb3", backgroundColor: "#f3e5ff" },
                display: "flex",
                justifyContent: "flex-start",
                gap: 1,
              }}
            >
              Upload File
              <input type="file" hidden onChange={(e) => handleDocumentChange(index, "file", e.target.files[0])} />
            </Button>
            {doc.file ? (
              <Typography mt={1} sx={{ fontSize: 13, color: "#555" }}>{doc.file.name}</Typography>
            ) : doc.file_url ? (
              <Box mt={1}>
                <a href={doc.file_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#6a3fb3", textDecoration: "underline" }}>
                  View Existing File
                </a>
              </Box>
            ) : null}
            <Box display="flex" gap={1} mt={1}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => addDocumentRow()}
                sx={{ minWidth: "17px", height: "17px", borderRadius: "6px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", borderColor: "#6a3fb3", color: "#6a3fb3", "&:hover": { borderColor: "#6a3fb3", backgroundColor: "#f3e5ff" } }}
              ><Add /></Button>
              {documents.length > 1 && (
                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  onClick={() => removeDocumentRow(index)}
                  sx={{ minWidth: "17px", height: "17px", borderRadius: "6px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
                ><Remove /></Button>
              )}
            </Box>
          </Grid>
        </Grid>
      ))}

    </Grid>
  );

  const renderMedicalInfo = () => (
    <Grid container spacing={2} sx={sectionStyle}>
      {renderInput("Height (cm)", "height")}
      {renderInput("Weight (kg)", "weight")}
      {renderSelect("Blood Group", "bloodGroup", ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"])}
      {renderInput("Any Medical Conditions?", "conditions")}
      {renderInput("Physically Handicapped", "physical")}
    </Grid>
  );

  const steps = ["Personal Info", "Contact Info", "Academic Info", "Medical Info"];

  return (
    <>
      <AppBar position="fixed" elevation={1} color="default" sx={{ zIndex: 1300, backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#ffffff', boxShadow: '0px 2px 8px rgba(0,0,0,0.1)' }}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: 2 }}>
          <Box display="flex" alignItems="center" flexGrow={1}>
            <img src={schoolLogo} alt="Logo" style={{ height: 40, marginRight: 10 }} />
            <Typography variant="h6" fontWeight="bold">School</Typography>
            <Tooltip title="Toggle Sidebar"><GradientButton onClick={onToggleSidebar} sx={{ ml: 2 }}>{sidebarOpen ? <MdOutlineMenuOpen /> : <FaBars />}</GradientButton></Tooltip>
            <SearchBox sx={{ position: 'absolute', left: 250, top: '50%', transform: 'translateY(-50%)', display: { xs: 'none', sm: 'flex' }, alignItems: 'center' }}>
              <FiSearch style={{ marginRight: 8 }} />
              <InputBase placeholder="Search..." fullWidth />
            </SearchBox>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            
            {/* 🛑 CONDITIONAL RENDERING: Only Show for Admin (Role 0 & 1) */}
            {user && (Number(user.role) === 0 || Number(user.role) === 1) && (
              <>
                <GradientTextButton onClick={() => navigate('/StudentAdmission')}>  <MdPersonAddAlt size={18} /> Admission</GradientTextButton>
                <GradientTextButton onClick={() => navigate('/FeeCollection')}> <MdPayments size={18} /> Fees Collection</GradientTextButton>
              </>
            )}

            <NotificationBell />
            <Tooltip title="Toggle Theme"><GradientButton onClick={toggleDarkMode}>{darkMode ? <FaSun /> : <FaMoon />}</GradientButton></Tooltip>
            <Box display="flex" alignItems="center" sx={{ cursor: 'pointer' }} onClick={handleMenuOpen}>
              <Avatar src="https://i.pravatar.cc/40" sx={{ width: 36, height: 36 }} />
              <Typography fontWeight={600} color="text.primary" sx={{ display: { xs: 'none', sm: 'block' }, ml: 1 }}>{user?.name}</Typography>
            </Box>
            <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
              <MenuItem onClick={() => handleNavigate('/profile')}>Profile</MenuItem>
              <MenuItem onClick={() => handleNavigate('/settings')}>Settings</MenuItem>
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Dialog open={openAdmission} onClose={handleCloseAdmission} fullWidth maxWidth="md">
        <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
          <Typography variant="h5" fontWeight="bold" align="center" sx={{ fontSize: { xs: "0.7rem", md: "1.4rem" }, background: "linear-gradient(to right, #bca7f3, #6a3fb3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", mb: 1, fontFamily: "Poppins, sans-serif" }}>
            📝 Student Admission Form
          </Typography>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ my: 0 }}>
            {steps.map((label) => (<Step key={label}><StepLabel>{label}</StepLabel></Step>))}
          </Stepper>
        </DialogTitle>
        <DialogContent dividers>
          <AnimatePresence mode="wait">
            <motion.div key={activeStep} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.5 }}>
              {activeStep === 0 && renderPersonalInfo()}
              {activeStep === 1 && renderContactInfo()}
              {activeStep === 2 && renderAcademicInfo()}
              {activeStep === 3 && renderMedicalInfo()}
            </motion.div>
          </AnimatePresence>
          <Box display="flex" justifyContent="space-between" mt={3}>
            <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined">Back</Button>
            {activeStep === steps.length - 1 ? (
  <Button
    onClick={handleSubmit}
    variant="contained"
    sx={{ background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)', color: '#fff' }}
  >
    Submit
  </Button>
) : (
  <Button
    onClick={handleNext}
    variant="contained"
    sx={{ background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)', color: '#fff' }}
  >
    Next
  </Button>
)}

          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}

// import React, { useEffect, useState } from 'react';
// import {
//   AppBar, Toolbar, IconButton, Typography, Box,
//   InputBase, Avatar, Tooltip, Menu, MenuItem, Button,
//   useTheme, Dialog, DialogTitle, DialogContent, Grid, TextField, Select, FormControl, InputLabel, InputAdornment,
//   Stepper, Step, StepLabel
// } from '@mui/material';
// import { styled } from '@mui/system';
// import { FaBars, FaMoon, FaSun } from 'react-icons/fa';
// import { FiSearch } from 'react-icons/fi';
// import { MdOutlineMenuOpen, MdPersonAddAlt, MdPayments } from 'react-icons/md';
// import { useNavigate } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import NotificationBell from './NotificationBell';
// import schoolLogo from '../assets/School logo.png';
// import { UploadFile, Person, Phone, Email, School } from '@mui/icons-material';
// import dayjs from 'dayjs';

// // 🔍 Search Box
// const SearchBox = styled('div')(({ theme }) => ({
//   display: 'flex',
//   alignItems: 'center',
//   backgroundColor: theme.palette.mode === 'dark' ? '#2a2a2a' : '#e5e8ea',
//   padding: '4px 12px',
//   borderRadius: '30px',
//   marginLeft: theme.spacing(2),
//   // marginRight: theme.spacing(2),
//   flexGrow: 1,
//   maxWidth: 400,
//   color: theme.palette.text.primary,
// }));

// // 🌈 Gradient Icon Button
// const GradientButton = styled(IconButton)(({ theme }) => ({
//   background:
//     theme.palette.mode === 'dark'
//       ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
//       : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
//   color: '#fff',
//   width: 40,
//   height: 40,
//   borderRadius: '50%',
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'center',
//   '&:hover': {
//     opacity: 0.9,
//   },
//   transition: 'all 0.3s ease',
// }));

// const GradientTextButton = styled(Button)(() => ({
//   background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
//   color: '#fff',
//   textTransform: 'none',
//   fontWeight: 600,
//   borderRadius: '30px',
//   padding: '6px 18px',
//   // fontFamily: "'Open Sans', sans-serif",
//   '&:hover': {
//     opacity: 0.9,
//     // background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
//   },
// }));

// // 🌈 Gradient Regular Button (for Admission & Fees Collection)
// // const GradientActionButton = styled(Button)(() => ({
// //   background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
// //   color: '#fff',
// //   textTransform: 'none',
// //   fontWeight: 600,
// //   borderRadius: '30px',
// //   padding: '6px 18px',
// //   fontFamily: "'Open Sans', sans-serif",
// //   '&:hover': {
// //     opacity: 0.9,
// //     background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
// //   },
// // }));

// export default function Header({ onToggleSidebar, darkMode, toggleDarkMode, sidebarOpen, setAuthenticated }) {
//   const [anchorEl, setAnchorEl] = useState(null);
//   const open = Boolean(anchorEl);
//   const navigate = useNavigate();
//   const theme = useTheme();
//   const [user, setUser] = useState(null);
//   const [openAdmission, setOpenAdmission] = useState(false);
//   const [activeStep, setActiveStep] = useState(0);
//   const [formData, setFormData] = useState({
//     studentId: "", firstName: "", middleName: "", lastName: "", dob: null, gender: "Male",
//     nationality: "", bloodGroup: "", religion: "", category: "General",
//     city: "", phone: "", email: "", fatherName: "", motherName: "", guardianName: "", fatherContact: "", motherContact: "", parentContact: "",
//     state: "", address: "", admissionDate: null, rollNumber: "", academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
//     previousSchool: "", currentClass: "", section: "", admissionType: "Regular", transferCertificate: "", photo: null,height: "",
// weight: "",
// bloodGroup: "",
// allergies: "",
// medicalConditions: "",
// medications: "",
// pastSurgeries: "",
// doctorName: "",
// doctorContact: "",
// clinicName: "",
// emergencyContactName: "",
// emergencyContactRelation: "",
// emergencyContactNumber: "",
// insuranceProvider: "",
// insuranceNo: "",

//   });
//   const [photoPreview, setPhotoPreview] = useState(null);

//   useEffect(() => {
//     const storedUser = localStorage.getItem('user');
//     if (storedUser) setUser(JSON.parse(storedUser));
//   }, []);

//   const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
//   const handleMenuClose = () => setAnchorEl(null);
//   const handleNavigate = (path) => {
//     navigate(path);
//     handleMenuClose();
//   };

//   const handleLogout = () => {
//     localStorage.removeItem('authToken');
//     sessionStorage.removeItem('authToken');
//     setAuthenticated(false);
//     navigate('/login');
//     handleMenuClose();
//   };

//   const handleNext = () => setActiveStep((prev) => prev + 1);
//   const handleBack = () => setActiveStep((prev) => prev - 1);
//   const handleCloseAdmission = () => { setOpenAdmission(false); setActiveStep(0); };

//   const handleChange = (field) => (event) => {
//     let value = event?.$d ? event : event.target.value;
//     if (["phone", "parentContact", "fatherContact", "motherContact"].includes(field)) value = value.replace(/\D/g, "");
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   const handlePhotoUpload = (e) => {
//     const file = e.target.files[0];
//     if (file) { setFormData(prev => ({ ...prev, photo: file })); setPhotoPreview(URL.createObjectURL(file)); }
//   };

//   const commonInputStyle = {
//     fontFamily: "Poppins, sans-serif",
//     "& .MuiOutlinedInput-root": {
//       borderRadius: 16,
//       height: 38,
//       backgroundColor: darkMode ? "#1e1e1e" : "#fff",
//       "& fieldset": { borderColor: "#6a3fb3", borderWidth: 1.5 },
//       "&:hover fieldset": { borderColor: "#6a3fb3" },
//       "&.Mui-focused fieldset": { borderColor: "#6a3fb3", borderWidth: 2 },
//     },
//     "& .MuiInputBase-input": { fontSize: "0.9rem", height: "100%", padding: "10px" },
//     "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif" },
//     "& .Mui-focused.MuiInputLabel-root": { color: "#6a3fb3" },
//   };

//   const sectionStyle = { mb: 4, borderRadius: 4, p: 3, backgroundColor: darkMode ? "#1e1e1e" : "#fdfdfd", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" };
//   const fieldWrapperStyle = { width: { xs: "100%", sm: "47%", md: "30%", lg: "23%" } };

//   const renderInput = (label, field, icon = null, type = "text") => (
//     <Grid item sx={fieldWrapperStyle}>
//       <TextField
//         size="small"
//         type={type}
//         label={label}
//         value={formData[field]}
//         onChange={handleChange(field)}
//         fullWidth
//         sx={commonInputStyle}
//         InputProps={icon ? { startAdornment: <InputAdornment position="start">{icon}</InputAdornment> } : undefined}
//       />
//     </Grid>
//   );

//   const renderSelect = (label, field, options) => (
//     <Grid item sx={fieldWrapperStyle}>
//       <FormControl fullWidth size="small" sx={{ ...commonInputStyle, "& .MuiSelect-select": { height: 45, display: "flex", alignItems: "center", padding: "0 14px" } }}>
//         <InputLabel>{label}</InputLabel>
//         <Select size="small" label={label} value={formData[field]} onChange={handleChange(field)} MenuProps={{ PaperProps: { sx: { maxHeight: 200 } } }}>
//           {options.map(opt => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
//         </Select>
//       </FormControl>
//     </Grid>
//   );

//   const renderDate = (label, field) => (
//     <Grid item sx={fieldWrapperStyle}>
//       <LocalizationProvider dateAdapter={AdapterDayjs}>
//         <DatePicker label={label} value={formData[field]} onChange={handleChange(field)} slotProps={{ textField: { fullWidth: true, size: "small", sx: commonInputStyle } }} />
//       </LocalizationProvider>
//     </Grid>
//   );

//   const renderPhotoUpload = () => (
//     <Grid item sx={fieldWrapperStyle}>
//       <Box width="100%">
//         <Button variant="outlined" component="label" fullWidth size="small" startIcon={<UploadFile />} sx={{ height: 45, textTransform: "none", fontFamily: "Poppins, sans-serif" }}>
//           Upload Photo
//           <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
//         </Button>
//         {photoPreview && <Avatar src={photoPreview} alt="Preview" sx={{ width: 70, height: 70, mt: 2, border: "2px solid #ccc", mx: "auto" }} />}
//       </Box>
//     </Grid>
//   );

//   const renderPersonalInfo = () => (
//     <Grid container spacing={2} sx={sectionStyle}>
//       {renderInput("Student ID", "studentId", <Person />)}
//       {renderInput("First Name", "firstName")}
//       {renderInput("Middle Name", "middleName")}
//       {renderInput("Last Name", "lastName")}
//       {renderDate("Date of Birth", "dob")}
//       {renderSelect("Gender", "gender", ["Male", "Female", "Other"])}
//       {renderInput("Nationality", "nationality")}
//       {/* {renderInput("Blood Group", "bloodGroup")} */}
//       {renderInput("Religion", "religion")}
//       {renderSelect("Category", "category", ["General", "SC", "ST", "OBC"])}
//       {renderPhotoUpload()}
//       {renderInput("Fee Discount", "feeDiscount")}
//     </Grid>
//   );

//   const renderContactInfo = () => (
//     <Grid container spacing={2} sx={sectionStyle}>
//       {/* First row */}
      
//       {renderInput("Phone", "phone", <Phone />, "tel")}
//       {renderInput("Email", "email", <Email />)}

//       {/* Second row */}
//       {renderInput("Father's Name", "fatherName")}
//       {renderInput("Mother's Name", "motherName")}
//       {renderInput("Guardian's Name", "guardianName")}

//       {/* Third row */}
//       {renderInput("Father Contact", "fatherContact", <Phone />, "tel")}
//       {renderInput("Mother Contact", "motherContact", <Phone />, "tel")}
//       {renderInput("Parent Contact", "parentContact", <Phone />, "tel")}
//       {renderInput("Guardian Contact", "guardianContact", <Phone />, "tel")}
//       {renderInput("City", "city")}
//       {renderInput("State", "state")}

//       {/* Full width address */}
//       <Grid item xs={12} width="100%">
//         <TextField
//           fullWidth
//           multiline
//           minRows={3}
//           maxRows={3}
//           size="small"
//           label="Address"
//           value={formData.address}
//           onChange={handleChange("address")}
//           sx={commonInputStyle}
//         />
//       </Grid>
//     </Grid>
//   );

//   // const renderAcademicInfo = () => (
//   //   <Grid container spacing={2} sx={sectionStyle}>
//   //     {renderDate("Admission Date", "admissionDate")}
//   //     {renderInput("Roll Number", "rollNumber")}
//   //     {renderInput("Academic Year", "academicYear")}
//   //     {renderInput("Previous School", "previousSchool", <School />)}
//   //     {renderInput("Current Class", "currentClass")}
//   //     {renderInput("Section", "section")}
//   //     {renderSelect("Admission Type", "admissionType", ["Regular", "Transfer"])}
//   //     {formData.admissionType === "Transfer" && renderInput("Transfer Certificate", "transferCertificate")}
//   //   </Grid>
//   // );
//   const renderAcademicInfo = () => (
//   <Grid container spacing={2} sx={sectionStyle}>
//     {renderDate("Admission Date", "admissionDate")}
//     {renderInput("Roll Number", "rollNumber")}
//     {renderInput("Academic Year", "academicYear")}
//     {renderInput("Previous School", "previousSchool", <School />)}
//     {renderInput("Current Class", "currentClass")}
//     {renderInput("Section", "section")}
    
//     {/* Admission Type */}
//     {renderSelect("Admission Type", "admissionType", ["Regular", "Transfer"])}
//     {formData.admissionType === "Transfer" && renderInput("Transfer Certificate", "transferCertificate")}

//     {/* RTE Fields */}
//     {renderSelect("RTE applicable", "RTE", ["Yes", "No"])}
//     <Grid item sx={fieldWrapperStyle}>
//       <Box width="100%">
//         <TextField
//           label="RTE Number"
//           name="RTEnumber"
//           value={formData.RTEnumber}
//           onChange={handleChange("RTEnumber")}
//           fullWidth
//           size="small"
//           placeholder="Enter RTE Number"
//           disabled={formData.RTE !== "Yes"}
//           sx={{
//             "& .MuiOutlinedInput-root": {
//               borderRadius: "30px",
//               "& fieldset": { borderColor: "#682fd3ff" },
//               "&:hover fieldset": { borderColor: "#5a25b6ff" },
//               "&.Mui-focused fieldset": { borderColor: "#602cb9ff", borderWidth: "1px" },
//               "&.Mui-disabled fieldset": { borderColor: "#ddd" },
//             },
//             "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: "#999" },
//             ...(formData.RTE !== "Yes" && { backgroundColor: "#f9f9f9", cursor: "not-allowed" }),
//             fontFamily: "Poppins, sans-serif",
//           }}
//         />
//       </Box>
//     </Grid>
//   </Grid>
// );


//   const renderMedicalInfo = () => (
//   <Grid container spacing={2} sx={sectionStyle}>
//     {/* Basic Medical Stats */}
//     {renderInput("Height (cm)", "height")}
//     {renderInput("Weight (kg)", "weight")}
//     {renderSelect("Blood Group", "bloodGroup", [
//       "A+",
//       "A−",
//       "B+",
//       "B−",
//       "O+",
//       "O−",
//       "AB+",
//       "AB−",
//     ])}

//     {/* Health Conditions */}
//     {renderInput("Any Medical Conditions?", "conditions")}
//     {renderInput("Physically Handicapped", "physical")}
//     {/* {renderInput("Regular Medications (if any)", "medications")}
//     {renderInput("Past Surgeries / Treatments", "pastSurgeries")} */}

//     {/* Doctor Details */}
//     {/* {renderInput("Family Doctor Name", "doctorName")}
//     {renderInput("Doctor Contact Number", "doctorContact", <Phone />, "tel")}
//     {renderInput("Clinic / Hospital Name", "clinicName")} */}

//     {/* Emergency Info */}
//     {/* {renderInput("Emergency Contact Name", "emergencyContactName")}
//     {renderInput("Emergency Contact Relation", "emergencyContactRelation")}
//     {renderInput("Emergency Contact Number", "emergencyContactNumber", <Phone />, "tel")} */}

//     {/* Insurance */}
//     {/* {renderInput("Health Insurance Provider", "insuranceProvider")}
//     {renderInput("Insurance Policy Number", "insuranceNo")} */}
//   </Grid>
// );


//   const steps = ["Personal Info", "Contact Info", "Academic Info", "Medical Info"];

//   return (
//     <>
//       <AppBar position="fixed" elevation={1} color="default" sx={{ zIndex: 1300, backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#ffffff', boxShadow: '0px 2px 8px rgba(0,0,0,0.1)' }}>
//         <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: 2 }}>
//           {/* Left */}
//           <Box display="flex" alignItems="center" flexGrow={1}>
//             <img src={schoolLogo} alt="Logo" style={{ height: 40, marginRight: 10 }} />
//             <Typography variant="h6" fontWeight="bold">School</Typography>
//             <Tooltip title="Toggle Sidebar"><GradientButton onClick={onToggleSidebar} sx={{ ml: 2 }}>{sidebarOpen ? <MdOutlineMenuOpen /> : <FaBars />}</GradientButton></Tooltip>
//             <SearchBox
//               sx={{
//                 position: 'absolute',
//                 left: 250, 
//                 top: '50%',
//                 transform: 'translateY(-50%)',
//                 display: { xs: 'none', sm: 'flex' },
//                 alignItems: 'center',
//               }}
//             >
//               <FiSearch style={{ marginRight: 8 }} />
//               <InputBase placeholder="Search..." fullWidth />
//             </SearchBox>

//             {/* <SearchBox sx={{ display: { xs: 'none', sm: 'flex' }, ml: 2 }}><FiSearch style={{ marginRight: 8 }} /><InputBase placeholder="Search..." fullWidth /></SearchBox> */}
//           </Box>
//           {/* Right */}
//           <Box display="flex" alignItems="center" gap={2}>
//             <GradientTextButton onClick={() => setOpenAdmission(true)}>  <MdPersonAddAlt size={18} /> Admission</GradientTextButton>
//             <GradientTextButton onClick={() => navigate('/fees-collection')}> <MdPayments size={18} /> Fees Collection</GradientTextButton>
//             <NotificationBell />
//             <Tooltip title="Toggle Theme"><GradientButton onClick={toggleDarkMode}>{darkMode ? <FaSun /> : <FaMoon />}</GradientButton></Tooltip>
//             <Box display="flex" alignItems="center" sx={{ cursor: 'pointer' }} onClick={handleMenuOpen}>
//               <Avatar src="https://i.pravatar.cc/40" sx={{ width: 36, height: 36 }} />
//               <Typography fontWeight={600} color="text.primary" sx={{ display: { xs: 'none', sm: 'block' }, ml: 1 }}>{user?.name}</Typography>
//             </Box>
//             <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
//               <MenuItem onClick={() => handleNavigate('/profile')}>Profile</MenuItem>
//               <MenuItem onClick={() => handleNavigate('/settings')}>Settings</MenuItem>
//               <MenuItem onClick={handleLogout}>Logout</MenuItem>
//             </Menu>
//           </Box>
//         </Toolbar>
//       </AppBar>

//       {/* Admission Dialog */}
//       <Dialog open={openAdmission} onClose={handleCloseAdmission} fullWidth maxWidth="md">
//         <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
//           <Typography
//             variant="h5"
//             fontWeight="bold"
//             align="center"
//             sx={{
//               fontSize: { xs: "0.7rem", md: "1.4rem" },
//               background: "linear-gradient(to right, #bca7f3, #6a3fb3)",
//               WebkitBackgroundClip: "text",
//               WebkitTextFillColor: "transparent",
//               mb: 1,
//               fontFamily: "Poppins, sans-serif",
//             }}
//           >
//             📝 Student Admission Form
//           </Typography>
//           <Stepper activeStep={activeStep} alternativeLabel sx={{ my: 0 }}>
//             {steps.map((label) => (
//               <Step key={label}>
//                 <StepLabel>{label}</StepLabel>
//               </Step>
//             ))}
//           </Stepper>
//         </DialogTitle>
//         <DialogContent dividers>
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={activeStep}
//               initial={{ opacity: 0, x: 50 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -50 }}
//               transition={{ duration: 0.5 }}
//             >
//               {activeStep === 0 && renderPersonalInfo()}
//               {activeStep === 1 && renderContactInfo()}
//               {activeStep === 2 && renderAcademicInfo()}
//               {activeStep === 3 && renderMedicalInfo()}
//             </motion.div>
//           </AnimatePresence>
//           <Box display="flex" justifyContent="space-between" mt={3}>
//             <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined">Back</Button>
//             {activeStep === steps.length - 1 ? (
//               <Button onClick={handleCloseAdmission} variant="contained" sx={{ background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)', color: '#fff' }}>
//                 Submit
//               </Button>
//             ) : (
//               <Button onClick={handleNext} variant="contained" sx={{ background: 'linear-gradient(180deg, #bca7f3, #6a3fb3)', color: '#fff' }}>
//                 Next
//               </Button>
//             )}
//           </Box>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// }


// import React, { useEffect, useState } from 'react';
// import {
//   AppBar, Toolbar, IconButton, Typography, Box,
//   InputBase, Avatar, Tooltip, Menu, MenuItem,
//   useTheme,
// } from '@mui/material';
// import { styled } from '@mui/system';
// import { FaBars, FaMoon, FaSun } from 'react-icons/fa';
// import { FiSearch } from 'react-icons/fi';
// import { MdOutlineMenuOpen } from 'react-icons/md';
// import { useNavigate } from 'react-router-dom';
// import NotificationBell from './NotificationBell';
// import schoolLogo from '../assets/School logo.png';

// // 🔍 Search Box
// const SearchBox = styled('div')(({ theme }) => ({
//   display: 'flex',
//   alignItems: 'center',
//   backgroundColor: theme.palette.mode === 'dark' ? '#2a2a2a' : '#e5e8ea',
//   padding: '4px 12px',
//   borderRadius: '30px',
//   marginLeft: theme.spacing(2),
//   marginRight: theme.spacing(2),
//   flexGrow: 1,
//   maxWidth: 400,
//   color: theme.palette.text.primary,
// }));

// // 🌈 Gradient Icon Button
// const GradientButton = styled(IconButton)(({ theme }) => ({
//   background:
//     theme.palette.mode === 'dark'
//       ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
//       : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
//   color: '#fff',
//   width: 40,
//   height: 40,
//   borderRadius: '50%',
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'center',
//   '&:hover': {
//     opacity: 0.9,
//   },
//   transition: 'all 0.3s ease',
// }));

// export default function Header({ onToggleSidebar, darkMode, toggleDarkMode, sidebarOpen, setAuthenticated }) {
//   const [anchorEl, setAnchorEl] = useState(null);
//   const open = Boolean(anchorEl);
//   const navigate = useNavigate();
//   const theme = useTheme();
//   const [user, setUser] = useState(null);

//   useEffect(() => {

//     const storedUser = localStorage.getItem('user');
//     // alert(storedUser)
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);


//   const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
//   const handleMenuClose = () => setAnchorEl(null);

//   const handleNavigate = (path) => {
//     navigate(path);
//     handleMenuClose();
//   };

//   const handleLogout = () => {
//     localStorage.removeItem('authToken');
//     sessionStorage.removeItem('authToken');
//     setAuthenticated(false);
//     navigate('/login');
//     handleMenuClose();
//   };

//   return (
//     <AppBar
//       position="fixed"
//       elevation={1}
//       color="default"
//       sx={{
//         zIndex: 1300,
//         backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#ffffff',
//         boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
//       }}
//     >
//       <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: 2 }}>
//         {/* 🔗 Logo + Sidebar Toggle */}
//         <Box display="flex" alignItems="center" gap={2}>
//           <img src={schoolLogo} alt="Logo" style={{ height: 40 }} />
//           <Typography variant="h6" fontWeight="bold" fontFamily="Open Sans, sans-serif">
//             School
//           </Typography>
//           <Tooltip title="Toggle Sidebar">
//             <GradientButton onClick={onToggleSidebar}>
//               {sidebarOpen ? <MdOutlineMenuOpen /> : <FaBars />}
//             </GradientButton>
//           </Tooltip>
//         </Box>

//         {/* 🔍 Search Bar */}
//         {/* <SearchBox sx={{ display: { xs: 'none', sm: 'flex' } }}>
//           <FiSearch style={{ marginRight: 8 }} />
//           <InputBase placeholder="Search..." fullWidth />
//         </SearchBox> */}
//         <SearchBox
//           sx={{
//             position: 'absolute',
//             left: 250,
//             top: '50%',
//             transform: 'translateY(-50%)',
//             display: { xs: 'none', sm: 'flex' },
//             alignItems: 'center',
//           }}
//         >
//           <FiSearch style={{ marginRight: 8 }} />
//           <InputBase placeholder="Search..." fullWidth />
//         </SearchBox>




//         {/* 🔔 🔆 👤 Right Icons */}
//         <Box display="flex" alignItems="center" gap={2}>
//           <NotificationBell />

//           <Tooltip title="Toggle Theme">
//             <GradientButton onClick={toggleDarkMode}>
//               {darkMode ? <FaSun /> : <FaMoon />}
//             </GradientButton>
//           </Tooltip>

//           <Box display="flex" alignItems="center" sx={{ cursor: 'pointer' }} onClick={handleMenuOpen}>
//             <Avatar src="https://i.pravatar.cc/40" sx={{ width: 36, height: 36 }} />
//             <Typography
//               fontWeight={600}
//               color="text.primary"
//               fontFamily="'Open Sans', sans-serif"
//               sx={{ display: { xs: 'none', sm: 'block' }, ml: 1 }}
//             >
//               {user?.name}
//             </Typography>
//           </Box>

//           <Menu
//             anchorEl={anchorEl}
//             open={open}
//             onClose={handleMenuClose}
//             anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
//             transformOrigin={{ vertical: 'top', horizontal: 'right' }}
//           >
//             <MenuItem onClick={() => handleNavigate('/profile')}>Profile</MenuItem>
//             <MenuItem onClick={() => handleNavigate('/settings')}>Settings</MenuItem>
//             <MenuItem onClick={handleLogout}>Logout</MenuItem>
//           </Menu>
//         </Box>
//       </Toolbar>
//     </AppBar>
//   );
// }
