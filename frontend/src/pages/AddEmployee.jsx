import React from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
  Paper,
  useTheme,
  Snackbar,   // ✅ added
  Alert
} from "@mui/material";


import { createTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import { UploadFile, Add, Remove } from "@mui/icons-material"; 

import API from "../api";

const theme = createTheme({
  breakpoints: {
    values: {
      xs: 100,
      sm: 600,
      md: 900,
      lg: 1200,
      air: 1400,
      xl: 1536,
    },
  },
});


// const roles = [
//   { value: "2", label: "Teacher" },
//   { value: "5", label: "Librarian" },
//   { value: "6", label: "Lab Technician" },
//   { value: "7", label: "Bus Driver" },
// ];



const fields = [
  { label: "National ID", name: "nationalId" },
  { label: "Gender", name: "gender" },
  { label: "Email", name: "email" },
  { label: "Date of Birth", name: "dob" },
  { label: "Blood Group", name: "bloodGroup" },
  { label: "Father/ Husband Name", name: "fatherHusbandName" },
  { label: "Experience", name: "experience" },
  { label: "Highest Qualification", name: "qualification" },
  { label: "Address", name: "address" },
];


const genderOptions = ["Male", "Female", "Other"];
const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];


export default function AddEmployee() {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === "dark";
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);

  const initialFormData = {
    employeeId: "",
    name: "",
    role: "",
    contact: "",
    doj: "",
    salary: "",
    picture: null,
    preview: null,
    nationalId: "",
    gender: "",
    email: "",
    dob: "",
    bloodGroup: "",
    fatherName: "",
    address: "",
    experience: "",
    qualification: " ",
     documents: [
    { name: "", file: null } ],
  };

  const [formData, setFormData] = useState(initialFormData);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success"); // success | error | warning | info

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });


  const commonInputStyle = {
    fontFamily: "Poppins, sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: 20,
      height: 42,
      // backgroundColor: darkMode ? "#1e1e1e" : "#fff",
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

  // const commonInputStyle = {
  //   fontFamily: "Poppins, sans-serif",
  //   "& .MuiOutlinedInput-root": {
  //     borderRadius: 20,
  //     height: 42,
  //     backgroundColor: darkMode ? "#1e1e1e" : "#fff",
  //     "& fieldset": {
  //       borderColor: "#6a3fb3",
  //       borderWidth: 1.5, 
  //     },
  //     "&:hover fieldset": {
  //       borderColor: "#6a3fb3", // hover purple border
  //     },
  //     "&.Mui-focused fieldset": {
  //       borderColor: "#6a3fb3", // focused purple border
  //       borderWidth: 2,
  //     },
  //   },
  //   "& .MuiInputBase-input": { fontSize: "0.9rem", height: "100%", padding: "10px" },
  //   "& .MuiInputLabel-root": { fontFamily: "Poppins, sans-serif" },
  //   "& .Mui-focused.MuiInputLabel-root": { color: "#6a3fb3" },
  // };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };


  const handleReset = () => {
    setFormData(initialFormData);
    setErrors({});
  };

// Add a new document row
const addDocumentRow = () => {
  setFormData((prev) => ({
    ...prev,
    documents: [...prev.documents, { name: "", file: null }],
  }));
};

// Remove a document row by index
const removeDocumentRow = (index) => {
  setFormData((prev) => ({
    ...prev,
    documents: prev.documents.filter((_, i) => i !== index),
  }));
};

// Update document name or file
const handleDocumentChange = (index, key, value) => {
  const newDocs = [...formData.documents];
  newDocs[index][key] = value;
  setFormData((prev) => ({ ...prev, documents: newDocs }));
};


  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await  API.get("/roles");
        setRoles(res.data);
      } catch (err) {
        console.error("Failed to fetch roles", err);
      }
    };

    fetchRoles();
  }, []);

  const handleSubmit = async () => {
    if (!formData.name?.trim()) {
      setSnackbar({ open: true, message: "⚠️ Name is required!", severity: "error" });
      return;
    }

    if (!formData.role?.trim()) {
      setSnackbar({ open: true, message: "⚠️ Role is required!", severity: "error" });
      return;
    }

    if (!formData.doj?.trim()) {
      setSnackbar({ open: true, message: "⚠️ Date of Joining is required!", severity: "error" });
      return;
    }

    if (!formData.email?.trim()) {
      setSnackbar({ open: true, message: "⚠️ Email is required!", severity: "error" });
      return;
    }

    if (!formData.address?.trim()) {
      setSnackbar({ open: true, message: "⚠️ Address is required!", severity: "error" });
      return;
    }



    try {

      const payload = new FormData();

      Object.keys(formData).forEach((key) => {
        if (key !== "picture" && key !== "preview") {
          payload.append(key, formData[key]);
        }
      });

 Object.keys(formData).forEach((key) => {
  if (key === "documents") {
    // append each document individually
    formData.documents.forEach((doc, index) => {
      payload.append(`documents[${index}][name]`, doc.name || "");
      if (doc.file instanceof File) {
        payload.append(`documents[${index}][file]`, doc.file);
      }
    });
  } else if (key !== "picture" && key !== "preview") {
    payload.append(key, formData[key]);
  }
});
    
      // ✅ append only if picture is a File object
      if (formData.picture instanceof File) {
        payload.append("picture", formData.picture);
      }
      await  API.post(
        "/addEmployee",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } }
      );


      setSnackbar({
        open: true,
        message: "✅ Employee added successfully!",
        severity: "success",
      });
      navigate("/EmployeeList");
      return; // stop further execution


    } catch (err) {
      console.error(err);
      if (err.response) {
        const { status, data } = err.response;
        if (status === 422 && data.errors) {
          setSnackbar({
            open: true,
            message: Object.values(data.errors)[0][0],
            severity: "error",
          });
        } else {
          setSnackbar({
            open: true,
            message: `Error ${status}: ${data.message || "Something went wrong"}`,
            severity: "error",
          });
        }
      } else if (err.request) {
        setSnackbar({ open: true, message: "No response from server.", severity: "error" });
      } else {
        setSnackbar({ open: true, message: "Request setup failed.", severity: "error" });
      }



    }
  };

  useEffect(() => {
    // don’t fetch if editing

    const fetchNextEmployeeId = async () => {
      try {
        const res = await  API.get("/next-employee-id");
        if (res.status === 200) {
          setFormData((prev) => ({
            ...prev,
            employeeId: res.data.nextEmployeeId // ✅ matches the field in TextField
          }));
        }
      } catch (err) {
        console.error("Failed to fetch next employee ID", err);
      }
    };

    fetchNextEmployeeId();
  }, []);


  return (
    <Box
      sx={{
        bgcolor: isDark ? "background.default" : "#EDEBFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Poppins', sans-serif",
        p: { xs: 0, md: 2 },
      }}
    >
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%", fontFamily: "'Poppins', sans-serif" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Paper
        elevation={0}
        sx={{
          borderRadius: "12px",
          p: 4,
          bgcolor: isDark ? "background.paper" : "#f6f6ff",
          maxWidth: 1100,
          width: "100%",
          border: isDark ? "1px solid #555" : "1px solid #ddd",
          fontFamily: "'Poppins', sans-serif",
          "&.Mui-focused": {
            color: "#7b1fa2", // purple label when focused
          },
        }}
      >
        {/* Title */}
        <Typography
          variant="h5"
          align="center"
          sx={{
            fontWeight: 600,
            mb: 2,
            color: isDark ? muiTheme.palette.primary.light : "#5e35b1",
            fontFamily: "'Poppins', sans-serif",
          }}
        >
         {/* <Typography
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
                > */}
           📝 Employee Form
        </Typography>

        {/* Basic Information */}
        <Typography
          sx={{
            fontWeight: 600,
            color: isDark ? muiTheme.palette.secondary.light : "#6a1b9a",
            fontSize: "1rem",
            mb: 3,
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Basic Information
        </Typography>

        <Grid container spacing={2} mb={3}>

          {/* Employee Id*/}
          <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
              lg: 325,
            }}
            display="flex"
            justifyContent="center"
            InputLabelProps={{
              sx: { display: "flex", alignItems: "center" },
            }}
          >
            <TextField
              label="EmployeeId *"
              fullWidth
              name="employeeId"
              value={formData.employeeId}
              onChange={handleChange}
              variant="outlined"
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  height: 42,
                  borderRadius: "30px",
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            />
          </Grid>

          {/* Name */}
          <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
              lg: 325,
            }}
            display="flex"
            justifyContent="center"
            InputLabelProps={{
              sx: { display: "flex", alignItems: "center" },
            }}
          >
            <TextField
              label="Name *"
              fullWidth
              variant="outlined"
              name="name"
              value={formData.name}
              onChange={handleChange}
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  height: 42,
                  borderRadius: "30px",
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            />
          </Grid>

          {/* Role */}
          <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}
          >
            <TextField
              label="Role *"
              select
              name="role"
              onChange={handleChange}
              value={formData.role}
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              fullWidth
              variant="outlined"
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  height: 42,
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            >
              {roles.map((role) => (
                <MenuItem key={role.value} value={role.value}>
                  {role.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Contact */}
          <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}
          >
            <TextField
              label="Contact"
              fullWidth
              name="contact"
              onChange={handleChange}
              value={formData.value}
              variant="outlined"
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  height: 42,
                  borderRadius: "30px",
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            />
          </Grid>

          {/* Date of Joining */}
          <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}
          >
            <TextField
              label="Date of Joining *"
              type="date"
              InputLabelProps={{ shrink: true }}
              fullWidth
              name="doj"
              onChange={handleChange}
              value={formData.doj}
              variant="outlined"
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  height: 42,
                  borderRadius: "30px",
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always

                  },
                  "& input": { padding: "10px 14px" },
                },
                "& .MuiInputLabel-root": {
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // label turns purple on focus
                  },
                },
              }}
            />

          </Grid>

          {/* Monthly Salary */}
          <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}
          >
            <TextField
              label="Monthly Salary *"
              fullWidth
              name="salary"
              onChange={handleChange}
              value={formData.salary}
              variant="outlined"
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  height: 42,
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            />
          </Grid>
           <Grid
            item
            xs={12}
            sm={4}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}
            display={"flex"}
          >
            <Button
              variant="outlined"
              component="label"
              fullWidth
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                height: 42,
                justifyContent: "flex-start",
                color: isDark ? "#fff" : "#000",
                borderColor: isDark ? "#bbb" : "#7b1fa2",
                borderRadius: "30px",
                textTransform: "none",
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Choose File
              <input
                type="file"
                name="picture"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setFormData({
                      ...formData,
                      picture: file,
                      preview: URL.createObjectURL(file), // ✅ generate preview
                    });
                  }
                }}
              />
            </Button>

            {/* ✅ Show preview if image is selected */}
            {formData.preview && (
              <Box>
                <img
                  src={formData.preview}
                  alt="Preview"
                  style={{
                    width: "100%",
                    maxWidth: "50px",
                    borderRadius: "10px",
                    objectFit: "cover",
                  }}
                />
              </Box>
            )}
          </Grid>


          <Grid container spacing={2}>
            {formData.documents.map((doc, index) => (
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

                {/* Upload Button */}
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
                      onChange={(e) => handleDocumentChange(index, "file", e.target.files[0])}
                    />
                  </Button>

                  {doc.file && (
                    <Typography mt={1} sx={{ fontSize: 13, color: "#555" }}>
                      {doc.file.name}
                    </Typography>
                  )}

                  {/* Add/Remove Buttons */}
                  <Box display="flex" gap={1} mt={1}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={addDocumentRow}
                      sx={{
                        minWidth: 17,
                        height: 17,
                        borderRadius: 6,
                        padding: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderColor: "#6a3fb3",
                        color: "#6a3fb3",
                        "&:hover": { borderColor: "#6a3fb3", backgroundColor: "#f3e5ff" },
                      }}
                    >
                      <Add fontSize="small" />
                    </Button>

                    {formData.documents.length > 1 && (
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        onClick={() => removeDocumentRow(index)}
                        sx={{
                          minWidth: 17,
                          height: 17,
                          borderRadius: 6,
                          padding: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Remove fontSize="small" />
                      </Button>
                    )}
                  </Box>
                </Grid>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Other Information */}
        <Typography
          sx={{
            [theme.breakpoints.down("air")]: { width: "275px" },
            width: { lg: 325 },
            fontWeight: 600,
            color: isDark ? muiTheme.palette.secondary.light : "#6a1b9a",
            fontSize: "1rem",
            mb: 2,
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Other Information
        </Typography>
        <Grid container spacing={2} mb={3}>
          {[
            { label: "National ID", name: "nationalId" },
            // { label: "Gender", name: "gender" },
            { label: "Email", name: "email" },
            { label: "Date of Birth", name: "dob" },
            // { label: "Blood Group", name: "bloodGroup" },
            { label: "Father/ Husband Name", name: "fatherHusbandName" },
            { label: "Experience", name: "experience" },
            { label: "Highest Qualification", name: "qualification" },
            { label: "Address", name: "address" },
          ].map((field, index) => (
            <Grid
              item
              xs={12}
              sm={4}
              key={index}
              width={{
                sm: "100%",
                xs: "100%",
                lg: 325,
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
              }}
            >
              <TextField
                label={field.label}
                name={field.name}
                value={formData[field.name] || ""}
                onChange={handleChange}
                type={field.label.includes("Date") ? "date" : "text"}
                fullWidth
                variant="outlined"
                InputLabelProps={{
                  shrink: field.label.includes("Date") ? true : undefined,
                  sx: {
                    display: "flex",
                    alignItems: "center",
                    top: field.label.includes("Date") ? 0 : "-5px",
                    fontFamily: "'Poppins', sans-serif",
                    "&.Mui-focused": {
                      color: "#7b1fa2",
                    },
                  },
                }}
                sx={{
                  [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                  width: { xs: "100%", sm: "100%", lg: 325 },
                  fontFamily: "'Poppins', sans-serif",
                  "& .MuiOutlinedInput-root": {
                    height: 42,
                    borderRadius: "30px",
                    fontFamily: "'Poppins', sans-serif",
                    "& fieldset": {
                      borderColor: isDark ? "#bbb" : "#7b1fa2",
                    },
                    "&:hover fieldset": {
                      borderColor: isDark ? "#fff" : "#7b1fa2",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#7b1fa2",
                    },
                    "& input": { padding: "10px 14px" },
                  },
                }}
              />
            </Grid>
          ))}


          <Grid item
            xs={12}
            sm={4}
            // key={index}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}>
            <TextField
              select
              fullWidth
              label="Gender"
              name="gender"
              value={formData.gender || ""}
              onChange={handleChange}
              variant="outlined"
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  height: 42,
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            >
              {["Male", "Female", "Other"].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Grid>


          <Grid item
            xs={12}
            sm={4}
            // key={index}
            width={{
              sm: "100%",
              xs: "100%",
              lg: 325,
              [theme.breakpoints.between("lg", "air")]: { width: "275px" },
            }}>
            <TextField
              select
              fullWidth
              label="Blood Group"
              name="bloodGroup"
              value={formData.bloodGroup || ""}
              onChange={handleChange}
             variant="outlined"
              InputLabelProps={{
                sx: {
                  display: "flex",
                  alignItems: "center",
                  top: "-5px",
                  fontFamily: "'Poppins', sans-serif",
                  "&.Mui-focused": {
                    color: "#7b1fa2", // purple label when focused
                  },
                },
              }}
              sx={{
                [theme.breakpoints.between("lg", "air")]: { width: "275px" },
                width: { xs: "100%", sm: "100%", lg: 325 },
                fontFamily: "'Poppins', sans-serif",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  height: 42,
                  fontFamily: "'Poppins', sans-serif",
                  "& fieldset": {
                    borderColor: isDark ? "#bbb" : "#7b1fa2",
                  },
                  "&:hover fieldset": {
                    borderColor: isDark ? "#fff" : "#7b1fa2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#7b1fa2", // purple always
                  },
                },
              }}
            >
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

        </Grid>



        {/* Buttons */}
        <Box textAlign="center" mt={3}>

          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{
              backgroundColor: isDark ? "#3949ab" : "#3f51b5",
              color: "#fff",
              px: 4,
              mr: 2,
              borderRadius: "8px",
              textTransform: "none",
              fontFamily: "'Poppins', sans-serif",
              "&:hover": {
                backgroundColor: "#303f9f",
              },
            }}
          >
            Submit
          </Button>


          <Button
            variant="contained"
            sx={{
              backgroundColor: isDark ? "#f57c00" : "#ff9800",
              color: "#fff",
              px: 4,
              borderRadius: "8px",
              textTransform: "none",
              fontFamily: "'Poppins', sans-serif",
              "&:hover": {
                backgroundColor: isDark ? "#ef6c00" : "#e68900",
              },
            }}
          >
            Reset
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}