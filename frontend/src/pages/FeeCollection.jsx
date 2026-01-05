import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Grid,
  Typography,
  TextField,
  MenuItem,
  Button,
  FormControl,
  InputLabel,
  Select,
  Snackbar,
  Alert,
  useTheme,
  Autocomplete,
  useMediaQuery,
  CircularProgress,
} from "@mui/material";
import { toWords } from "number-to-words";
import { useLocation } from "react-router-dom";
// import axios from "axios";
import "@fontsource/poppins";
import "@fontsource/poppins/600.css";

const paymentTypes = ["Cash", "Card", "UPI", "Net Banking"];
// const API_BASE_URL = "http://localhost:8000/api";

const FeeCollection = () => {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";

  const location = useLocation();
  const { studentId } = location.state || {};

  const [formData, setFormData] = useState({
    studentId: studentId || "",
    name: "",
    studentClass: "",
    paymentType: "",
    totalFee: 0,
    yetToPay: 0,
  });
  const [dynamicFields, setDynamicFields] = useState([]);
  const [feePlaceholders, setFeePlaceholders] = useState({});
  const [remainingFees, setRemainingFees] = useState({});
  const [totalClassFee, setTotalClassFee] = useState(0);
  const [alreadyPaidTotal, setAlreadyPaidTotal] = useState(0);
  const [amountWords, setAmountWords] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [discountInfo, setDiscountInfo] = useState(null);
  const [installments, setInstallments] = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [studentsById, setStudentsById] = useState([]);
  const [studentsByName, setStudentsByName] = useState([]);
  const [previousPending, setPreviousPending] = useState([]);

  // Fetch students by ID
  const fetchStudentsById = async (query) => {
    if (!query) return setStudentsById([]);
    setLoading(true);
    try {
      const { data } = await API.get(`/autocompleteById?query=${encodeURIComponent(query)}`);
      setStudentsById(data);
  // if (data?.student) {
  //       setFormData((prev) => ({
  //         ...prev,
  //         name: data.student.student_name,
  //         studentClass: data.student.class_name
  //       }));
  //     }
    } 
    finally {
      setLoading(false);
    }
  };
  const tableHead = {
    padding: "10px",
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "'Poppins', sans-serif",
  };

  const tableCell = {
    padding: "10px",
    textAlign: "center",
    fontFamily: "'Poppins', sans-serif",
  };

  const badgeStyle = (color) => ({
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    color: "#fff",
    background: color === "red" ? "#d32f2f" : "#2e7d32",
  });



  // Fetch students by Name
  const fetchStudentsByName = async (query) => {
    if (!query) return setStudentsByName([]);
    setLoading(true);
    try {
      const { data } = await API.get(`/autocompleteByName?query=${encodeURIComponent(query)}`);
      setStudentsByName(data);
    } finally {
      setLoading(false);
    }
  };


  const gradientButtonStyle = {
    backgroundColor: "#4B7BEC",
    color: "#fff",
    fontWeight: "bold",
    fontFamily: "'Poppins', sans-serif",
    textTransform: "none",
    borderRadius: 1.5,
    height: 40,
    "&:hover": { backgroundColor: "#3a69d1" },
  };

  const inputProps = { fullWidth: true, variant: "outlined", size: "small" };
  const fieldStyles = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": { borderColor: darkMode ? "#a4a3a5ff" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: darkMode ? "#c19fff" : "#9c27b0" },
      "&.Mui-focused fieldset": { borderColor: "#b265f3", borderWidth: "2px" },
      backgroundColor: darkMode ? "#1c1c1e" : "#fff",
    },
    "& .MuiInputBase-input": { color: darkMode ? "#fff" : "#000" },
    "& .MuiInputLabel-root": { color: darkMode ? "#ccc" : "#555" },
    "& .MuiInputLabel-root.Mui-focused": { color: "#b265f3" },
  };

  const num = (v) => Number(v || 0);

  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (dynamicFields.includes(name)) {
      const entered = Number(value) || 0;
      const remaining = Number(remainingFees[name] ?? 0);
      if (entered > remaining) {
        setSnackbar({
          open: true,
          message: `Entered amount for ${name} cannot exceed remaining ₹${remaining}`,
          severity: "warning",
        });
        setFormData((prev) => ({ ...prev, [name]: remaining }));
        return;
      }
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };


  
  useEffect(() => {
    const query = formData.studentId?.trim() || formData.name?.trim();
    if (!query) return;
  
    // 🕐 Start debounce timer
    const delayDebounce = setTimeout(async () => {
      try {
        const studentId = formData.studentId?.trim();
        const studentName = formData.name?.trim();
        const queryParam = studentId || studentName;
  
        // Only fetch if query is stable (not empty after delay)
        if (!queryParam) return;
  
        const { data } =  await API.get(`/fees-collection-single?query=${encodeURIComponent(queryParam)}`);
  
        if (!data?.student) {
          setSnackbar({
            open: true,
            message: "Student not found",
            severity: "error",
          });
          return;
        }
  
        // --- Your same logic continues here ---
        const classFees = {};
        Object.keys(data.fees).forEach((key) => {
          classFees[key] = Number(data.fees[key]) || 0;
        });
  
        const remainingData = {};
        Object.keys(data.remaining).forEach((key) => {
          remainingData[key] = Number(data.remaining[key]) || 0;
        });
  
        const totalPaid = Object.keys(classFees).reduce(
          (sum, key) => sum + (classFees[key] - (remainingData[key] || 0)),
          0
        );
  
        const yetToPayValue =
          Number(data.yet_to_pay) ||
          Object.values(classFees).reduce((a, b) => a + b, 0) - totalPaid;
  
          // const fullName = [
          //   data.student.first_name,
          //   data.student.middle_name,
          //   data.student.last_name
          // ].filter(Boolean).join(" ");
          

        setFormData((prev) => ({
          ...prev,
          name:  data.student.student_name,
          studentId: data.student.student_id,
          studentClass: data.student.class_name,
          yetToPay: yetToPayValue,
        }));
  
        if (data.student.discount_in_fee) {
          setDiscountInfo({
            type: data.student.discount_in_fee,
            percentage: data.student.discount_percentage,
            amount: data.student.discount_amount,
          });
        }
  
        if (Array.isArray(data.installments)) {
          setInstallments(data.installments);
        }
  
        setDynamicFields(Object.keys(classFees));
        setFeePlaceholders(classFees);
        setRemainingFees(remainingData);
        setTotalClassFee(Object.values(classFees).reduce((a, b) => a + b, 0));
        setAlreadyPaidTotal(totalPaid);
        if (Array.isArray(data.previous_year_pending)) {
        setPreviousPending(data.previous_year_pending);
        }

        if (data.status === "Paid") {
          setSnackbar({
            open: true,
            message: "This student has already paid full fees",
            severity: "info",
          });
        }
      } catch (error) {
        console.error(error);
        setSnackbar({
          open: true,
          message: "Error fetching student/fee data",
          severity: "error",
        });
      }
    }, 800); // ⏱ wait 800ms after typing stops
  
    // 🧹 Clear timeout if user types again before delay ends
    return () => clearTimeout(delayDebounce);
  }, [formData.studentId, formData.name]);

  useEffect(() => {
    const total = dynamicFields.reduce((sum, key) => sum + num(formData[key]), 0);
    const ytp = Math.max(0, totalClassFee - (alreadyPaidTotal + total));

    setFormData((prev) => ({ ...prev, totalFee: total, yetToPay: ytp }));
    setAmountWords(total > 0 ? `${toWords(total)} rupees only` : "");
  }, [dynamicFields, totalClassFee, alreadyPaidTotal, ...dynamicFields.map((f) => formData[f])]);

  const handleSubmit = async () => {
    if (!formData.studentId?.trim() || !formData.name || !formData.studentClass || !formData.paymentType) {
      setSnackbar({ open: true, message: "Please fill all required fields", severity: "warning" });
      return;
    }

    if (formData.totalFee <= 0) {
      setSnackbar({ open: true, message: "Please enter at least one fee amount.", severity: "warning" });
      return;
    }

    const paidFields = {};
    dynamicFields.forEach((key) => {
      paidFields[key] = Number(formData[key]) || 0;
    });

    const payload = {
      student_id: formData.studentId.trim(),
      name: formData.name,
      class_name: formData.studentClass,
      fees: paidFields,
      total: Number(formData.totalFee),
      payment_type: formData.paymentType,
    };

    try {
      const { data } = await API.post(`/fees-collection-store`, payload);

      setSnackbar({
        open: true,
        message: `Fee collection saved. Receipt No: ${data.receiptNo || "N/A"}`,
        severity: "success",
      });

      // Update remaining fees dynamically
      const newRemaining = {};
      dynamicFields.forEach((key) => {
        newRemaining[key] = Math.max(0, (remainingFees[key] || 0) - Number(formData[key]));
      });
      setRemainingFees(newRemaining);
      setAlreadyPaidTotal(alreadyPaidTotal + Number(formData.totalFee));
      handleReset(true);
    } catch (error) {
      console.error(error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || "Error saving fee collection",
        severity: "error",
      });
    }
  };

  const handleReset = (keepStudent = false) => {
    const resetFields = {};
    dynamicFields.forEach((key) => (resetFields[key] = ""));
    setFormData((prev) => ({
      studentId: keepStudent ? prev.studentId : "",
      name: keepStudent ? prev.name : "",
      studentClass: keepStudent ? prev.studentClass : "",
      paymentType: "",
      totalFee: 0,
      yetToPay: keepStudent ? prev.yetToPay : 0,
      ...resetFields,
    }));

    if (!keepStudent) {
      setRemainingFees({});
      setDynamicFields([]);
    }
    setAmountWords("");
  };

    const handleExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      alert("Please select a file");
      return;
    }
  
    const formData = new FormData();
    formData.append("file", file);
  
    try {
      const res = await API.post("/StudentfeesExcel", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      alert(res.data.message);
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Upload failed. Check console for details.");
    }
  };

 


  return (
    <Box p={{ xs: 2, md: 4 }}>
       <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
                <Button
                  variant="outlined"
                  component="label"
                  sx={{ textTransform: "none", fontWeight: 500, borderRadius: 2, px: 3, py: 1 }}
                >
                  ⬆️ Upload Excel
                  <input
                    type="file"
                    hidden
                    accept=".xlsx, .xls"
                    onChange={(e) => handleExcelUpload(e)}
                  />
                </Button>

              </Box>
      <Grid container spacing={2}>
 
  <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
  {/* Student ID Autocomplete */}

<Autocomplete
  freeSolo
  options={studentsById}
  getOptionLabel={(option) =>
    typeof option === "string" ? option : option.student_id
  }
  value={formData.studentId || ""}   // <-- FIXED
  onInputChange={(e, newValue) => {
    setFormData(prev => ({ ...prev, studentId: newValue }));
    fetchStudentsById(newValue);
  }}
  onChange={(e, newValue) => {
    if (newValue && typeof newValue === "object") {
      setFormData(prev => ({
        ...prev,
        studentId: newValue.student_id,
        name: newValue.student_name,      // <-- name now updates!
        studentClass: newValue.class_name,
      }));
      fetchStudentsByName(newValue.student_name);
    }
  }}
  renderInput={(params) => (
    <TextField {...params} label="Student ID" {...inputProps}
    sx={fieldStyles}
    required
    InputProps={{
      ...params.InputProps,
      endAdornment: (
        <>
          {loading && <CircularProgress color="inherit" size={20} />}
          {params.InputProps.endAdornment}
        </>
      ),
    }}/>
  )}
/>


  </Grid>

  {/* Student Name Autocomplete */}
  <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
  <Autocomplete
  freeSolo
  options={studentsByName}
  getOptionLabel={(option) =>
    typeof option === "string" ? option : option.student_name
  }
  value={formData.name || ""}    // <-- FIXED
  onInputChange={(e, newValue) => {
    setFormData(prev => ({ ...prev, name: newValue }));
    fetchStudentsByName(newValue);
  }}
  onChange={(e, newValue) => {
    if (newValue && typeof newValue === "object") {
      setFormData(prev => ({
        ...prev,
        studentId: newValue.student_id,
        name: newValue.student_name,
        studentClass: newValue.class_name,
      }));
      fetchStudentsById(newValue.student_id);
    }
  }}
  renderInput={(params) => (
    <TextField {...params} label="Student Name" {...inputProps}
    sx={fieldStyles}
    required
    InputProps={{
      ...params.InputProps,
      endAdornment: (
        <>
          {loading && <CircularProgress color="inherit" size={20} />}
          {params.InputProps.endAdornment}
        </>
      ),
    }}/>
  )}
/>

  </Grid>

  {/* Class Field (always disabled) */}
  <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
    <TextField
      label="Class"
      value={formData.studentClass}
      
      fullWidth
      {...inputProps}
      sx={fieldStyles}
      required
    />
  </Grid>



        {!formData.studentId ? (
          <Typography variant="h6" align="center" sx={{ width: "100%", color: "#d32f2f", mt: 2, fontFamily: "Poppins, sans-serif", fontSize: "20px", fontWeight: 500 }}>
            🔑 Please enter Student ID
          </Typography>
        ) : Object.values(remainingFees).every((amt) => Number(amt) === 0) ? (
          <Typography variant="h6" align="center" sx={{ width: "100%", color: "green", mt: 2, fontFamily: "Poppins, sans-serif", fontSize: "23px", fontWeight: 500 }}>
            ✅ Full fees is paid
          </Typography>
        ) : (
          dynamicFields.map((key) => (
            <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }} key={key}>
              <TextField
                label={`${key} (Remaining ₹${remainingFees[key] ?? 0})`}
                name={key}
                type="number"
                value={formData[key] || ""}
                onChange={handleChange}
                placeholder={`₹${feePlaceholders[key] ?? 0}`}
                fullWidth
                disabled={remainingFees[key] === 0}
                {...inputProps}
                sx={fieldStyles}
                required
              />
            </Grid>
          ))
        )}

        <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "32%" }}>
          <FormControl {...inputProps} sx={fieldStyles}>
            <InputLabel>Payment Type</InputLabel>
            <Select
              name="paymentType"
              value={formData.paymentType}
              onChange={handleChange}
              fullWidth
              required
            >
              {paymentTypes.map((type) => (
                <MenuItem key={type} value={type}>{type}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={12} md={12} width={{ xs: "100%", md: "100%" }}>
          <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "16px", fontWeight: 500, color: "#333", mb: 1 }}>
            <b>Total:</b> ₹{formData.totalFee} — In Words: {amountWords}
          </Typography>
          <Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "16px", fontWeight: 500, color: "#d32f2f" }}>
            <b>Yet to Pay:</b> ₹{formData.yetToPay}
          </Typography>
        </Grid>

        <Grid item xs={12} display="flex" gap={2}>
          <Button onClick={handleSubmit} sx={gradientButtonStyle}>Submit</Button>
          <Button onClick={() => handleReset(false)} variant="outlined" sx={{ ...gradientButtonStyle }}>Reset</Button>
        </Grid>
      </Grid>

      {discountInfo && (
        <Grid item xs={12} sx={{ mt: 3 }}>
          <Box
            sx={{
              background: "linear-gradient(90deg, #f3e8ff 0%, #ede7f6 100%)",
              borderRadius: 3,
              p: 2.5,
              mb: 2,
              border: "1px solid #c6a4ff",
              boxShadow: "0 2px 6px rgba(198, 164, 255, 0.3)",
              transition: "all 0.3s ease",
              "&:hover": {
                boxShadow: "0 4px 12px rgba(198, 164, 255, 0.45)",
                transform: "translateY(-2px)",
              },
            }}
          >
            <Typography
              sx={{
                fontFamily: "Poppins, sans-serif",
                fontWeight: 600,
                color: "#6a1b9a",
                fontSize: "16px",
                mb: 0.5,
              }}
            >
              🎁 Discount
            </Typography>
            <Typography
              sx={{
                fontFamily: "Poppins, sans-serif",
                fontSize: "15px",
                color: "#4a148c",
              }}
            >
              Type: <b>{discountInfo.type}  On Tuition Fee</b> —{" "}
              <b style={{ color: "#7b1fa2" }}>{discountInfo.percentage}%</b> (
              ₹{discountInfo.amount})
            </Typography>
          </Box>
        </Grid>
      )}

      {installments.length > 0 && (
        <Grid item xs={12} mt={2}>
          <Box
            sx={{
              background: darkMode ? "#181818" : "linear-gradient(180deg, #faf6ff 0%, #f3e8ff 100%)",
              border: "1px solid #c6a4ff",
              borderRadius: 3,
              p: 2.5,
              boxShadow: "0 2px 6px rgba(198, 164, 255, 0.3)",
            }}
          >
            <Typography
              sx={{
                fontFamily: "Poppins, sans-serif",
                fontWeight: 600,
                color: "#7b1fa2",
                fontSize: "16px",
                mb: 1.5,
              }}
            >
              📅 Installment Schedule
            </Typography>

            {installments.map((inst, index) => (
              <Box
                key={index}
                sx={{
                  mb: 1.2,
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: darkMode ? "#292929" : "#fff",
                  border: "1px solid rgba(198, 164, 255, 0.3)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: darkMode ? "#333" : "#f5edff",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Typography
                  sx={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: "14px",
                    color: darkMode ? "#e0d4ff" : "#4a148c",
                    lineHeight: 1.8,
                  }}
                >
                  <b>Installment {inst.installment}</b>:{" "}
                  <span style={{ color: "#7b1fa2", fontWeight: 900, fontSize: 16 }}>{inst.percentage}%</span> — ₹{inst.amount}
                  <br />

                  <b>Paid:</b>{" "}
                  <span style={{ color: inst.paid > 0 ? "#2e7d32" : "#9e9e9e", fontWeight: 900, fontSize: 16 }}>
                    ₹{inst.paid}
                  </span>{" "}
                  &nbsp;&nbsp;
                  <b>Remaining:</b>{" "}
                  <span style={{ color: inst.remaining > 0 ? "#d32f2f" : "#2e7d32", fontWeight: 900, fontSize: 16 }}>
                    ₹{inst.remaining}
                  </span>
                  <br />

                  <b>Duration:</b> {inst.start_date} → {inst.end_date}
                  <br />

                  <b>Status:</b>{" "}
                  <span
                    style={{
                      color:
                        inst.status === "Paid"
                          ? "#2e7d32"
                          : inst.status === "Partially Paid"
                            ? "#ef6c00"
                            : inst.status === "Pending"
                              ? "#d32f2f"
                              : "#7b1fa2",
                      fontWeight: 600,
                    }}
                  >
                    {inst.status}
                  </span>

                  
                </Typography>

              </Box>
            ))}
          </Box>
        </Grid>
      )}
{previousPending.length > 0 && (
  <Grid item xs={12} mt={3}>
    <Box
      sx={{
        background: darkMode ? "#1c1c1c" : "#fff9e6",
        border: "1px solid #ffcc80",
        borderRadius: 3,
        p: 2.5,
        boxShadow: "0 2px 6px rgba(255,165,0,0.35)",
      }}
    >
      <Typography
        sx={{
          fontFamily: "Poppins, sans-serif",
          fontWeight: 600,
          fontSize: "18px",
          color: "#e65100",
          mb: 2,
        }}
      >
        ⚠ Previous Year Pending Fees
      </Typography>

      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#ffe0b2" }}>
            <th style={tableHead}>Academic Year</th>
            <th style={tableHead}>Class</th>
            <th style={tableHead}>Total Fees</th>
            <th style={tableHead}>Paid</th>
            <th style={tableHead}>Remaining</th>
            <th style={tableHead}>Status</th>
          </tr>
        </thead>
        <tbody>
          {previousPending.map((item, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={tableCell}>{item.academic_year}</td>
              <td style={tableCell}>{item.class}</td>
              <td style={tableCell}>₹{item.total_fee}</td>
              <td style={tableCell}>₹{item.paid}</td>
              <td style={{ ...tableCell, fontWeight: "bold", color: "#d32f2f" }}>
                ₹{item.remaining}
              </td>
              <td style={tableCell}>
                {item.remaining > 0 ? (
                  <span style={badgeStyle("red")}>Pending</span>
                ) : (
                  <span style={badgeStyle("green")}>Cleared</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  </Grid>
)}


      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default FeeCollection;
