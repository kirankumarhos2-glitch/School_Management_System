import React, { useState, useEffect } from "react";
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
  Select,
  MenuItem,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,useTheme
} from "@mui/material";
import { ChevronLeft, ChevronRight, Search } from "@mui/icons-material";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

function ViewIssue() {
  
    const theme = useTheme();
    const darkMode = theme.palette.mode === "dark";
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [editIndex, setEditIndex] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [formData, setFormData] = useState({
    user_id: "",
    user_type: "",
    phone:"",
    book_Id: "",
    issue_date: "",
    due_date: "",
  });

  const [deleteIndex, setDeleteIndex] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);

  // ✅ Fetch from backend
  // useEffect(() => {
  //   const fetchIssuedBooks = async () => {
  //     try {
  //       const response = await API.get("/issued-books");
  //       setIssuedBooks(response.data);
  //     } catch (error) {
  //       console.error("Error fetching issued books:", error);
  //     }
  //   };
  //   fetchIssuedBooks();
  // }, []);
//   useEffect(() => {
//   const fetchIssuedBooks = async () => {
//     try {
//       const response = await API.get("/issued-books");

//       // ✅ Correct extraction
//       if (Array.isArray(response.data.data)) {
//         setIssuedBooks(response.data.data);
//       } else {
//         setIssuedBooks([]); // fallback if no data
//       }
//     } catch (error) {
//       console.error("Error fetching issued books:", error);
//     }
//   };
//   fetchIssuedBooks();
// }, []);

useEffect(() => {
  const fetchIssuedBooks = async () => {
    try {
      const response = await API.get("/issued-books");

      if (Array.isArray(response.data.data)) {
        setIssuedBooks(response.data.data);
      } else {
        setIssuedBooks([]);
      }
    } catch (error) {
      console.error("Error fetching issued books:", error);
      setIssuedBooks([]);
    }
  };

  fetchIssuedBooks();
}, []);




  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredBooks = issuedBooks
    .filter((b) => b.status !== "returned")
    .filter(
      (b) =>
        b.user_id?.toLowerCase()?.includes(search.toLowerCase()) ||
        b.user_type?.toLowerCase()?.includes(search.toLowerCase()) ||
        (b.book_Id && b.book_Id.toString().includes(search))
    );

  const displayedBooks = filteredBooks.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

const handleEdit = (index) => {
  setEditIndex(index);
  setFormData(issuedBooks[index]);  // Load selected book data into form
  setOpenEdit(true);
};
  // ---------- Edit ----------
// const handleSaveEdit = async () => {
//   try {
//     if (editIndex === null) throw new Error("No row selected");

//     // ✅ get the selected row using editIndex
//     const row = issuedBooks[editIndex];
//     const issueId = row.id; // parent issue record id

//     const payload = {
//       book_Id: formData.book_Id,
//       issue_date: formData.issue_date,
//       due_date: formData.due_date,
//       return_date: formData.return_date,
//       fine: formData.fine,
//       status: formData.status,
//     };

//     // call backend
//     await API.put(`/edit-issued-book/${issueId}`, payload);

//     // ✅ Refresh data from backend to sync state
//     const response = await API.get("/issued-books");
//     setIssuedBooks(Array.isArray(response.data.data) ? response.data.data : []);

//     setOpenEdit(false);
//     setEditIndex(null);

//     setSnackbar({
//       open: true,
//       message: "Record updated successfully.",
//       severity: "success",
//     });
//   } catch (error) {
//     console.error("Error updating book:", error);
//     setSnackbar({
//       open: true,
//       message: error.response?.data?.message || "Failed to update record. Please try again.",
//       severity: "error",
//     });
//   }
// };

