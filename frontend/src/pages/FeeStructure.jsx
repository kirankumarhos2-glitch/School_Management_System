
// API
import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,Pagination
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { keyframes } from "@mui/system";
// import axios from "axios";

const FeeStructurePage = () => {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";

  const [feeData, setFeeData] = useState([]);
  const [classOptions, setClassOptions] = useState([]);
  const [form, setForm] = useState({
    class: "",
    Fees: {
      tuitionFee: "",
      examFee: "",
      libraryFee: "",
      transportFee: "",
    },
    totalClassFee: 0,
  });
  const [dynamicFields, setDynamicFields] = useState([]);
  const [editId, setEditId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [openDialog, setOpenDialog] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const [editingFieldIndex, setEditingFieldIndex] = useState(null);

  useEffect(() => {
    fetchFees();
    fetchClasses();
  }, []);

  const fetchFees = async () => {
    try {
      const res = await API.get(
        "/fees-structures-all"
      );
      setFeeData(res.data);
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to load fee data.");
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await API.get("/classes-list");
      const classes = res.data;
      const uniqueNames = [...new Set(classes.map((c) => c.name))];
      setClassOptions(uniqueNames);
      if (uniqueNames.length > 0 && !form.class) {
        setForm((prev) => ({ ...prev, class: uniqueNames[0] }));
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to load class list.");
    }
  };

  const saveFees = async (data, id = null) => {
    try {
      if (id) {
        await API.put(
          `/fees-structures-update/${id}`,
          data
        );
      } else {
        await API.post(
          "/fees-structures-store",
          data
        );
      }
      fetchFees();
    } catch (err) {
      console.error(err.response?.data || err);
      setErrorMessage("Failed to save fee structure.");
    }
  };

  const deleteFees = async (id) => {
    try {
      await API.delete(
        `/fees-structures-delete/${id}`
      );
      fetchFees();
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to delete fee structure.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = {
      ...form,
      Fees: { ...form.Fees, [name]: value },
    };
    const total = Object.values(updatedForm.Fees).reduce(
      (sum, val) => sum + Number(val || 0),
      0
    );
    setForm({ ...updatedForm, totalClassFee: total });
  };

  const handleAddOrUpdate = async () => {
    try {
      const payload = {
        class_name: form.class,
        fees: { ...form.Fees },
      };
      if (editId) {
        await saveFees(payload, editId);
      } else {
        const exists = feeData.some((item) => item.class_name === form.class);
        if (exists) {
          setErrorMessage(
            `Fee structure for class "${form.class}" already exists.`
          );
          return;
        }
        await saveFees(payload);
      }
      resetForm();
    } catch (err) {
      console.error(err);
      setErrorMessage("Error saving fee structure.");
    }
  };

  const handleEdit = (row) => {
    setForm({
      class: row.class_name,
      Fees: { ...row.fees },
      totalClassFee: row.total,
    });
    setDynamicFields(
      Object.keys(row.fees)
        .filter(
          (f) =>
            !["tuitionFee", "examFee", "libraryFee", "transportFee"].includes(f)
        )
        .map((f) => ({ label: f, name: f }))
    );
    setEditId(row.id);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this fee structure?")) return;
    deleteFees(id);
  };

  const handleCancel = () => resetForm();

  const resetForm = () => {
    setForm({
      class: classOptions[0] || "",
      Fees: {
        tuitionFee: "",
        examFee: "",
        libraryFee: "",
        transportFee: "",
      },
      totalClassFee: 0,
    });
    setDynamicFields([]);
    setEditId(null);
    setErrorMessage("");
  };

  const handleCloseSnackbar = () => setErrorMessage("");

  const handleDeleteField = (index) => {
    if (!dynamicFields[index]) return;
    const fieldName = dynamicFields[index].name;
    const updatedFields = dynamicFields.filter((_, i) => i !== index);
    const updatedForm = { ...form, Fees: { ...form.Fees } };
    delete updatedForm.Fees[fieldName];
    setDynamicFields(updatedFields);
    setForm(updatedForm);
  };

  const handleEditField = (index) => {
    if (!dynamicFields[index]) return;
    setNewFieldName(dynamicFields[index].label);
    setEditingFieldIndex(index);
    setOpenDialog(true);
  };

  const addDynamicField = () => {
    if (!newFieldName.trim()) return;
    const fieldName = newFieldName.replace(/\s+/g, "");
    if (editingFieldIndex !== null) {
      const updatedFields = [...dynamicFields];
      const oldName = updatedFields[editingFieldIndex].name;
      updatedFields[editingFieldIndex] = {
        label: newFieldName,
        name: fieldName,
      };
      const updatedForm = { ...form, Fees: { ...form.Fees } };
      updatedForm.Fees[fieldName] = updatedForm.Fees[oldName] || "";
      delete updatedForm.Fees[oldName];
      setDynamicFields(updatedFields);
      setForm(updatedForm);
      setEditingFieldIndex(null);
    } else {
      if (form.Fees[fieldName] !== undefined) {
        setErrorMessage("Field already exists");
        return;
      }
      setDynamicFields([
        ...dynamicFields,
        { label: newFieldName, name: fieldName },
      ]);
      setForm((prev) => ({
        ...prev,
        Fees: { ...prev.Fees, [fieldName]: "" },
      }));
    }
    setNewFieldName("");
    setOpenDialog(false);
  };

  const gradientButtonStyle = {
    backgroundColor: "#4B7BEC",
    color: "#fff",
    fontWeight: "bold",
    fontFamily: "'Poppins', sans-serif",
    "&:hover": { backgroundColor: "#3a69d1" },
  };

  const outlinedFieldStyle = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": { borderColor: darkMode ? "#555" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
      backgroundColor: darkMode ? "#1c1c1e" : "#fff",
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#7b1fa2" },
  };

  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  const allFeeFields = [
    ...new Set(feeData.flatMap((item) => Object.keys(item.fees || {}))),
  ];

    const [currentPage, setCurrentPage] = useState(1);
    
    
    const rowsPerPage = 10;
    const totalPages = Math.ceil(feeData.length / rowsPerPage);
    const paginatedStudents = feeData.slice(
      (currentPage - 1) * rowsPerPage,
      currentPage * rowsPerPage
    );

  return (
    <Box
      sx={{
        p: 1,
        fontFamily: "'Poppins', sans-serif",
        bgcolor: darkMode ? "rgba(13, 13, 13, 1)" : "",
        minHeight: "100vh",
      }}
    >
      <Paper
        sx={{
          p: 3,
          mb: 4,
          animation: ` ${fadeIn} 0.5s ease-in-out`,
          bgcolor: darkMode ? "rgba(0,0,0,1)" : "",
        }}
        elevation={3}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          {/* <Typography
            variant="h5"
            sx={{
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
              letterSpacing: 1.4,
              textAlign: { xs: "left" },
              mb: { xs: 3, md: 4 },
              background: darkMode ? "transparent" : "#6a3fb3",
              WebkitBackgroundClip: darkMode ? "unset" : "text",
              WebkitTextFillColor: darkMode ? "#fff" : "transparent",
              color: darkMode ? "#fff" : "inherit",
            }}
          >
            Create Fee Structure
          </Typography> */}
          <Button
            variant="contained"
            onClick={() => setOpenDialog(true)}
            sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
          >
            + Add New Fee Field
          </Button>
        </Box>

        <Grid container spacing={2}>
          {/* Class Dropdown */}
          <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
            <FormControl fullWidth size="small" sx={outlinedFieldStyle}>
              <InputLabel>Select Class</InputLabel>
              <Select
                name="class"
                value={form.class}
                label="Select Class"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, class: e.target.value }))
                }
              >
                {classOptions.map((name, idx) => (
                  <MenuItem key={idx} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Fixed fields */}
          {[
            { label: "Tuition Fee", name: "tuitionFee" },
            { label: "Exam Fee", name: "examFee" },
            { label: "Library Fee", name: "libraryFee" },
            { label: "Transport Fee", name: "transportFee" },
          ].map((field) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              width={{ xs: "100%", md: "32%" }}
              key={field.name}
            >
              <TextField
                label={field.label}
                name={field.name}
                value={form.Fees[field.name] || ""}
                onChange={handleChange}
                fullWidth
                type="number"
                size="small"
                sx={outlinedFieldStyle}
              />
            </Grid>
          ))}

          {/* Dynamic fields */}
          {dynamicFields.map((field, idx) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              width={{ xs: "100%", md: "32%" }}
              key={field.name}
            >
              <TextField
                label={field.label}
                name={field.name}
                value={form.Fees[field.name] || ""}
                onChange={handleChange}
                fullWidth
                type="number"
                size="small"
                sx={outlinedFieldStyle}
              />
              <Box display="flex" gap={1} mt={1}>
                 <Button
                                          variant="contained"
                                          size="small"
                                          sx={{
                                            backgroundColor: "#8b5cf6",
                                            textTransform: "none",
                                            mr: 1,
                                            "&:hover": { backgroundColor: "#7c3aed" },
                                          }}
                                          onClick={() => handleEditField(idx)}
                                        >
                                          Edit
                                        </Button>
                                         <Button
                                        variant="contained"
                                        size="small"
                                       sx={{
                                        backgroundColor: "#8b5cf6",
                                        textTransform: "none",
                                        mr: 1,
                                        "&:hover": { backgroundColor: "#7c3aed" },
                                        }}
                                         onClick={() => handleDeleteField(idx)}
                                        >
                                        Delete
                                        </Button>              
              </Box>
            </Grid>
          ))}

          {/* Total */}
          <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
            <TextField
              label="Total Class Fee"
              value={form.totalClassFee || ""}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
              InputProps={{ readOnly: true }}
            />
          </Grid>
        </Grid>

        <Box mt={2} display="flex" gap={2} flexWrap="wrap">
          <Button
            variant="contained"
            onClick={handleAddOrUpdate}
            sx={gradientButtonStyle}
          >
            {editId ? "Update" : "Add"}
          </Button>
          {editId && (
            <Button variant="contained" color="error" onClick={handleCancel}>
              Cancel
            </Button>
          )}
        </Box>
      </Paper>

      <Dialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setEditingFieldIndex(null);
        }}
      >
        <DialogTitle>
          {editingFieldIndex !== null ? "Edit Fee Field" : "Add New Fee Field"}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Field Name"
            fullWidth
            value={newFieldName}
            onChange={(e) => setNewFieldName(e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpenDialog(false);
              setEditingFieldIndex(null);
            }}
          >
            Cancel
          </Button>
          <Button onClick={addDynamicField}>
            {editingFieldIndex !== null ? "Save Changes" : "Add Field"}
          </Button>
        </DialogActions>
      </Dialog>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table
          sx={{
            minWidth: 900,
            "& thead th": {
             backgroundColor: darkMode ? "#2c2f3e" : "#B197FC",
              fontWeight: "bold",
              padding: "6px 10px",
              whiteSpace: "nowrap",
            },
            "& tbody td": {
              padding: "6px 10px",
              backgroundColor: darkMode ? " #1d1d20ff" : "",

              fontSize: "0.85rem",
              whiteSpace: "nowrap",
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Class</TableCell>
              {allFeeFields.map((field) => (
                <TableCell key={field}>{field}</TableCell>
              ))}
              <TableCell>Total</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
             {paginatedStudents.map((row) => (
              <TableRow
                key={row.id}
                sx={{
                  backgroundColor: darkMode ? "#1c1c1e" : "#fff",
                  "&:hover": {
                    backgroundColor: darkMode
                      ? "#2a2a40"
                      : "rgba(105, 59, 179, 0.05)",
                  },
                }}
              >
                <TableCell>{row.class_name}</TableCell>
                {allFeeFields.map((field) => (
                  <TableCell key={field}>{row.fees?.[field] ?? 0}</TableCell>
                ))}
                <TableCell>{row.total}</TableCell>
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
                    onClick={() =>handleEdit(row)}
                    >
                    Edit
                  </Button>
                  <Button
                  variant="contained"
                          size="small"
                          sx={{
                            backgroundColor: "#ef4444",
                            textTransform: "none",
                            mr: 1,
                             "&:hover": { backgroundColor: "#dc2626" },
                          }}
                          onClick={() => handleDelete(row.id)}
                          >                   
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

          <Box sx={{ mt: 2, display: "flex", justifyContent: "end" }}>
                    <Pagination
                      count={totalPages}
                      page={currentPage}
                      onChange={(e, value) => setCurrentPage(value)}
                      color="primary"
                    />
                  </Box>

      <Snackbar
        open={!!errorMessage}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity="error">{errorMessage}</Alert>
      </Snackbar>
    </Box>
  );
};

export default FeeStructurePage;
