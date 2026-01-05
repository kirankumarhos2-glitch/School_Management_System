// import React, { useState, useEffect } from "react";
// import API from "../api";
// import {
//   Box,
//   Typography,
//   Button,
//   Snackbar,
//   Alert,
//   TextField,
//   Paper,
//   Table,
//   TableHead,
//   TableRow,
//   TableCell,
//   TableBody,
//   TableContainer,
//   useTheme,
//   Grid,
// } from "@mui/material";
// // import axios from "axios"; // ✅ API library

// const AddInstallment = () => {
//   const theme = useTheme();
//   const isDark = theme.palette.mode === "dark";
 
//   const [numInstallments, setNumInstallments] = useState("");
//   const [installments, setInstallments] = useState([]);
//   const [records, setRecords] = useState([]);
//   const [editingId, setEditingId] = useState(null);

//   const [snackbar, setSnackbar] = useState({
//     open: false,
//     message: "",
//     severity: "success",
//   });

//   const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

//   const commonInputStyle = {
//         "& .MuiOutlinedInput-root": {
//           borderRadius: 5,
//           backgroundColor: isDark ? "#1e1e1e" : "#fff",
//           height: 40,
    
//           "& .MuiOutlinedInput-notchedOutline": {
//             borderColor: "#8b68c7ff", 
//           },
//           "&:hover .MuiOutlinedInput-notchedOutline": {
//             borderColor: "#7b1fa2", 
//           },
//           "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
//             borderColor: "#7b1fa2",
//             borderWidth: 2,
//           },
//         },
//         "& .MuiInputBase-input": {
//           fontSize: "0.9rem",
//           fontFamily: "Poppins, sans-serif",
//           height: "100%",
//           boxSizing: "border-box",
//           padding: "10px",
    
//         },
//         "& .MuiInputLabel-root": {
//           color: "#7b1fa2",
//         },
//         "& .MuiInputLabel-root.Mui-focused": {
//           color: "#7b1fa2",
//         },
//       };


//  const fetchInstallments = async () => {
//     try {
//       const res = await API.get("/installments-list");
//       if (res.data && Array.isArray(res.data)) {
//         // Format date for input[type=date]
//        const data = res.data.flatMap((item) =>
//   item.installment_data.map((inst) => ({
//     id: item.id,
//     installment: inst.installment,
//     percentage: inst.percentage,
//     start_date: inst.start_date,
//     end_date: inst.end_date,
//   }))
// );
// setRecords(data);

//       }
//     } catch (err) {
//       console.error("Error fetching installments:", err);
//       setSnackbar({
//         open: true,
//         message: "Failed to load installments.",
//         severity: "error",
//       });
//     }
//   };

//   useEffect(() => {
//     fetchInstallments();
//   }, []);


//   const handleNumChange = (e) => {
//     const value = e.target.value;
//     if (value === "" || (/^\d{0,2}$/.test(value) && Number(value) <= 20)) {
//       setNumInstallments(value);
//       const num = Number(value);
//       if (num > 0) {
//         const newInstallments = Array.from({ length: num }, (_, i) => ({
//           installment: i + 1,
//           percentage: "",
//           start_date: "",
//           end_date: "",
//         }));
//         setInstallments(newInstallments);
//       } else setInstallments([]);
//     }
//   };


//   const handleChange = (index, field, value) => {
//     const updated = [...installments];
//     updated[index][field] = value;
//     setInstallments(updated);
//   };


//   const handleSubmit = async () => {
//   if (!numInstallments || installments.length === 0) {
//     return setSnackbar({
//       open: true,
//       message: "Please enter and fill all installment fields.",
//       severity: "warning",
//     });
//   }

//   const allFilled = installments.every(
//     (i) => i.percentage && i.start_date && i.end_date
//   );
//   if (!allFilled)
//     return setSnackbar({
//       open: true,
//       message: "Please fill all fields before saving.",
//       severity: "warning",
//     });

//   const total = installments.reduce(
//     (sum, i) => sum + Number(i.percentage || 0),
//     0
//   );
//   if (total !== 100)
//     return setSnackbar({
//       open: true,
//       message: `⚠️ Total percentage must be 100% (Current: ${total}%)`,
//       severity: "warning",
//     });

