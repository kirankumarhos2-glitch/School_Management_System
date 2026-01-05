import React, { useState, useEffect } from "react";
import RefreshIcon from "@mui/icons-material/Refresh";

import {
  Box,
  Typography,
  Button,
  Snackbar,
  Alert,
  TextField,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  useTheme, IconButton, Tooltip,
  TableContainer
} from "@mui/material";
import API from "../api";

const PettyCash = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    date: new Date().toISOString().split("T")[0], // default today
  });

  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [balance, setBalance] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";



  const fetchRecords = async () => {
    try {
      const res = await API.get("pettycash-list");

      if (res.data) {
        setRecords(res.data.records || []);
        setBalance(res.data.balance || 0);
      }
    } catch (error) {
      console.error("Error fetching petty cash records:", error);
    }
  };


 useEffect(() => {
    fetchRecords();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "amount") {
      if (value === "" || /^\d{0,10}(\.\d{0,2})?$/.test(value)) {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.description || !formData.amount || !formData.date) {
      return setSnackbar({
        open: true,
        message: "Please fill all fields.",
        severity: "warning",
      });
    }

    try {
      const payload = {
        description: formData.description,
        amount: Number(formData.amount),
        date: formData.date,
      };

      let res;
      if (editingId) {
        res = await API.put(`/pettycash-update/${editingId}`, payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Petty cash updated successfully!",
          severity: "success",
        });
      } else {
        res = await API.post("/pettycash-store", payload);
        setSnackbar({
          open: true,
          message: res.data?.message || "Petty cash added successfully!",
          severity: "success",
        });
      }

      setFormData({ description: "", amount: "", date: new Date().toISOString().split("T")[0] });
      setEditingId(null);
      fetchRecords();
    } catch (error) {
      console.error("Error saving petty cash:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Something went wrong while saving.",
        severity: "error",
      });
    }
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({
      description: row.description,
      amount: row.amount.toString(),
      date: row.date || new Date().toISOString().split("T")[0],
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      const res = await API.delete(`pettycash-delete/${id}`);
      setSnackbar({
        open: true,
        message: res.data?.message || "Petty cash record deleted successfully!",
        severity: "success",
      });
      fetchRecords();
    } catch (error) {
      console.error("Error deleting petty cash record:", error);
      setSnackbar({
        open: true,
        message:
          error.response?.data?.message || "Failed to delete record.",
        severity: "error",
      });
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? "#000" : "#f0f2f5",
        p: 2,
      }}
    >
      {/* ---------- Form Section ---------- */}
      <Box
        sx={{
          width: { xs: "100%", sm: 300, md: 450 },
          border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
          borderRadius: 3,
          overflow: "hidden",
          backgroundColor: isDark
            ? theme.palette.background.paper
            : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
          mb: 4,
        }}
      >
        <Box sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}>
          <Typography
            variant="h6"
            sx={{
              color: "#fff",
              fontWeight: 600,
              fontSize: "1.1rem",
              letterSpacing: "0.5px",
            }}
          >
            {editingId ? "Edit Petty Cash" : "Add Petty Cash"}
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <TextField
            name="description"
            label="Description"
            fullWidth
            variant="outlined"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter description"
            InputProps={{ style: { fontFamily: "Poppins, sans-serif", height: 42 } }}
            InputLabelProps={{
              sx: {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                borderColor: defaultBorderColor,
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
              "& .MuiInputBase-input": { py: 0.5 },
            }}
          />

          <TextField
            name="amount"
            label="Amount"
            fullWidth
            variant="outlined"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Enter amount"
            InputProps={{ style: { fontFamily: "Poppins, sans-serif", height: 42 } }}
            InputLabelProps={{
              sx: {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
            }}
          />

          <TextField
            name="date"
            label="Date"
            type="date"
            fullWidth
            variant="outlined"
            value={formData.date}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            InputProps={{ style: { fontFamily: "Poppins, sans-serif", height: 42 } }}
            sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: "30px" } }}
          />

          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={() => setFormData({ description: "", amount: "", date: new Date().toISOString().split("T")[0] })}
              sx={{
                backgroundColor: "#FF8C42",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
                "&:hover": { backgroundColor: "#e67e22" },
              }}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                background: isDark
                  ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
                  : "#6d70f9",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
              }}
            >
              {editingId ? "Update" : "Add"}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ---------- Table Section ---------- */}
      {/* <Paper
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: isDark ? "#121212" : "#ffffff",
        }}
      > */}
      <TableContainer
        component={Paper}
        elevation={3}
        sx={{
          borderRadius: 3,
          overflowX: "auto",
          width: { xs: "100%", sm: 300, md: 800 },
          mx: "auto",
        }}
      >
        <Tooltip title="Reload all" sx={{ float: "right" }}>
          <IconButton onClick={fetchRecords} size="small">
            <RefreshIcon />
          </IconButton>
        </Tooltip>

        <Typography
          variant="h6"
          sx={{ mb: 2, textAlign: "center", fontWeight: 600, color: isDark ? "#fff" : "#333" }}

        >
          Petty Cash Records
        </Typography>

         <Table sx={{
                      width: { xs: "100%", sm: 260, md: 750 },
                       mx:"auto",
                       my:2,
                       justifyContent:"center",
                       "& thead th": {
                       backgroundColor: isDark ? "#2c2f3e" : "#B197FC",
                         fontWeight: "bold",
                         padding: "6px 3px",
                       },
                       "& tbody td": {
                         padding: "6px 3px",
                         backgroundColor: isDark ? "#1d1d20ff" : "",
                         fontSize: "0.85rem",
                       },
                     }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>#</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Description</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Amount</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.length > 0 ? (
              <>
                {records.map((row, index) => (
                  <TableRow key={row.id || index}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.description}</TableCell>
                    <TableCell>{row.amount}</TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        sx={{
                          mr: 1,
                          bgcolor: "#162c99",
                          color: "#fff",
                          "&:hover": { bgcolor: "#162c99" },
                        }}
                        onClick={() => handleEdit(row)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="small"
                        sx={{
                          color: "#fff",
                          bgcolor: "#ef4444",
                          "&:hover": { bgcolor: "#dc2626" },
                        }}
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {/* ✅ Totals Section */}
                <TableRow
                  sx={{
                    backgroundColor: "#ede9fe",
                    borderTop: "2px solid #a855f7",
                  }}
                >
                  <TableCell colSpan={4} />
                  <TableCell
                    sx={{
                      fontWeight: 700,
                      fontSize: "1rem",
                      color: "#6b21a8",
                      textAlign: "right",
                      pr: 3,
                      py: 1,
                      letterSpacing: "0.3px",
                    }}
                  >
                    Grand Total (Petty Cash): ₹{" "}
                    {records
                      .reduce((sum, row) => sum + parseFloat(row.amount || 0), 0)
                      .toFixed(2)}
                  </TableCell>
                </TableRow>

                <TableRow
                  sx={{
                    backgroundColor: "#f5f3ff",
                    borderTop: "2px solid #c084fc",
                  }}
                >
                  <TableCell colSpan={4} />
                  <TableCell
                    sx={{
                      fontWeight: 700,
                      fontSize: "1rem",
                      color: "#7e22ce",
                      textAlign: "right",
                      pr: 3,
                      py: 1,
                      letterSpacing: "0.3px",
                    }}
                  >
                    Total Expenses: ₹ {parseFloat(balance < 0 ? 0 : (records.reduce((sum, row) => sum + parseFloat(row.amount || 0), 0) - balance)).toFixed(2)}
                  </TableCell>
                </TableRow>

                <TableRow
                  sx={{
                    backgroundColor: "#f3e8ff",
                    borderTop: "2px solid #a855f7",
                  }}
                >
                  <TableCell colSpan={4} />
                  <TableCell
                    sx={{
                      fontWeight: 700,
                      fontSize: "1.1rem",
                      color: "#4c1d95",
                      textAlign: "right",
                      pr: 3,
                      py: 1.5,
                      letterSpacing: "0.5px",
                    }}
                  >
                    Remaining Balance: ₹ {parseFloat(balance).toFixed(2)}
                  </TableCell>
                </TableRow>

                {/* ✅ Print Button Row
                                  <TableRow>
                                      <TableCell colSpan={5} align="right">
                                          <Button
                                              variant="contained"
                                              onClick={() => window.print()}
                                              sx={{
                                                  mt: 1,
                                                  mr: 2,
                                                  backgroundColor: "#7b1fa2",
                                                  color: "#fff",
                                                  textTransform: "none",
                                                  borderRadius: "25px",
                                                  px: 3,
                                                  py: 0.8,
                                                  fontWeight: 600,
                                                  "&:hover": { backgroundColor: "#6a1b9a" },
                                              }}
                                          >
                                              🖨️ Print
                                          </Button>
                                      </TableCell>
                                  </TableRow> */}

              </>
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No petty cash records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>

        </Table>
      </TableContainer>
      {/* </Paper> */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PettyCash;
