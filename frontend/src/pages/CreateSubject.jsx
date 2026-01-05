// SubjectManagement.jsx
import React, { useState, useMemo } from "react";
import {
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  InputAdornment,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { motion } from "framer-motion";
import API from "../api";

const SubjectManagement = () => {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";

  const [showForm, setShowForm] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [newSubjects, setNewSubjects] = useState([{ name: "", type: "" }]);
  const [editIndex, setEditIndex] = useState(null);
  const [editValues, setEditValues] = useState({ name: "", type: "" });
  const [filters, setFilters] = useState({ name: "", type: "", date: "" });
  const [searchTerm, setSearchTerm] = useState("");

  const handleAddField = () => {
    setNewSubjects([...newSubjects, { name: "", type: "" }]);
  };

  const handleFieldChange = (index, field, value) => {
    const updated = [...newSubjects];
    updated[index][field] = value;
    setNewSubjects(updated);
  };
  const outlinedFieldStyle = {
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      
    },
    '&:hover fieldset': {
      borderColor: '#9d7de3',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#6a3fb3',
    },
  },
  '& .MuiInputLabel-root': {
     // Label color when inactive
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#6a3fb3', // Label color when focused
  },
  '& legend': {
   // Legend color (floating label outline part)
  },
};


  const handleSubmit = () => {
    const validSubjects = newSubjects.filter(
      (s) => s.name.trim() && s.type.trim()
    );
    if (validSubjects.length) {
      setSubjects((prev) => [
        ...prev,
        ...validSubjects.map((s) => ({
          ...s,
          createdAt: new Date().toISOString().split("T")[0],
        })),
      ]);
      setNewSubjects([{ name: "", type: "" }]);
      setShowForm(false);
    }
  };

  const handleEditClick = (index) => {
    setEditIndex(index);
    setEditValues(subjects[index]);
  };

  const handleEditChange = (field, value) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveEdit = () => {
    const updated = [...subjects];
    updated[editIndex] = editValues;
    setSubjects(updated);
    setEditIndex(null);
  };

  const handleDelete = (index) => {
    const updated = [...subjects];
    updated.splice(index, 1);
    setSubjects(updated);
  };

  const handleSearch = () => {
    const { name, type, date } = filters;
    setSearchTerm(`${name}|${type}|${date}`);
  };

  const handleReset = () => {
    setFilters({ name: "", type: "", date: "" });
    setSearchTerm("");
  };

  const filteredSubjects = useMemo(() => {
    if (!searchTerm) return subjects;
    const [name, type, date] = searchTerm.split("|");
    return subjects.filter((s) => {
      return (
        s.name.toLowerCase().includes(name.toLowerCase()) &&
        s.type.toLowerCase().includes(type.toLowerCase()) &&
        s.createdAt?.includes(date)
      );
    });
  }, [searchTerm, subjects]);

  return (
    <Box sx={{ px: { xs: 2, sm: 4 }, py: 3, fontFamily: "Poppins, sans-serif" }}>
      {/* Add New Subject Button */}
      <Box display="flex" justifyContent="flex-end" mb={0}>
        <Button
  variant="contained"
  sx={{
    fontFamily: 'Poppins, sans-serif',
    fontWeight: 600,
    color: "#fff",
    px: 3,
    height: 36,
    boxShadow: 2,
    background: theme.palette.mode === 'dark'
      ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
      : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
    transition: "all 0.3s ease",
    "&:hover": {
      background: theme.palette.mode === 'dark'
        ? 'linear-gradient(180deg, #a88df4, #5635a1)'
        : 'linear-gradient(to right, #342745, #4c3a72)',
      opacity: 0.9,
    },
  }}
  onClick={() => setShowForm(true)}
>
  Add New Subject
</Button>
      </Box>

      {/* Create Subject Dialog */}
      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          component: motion.div,
          initial: { opacity: 0, y: -20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.3 },
          sx: {
            borderRadius: 3,
            p: 2,
            backgroundColor: "#f5f7ff",
            fontFamily: "Poppins, sans-serif",
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Create Subject</DialogTitle>

        <DialogContent dividers>
          {newSubjects.map((subject, index) => (
            <Grid container spacing={2} key={index} mb={1}>
              <Grid item xs={12} sm={5.5}>
                <TextField
                  fullWidth
                  label="Subject Name"
                  sx={outlinedFieldStyle}
                  size="small"
                  value={subject.name}
                  onChange={(e) =>
                    handleFieldChange(index, "name", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={5.5}>
                <TextField
                  fullWidth
                  label="Subject Type"
                  sx={outlinedFieldStyle}
                  size="small"
                  value={subject.type}
                  onChange={(e) =>
                    handleFieldChange(index, "type", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={1}>
                <IconButton
                  color="primary"
                  onClick={handleAddField}
                  sx={{...outlinedFieldStyle, border: "1px solid #ccc", borderRadius: 1, }}
                >
                  <AddIcon />
                </IconButton>
              </Grid>
            </Grid>
          ))}
        </DialogContent>

        <DialogActions sx={{ justifyContent: "space-between", px: 3 }}>
          <Button onClick={() => setShowForm(false)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button
  onClick={handleSubmit}
  variant="contained"
  sx={{
    fontFamily: 'Poppins, sans-serif',
    fontWeight: 'bold',
    color: '#fff',
    px: 3,
    height: 36,
    background: theme.palette.mode === 'dark'
      ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
      : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
    '&:hover': {
      background: theme.palette.mode === 'dark'
        ? 'linear-gradient(180deg, #a88df4, #5635a1)'
        : 'linear-gradient(to right, #342745, #4c3a72)',
      opacity: 0.9,
    },
  }}
>
  Submit
</Button>
        </DialogActions>
      </Dialog>

      {/* Filters */}
     <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
            <Typography variant="h5" sx={{
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
               fontFamily: "'Open Sans', sans-serif",
              background: "#6a3fb3",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: 1.4,
              textAlign: { xs: "left",  },
              mb: { xs: 2, md: 2 },
            }}>
              Student List
            </Typography>
          </motion.div>

      <Grid container spacing={2} mb={2}>
        {["name", "type", "date"].map((field, idx) => (
          <Grid item xs={12} sm={4} key={field} width={{xs:'100%',sm:"100%",md:290}}>
            <TextField
              label={field === "name" ? "Name" : field === "type" ? "Subject Type" : "Date"}
              type={field === "date" ? "date" : "text"}
              value={filters[field]}
              onChange={(e) => setFilters({ ...filters, [field]: e.target.value })}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{
                width: {...outlinedFieldStyle, xs: "100%", sm: "100%", md: 290 },
                "& .MuiInputBase-root": {
                  height: { xs: 45, sm: 50, md: 40, lg: 40 },
                },
              }}
            />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} mb={2}>
        <Grid item xs={6} sm={2}>
          <Button variant="contained" fullWidth onClick={handleSearch}>
            Search
          </Button>
        </Grid>
        <Grid item xs={6} sm={2}>
          <Button
            variant="contained"
            color="success"
            fullWidth
            onClick={handleReset}
          >
            Reset
          </Button>
        </Grid>
      </Grid>

      <TextField
        fullWidth
       
        size="small"
        placeholder="Search (quick)"
        value={searchTerm.split("|")[0] || ""}
        onChange={(e) => setFilters({ ...filters, name: e.target.value })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{...outlinedFieldStyle, mb: 2 }}
      />

      {/* Subject Table */}
      <TableContainer component={Paper} sx={{ overflowX: "auto" }}>
        <Table
          sx={{
            minWidth: 900,
            borderCollapse: "collapse",
            fontFamily: "Poppins, sans-serif",
            "& thead th": {
              backgroundColor: darkMode ? "#2c2f3e" : "#f0e7e3ff",
              fontWeight: "bold",
              padding: "6px 10px",
              borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
              borderBottom: `1px solid ${darkMode ? "#444" : "#ddd"}`,
              whiteSpace: "nowrap",
            },
            "& tbody td": {
              padding: "6px 10px",
              borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
              borderBottom: `1px solid ${darkMode ? "#444" : "#ddd"}`,
              fontSize: "0.85rem",
              whiteSpace: "nowrap",
            },
            "& tbody tr:hover": {
              backgroundColor: darkMode ? "#1f2233" : "#f9f9f9",
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Sl No</TableCell>
              <TableCell>Subject Name</TableCell>
              <TableCell>Subject Type</TableCell>
              <TableCell>Created Date</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSubjects.map((sub, index) => (
              <TableRow key={index}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>
                  {editIndex === index ? (
                    <TextField
                      value={editValues.name}
                      onChange={(e) => handleEditChange("name", e.target.value)}
                      size="small"
                    />
                  ) : (
                    sub.name
                  )}
                </TableCell>
                <TableCell>
                  {editIndex === index ? (
                    <TextField
                      value={editValues.type}
                      onChange={(e) => handleEditChange("type", e.target.value)}
                      size="small"
                    />
                  ) : (
                    sub.type
                  )}
                </TableCell>
                <TableCell>{sub.createdAt || "--"}</TableCell>
                <TableCell>
                  {editIndex === index ? (
                    <>
                      <Button
                        size="small"
                        color="success"
                        variant="contained"
                        sx={{ mr: 1 }}
                        onClick={handleSaveEdit}
                      >
                        Save
                      </Button>
                      <Button
                        size="small"
                        color="inherit"
                        variant="outlined"
                        onClick={() => setEditIndex(null)}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="small"
                        sx={{
                          background: "#7b61ff",
                          color: "#fff",
                          fontWeight: 600,
                          mr: 1,
                          "&:hover": {
                            background: "#6347eb",
                          },
                        }}
                        onClick={() => handleEditClick(index)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        variant="contained"
                        onClick={() => handleDelete(index)}
                      >
                        Delete
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default SubjectManagement;