//   try {
//     if (editingId) {
//       // Send entire JSON array to update
//       await API.put(`/update-installment/${editingId}`, installments);
//       setSnackbar({
//         open: true,
//         message: "Installments updated successfully!",
//         severity: "success",
//       });
//     } else {
//       await API.post("/add-installments", installments);
//       setSnackbar({
//         open: true,
//         message: "Installments added successfully!",
//         severity: "success",
//       });
//     }

//     setNumInstallments("");
//     setInstallments([]);
//     setEditingId(null);
//     fetchInstallments();
//   } catch (err) {
//     console.error("Error saving:", err);
//     setSnackbar({
//       open: true,
//       message: "Failed to save installments.",
//       severity: "error",
//     });
//   }
// };



//   const handleEdit = (row) => {
//     setEditingId(row.id);
//     setNumInstallments(1);
//     setInstallments([
//       {
//         installment: row.installment,
//         percentage: row.percentage,
//         start_date: row.start_date,
//         end_date: row.end_date,
//       },
//     ]);
//   };

//   // 🔹 Delete
//   const handleDelete = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this installment?"))
//       return;
//     try {
//       await API.delete(`/installment-delete/${id}`);
//       setSnackbar({
//         open: true,
//         message: "Installment deleted successfully!",
//         severity: "success",
//       });
//       fetchInstallments();
//     } catch (err) {
//       console.error("Delete error:", err);
//       setSnackbar({
//         open: true,
//         message: "Failed to delete installment.",
//         severity: "error",
//       });
//     }
//   };

//   return (
//     <Box
//           sx={{
//             p: 3,
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             fontFamily: "Poppins, sans-serif",
//             backgroundColor: isDark ? "#121212" : "#f5f5f5",
//           }}
//         >
 
//  <Paper
//         sx={{
//           width: { xs: "100%", sm: 800 },
//           p: 3,
//           borderRadius: 3,
//           backgroundColor: isDark ? "#1d1d1d" : "#fff",
//           boxShadow: 3,
//         }}
//       >
//         <Box sx={{ backgroundColor: "#B197FC",borderRadius:2, textAlign: "center" }}>
//           <Typography
//                  variant="h6"
//                            sx={{
//                              mb: 2,
//                              textAlign: "center",
//                              fontWeight: 600,
//                              color: isDark ? "#fff" : "#7b1fa2",
//                               fontFamily: "Poppins, sans-serif"
//                            }}
//           >
//             {editingId ? "Edit Installment" : "Add Installments"}
//           </Typography>
//         </Box>

//         <Box sx={{ p: 3 }}>
//           <TextField
//             label="Number of Installments"
//             // type="number"
//             fullWidth
//             variant="outlined"
//             value={numInstallments}
//             onChange={handleNumChange}
//             placeholder="Enter number of installments"
//             InputProps={{
//                           style: { fontFamily: "Poppins, sans-serif", height: 40 },
//                         }}
//                         InputLabelProps={{
//                           sx: {
//                             fontFamily: "Poppins, sans-serif",
//                             top: "-15%",
//                             "&.Mui-focused": { color: "#7b1fa2" },
//                           },
//                         }}
//                         sx={{
//                           mb: 3,
//                           "& .MuiOutlinedInput-root": {
//                             borderRadius: "30px",
//                             backgroundColor: isDark
//                               ? theme.palette.background.default
//                               : "#ffffff",
//                             "& fieldset": { borderColor: defaultBorderColor },
//                             "&:hover fieldset": { borderColor: "#7b1fa2" },
//                             "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
//                           },
//                         }}
//           />

//           {installments.map((inst, index) => (
//             <Grid container spacing={2} key={inst.id || index} >
//                <Grid item xs={12}  width={{ xs: "100%", md: "18%" }}>
//                 <Typography
//                   sx={{
//                     // mb: 1,
//                     fontWeight: 500,
//                     color: isDark ? "#ddd" : "#7b1fa2",
//                      fontFamily: "Poppins, sans-serif"
//                   }}
//                 >
//                   Installment {index + 1}
//                 </Typography>
//                 </Grid>

