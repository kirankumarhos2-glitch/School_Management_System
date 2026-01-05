import React, { useState } from "react";
import API from "../api";
// import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  useTheme,
  InputLabel,
  Snackbar,
  Alert,
} from "@mui/material";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";

export default function AddBook() {
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === "dark";

  const inputProps = {
    fullWidth: true,
    variant: 'outlined',
    size: 'small',
  };

  const fieldStyles = {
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
  const [formData, setFormData] = useState({
    book_Id: "",
    title: "",
    author: "",
    category: "",
    total_copies:"",
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success", // "success" | "error"
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (/<script.*?>.*?<\/script>/gi.test(value) || /<\/?script>/gi.test(value)) {
    setSnackbar({
      open: true,
      message: "Script tags are not allowed!",
      severity: "error",
    });
    return; // 🚫 Don't update state
  }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.book_Id || !formData.title || !formData.author || !formData.total_copies) {
      setSnackbar({
        open: true,
        message: "Please fill in all fields",
        severity: "error",
      });
      return;
    }

 
      // ✅ Replace URL with your actual backend endpoint
      // const response = await axios.post("http://localhost:8000/api/addBooks", formData);
       try {
    const response = await API.post("/addBooks", formData);

    if (response.status === 200 || response.status === 201) {
      setSnackbar({
        open: true,
        message: "Book added successfully!",
        severity: "success",
      });
      handleReset();

      // Navigate to Total Books page after success
      setTimeout(() => {
        // eslint-disable-next-line no-undef
        navigate("/TotalBooks");
      }, 1000);
    }
  } catch (error) {
    console.error("Error adding book:", error);
    setSnackbar({
      open: true,
      message: error.response?.data?.message || "Failed to add book",
      severity: "error",
    });
  }
};

  const handleReset = () => {
    setFormData({ book_Id: "", title: "", author: "", total_copies: "", category: "" });
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // const customInputStyle = {
  //   "& .MuiOutlinedInput-root": {
  //     borderRadius: "20px",
  //     backgroundColor: "#fff",
  //     height: 40,
  //     "& fieldset": { border: "1px solid #a78bfa" },
  //   },
  //   "& input": {
  //     fontFamily: "Poppins",
  //     padding: "8px 14px",
  //   },
  //   color: isDark ? theme.palette.background.default : "#f5f3f9",
  // };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",

      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: { xs: "100%", sm: 480 },
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid #d4c4f3",
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
        }}
      >
        {/* Header */}
        <Box sx={{ backgroundColor: "#a78bfa", py: 1.5, textAlign: "center" }}>
          <Typography
            variant="h6"
            sx={{
              color: "#fff",
              fontWeight: 600,
              fontSize: "1rem",
              letterSpacing: "0.5px",
            }}
          >
            Add Book
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 3 }}>
          {/* Book Id */}
          {/* <InputLabel sx={{ fontFamily: "Poppins", mb: 0.5, color:isDark ? "#f5f3f9":"rgba(42, 6, 129, 1)" }}>Book Id</InputLabel> */}
          <TextField
            name="book_Id"
            label="Book ID"
            value={formData.book_Id}
            onChange={handleChange}
            fullWidth
            variant="outlined"
            {...inputProps}  sx={{...fieldStyles,mb:2}}
            //  sx={{ ...inputStyle, mb: 4 }}
          />

          {/* Title */}
          {/* <InputLabel sx={{ fontFamily: "Poppins", mt: 2, mb: 0.2 ,color:isDark ? "#f5f3f9":"rgba(42, 6, 129, 1)"}}>Title</InputLabel> */}
          <TextField
            name="title"
               label="Title"
            
            value={formData.title}
            onChange={handleChange}
            fullWidth
            // margin="dense"
            variant="outlined"
         {...inputProps}  sx={{...fieldStyles,mb:2}}
          />

          {/* Category*/}
          {/* <InputLabel sx={{ fontFamily: "Poppins", mt: 2, mb: 0.2,color:isDark ? "#f5f3f9":"rgba(42, 6, 129, 1)" }}>Category</InputLabel> */}
          <TextField
            name="category"
               label="Category"
            value={formData.category}
            onChange={handleChange}
            fullWidth
            variant="outlined"
          {...inputProps}  sx={{...fieldStyles,mb:2}}
          />

          {/* Author & Copies */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mb: 1,
             
              flexDirection: { xs: "column", sm: "row" },
            }}
          >
            <Box>
              {/* <InputLabel sx={{ fontFamily: "Poppins", mb: 0.2,color:isDark ? "#f5f3f9":"rgba(42, 6, 129, 1)" }}>Author</InputLabel> */}
              <TextField
                name="author"
                   label="Author"
                value={formData.author}
                onChange={handleChange}
                fullWidth
                variant="outlined"
                // sx={{ ...inputStyle, mb: 2 }}
                  {...inputProps} sx={{...fieldStyles}}
              />
            </Box>

            <Box>
              {/* <InputLabel sx={{ fontFamily: "Poppins", mb: 0.2,color:isDark ? "#f5f3f9":"rgba(42, 6, 129, 1)"}}>Total Copies</InputLabel> */}
              <TextField
                name="total_copies"
                   label="Total Copies"
                value={formData.total_copies}
                onChange={handleChange}
                fullWidth
                variant="outlined"
        {...inputProps} sx={{...fieldStyles}}
              />
            </Box>
          </Box>

          {/* Button */}
          <Box sx={{ textAlign: "center", mt: 3 }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                bgcolor: "#6366f1",
                textTransform: "none",
                borderRadius: "6px",
                px: 4,
                fontFamily: "Poppins",
                "&:hover": { bgcolor: "#4f46e5" },
              }}
            >
              Add Book
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
         anchorOrigin={{ vertical: "top", horizontal: "right" }}
          sx={{ mt: 20 }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ fontFamily: "Poppins" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

