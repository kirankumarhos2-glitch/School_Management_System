import React, { useState, useEffect } from "react";
import axios from "axios";
import API from "../api";
import {
  Box, Typography, Paper, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Select, MenuItem, IconButton,
  InputAdornment, Button, Dialog, DialogTitle, DialogContent, DialogActions, useTheme
} from "@mui/material";
import { ChevronLeft, ChevronRight, Search } from "@mui/icons-material";

export default function TotalBooks() {

  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [books, setBooks] = useState([]);

  // For Edit Dialog
  const [editBook, setEditBook] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);

  // For Delete Dialog
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteBookId, setDeleteBookId] = useState(null);

  // Fetch books from API + LocalStorage
 const fetchBooks = async () => {
    try {
      const res = await API.get("/get-books");
      setBooks(res.data.data || []);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const filteredBooks = books.filter(
    (b) =>
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      (b.category && b.category.toLowerCase().includes(search.toLowerCase())) ||
      (b.book_Id && b.book_Id.toString().includes(search))
  );

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Edit Book
  const handleEdit = (book) => {
    setEditBook({ ...book });
    setOpenEdit(true);
  };

  const handleEditSave = async () => { 
    try {
      await API.put(`/edit-book/${editBook.id},`, editBook);
      setOpenEdit(false);
      fetchBooks(); // refresh list
    } catch (err) {
      console.error("Error updating book:", err);
    }
  };
  // Delete Book - open confirmation dialog
  const handleDelete = (bookId) => {
    setDeleteBookId(bookId);
    setOpenDelete(true);
  };

  // Confirm Delete
  const confirmDelete = async () => {
    try {
      await API.delete(`/delete-book/${deleteBookId})`);
      setOpenDelete(false);
      setDeleteBookId(null);
      fetchBooks(); // refresh list
    } catch (err) {
      console.error("Error deleting book:", err);
    }
  };

  const fieldStyles = {
    fontFamily: "'Poppins', sans-serif",
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px',
      '& fieldset': {
        borderColor: darkMode ? '#a4a3a5ff' : '#7b1fa2',
      },
      '&:hover fieldset': {
        borderColor: darkMode ? '#c19fff' : '#9c27b0',
      },
      '&.Mui-focused fieldset': {
        borderColor: darkMode ? '#b265f3' : '#b265f3',
        borderWidth: '2px',
      },
      backgroundColor: darkMode ? '#1c1c1e' : '#fff',
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiInputBase-input': {
      color: darkMode ? '#fff' : '#000',
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiInputLabel-root': {
      color: darkMode ? '#ccc' : '#555',
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: darkMode ? '#e0b3ff' : '#7b1fa2',
      fontFamily: "'Poppins', sans-serif",
    },
  };

  return (
    <Box sx={{ 
      p: 2, 
       minHeight: "100vh", fontFamily: "Poppins, sans-serif" }}>
    
        <Box mb={2}>
    
           <TextField
                       fullWidth
            size="small"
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
             backgroundColor: darkMode ? "#2c2f3e" : "#B197FC",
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
                <TableCell><b>Book ID</b></TableCell>
                <TableCell><b>Title</b></TableCell>
                <TableCell><b>Author</b></TableCell>
                <TableCell><b>Category</b></TableCell>
                <TableCell><b>Available Copies</b></TableCell>
                <TableCell><b>Total Copies</b></TableCell>
                <TableCell><b>Actions</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBooks.length > 0 ? (
                filteredBooks
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((book, index) => (
                    <TableRow key={index}>
                      <TableCell>{book.book_Id}</TableCell>
                      <TableCell>{book.title}</TableCell>
                      <TableCell>{book.author}</TableCell>
                      <TableCell>{book.category}</TableCell>
                      {/* <TableCell>{book.available_copies || book.total_copies}</TableCell> */}
                      <TableCell>{book.available_copies ?? book.total_copies}</TableCell>
                      <TableCell>{book.total_copies}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          size="small"
                          sx={{
                           bgcolor: "#162c99",
                            textTransform: "none",
                            mr: 1,
                            "&:hover": { backgroundColor: "#7c3aed" },
                          }}
                          onClick={() => handleEdit(book)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          sx={{
                            backgroundColor: "#ef4444",
                            textTransform: "none",
                            "&:hover": { backgroundColor: "#cc0a0aff" },
                          }}
                          onClick={() => handleDelete(book.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">No books found!</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* ⏩ Pagination */}
        <Box display="flex" alignItems="center" justifyContent="flex-end" p={1.5}>
          <Typography variant="body2" mr={1}>Rows per page:</Typography>
          <Select value={rowsPerPage} onChange={handleRowsPerPageChange} size="small" sx={{ minWidth: 70, mr: 2 }}>
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
          </Select>
          <Typography variant="body2" mr={2}>
            {page * rowsPerPage + 1} - {Math.min((page + 1) * rowsPerPage, filteredBooks.length)} of {filteredBooks.length}
          </Typography>
          <IconButton onClick={() => setPage(Math.max(page - 1, 0))} disabled={page === 0}>
            <ChevronLeft />
          </IconButton>
          <IconButton
            onClick={() =>
              setPage(Math.min(page + 1, Math.ceil(filteredBooks.length / rowsPerPage) - 1))
            }
            disabled={page >= Math.ceil(filteredBooks.length / rowsPerPage) - 1}
          >
            <ChevronRight />
          </IconButton>
        </Box>
      {/* </Paper> */}

      {/* ✏ Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth PaperProps={{
        sx: { borderRadius: "20px" },
      }}>
        <DialogTitle>Edit Book</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Title"
            fullWidth
            value={editBook?.title || ""}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
            onChange={(e) => setEditBook({ ...editBook, title: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Author"
            fullWidth
            value={editBook?.author || ""}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
            onChange={(e) => setEditBook({ ...editBook, author: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Category"
            fullWidth
            value={editBook?.category || ""}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
            onChange={(e) => setEditBook({ ...editBook, category: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Total Copies"
            fullWidth
            type="number"
            value={editBook?.total_copies || ""}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
            onChange={(e) => setEditBook({ ...editBook, total_copies: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)} sx={{ borderRadius: "25px", textTransform: "none" }}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained" sx={{
            backgroundColor: "#8b5cf6", borderRadius: "25px", textTransform: "none",
          }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* ❌ Delete Confirmation Dialog */}
      <Dialog
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        PaperProps={{ sx: { borderRadius: "25px" } }}
      >
        <DialogTitle>Are you sure you want to delete this record?</DialogTitle>
        <DialogActions>
          <Button
            onClick={() => setOpenDelete(false)}
            sx={{ borderRadius: "25px", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            sx={{
              backgroundColor: "#ef4444",
              color: "#fff",
              borderRadius: "25px",
              textTransform: "none",
              "&:hover": { backgroundColor: "#dc2626" },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}