//                 <Grid item xs={12}  width={{ xs: "100%", md: "23%" }}>
//                 <TextField
//                   label="Percentage (%)"
//                   fullWidth
//                   value={inst.percentage}
//                   variant="outlined"
//                   onChange={(e) =>
//                     handleChange(index, "percentage", e.target.value)
//                   }
//                   placeholder="Enter percentage (0–100)"
//                       InputProps={{
//                         style: { fontFamily: "Poppins, sans-serif", height: 40 },
//                       }}
//                       InputLabelProps={{
//                         sx: {
//                           fontFamily: "Poppins, sans-serif",
//                           top: "-13%",
//                           "&.Mui-focused": { color: "#7b1fa2" },
//                         },
//                       }}
//                       sx={{
//                         mb: 3,
//                         "& .MuiOutlinedInput-root": {
//                           borderRadius: "30px",
//                           backgroundColor: isDark
//                             ? theme.palette.background.default
//                             : "#ffffff",
//                           "& fieldset": { borderColor: defaultBorderColor },
//                           "&:hover fieldset": { borderColor: "#7b1fa2" },
//                           "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
//                         },
//                       }}
//                 />
//               </Grid>
//               <Grid item xs={12}  width={{ xs: "100%", md: "23%" }}>
//                 <TextField
//                   label="From Date"
//                   type="date"
//                   fullWidth
//                   InputLabelProps={{ shrink: true }}
//                   value={inst.start_date}
//                    variant="outlined"
//                   onChange={(e) =>
//                     handleChange(index, "start_date", e.target.value)
//                   }
//                   // InputLabelProps={{ shrink: true }}
//                  InputProps={{
//                      style: { fontFamily: "Poppins, sans-serif", height: 40 },
//                  }}
//                  sx={{ ...commonInputStyle, mb: 2 }}
//                 />
//               </Grid>
//               <Grid item xs={12}  width={{ xs: "100%", md: "23%" }}>
//                 <TextField
//                   label="To Date"
//                   type="date"
//                   fullWidth
//                   InputLabelProps={{ shrink: true }}
//                   value={inst.end_date}
//                   onChange={(e) =>
//                     handleChange(index, "end_date", e.target.value)
//                   }
//                    variant="outlined"

//                                          InputProps={{
//                                            style: { fontFamily: "Poppins, sans-serif", height: 40 },
//                                          }}
//                                          sx={{ ...commonInputStyle, mb: 2 }}
//                 />
//               </Grid>
//             </Grid>
//           ))}

// <Typography
//               sx={{
//                 mt: 1,
//                 textAlign: "right",
//                 fontWeight: 600,
//                 color:
//                   installments.reduce(
//                     (sum, i) => sum + (Number(i.percentage) || 0),
//                     0
//                   ) !== 100
//                     ? "orange"
//                     : isDark
//                     ? "#bbb"
//                     : "#555",
//               }}
//             >
//               Total:{" "}
//               {installments.reduce(
//                 (sum, i) => sum + (Number(i.percentage) || 0),
//                 0
//               )}
//               %
//             </Typography>

//             <Box display="flex" justifyContent="center" gap={2} mt={2}>
//             <Button
//               variant="contained"
//               onClick={() => {
//                 setNumInstallments("");
//                 setInstallments([]);
//                 setEditingId(null);
//               }}
//               sx={{
//                               backgroundColor: "#FF8C42",
//                               textTransform: "none",
//                               px: 4,
//                               borderRadius: 2,
//                               fontWeight: 600,
//                               "&:hover": { backgroundColor: "#e67e22" },
//                             }}
//             >
//               Reset
//             </Button>
//             <Button
//               variant="contained"
//               onClick={handleSubmit}
//               sx={{
//                               background: isDark
//                                 ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
//                                 : "#6d70f9",
//                               textTransform: "none",
//                               px: 4,
//                               borderRadius: 2,
//                               fontWeight: 600,
//                             }}
//             >
//               {editingId ? "Update" : "Save"}
//             </Button>
//           </Box>
//         </Box>
//    </Paper>

