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
} from "@mui/material";
import { Snackbar, Alert } from "@mui/material";


import { createTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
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


// const genderOptions = ["Male", "Female", "Other"];
// const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];


export default function AddEmployee() {
  const location = useLocation();
  const editData = location.state || {};
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === "dark";
  const navigate = useNavigate();

  const isEdit = Boolean(editData?.id);
  const [roles, setRoles] = useState([]);
  console.log(editData);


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

  const addDocumentRow = () => {
    setFormData((prev) => ({
      ...prev,
      documents: [...prev.documents, { name: "", file: null }],
    }));
  };

  const removeDocumentRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
    }));
  };

  const initialFormData = {
    employeeId: "",
    name: "",
    roleId: "",
    contact: "",
    DOJ: "",
    salary: "",
    picture: null,
    preview: null,
    nationalId: "",
    gender: "",
    email: "",
    dob: "",
    bloodGroup: "",
    fatherHusbandName: "",
    address: "",
    experience: "",
    qualification: "",
    documents: [
      { name: "", file: null }],
  };

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await  API.get("/roles");
        // alert(res);
        setRoles(res.data);


      } catch (err) {
        console.error("Failed to fetch roles", err);
      }
    };

    fetchRoles();
  }, []);

  useEffect(() => {
    if (editData) {
      setFormData({
        ...initialFormData,
        ...editData,
        roleId: editData.roleId || "",
        nationalId: editData.nationality || "",
        fatherHusbandName: editData.fatherName || "",
        documents: editData.documents
          ? editData.documents.map((doc) => ({
            name: doc.name || "",
            file: doc.file || doc.path || null, // existing file URL or path
          }))
          : [{ name: "", file: null }],


      });
    }
  }, [editData]);

  const handleDocumentChange = (index, key, value) => {
    setFormData((prev) => {
      const updatedDocuments = [...prev.documents];
      updatedDocuments[index][key] = value;
      return { ...prev, documents: updatedDocuments };
    });
  };



  const [formData, setFormData] = useState(initialFormData);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [snackbarMsg, setSnackbarMsg] = useState("");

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






  const handleSubmit = async () => {
    try {
      const payload = new FormData();

      Object.keys(formData).forEach((key) => {
        const value = formData[key];

        // Skip empty/null/undefined
        if (value === null || value === "" || value === undefined) {
          return;
        }

        // Special case for picture
        if (key === "picture" && !(value instanceof File)) {
          return;
        }

        if (key === "bloodGroup" && !value) {
          return;
        }

        formData.documents.forEach((doc, index) => {
          // Always send the name
          payload.append(`documents[${index}][name]`, doc.name);

          // Send only if it's a new uploaded file (File object)
          if (doc.file instanceof File) {
            payload.append(`documents[${index}][file]`, doc.file);
          }
        });


        payload.append(key, value);
      });


      payload.append("_method", "PUT"); // 👈 Laravel fix

      await  API.post(
        `/updateEmployee/${editData.id}`,
        payload,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setSnackbarMsg("Employee updated successfully ✅");
      setSnackbarOpen(true);
      setErrors({});

      setTimeout(() => {
        navigate("/EmployeeList");
      }, 3000);

    } catch (err) {
      console.error(err);
      if (err.response) {
        const { status, data } = err.response;
        if (status === 422 && data.errors) {
          const errorMessages = Object.values(data.errors).flat();
          alert(errorMessages.join("\n"));
        } else {
          alert(`Error ${status}: ${data.message || "Something went wrong"}`);
        }
      } else if (err.request) {
        alert("No response from server.");
      } else {
        alert("Request setup failed.");
      }
    }
  };


  useEffect(() => {
    if (isEdit) return; // don’t fetch if editing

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
  }, [isEdit]);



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
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          sx={{ width: "100%" }}
        >
          {snackbarMsg}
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
          Edit Employee Form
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
              name="roleId"
              onChange={handleChange}
              value={formData.roleId}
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
              value={formData.contact}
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
              name="DOJ"
              onChange={handleChange}
              value={formData.DOJ}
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

          {/* File Upload */}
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

                  {doc.file instanceof File ? (
                    <Typography mt={1} sx={{ fontSize: 13, color: "#555" }}>
                      {doc.file.name}
                    </Typography>
                  ) : doc.file ? (
                    <Box mt={1}>
                      <a
                        href={doc.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 13, color: "#6a3fb3", textDecoration: "underline" }}
                      >
                        View Existing File
                      </a>
                    </Box>
                  ) : null}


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
            Update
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