import React, { useState, useEffect, useMemo } from "react";
import API from "../api";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  IconButton,
  Button,
  CssBaseline,
} from "@mui/material";
import { Search, ChevronLeft, ChevronRight } from "@mui/icons-material";
import { createTheme, ThemeProvider, useTheme } from "@mui/material/styles";
import axios from "axios";

export default function Reports() {
  const [allBooks, setAllBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filteredBooks, setFilteredBooks] = useState([]);

  const outerTheme = useTheme();
  const isDark = outerTheme.palette.mode === "dark";

  const theme = useMemo(
    () =>
      createTheme({
        ...outerTheme,
        typography: { fontFamily: "Poppins, sans-serif" },
      }),
    [outerTheme]
  );

  // 🔹 Load issued + returned books
  useEffect(() => {
    const issued = JSON.parse(localStorage.getItem("issuedBooks")) || [];
    const returned = JSON.parse(localStorage.getItem("returnedBooks")) || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const addDays = (date, days) => {
      const result = new Date(date);
      result.setDate(result.getDate() + days);
      return result;
    };

    const issuedWithStatus = issued.map((b) => {
      const issueDate = new Date(b.issue_date);
      issueDate.setHours(0, 0, 0, 0);
      const due = addDays(issueDate, 15);
      due.setHours(0, 0, 0, 0);

      if (b.return_date) return b;
      if (today > due) {
        return {
          ...b,
          due_date: due.toISOString().split("T")[0],
          status: "Overdue",
        };
      }
      return {
        ...b,
        due_date: due.toISOString().split("T")[0],
        status: "Issued",
      };
    });

    const returnedWithStatus = returned.map((b) => {
      const issueDate = new Date(b.issue_date);
      issueDate.setHours(0, 0, 0, 0);
      const due = addDays(issueDate, 15);
      due.setHours(0, 0, 0, 0);
      const returnDate = new Date(b.return_date);
      returnDate.setHours(0, 0, 0, 0);

      let fine = 0;
      let status = "Returned";
      if (returnDate > due) {
        fine = Math.floor((returnDate - due) / (1000 * 60 * 60 * 24));
        status = "Overdue";
      }

      return {
        ...b,
        due_date: due.toISOString().split("T")[0],
        fine,
        status,
      };
    });

    const combined = [...issuedWithStatus, ...returnedWithStatus];
    setAllBooks(combined);

    syncWithBackend(issued, returned);
  }, []);

  const syncWithBackend = async (issued, returned) => {
    try {
      // await axios.post("http://localhost:8000/api/syncBooks", {
      await API.post("/syncBooks", {
        issuedBooks: issued,
        returnedBooks: returned,
      });
    } catch (error) {
      console.error("Error syncing with backend:", error);
    }
  };

  // useEffect(() => {
  //   const fetchBooksData = async () => {
  //     try {
  //       // const response = await axios.get("http://localhost:8000/api/reports");
  //       const response = await API.get("/reports");
  //       const data = response.data;

  //       const booksWithStatus = data.map((book) => ({
  //         ...book,
  //         status: book.status || "Issued",
  //         fine: book.fine || 0,
  //       }));

  //       setAllBooks(booksWithStatus);
  //     } catch (error) {
  //       console.error("Failed to fetch report data:", error);
  //     }
  //   };

  //   fetchBooksData();
  // }, []);

  useEffect(() => {
  const fetchBooksData = async () => {
    try {
      const response = await API.get("/reports");
      const booksData = response.data.data || []; // <-- important
      const booksWithStatus = booksData.map((book) => ({
        ...book,
        status: book.status || "Issued",
        fine: book.fine || 0,
      }));
      setAllBooks(booksWithStatus);
    } catch (error) {
      console.error("Failed to fetch report data:", error);
    }
  };

  fetchBooksData();
}, []);


  // 🔹 Filtering & Search
  useEffect(() => {
    let tempBooks = [...allBooks];
    const query = search.toLowerCase();

    tempBooks = tempBooks.filter((b) => {
      if (query === "issued") return b.status.toLowerCase().includes("issued");
      if (query === "returned") return b.status.toLowerCase().includes("returned");
      if (query === "overdue") return b.status.toLowerCase().includes("overdue");

      return (
        b.user_id?.toLowerCase().includes(query) ||
        b.user_type?.toLowerCase().includes(query) ||
        b.book_Id?.toLowerCase().includes(query) ||
        b.status?.toLowerCase().includes(query)
      );
    });

    if (fromDate)
      tempBooks = tempBooks.filter((b) => new Date(b.issue_date) >= new Date(fromDate));
    if (toDate)
      tempBooks = tempBooks.filter((b) => new Date(b.issue_date) <= new Date(toDate));

    setFilteredBooks(tempBooks);
    setPage(0);
  }, [allBooks, search, fromDate, toDate]);

  const displayedBooks = filteredBooks.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // 🎨 Common Styles
  const purpleBorder = "#7b1fa2";
  const textFieldStyles = {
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

  const selectStyles = {
    width: { xs: "100%", sm: "100%", md: "20%" }, // ✅ Full width on mobile & tab
    borderRadius: "25px",
    backgroundColor: isDark ? theme.palette.background.default : "#fff",
    "& .MuiOutlinedInput-notchedOutline": {
      border: "1px solid #ccc",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      border: "2px solid #7b1fa2",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      border: "2px solid #7b1fa2",
    },
    "& .MuiSelect-select": {
      padding: "8px 14px",
      borderRadius: "25px",
      fontSize: "0.9rem",
      fontWeight: 500,
      fontFamily: "Poppins, sans-serif",
      color: isDark ? "#fff" : "#000",
    },
    "& .MuiSvgIcon-root": {
      color: isDark ? "#fff" : "#000",
    },
    boxShadow: isDark
      ? "0 2px 5px rgba(255, 255, 255, 0.05)"
      : "0 2px 5px rgba(0, 0, 0, 0.08)",
    transition: "all 0.3s ease-in-out",
    // "&:hover": {
    //   backgroundColor: isDark ? theme.palette.background.paper : "#f1f1f1",
    //   transform: "scale(1.02)",
    // },
  };

  const buttonStyles = {
    fontFamily: "Poppins, sans-serif",
    background:
      theme.palette.mode === "dark"
        ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
        : "#6d70f9",
    textTransform: "none",
    p: 1,
    borderRadius: 2,
    fontWeight: 600,
    width: { xs: "100%", sm: "100%", md: "auto" }, // ✅ Full width on mobile & tab
    "&:hover": { backgroundColor: "#4B7BEC" },
    transition: "all 0.3s ease-in-out",
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="page">
        <Box sx={{ 
             p: 2, 
              minHeight: "100vh", fontFamily: "Poppins, sans-serif" }}>
          <Box
            // p={3}
            // sx={{
            //   width: "100%",
            //   maxWidth: "1300px",
            //   backgroundColor: theme.palette.background.paper,
            //   borderRadius: 3,
            //   boxShadow: theme.shadows[3],
            // }}
            // component={Paper}
          >
            {/* <Typography
              variant="h6"
              gutterBottom
              align="center"
              sx={{ color: theme.palette.primary.main, fontWeight: 600 }}
            >
              Library Reports (Issued / Returned / Overdue)
            </Typography> */}

            {/* 🔎 Search, Dropdown & Filters */}
            <Box
              mt={2}
              display="flex"
              flexWrap="wrap"
              gap={2}
              justifyContent="flex-start"
              sx={{
                flexDirection: { xs: "column", sm: "column", md: "row" }, // ✅ Stack on mobile & tab
              }}
            >
              {/* Search */}
              <TextField
                size="small"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
                sx={{ ...textFieldStyles }}
              />

              {/* Status Dropdown */}
              <Select
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                displayEmpty
                // sx={selectStyles}
                 sx={{
      ...selectStyles,
     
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
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="issued">Issued</MenuItem>
                <MenuItem value="returned">Returned</MenuItem>
                <MenuItem value="overdue">Overdue</MenuItem>
              </Select>

              {/* Date Filters */}
              <Box
                display="flex"
                gap={1}
                alignItems="center"
                sx={{
                  flexDirection: { xs: "column", sm: "column", md: "row" }, // ✅ Stack on mobile
                  width: { xs: "100%", sm: "100%", md: "50%" },
                }}
              >
                <TextField


                  size="small"
                  type="date"
                  label="From"
                  InputLabelProps={{ shrink: true }}
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  sx={{...textFieldStyles,width:{xs:"100%",md:"100%"}}}
                />
                <TextField
                  size="small"
                  type="date"
                  label="To"
                  InputLabelProps={{ shrink: true }}
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                 sx={{...textFieldStyles,width:{xs:"100%",md:"100%"}}}
                />
                {/* <Button variant="contained" size="small" sx={buttonStyles}>
                  Filter
                </Button> */}
              </Box>
            </Box>

            {/* 📋 Table */}
             <TableContainer 
                              component={Paper}
                                         elevation={3}
                                         
                                         sx={{ borderRadius: 3, overflowX: "auto", width: "100%" ,my:2}}>
                              <Table sx={{
                                                                  minWidth: 900,
                                                                  "& thead th": {
                                                                backgroundColor: isDark ? "#2c2f3e" : "#B197FC",       
                                                             fontWeight: "bold",
                                                                    padding: "6px 10px",
                                                                  },
                                                                  "& tbody td": {
                                                                    padding: "10px 10px",
                                                                    backgroundColor: isDark ? "#1d1d20ff" : "",
                                                                    fontSize: "0.85rem",
                                                                  },
                                                                }}>
                <TableHead>
                  <TableRow>
                    {/* <TableCell><b>SI. No</b></TableCell> */}
                    <TableCell><b>User ID</b></TableCell>
                    <TableCell><b>User Type</b></TableCell>
                    <TableCell><b>Book ID</b></TableCell>
                    <TableCell><b>Issue Date</b></TableCell>
                    <TableCell><b>Due Date</b></TableCell>
                    <TableCell><b>Return Date</b></TableCell>
                    <TableCell><b>Fine</b></TableCell>
                    <TableCell><b>Status</b></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {displayedBooks.length > 0 ? (
                    displayedBooks.map((row, i) => (
                      <TableRow key={i}>
                        {/* <TableCell>{i + 1}</TableCell>   👈 Serial number */}
                        <TableCell>{row.user_id}</TableCell>
                        <TableCell>{row.user_type}</TableCell>
                        <TableCell>{row.book_Id}</TableCell>
                        <TableCell>{row.issue_date}</TableCell>
                        <TableCell>{row.due_date}</TableCell>
                        <TableCell>{row.return_date || "-"}</TableCell>
                        <TableCell>{ `₹${row.fine}`}</TableCell>
                        <TableCell>{row.status}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        No records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* ⏩ Pagination */}
           <Box
            display="flex"
            alignItems="center"
            justifyContent="flex-end"
            p={1.5}
            sx={{ borderTop: "1px solid #ccc" }}
          >              <Typography variant="body2" mr={1}>
                Rows per page:
              </Typography>
              <Select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                size="small"
                variant="outlined"
                sx={{ minWidth: 70, mr: 2 }}
              
              >
                <MenuItem value={5}>5</MenuItem>
                <MenuItem value={10}>10</MenuItem>
                <MenuItem value={25}>25</MenuItem>
              </Select>
              
              <Typography variant="body2" mr={2}>
                {filteredBooks.length === 0
                  ? "0"
                  : `${page * rowsPerPage + 1} - ${Math.min(
                      (page + 1) * rowsPerPage,
                      filteredBooks.length
                    )}`}{" "}
                of {filteredBooks.length}
              </Typography>
              <IconButton onClick={() => setPage(Math.max(page - 1, 0))} disabled={page === 0}>
                <ChevronLeft />
              </IconButton>
              <IconButton
                onClick={() =>
                  setPage(
                    Math.min(page + 1, Math.ceil(filteredBooks.length / rowsPerPage) - 1)
                  )
                }
                disabled={page >= Math.ceil(filteredBooks.length / rowsPerPage) - 1}
              >
                <ChevronRight />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </div>
    </ThemeProvider>
  );
}