//       {/* ---------- Table Section ---------- */}
//       <Paper
//         sx={{
//           p: 2,
//           mt:4,
//           borderRadius: 3,
//           backgroundColor: isDark ? "#121212" : "#ffffff",
//         }}
//       >
//         <TableContainer sx={{ borderRadius: 2 }}>
//           <Typography
//             variant="h6"
//             sx={{
//               mb: 2,
//               textAlign: "center",
//               fontWeight: 600,
//               color: isDark ? "#fff" : "#333",
//             }}
//           >
//             Installment Records
//           </Typography>

//           <Table
//             sx={{
//               minWidth: 800,
//               "& thead th": {
//                 backgroundColor: isDark ? "#2c2f3e" : "rgba(244,240,255,1)",
//                 fontWeight: "bold",
//                 padding: "6px 8px",
//                 borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
//               },
//               "& tbody td": {
//                 padding: "6px 8px",
//                 fontSize: "0.85rem",
//                 borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
//               },
//             }}
//           >
//             <TableHead>
//               <TableRow>
//                 <TableCell>Installments</TableCell>
//                 <TableCell>Percentage</TableCell>
//                 <TableCell>From Date</TableCell>
//                 <TableCell>To Date</TableCell>
//                 <TableCell>Action</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {records.length > 0 ? (
//                   records.map((row, index) => (
//                   // <TableRow key={row.installment || index}>
//                    <TableRow key={row.id}>
//                     {/* <TableCell>{index + 1}</TableCell> */}
//                     <TableCell>{row.installment}</TableCell>
//                     <TableCell>{row.percentage}%</TableCell>
//                     <TableCell>{row.start_date}</TableCell>
//                     <TableCell>{row. end_date}</TableCell>
//                     <TableCell>
//                       <Button
//                         size="small"
//                         color="primary"
//                         onClick={() => handleEdit(row)}
//                       >
//                         Edit
//                       </Button>
//                       <Button
//                         size="small"
//                         color="error"
//                         onClick={() => handleDelete(row.id)}
//                       >
//                         Delete
//                       </Button>
//                     </TableCell>
//                   </TableRow>
//                 ))
//               ) : (
//                 <TableRow>
//                   <TableCell colSpan={5} align="center">
//                     No installments found.
//                   </TableCell>
//                 </TableRow>
//               )}
//             </TableBody>
//           </Table>
//         </TableContainer>
//       </Paper>

//       {/* Snackbar */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={4000}
//         onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
//         anchorOrigin={{ vertical: "top", horizontal: "center" }}
//       >
//         <Alert
//           onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
//           severity={snackbar.severity}
//           variant="filled"
//         >
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Box>
//   );
// };

// export default AddInstallment;

import React, { useState, useEffect } from "react";
import API from "../api";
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
  TableContainer,
  useTheme,
  Grid,
} from "@mui/material";

