import React, { useState, useEffect } from "react";
// import axios from "axios";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { MenuItem, FormControl, InputLabel, Select } from "@mui/material";

import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  //   InputLabel,
  Snackbar,
  Alert,
  useTheme,
} from "@mui/material";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";

export default function IssueBooks({ issuedBooks, setIssuedBooks }) 
{
  const theme = useTheme();
  const navigate = useNavigate();

  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    user_id: "",
    user_type: "",
    issued_books:"",
    // book_Id: "",
    // issue_date: "",
    // due_date: "",
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Format date YYYY-MM-DD
  const formatDate = (date) => date.toISOString().split("T")[0];
 const [userTypeOptions, setUserTypeOptions] = useState([]);

  // Set default dates
  const updateDates = () => {
    const today = new Date();
    const due = new Date();
    due.setDate(today.getDate() + 15);
    setFormData((prev) => ({
      ...prev,
      issue_date: formatDate(today),
      due_date: formatDate(due),
    }));
  };

  useEffect(() => {
    updateDates();
  }, []);

  useEffect(() => {
    if (formData.issue_date) {
      const newIssue = new Date(formData.issue_date);
      const newDue = new Date(newIssue);
      newDue.setDate(newIssue.getDate() + 15);
      setFormData((prev) => ({ ...prev, due_date: formatDate(newDue) }));
    }
  }, [formData.issue_date]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "user_id") {
      const upper = value.toUpperCase();
      setFormData((prev) => ({
        ...prev,
        user_id: upper,
        user_type: upper.startsWith("STU")
          ? "Student"
          : upper.startsWith("EMP")
            ? "Faculty"
            : "",
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    const { user_id, user_type, book_Id, issue_date, due_date } = formData;

    if (!user_id || !user_type || !book_Id || !issue_date || !due_date) {
      setSnackbar({
        open: true,
        message: "Please fill in all fields",
        severity: "error",
      });
      return;
    }

    try {
      // const response = await axios.post("http://localhost:8000/api/issue-book", {
      const response = await API.post("/issue-book", {
        user_id,
        user_type,
        book_Id,
        issue_date,
        due_date,
      });

    
     if (response.status === 200 || response.status === 201) {
        setSnackbar({
          open: true,
          message: "Book issued successfully!",
          severity: "success",
        });
        handleReset();
        // Navigate to Total Books page after success
      // setTimeout(() => {
      //   // eslint-disable-next-line no-undef
      //   navigate("/ViewIssue");
      // }, 1000);
    }
      
    } catch (error) {
      console.error("Error adding book:", error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || "Failed to issue book",
        severity: "error",
      });
    }
    

  };

  const handleReset = () => {
    setFormData({
      user_id: "",
      user_type: "",
      book_Id: "",
      issue_date: "",
      due_date: "",
    });
    updateDates();
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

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

 

const handleUserIdChange = async (e) => {
  const id = e.target.value.toUpperCase();
  setFormData(prev => ({ ...prev, user_id: id, user_type: "" }));
  setUserTypeOptions([]);

  if (id.length === 0) return;

  try {
    const res = await API.get(`/check-user/${id}`);
    if (res.data.type) {
      setFormData(prev => ({ ...prev, user_type: res.data.type }));
      setUserTypeOptions([res.data.type]); // populate dropdown
    } else {
      setSnackbar({ open: true, message: "ID not found", severity: "error" });
    }
  } catch (err) {
    console.error(err);
    setSnackbar({ open: true, message: "Error checking ID", severity: "error" });
  }
};

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? theme.palette.background.default : "#f5f3f9",
        // minHeight: "100vh",
        // p: 2,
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
            Issue Book
          </Typography>
        </Box>

        {/* Form */}
        <Box component="form" sx={{ p: 3 }}>
          {/* User ID */}
          <TextField
            name="user_id"
            label="User ID"
            value={formData.user_id}
            onChange={handleUserIdChange}
            fullWidth
            variant="outlined"
           {...inputProps}  sx={{...fieldStyles,mb:2}}
            placeholder="Student or Employee"
          />

          {/* User Type */} 

           <TextField
            name="user_type"
            label="User Type"
            value={formData.user_type}
            fullWidth
            variant="outlined"
     {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputProps={{ readOnly: true }}
          />


          {/* Book ID */}

          <TextField
            name="book_Id"
            label="Book ID"
            value={formData.book_Id}
            onChange={handleChange}
            fullWidth
            variant="outlined"
       {...inputProps}  sx={{...fieldStyles,mb:2}}
          />

          {/* Issue Date */}

          <TextField
            name="issue_date"
            label="Issue Date"
            type="date"
            value={formData.issue_date}
            onChange={handleChange}
            fullWidth
            variant="outlined"
             {...inputProps}  sx={{...fieldStyles,mb:2}}
          />

          {/* Due Date */}

          <TextField
            name="due_date"
            label="Due Date"
            type="date"
            value={formData.due_date}
            fullWidth
            variant="outlined"
           {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputProps={{ readOnly: true }}
          />

          {/* Submit */}
          <Box sx={{ textAlign: "center", mt: 1 }}>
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
              Issue Book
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
          sx={{
            fontFamily: "Poppins",
            backgroundColor: snackbar.severity === "success" ? "#4caf50" : undefined,
            color: "#fff",
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
