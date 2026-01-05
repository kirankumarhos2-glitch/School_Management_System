// ReturnBooks.js
import React, { useState, useEffect } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Snackbar,
  Alert,
  useTheme,
  Select,
  MenuItem,FormControl,InputLabel,
} from "@mui/material";
// import axios from "axios";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
//import axios from "axios";

export default function ReturnBooks() {
  const theme = useTheme();
  const navigate = useNavigate();

  const isDark = theme.palette.mode === "dark";
  const [issuedBooks, setIssuedBooks] = useState([]);

  const [user_id, setUser_id] = useState("");
  const [user_type, setUser_type] = useState("");
  const [book_Id, setBook_Id] = useState("");
  const [issue_date, setIssue_date] = useState("");
  const [due_date, setDue_date] = useState("");
  const [return_date, setReturn_date] = useState("");
  const [fine, setFine] = useState(0);
const [userTypeOptions, setUserTypeOptions] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const formatDate = (date) => date.toISOString().split("T")[0];

  useEffect(() => {
    const today = new Date();
    setReturn_date(formatDate(today));
  }, []);

  useEffect(() => {
    if (return_date && due_date) {
      const due = new Date(due_date);
      const returned = new Date(return_date);

      if (returned > due) {
        const diffDays = Math.ceil((returned - due) / (1000 * 60 * 60 * 24));
        setFine(diffDays * 1);
      } else {
        setFine(0);
      }
    }
  }, [return_date, due_date]);

  // const handleuser_idChange = (e) => {
  //   const value = e.target.value.toUpperCase();
  //   setUser_id(value);

  //   if (value.startsWith("STU")) {
  //     setUser_type("Student");
  //   } else if (value.startsWith("EMP")) {
  //     setUser_type("Faculty");
  //   } else {
  //     setUser_type("");
  //   }

  //   // Reset book selection if user changes
  //   setBook_Id("");
  //   setIssue_date("");
  //   setDue_date("");
  // };

  useEffect(() => {
    const fetchIssuedBooks = async () => {
      if (!user_id) {
        setIssuedBooks([]);
        return;
      }

      try {
        // const response = await axios.get(`http://localhost:8000/api/issued-book/${user_id}`);
          const response = await API.get(`/issued-book/${user_id}`);
        const books = response.data.issuedBooks || [];
        setIssuedBooks(books);
      } catch (err) {
        console.error("Error fetching issued books:", err);
        setIssuedBooks([]);
      }
    };

    fetchIssuedBooks();
  }, [user_id]);


  const handlebook_IdChange = async (e) => {
    const selectedId = e.target.value;
    setBook_Id(selectedId);

    try {
      // const response = await axios.get(`http://localhost:8000/api/issued-book/${user_id}` // plural endpoint
        const response = await API.get(`/issued-book/${user_id}`);
    

      const issuedBooks = response.data.issuedBooks || [];

      const selectedBook = issuedBooks.find(
        (b) => b.book_Id === selectedId
      );

      setIssue_date(selectedBook?.issue_date || "");
      setDue_date(selectedBook?.due_date || "");
      setFine(selectedBook?.fine || 0);
    } catch (err) {
      console.error("Error fetching issued book:", err);
      setIssue_date("");
      setDue_date("");
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user_id || !user_type || !book_Id) {
      setSnackbar({
        open: true,
        message: "Please fill in all fields.",
        severity: "error",
      });
      return;
    }

    // prepare return data
    const returnData = {
      user_id,
      user_type,
      book_Id,
      issue_date,
      due_date,
      return_date,
      fine,
      fine_paid: fine > 0,
    };

    try {
      // 1️⃣ Save returned book into backend
      const res = await API.post("/return-book", returnData);

      if (res.data.success) {
        const updatedIssued = issuedBooks.filter((b) => b.book_Id !== book_Id);
        setIssuedBooks(updatedIssued);

        setSnackbar({
          open: true,
          message: res.data.message || "Book returned successfully!",
          severity: "success",
        });

        // Navigate to Total Books page after success
      setTimeout(() => {
        // eslint-disable-next-line no-undef
        navigate("/Reports");
      }, 1000);
    
      } else {
        setSnackbar({
          open: true,
          message: res.data.message || "Failed to return book!",
          severity: "warning",
        });
      }

    } catch (err) {
      console.error("API Error:", err);
      setSnackbar({
        open: true,
        message: "Server error!",
        severity: "error",
      });
    }

    // reset form
    setUser_id("");
    setUser_type("");
    setBook_Id("");
    setIssue_date("");
    setDue_date("");
    setFine(0);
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
  setUser_id(id);
  setUser_type(""); // reset

  setUserTypeOptions([]);

  if (!id) return;

  try {
    const res = await API.get(`/check-user/${id}`);
    if (res.data.type) {
      setUser_type(res.data.type);
      setUserTypeOptions([res.data.type]); // for dropdown if needed
    } else {
      setSnackbar({ open: true, message: "ID not found", severity: "error" });
    }
  } catch (err) {
    console.error(err);
    setSnackbar({ open: true, message: "Error checking ID", severity: "error" });
  }

  // Reset selected book
  setBook_Id("");
  setIssue_date("");
  setDue_date("");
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
            Return Book
          </Typography>
        </Box>

        {/* Form */}
        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
          <TextField
            label="User ID"
            name="user_id"
            value={user_id}
            onChange={handleUserIdChange}
            fullWidth
            variant="outlined"
            {...inputProps}  sx={{...fieldStyles,mb:2}}
             placeholder="Student or Employee"
          />

          <TextField
            label="User Type"
            name="user_type"
            value={user_type}
            fullWidth
            variant="outlined"
             {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputProps={{ readOnly: true }}
          />

          {/* <Select
            name="book_Id"
            value={book_Id}
            onChange={handlebook_IdChange}
            fullWidth
            displayEmpty
             sx={{
    ...fieldStyles,
    mb: 2,

    // Select-specific overrides
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2",
      borderRadius: "50px",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: isDark ? "#c19fff" : "#9c27b0",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: isDark ? "#b265f3" : "#b265f3",
      borderWidth: "2px",
    },
    "& .MuiSelect-select": {
      fontFamily: "'Poppins', sans-serif",
      color: isDark ? "#fff" : "#000",
      padding: "10px 14px",
    },
    "& .MuiInputLabel-root": {
      color: isDark ? "#ccc" : "#555",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: isDark ? "#e0b3ff" : "#7b1fa2",
    },
  }}
          >
            <MenuItem value="">
              <em>Select Book</em>
            </MenuItem>
            {issuedBooks
              .filter((b) => b.user_id === user_id)
              .map((b, i) => (
                <MenuItem key={i} value={b.book_Id}>
                  {b.book_Id}
                </MenuItem>
              ))}
          </Select> */}

          {/* <FormControl fullWidth>
 <InputLabel
                id="class-label"
                 sx={{
                fontFamily: "Poppins",
                top: "-13%",
                color: isDark ? theme.palette.text.primary : undefined,
                "&.Mui-focused": {
                 color: isDark ? '#c19fff' : '#9c27b0',
                },
              }}
              >
               Book ID
              </InputLabel>
          <Select
            name="book_Id"
            value={book_Id}
            label="Book ID"
            onChange={handlebook_IdChange}
            fullWidth
            // displayEmpty
             sx={{
    ...fieldStyles,
    mb: 2,

    // Select-specific overrides
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2",
      borderRadius: "50px",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: isDark ? "#c19fff" : "#9c27b0",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: isDark ? "#b265f3" : "#b265f3",
      borderWidth: "2px",
    },
    "& .MuiSelect-select": {
      fontFamily: "'Poppins', sans-serif",
      color: isDark ? "#fff" : "#000",
      padding: "8px 14px",
    },
    "& .MuiInputLabel-root": {
      color: isDark ? "#ccc" : "#555",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: isDark ? "#e0b3ff" : "#7b1fa2",
    },
  }}
          >
            <MenuItem value="">
              <em>Select Book</em>
            </MenuItem>
            {issuedBooks
              .filter((b) => b.user_id === user_id)
              .map((b, i) => (
                <MenuItem key={i} value={b.book_Id}>
                  {b.book_Id}
                </MenuItem>
              ))}
          </Select>
</FormControl> */}

<FormControl fullWidth>
  <InputLabel
    id="book-label"
    sx={{
      fontFamily: "Poppins",
      top: "-13%",
      color: isDark ? theme.palette.text.primary : undefined,
      "&.Mui-focused": {
        color: isDark ? "#c19fff" : "#9c27b0",
      },
    }}
  >
    Book ID
  </InputLabel>
  <Select
    name="book_Id"
    value={book_Id}
    label="Book ID"
    onChange={handlebook_IdChange}
    fullWidth
    sx={{
      ...fieldStyles,
      mb: 2,
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "#a4a3a5ff" : "#7b1fa2",
        borderRadius: "50px",
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "#c19fff" : "#9c27b0",
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "#b265f3" : "#b265f3",
        borderWidth: "2px",
      },
      "& .MuiSelect-select": {
        fontFamily: "'Poppins', sans-serif",
        color: isDark ? "#fff" : "#000",
        padding: "8px 14px",
      },
    }}
  >
    <MenuItem value="">
      <em>Select Book</em>
    </MenuItem>
    {issuedBooks.map((b, i) => (
      <MenuItem key={i} value={b.book_Id}>
        {b.book_Id} (Due: {b.due_date})
      </MenuItem>
    ))}
  </Select>
</FormControl>


          <TextField
            label="Issue Date"
            name="issue_date"
            type="date"
            value={issue_date}
            fullWidth
            variant="outlined"
          {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputLabelProps={{ shrink: true }}
            InputProps={{ readOnly: true }}
          />

          <TextField
            label="Due Date"
            name="due_date"
            type="date"
            value={due_date}
            fullWidth
            variant="outlined"
            {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputLabelProps={{ shrink: true }}
            InputProps={{ readOnly: true }}
          />

          <TextField
            label="Return Date"
            name="return_date"
            type="date"
            value={return_date}
            onChange={(e) => setReturn_date(e.target.value)}
            fullWidth
            variant="outlined"
             {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="Fine (₹)"
            name="fine"
            type="number"
            value={fine}
            fullWidth
            variant="outlined"
              {...inputProps}  sx={{...fieldStyles,mb:2}}
            InputProps={{ readOnly: true }}
          />

          <Box sx={{ textAlign: "center", mt: 1 }}>
            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: "#6366f1",
                textTransform: "none",
                borderRadius: "25px",
                px: 4,
                fontFamily: "Poppins",
                "&:hover": { bgcolor: "#4f46e5" },
              }}
            >
              Return Book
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