const AddInstallment = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [numInstallments, setNumInstallments] = useState("");
  const [installments, setInstallments] = useState([]);
  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";
  const commonInputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 5,
      backgroundColor: isDark ? "#1e1e1e" : "#fff",
      height: 40,

      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#8b68c7ff", 
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "#7b1fa2", 
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#7b1fa2",
        borderWidth: 2,
      },
    },
    "& .MuiInputBase-input": {
      fontSize: "0.9rem",
      fontFamily: "Poppins, sans-serif",
      height: "100%",
      boxSizing: "border-box",
      padding: "10px",

    },
    "& .MuiInputLabel-root": {
      color: "#7b1fa2",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#7b1fa2",
    },
  };

  // 🔹 Fetch installments list
  const fetchInstallments = async () => {
    try {
      const res = await API.get("/installments-list");
      if (res.data && Array.isArray(res.data)) {
        setRecords(res.data); // keep parent structure (id + installment_data)
      }
    } catch (err) {
      console.error("Error fetching installments:", err);
      setSnackbar({
        open: true,
        message: "Failed to load installments.",
        severity: "error",
      });
    }
  };

  useEffect(() => {
    fetchInstallments();
  }, []);

  // 🔹 Handle change in number of installments
  const handleNumChange = (e) => {
    const value = e.target.value;
    if (value === "" || (/^\d{0,2}$/.test(value) && Number(value) <= 20)) {
      setNumInstallments(value);
      const num = Number(value);
      if (num > 0) {
        const newInstallments = Array.from({ length: num }, (_, i) => ({
          installment: i + 1,
          percentage: "",
          start_date: "",
          end_date: "",
        }));
        setInstallments(newInstallments);
      } else setInstallments([]);
    }
  };

  // 🔹 Handle field change
  const handleChange = (index, field, value) => {
    const updated = [...installments];
    updated[index][field] = value;
    setInstallments(updated);
  };

  // 🔹 Save or update installment group
  const handleSubmit = async () => {
    if (!numInstallments || installments.length === 0) {
      return setSnackbar({
        open: true,
        message: "Please enter and fill all installment fields.",
        severity: "warning",
      });
    }

    const allFilled = installments.every(
      (i) => i.percentage && i.start_date && i.end_date
    );
    if (!allFilled)
      return setSnackbar({
        open: true,
        message: "Please fill all fields before saving.",
        severity: "warning",
      });

    const total = installments.reduce(
      (sum, i) => sum + Number(i.percentage || 0),
      0
    );
    if (total !== 100)
      return setSnackbar({
        open: true,
        message: `⚠️ Total percentage must be 100% (Current: ${total}%)`,
        severity: "warning",
      });

    try {
      if (editingId) {
        await API.put(`/update-installment/${editingId}`, installments);
        setSnackbar({
          open: true,
          message: "Installments updated successfully!",
          severity: "success",
        });
      } else {
        await API.post("/add-installments", installments);
        setSnackbar({
          open: true,
          message: "Installments added successfully!",
          severity: "success",
        });
      }

      setNumInstallments("");
      setInstallments([]);
      setEditingId(null);
      fetchInstallments();
    } catch (err) {
      console.error("Error saving:", err);
      setSnackbar({
        open: true,
        message: "Failed to save installments.",
        severity: "error",
      });
    }
  };

  // 🔹 Edit a full installment group
  const handleEdit = (record) => {
    setEditingId(record.id);
    setNumInstallments(record.installment_data.length);
    setInstallments(record.installment_data);
  };

  // 🔹 Delete an entire installment group
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entire table?"))
      return;
    try {
      await API.delete(`/installment-delete/${id}`);
      setSnackbar({
        open: true,
        message: "Entire installment table deleted successfully!",
        severity: "success",
      });
      fetchInstallments();
    } catch (err) {
      console.error("Delete error:", err);
      setSnackbar({
        open: true,
        message: "Failed to delete installment table.",
        severity: "error",
      });
    }
  };

  return (
    <Box
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? "#121212" : "#f5f5f5",
      }}
    >
      {/* ================== FORM SECTION ================== */}
      <Paper
        sx={{
          width: { xs: "100%", sm: 800 },
          p: 3,
          borderRadius: 3,
          backgroundColor: isDark ? "#1d1d1d" : "#fff",
          boxShadow: 3,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            mb: 2,
            textAlign: "center",
            fontWeight: 600,
            color: isDark ? "#fff" : "#7b1fa2",
            fontFamily: "Poppins, sans-serif",
          }}
        >
          {editingId ? "Edit Installments" : "Add Installments"}
        </Typography>

        <Box sx={{ p: 2 }}>
          <TextField
            label="Number of Installments"
            fullWidth
            variant="outlined"
            value={numInstallments}
            onChange={handleNumChange}
            placeholder="Enter number of installments"
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 40 },
            }}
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
                backgroundColor: isDark
                  ? theme.palette.background.default
                  : "#ffffff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
            }}
          />

          {/* Render installment input fields */}
          {installments.map((inst, index) => (
            <Grid container spacing={2} key={index}>
              <Grid item xs={12} md={3}>
                <Typography  sx={{
                    // mb: 1,
                    fontWeight: 500,
                    color: isDark ? "#ddd" : "#7b1fa2",
                     fontFamily: "Poppins, sans-serif"
                  }}>
                  Installment {index + 1}
                </Typography>
              </Grid>

              <Grid item xs={12}  width={{ xs: "100%", md: "23%" }}>
                <TextField
                  label="Percentage (%)"
                  fullWidth
                  value={inst.percentage}
                  onChange={(e) =>
                    handleChange(index, "percentage", e.target.value)
                  }
                  placeholder="Enter percentage (0–100)"
                  InputProps={{
                    style: { fontFamily: "Poppins, sans-serif", height: 40 },
                  }}
                  InputLabelProps={{
                    sx: {
                      fontFamily: "Poppins, sans-serif",
                      top: "-13%",
                      "&.Mui-focused": { color: "#7b1fa2" },
                    },
                  }}
                  sx={{
                    mb: 3,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "30px",
                      backgroundColor: isDark
                        ? theme.palette.background.default
                        : "#ffffff",
                      "& fieldset": { borderColor: defaultBorderColor },
                      "&:hover fieldset": { borderColor: "#7b1fa2" },
                      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}  width={{ xs: "100%", md: "23%" }}>
                <TextField
                  label="From Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={inst.start_date}
                  onChange={(e) =>
                    handleChange(index, "start_date", e.target.value)
                  }
                  variant="outlined"
                  InputProps={{
                      style: { fontFamily: "Poppins, sans-serif", height: 40 },
                  }}
                  sx={{ ...commonInputStyle, mb: 2 }}
                />
              </Grid>

              <Grid item xs={12}  width={{ xs: "100%", md: "23%" }}>
                <TextField
                  label="To Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={inst.end_date}
                  onChange={(e) =>
                    handleChange(index, "end_date", e.target.value)
                  }
                  variant="outlined"
                 InputProps={{
                     style: { fontFamily: "Poppins, sans-serif", height: 40 },
                 }}
                 sx={{ ...commonInputStyle, mb: 2 }}
                />
              </Grid>
            </Grid>
          ))}

          {/* Total percentage check */}
          <Typography
            sx={{
              mt: 1,
              textAlign: "right",
              fontWeight: 600,
              color:
                installments.reduce(
                  (sum, i) => sum + (Number(i.percentage) || 0),
                  0
                ) !== 100
                  ? "orange"
                  : isDark
                  ? "#bbb"
                  : "#555",
            }}
          >
            Total:{" "}
            {installments.reduce(
              (sum, i) => sum + (Number(i.percentage) || 0),
              0
            )}
            %
          </Typography>

          <Box display="flex" justifyContent="center" gap={2} mt={2}>
            <Button
              variant="contained"
              onClick={() => {
                setNumInstallments("");
                setInstallments([]);
                setEditingId(null);
              }}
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
              {editingId ? "Update" : "Save"}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* ================== TABLE SECTION ================== */}
      <Paper
        sx={{
          p: 2,
          mt: 4,
          borderRadius: 3,
          backgroundColor: isDark ? "#121212" : "#ffffff",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            mb: 2,
            textAlign: "center",
            fontWeight: 600,
            color: isDark ? "#fff" : "#333",
          }}
        >
          Installment Records
        </Typography>

        {records.map((record) => (
          <Box
            key={record.id}
            sx={{
              mb: 4,
              border: "1px solid #ccc",
              borderRadius: 2,
              overflowX: "auto",
            }}
          >
            <TableContainer>
              <Table sx={{
            minWidth: 800,
            "& thead th": {
              backgroundColor: isDark ? "#2c2f3e" : "rgba(244, 240, 255, 1)",
              fontWeight: "bold",
              padding: "6px 8px",
              borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
              whiteSpace: "nowrap",
            },
            "& tbody td": {
              padding: "6px 8px",
              backgroundColor: isDark ? " #1d1d20ff" : "",
              borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
              fontSize: "0.85rem",
              whiteSpace: "nowrap",
            },
          }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Installment</TableCell>
                    <TableCell>Percentage</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {record.installment_data.map((inst, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{inst.installment}</TableCell>
                      <TableCell>{inst.percentage}%</TableCell>
                      <TableCell>{inst.start_date}</TableCell>
                      <TableCell>{inst.end_date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              display="flex"
              justifyContent="center"
              gap={2}
            m={1}
            >
          

<Button
                        size="small"
                        variant="contained"
                        sx={{
                          mr: 1,
                          bgcolor: "#3b82f6",
                          color: "white",
                          "&:hover": { bgcolor: "#2563eb" },
                        }}
                        onClick={() => handleEdit(record)}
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
                        onClick={() => handleDelete(record.id)}
                      >
                        Delete
                      </Button>
            </Box>
          </Box>
        ))}
      </Paper>

      {/* Snackbar */}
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

export default AddInstallment;