const handleSaveEdit = async () => {
  try {
    if (editIndex === null) throw new Error("No row selected");

    const row = issuedBooks[editIndex];
    const issueId = row.issueId; // <- critical fix

    const payload = {
      book_Id: formData.book_Id,
      issue_date: formData.issue_date,
      due_date: formData.due_date,
    };

    // Call backend
    await API.put(`/edit-issued-book/${issueId}`, payload);

    // Close dialog
    setOpenEdit(false);
    setEditIndex(null);

    setSnackbar({
      open: true,
      message: "Record updated successfully.",
      severity: "success",
    });

    // Refetch and flatten
    const res = await API.get("/issued-books");
    const flattened = res.data.data.flatMap(issue =>
      issue.issued_books.map(book => ({
        ...book,
        user_id: issue.user_id,
        user_type: issue.user_type,
        issueId: issue.id,
      }))
    );
    setIssuedBooks(flattened);
  } catch (error) {
    console.error("Error updating book:", error);
    setSnackbar({
      open: true,
      message: error.response?.data?.message || "Failed to update record",
      severity: "error",
    });
  }
};



  // ---------- Delete ----------
  const handleDelete = (index) => {
    setDeleteIndex(index);
    setOpenDelete(true);
  };

  const confirmDelete = async () => {
  try {
    const bookToDelete = issuedBooks[deleteIndex];
const response = await API.delete(`/delete-issued-book/${bookToDelete.id}`);

setSnackbar({
  open: true,
  message: response.data.message || "Record deleted successfully.",
  severity: "success",
});


    // ✅ Update frontend state
    const updated = [...issuedBooks];
    updated.splice(deleteIndex, 1);
    setIssuedBooks(updated);

    setOpenDelete(false);
    setDeleteIndex(null);

    // ✅ Show success alert from backend
    // alert(response.data.message || "Record deleted successfully.");
      setSnackbar({
        open: true,
        message:  "Record deleted successfully.",
        severity: "success",
      });
  } catch (error) {
    console.error("Error deleting book:", error);
    // alert("Failed to delete record. Please try again.");
      setSnackbar({
        open: true,
        message: "Failed to delete record. Please try again.",
        severity: "error",
      });
  }
};


  return (
    <div className="page">
    <Box sx={{ 
      p: 2, 
       minHeight: "100vh", fontFamily: "Poppins, sans-serif" }}>
        <Box
          // p={3}
          // sx={{ width: "100%", maxWidth: "1300px" }}
          // component={Paper}
          // elevation={3}
        >
          {/* 🔍 Search */}
          <Box mb={2}>
            {/* <TextField
              fullWidth
              size="small"
              variant="outlined"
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
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  backgroundColor: "#f0eeeeff",
                  "& fieldset": { border: "none" },
                },
              }}
            /> */}
              <TextField
                         fullWidth
              size="small"
              variant="outlined"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
                                    InputProps={{
                                      startAdornment: <Search sx={{ mr: 1, color: "#7b1fa2" }} />,
                                    }}
                                    sx={{
                                      mb: 2,
                                     
                                      "& .MuiOutlinedInput-root": {
                                        borderRadius: "30px",
                                        height: 40,
                                        backgroundColor: darkMode
                                          ? theme.palette.background.default
                                          : "#fff",
                                        "& fieldset": {
                                          borderColor: "#ccc",
                                        },
                                        "&:hover fieldset": {
                                          borderColor: "#7b1fa2",
                                        },
                                        "&.Mui-focused fieldset": {
                                          borderColor: "#7b1fa2",
                                        },
                                      },
                                    }}
                                    InputLabelProps={{
                                      sx: {
                                        fontFamily: "Poppins, sans-serif",
                                        top: "-13%",
                                        "&.Mui-focused": { color: "#7b1fa2" },
                                      },
                                    }}
                                  />
          </Box>

          {/* 📋 Table */}
          <TableContainer 
                  component={Paper}
                             elevation={3}
                             sx={{ borderRadius: 3, overflowX: "auto", width: "100%" }}>
                   <Table sx={{
                         minWidth: 900,
                         "& thead th": {
                           backgroundColor: darkMode ? "#2c2f3e" : "#f0e7e3ff",
                           fontWeight: "bold",
                           padding: "6px 10px",
                         },
                         "& tbody td": {
                           padding: "10px 10px",
                           backgroundColor: darkMode ? "#1d1d20ff" : "",
                           fontSize: "0.85rem",
                         },
                       }}>
              <TableHead>
                <TableRow>
                  <TableCell><b>User ID</b></TableCell>
                  <TableCell><b>User Type</b></TableCell>
                   <TableCell><b>Phone</b></TableCell>
                  <TableCell><b>Book ID</b></TableCell>
                  <TableCell><b>Issue Date</b></TableCell>
                  <TableCell><b>Due Date</b></TableCell>
                  {/* <TableCell><b>Actions</b></TableCell> */}
                </TableRow>
              </TableHead>
              <TableBody>
                {displayedBooks.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell>{row.user_id}</TableCell>
                    <TableCell>{row.user_type}</TableCell>
                    <TableCell>{row.phone}</TableCell>
                    <TableCell>{row.book_Id}</TableCell>
                    <TableCell>{row.issue_date}</TableCell>
                    <TableCell>{row.due_date}</TableCell>
                    {/* <TableCell>
                      <Button
                        variant="contained"
                        size="small"
                        sx={{
                          backgroundColor: "#8b5cf6",
                          textTransform: "none",
                          mr: 1,
                          "&:hover": { backgroundColor: "#7c3aed" },
                        }}
                        onClick={() => handleEdit(i + page * rowsPerPage)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        sx={{
                          backgroundColor: "#ef4444",
                          textTransform: "none",
                          "&:hover": { backgroundColor: "#dc2626" },
                        }}
                        onClick={() => handleDelete(i + page * rowsPerPage)}
                      >
                        Delete
                      </Button>
                    </TableCell> */}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* 📌 Pagination */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="flex-end"
            p={1.5}
            sx={{ borderTop: "1px solid #ccc" }}
          >
            <Typography variant="body2" mr={1}>
              Rows per page:
            </Typography>
            <Select
              value={rowsPerPage}
              onChange={handleRowsPerPageChange}
              size="small"
              variant="outlined"
              sx={{ minWidth: 70, mr: 2 }}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
            </Select>
            <Typography variant="body2" mr={2}>
              {page * rowsPerPage + 1} -{" "}
              {Math.min((page + 1) * rowsPerPage, filteredBooks.length)} of{" "}
              {filteredBooks.length}
            </Typography>
            <IconButton
              onClick={() => setPage(Math.max(page - 1, 0))}
              disabled={page === 0}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              onClick={() =>
                setPage(
                  Math.min(
                    page + 1,
                    Math.ceil(filteredBooks.length / rowsPerPage) - 1
                  )
                )
              }
              disabled={page >= Math.ceil(filteredBooks.length / rowsPerPage) - 1}
            >
              <ChevronRight />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* ✏️ Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth PaperProps={{
        sx: { borderRadius: "20px" },
      }}>
        <DialogTitle>Edit Issued Book</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="User ID"
            fullWidth
            value={formData.user_id}
            InputProps={{ readOnly: true }}
          />
          <TextField
            margin="dense"
            label="User Type"
            fullWidth
            value={formData.user_type}
            InputProps={{ readOnly: true }}
          />
          <TextField
            margin="dense"
            label="Book ID"
            fullWidth
            value={formData.book_Id}
            onChange={(e) =>
              setFormData({ ...formData, book_Id: e.target.value })
            }
          />
          <TextField
            margin="dense"
            label="Issue Date"
            type="date"
            fullWidth
            value={formData.issue_date}
            onChange={(e) =>
              setFormData({ ...formData, issue_date: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            margin="dense"
            label="Due Date"
            type="date"
            fullWidth
            value={formData.due_date}
            onChange={(e) =>
              setFormData({ ...formData, due_date: e.target.value })
            }
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button
            onClick={handleSaveEdit}
            sx={{ backgroundColor: "#8b5cf6", color: "#fff" }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* 🗑 Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)} PaperProps={{
        sx: { borderRadius: "20px" },
      }}>
        <DialogTitle>Are you sure you want to delete this record?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button
            onClick={confirmDelete}
            sx={{ backgroundColor: "#ef4444", color: "#fff" }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
         anchorOrigin={{ vertical: "top", horizontal: "right" }}
          sx={{ mt: 20 }}
      >
        <MuiAlert
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </div>
  );
}

export default ViewIssue;
