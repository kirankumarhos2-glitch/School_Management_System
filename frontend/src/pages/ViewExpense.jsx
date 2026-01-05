import React, { useState, useEffect } from "react";
import API from "../api";
import {  
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Pagination,
  Snackbar,
  Alert,
  Dialog,
  DialogActions,
  DialogTitle,
  useTheme,
  Select,
  FormControl
} from "@mui/material";
import { Search } from "@mui/icons-material";
// import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Document, Packer, Paragraph, Table as DocxTable, TableCell as DocxCell } from "docx";
import { TextRun } from "docx";

export default function ViewExpense() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [expenses, setExpenses] = useState([]);

  // Filters
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [search, setSearch] = useState("");

  // Pagination
  const [rowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  // Editing state
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    id: "",
    date: "",
    expense_type: "",
    payment_mode: "",
    amount: "",
    description: "",
  });

  // Snackbar & Dialog
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  // ✅ Fetch expenses from backend
  const fetchExpenses = async () => {
    try {
      const res = await API.get("/expenses-list");
      setExpenses(res.data);
      localStorage.setItem("expenses", JSON.stringify(res.data));
    } catch (error) {
      console.error("Backend fetch failed, using localStorage:", error);
      const stored = JSON.parse(localStorage.getItem("expenses")) || [];
      setExpenses(stored);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // ✅ Delete handlers
  const confirmDelete = (id) => {
    setDeleteDialog({ open: true, id });
  };

  const handleDelete = async () => {
    try {
      await API.delete(
        `/expenses-delete/${deleteDialog.id}`
      );
      const updated = expenses.filter((exp) => exp.id !== deleteDialog.id);
      setExpenses(updated);
      localStorage.setItem("expenses", JSON.stringify(updated));
      setSnackbar({
        open: true,
        message: "Expense deleted successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Delete failed:", error);
      setSnackbar({
        open: true,
        message: "Failed to delete expense",
        severity: "error",
      });
    } finally {
      setDeleteDialog({ open: false, id: null });
    }
  };

  // ✅ Edit handlers
  const handleEdit = (exp) => {
    setEditing(true);
    setEditData({ ...exp });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await API.put(
        `/expenses-update/${editData.id}`,
        editData
      );

      const updated = expenses.map((exp) =>
        exp.id === editData.id ? editData : exp
      );
      setExpenses(updated);
      localStorage.setItem("expenses", JSON.stringify(updated));

      setSnackbar({
        open: true,
        message: "Expense updated successfully",
        severity: "success",
      });
      setEditing(false);
    } catch (error) {
      console.error("Update failed:", error);
      setSnackbar({
        open: true,
        message: "Failed to update expense",
        severity: "error",
      });
    }
  };

  // ✅ Filtering logic
  const filteredExpenses = expenses.filter((row) => {
    const matchesMode = paymentMode ? row.payment_mode === paymentMode : true;
    const matchesFrom = fromDate ? row.date >= fromDate : true;
    const matchesTo = toDate ? row.date <= toDate : true;
    const matchesSearch = search
      ? row.expense_type?.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchesMode && matchesFrom && matchesTo && matchesSearch;
  });

  const totalPages = Math.ceil(filteredExpenses.length / rowsPerPage);
  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Snackbar close
  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  // ✅ Export PDF (already have)
  // const handleExportPDF = () => {
  //   const doc = new jsPDF();
  //   const headers = [["SL No", "Date", "Expense Type", "Amount", "Payment Mode", "Description"]];
  //   const data = filteredExpenses.map((row, index) => [
  //     index + 1,
  //     row.date,
  //     row.expense_type,
  //     row.amount,
  //     row.payment_mode,
  //     row.description,
  //   ]);
  //   doc.text("Expense Report", 14, 15);
  //   autoTable(doc, { head: headers, body: data, startY: 20 });
  //   doc.save("expenses.pdf");
  // };
  const handleExportPDF = () => {
  const doc = new jsPDF();

  const headers = [
    ["SL No", "Date", "Expense Type", "Amount", "Payment Mode", "Description"]
  ];

  const data = filteredExpenses.map((row, index) => [
    index + 1,
    row.date,
    row.expense_type,
    row.amount,
    row.payment_mode,
    row.description,
  ]);

  // ➕ Add Grand Total row
  data.push([
    "", 
    "", 
    "Grand Total", 
    grandTotal.toFixed(2), 
    "", 
    ""
  ]);

  doc.text("Expense Report", 14, 15);
  autoTable(doc, { head: headers, body: data, startY: 20 });
  doc.save("expenses.pdf");
};


  // ✅ Export Excel
  // const handleExportExcel = () => {
  //   const worksheet = XLSX.utils.json_to_sheet(
  //     filteredExpenses.map((row, index) => ({
  //       "SL No": index + 1,
  //       Date: row.date,
  //       "Expense Type": row.expense_type,
  //       Amount: row.amount,
  //       "Payment Mode": row.payment_mode,
  //       Description: row.description,
  //     }))
  //   );
  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");
  //   XLSX.writeFile(workbook, "expenses.xlsx");
  // };
const handleExportExcel = () => {
  const rows = filteredExpenses.map((row, index) => ({
    "SL No": index + 1,
    Date: row.date,
    "Expense Type": row.expense_type,
    Amount: row.amount,
    "Payment Mode": row.payment_mode,
    Description: row.description,
  }));

  // ➕ Add Grand Total to Excel
  rows.push({
    "SL No": "",
    Date: "",
    "Expense Type": "Grand Total",
    Amount: grandTotal.toFixed(2),
    "Payment Mode": "",
    Description: "",
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

  XLSX.writeFile(workbook, "expenses.xlsx");
};


  // ✅ Export Doc
  // const handleExportDoc = () => {
  //   const doc = new Document({
  //     sections: [
  //       {
  //         properties: {},
  //         children: [
  //           new Paragraph({
  //             children: [
  //               new TextRun("Expense Report"),
  //               new TextRun("\n\n"),
  //               ...filteredExpenses.map(
  //                 (row, index) =>
  //                   new TextRun(
  //                     `${index + 1}. ${row.date} | ${row.expense_type} | ${row.amount} | ${row.payment_mode} | ${row.description}\n`
  //                   )
  //               ),
  //             ],
  //           }),
  //         ],
  //       },
  //     ],
  //   });

  //   Packer.toBlob(doc).then((blob) => {
  //     saveAs(blob, "expenses.docx");
  //   });
  // };

  // Input styling
  const inputStyle = {
    mb: 2,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
      "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
    },
    "& .MuiInputBase-input": {
      fontFamily: "Poppins, sans-serif",
      padding: "10px 14px",
    },
    "& .MuiInputLabel-root": {
      fontFamily: "Poppins, sans-serif",
      "&.Mui-focused": { color: "#7b1fa2" },
    },
  };

  const grandTotal = filteredExpenses.reduce(
  (sum, row) => sum + parseFloat(row.amount || 0),
  0
  );


  return (
    <Box
      className="page"
      sx={{
        fontFamily: "Arial, sans-serif",
        background: "white",
        minHeight: "100vh",
        padding: "20px",
        borderRadius: "20px",
      }}
    >


      {/* Edit Form */}
      {editing && (
        <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
          <Paper
            elevation={0}
            sx={{
              width: "70%",
              maxWidth: "600px",
              borderRadius: "16px",
              border: "1px solid #d6b6e9ff",
              backgroundColor: isDark
                ? theme.palette.background.paper
                : "#f9f9ff",
            }}
          >
            <Box sx={{ backgroundColor: "#a188f7", py: 1.5, textAlign: "center" }}>
              <Typography
                variant="h6"
                sx={{ color: "#fff", fontWeight: 600, fontSize: "1rem" }}
              >
                Edit Expenses
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleUpdate} sx={{ p: 3 }}>
              {/* Row 1 */}
              <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                <TextField
                  type="date"
                  label="Date"
                  value={editData.date}
                  onChange={(e) =>
                    setEditData((prev) => ({ ...prev, date: e.target.value }))
                  }
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  sx={{ flex: 1, ...inputStyle }}
                />
                <TextField
                  label="Expense Type"
                  value={editData.expense_type}
                  onChange={(e) =>
                    setEditData((prev) => ({
                      ...prev,
                      expense_type: e.target.value,
                    }))
                  }
                  fullWidth
                  sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
                  InputLabelProps={{
                    sx: {
                      fontFamily: "Poppins, sans-serif",
                      top: "-13%",
                      "&.Mui-focused": { color: "#7b1fa2" },
                    },
                  }}
                />
              </Box>

              {/* Row 2 */}
              <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                <TextField
                  select
                  label="Payment Mode"
                  value={editData.payment_mode}
                  onChange={(e) =>
                    setEditData((prev) => ({
                      ...prev,
                      payment_mode: e.target.value,
                    }))
                  }
                  fullWidth
                  sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
                  InputLabelProps={{
                    sx: {
                      fontFamily: "Poppins, sans-serif",
                      top: "-13%",
                      "&.Mui-focused": { color: "#7b1fa2" },
                    },
                  }}
                >
                  <MenuItem value="">Select Payment Mode</MenuItem>
                  <MenuItem value="Cash">Cash</MenuItem>
                  <MenuItem value="Card">Card</MenuItem>
                  <MenuItem value="UPI">UPI</MenuItem>
                  <MenuItem value="Net Banking">Net Banking</MenuItem>
                </TextField>
                <TextField
                  label="Amount"
                  type="number"
                  value={editData.amount}
                  onChange={(e) =>
                    setEditData((prev) => ({ ...prev, amount: e.target.value }))
                  }
                  fullWidth
                  sx={{ flex: 1, ...inputStyle }}
                />
              </Box>

              {/* Description */}
              <TextField
                label="Description"
                value={editData.description}
                onChange={(e) =>
                  setEditData((prev) => ({ ...prev, description: e.target.value }))
                }
                fullWidth
                multiline
                rows={3}
                sx={{ ...inputStyle }}
              />

              {/* Buttons */}
              <Box sx={{ display: "flex", justifyContent: "center", mt: 3, gap: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  sx={{
                    bgcolor: "#6366f1",
                    borderRadius: "25px",
                    px: 4,
                    "&:hover": { bgcolor: "#4f46e5" },
                  }}
                >
                  Update
                </Button>
                <Button
                  type="button"
                  variant="contained"
                  sx={{
                    bgcolor: "#ef4444",
                    borderRadius: "25px",
                    px: 4,
                    "&:hover": { bgcolor: "#dc2626" },
                  }}
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      )}

      {/* Filters + Table (only show if not editing) */}
      {!editing && (
        <>
          {/* Filters */}
          <Paper
            elevation={0}
            sx={{
              mb: 3,
              borderRadius: "12px",
              border: "1px solid #d4c4f3",
              backgroundColor: isDark
                ? theme.palette.background.paper
                : "#f9f9ff",
              p: 3,
            }}
          >
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2 }}>
              <TextField
                type="date"
                label="From"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                sx={{ flex: 1, ...inputStyle }}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                type="date"
                label="To"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                sx={{ flex: 1, ...inputStyle }}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                select
                label="Payment Mode"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
                InputLabelProps={{
                  sx: {
                    fontFamily: "Poppins, sans-serif",
                    top: "-13%",
                    "&.Mui-focused": { color: "#7b1fa2" },
                  },
                }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="Card">Card</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="Net Banking">Net Banking</MenuItem>
              </TextField>
            </Box>
          </Paper>

      
      
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            {/* Search bar */}
            <TextField
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: "#7b1fa2" }} />,
              }}
              sx={{
                mb: 2,
                width: "40%",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  height: 40,
                  backgroundColor: isDark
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


            {/* Export dropdown */}
            <FormControl
              sx={{
                width: "129px",
                borderRadius: "30px",
                backgroundColor: "#6d70f9",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "30px",
                  height: 40,
                },
              }}
            >
              <Select
                displayEmpty
                onChange={(e) => {
                  if (e.target.value === "pdf") handleExportPDF();
                  if (e.target.value === "excel") handleExportExcel();
                  // if (e.target.value === "doc") handleExportDoc();
                }}
                renderValue={() => "Export"}
                size="small"
                sx={{
                  color: "#fff",
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: "14px",
                  borderRadius: "30px",
                  textTransform: "none",
                  bgcolor: "#162c99",
                  px: 1.5,
                  "& .MuiSelect-icon": { color: "#fff" },
                  "& .MuiOutlinedInput-notchedOutline": { border: "none" },
                  lineHeight: 2.35,
                }}
              >
                <MenuItem value="pdf" sx={{ color: "#d32f2f", fontWeight: 500, "&:hover": { backgroundColor: "#fdecea" } }}>
                  Export PDF
                </MenuItem>
                <MenuItem value="excel" sx={{ color: "#2e7d32", fontWeight: 500, "&:hover": { backgroundColor: "#e8f5e9" } }}>
                  Export Excel
                </MenuItem>
                {/* <MenuItem value="doc" sx={{ color: "#1565c0", fontWeight: 500, "&:hover": { backgroundColor: "#e3f2fd" } }}>
                  Export Doc
                </MenuItem> */}
              </Select>
            </FormControl>
          </Box>


          {/* Table */}
          <TableContainer
            component={Paper}
            elevation={3}
            sx={{ borderRadius: 3, overflowX: "auto", width: "100%" }}
          >
                      <Table
                        sx={{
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
                        }}
                      >
              <TableHead>
                <TableRow>
                  {[
                    "SL No",
                    "Date",
                    "Expense Type",
                    "Amount",
                    "Payment Mode",
                    "Description",
                    "Actions",
                  ].map((head, i) => (
                    <TableCell key={i}>
                      <Typography
                        fontWeight={550}
                        color={isDark ? "white" : "black"}
                        fontSize={14}
                      >
                        {head}
                      </Typography>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedExpenses.map((row, index) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      {(currentPage - 1) * rowsPerPage + index + 1}
                    </TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{row.expense_type}</TableCell>
                    <TableCell>{row.amount}</TableCell>
                    <TableCell>{row.payment_mode}</TableCell>
                    <TableCell>{row.description}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{
                          mr: 1,
                          bgcolor: "#162c99",
                          color: "white",
                          "&:hover": { bgcolor: "#2563eb" },
                        }}
                        onClick={() => handleEdit(row)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{
                          bgcolor: "#ef4444",
                          color: "white",
                          "&:hover": { bgcolor: "#dc2626" },
                        }}
                        onClick={() => confirmDelete(row.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                <TableRow>
                  <TableCell colSpan={2}/>  Grand Total:
                  <TableCell sx={{ fontWeight: 700, fontSize: "1rem" }}>
                   ₹ {grandTotal.toFixed(2)}
                  </TableCell>
                  <TableCell colSpan={3}>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: "#4b5563",
                        textAlign: "right",
                        pr: 2,
                      }}
                    >
                    </Typography>
                  </TableCell>
                </TableRow>

              </TableBody>

            </Table>
          </TableContainer>

          {/* Pagination */}
          <Box m={1} display="flex" justifyContent="flex-end">
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={(e, page) => setCurrentPage(page)}
              variant="outlined"
              color="primary"
            />
          </Box>
        </>
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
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

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null })}
      >
        <DialogTitle>
          Are you sure you want to delete this expense?
        </DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
