
import React, { useState, useRef, useEffect } from "react";
import API from "../api";
// import axios from "axios";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  Button,
  InputAdornment,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  useMediaQuery,
  Pagination,
  Stack
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useNavigate } from "react-router-dom";


const FeeCollectionReport = () => {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [selectedStudent, setSelectedStudent] = useState(null);

  const printRef = useRef();

  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    class: "",
    paymentType: "",
    feeStatus: "",
    fromDate: "",
    toDate: "",
    installment: "",
  });

  // const [filters, setFilters] = useState({
  //   class: "",
  //   paymentType: "",
  //   fromDate: "",
  //   toDate: "",
  // });

  const [allFeeData, setAllFeeData] = useState([]);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [filteredPendingDataa, setFilteredPendingDataa] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [classOptions, setClassOptions] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPending, setShowPending] = useState(false);
  const [pendingData, setPendingData] = useState([]);
  const [collections, setCollections] = useState([]);
  const [feeDataState, setFeeDataState] = useState([]);
  const [reports, setReports] = useState([]);
  const [installments, setInstallments] = useState([]);
  const [selectedInstallment, setSelectedInstallment] = useState("");
  const [feeItems, setFeeItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

const applyFilters = () => {
  if (!Array.isArray(allFeeData) || allFeeData.length === 0) return;

  const filtered = allFeeData.filter((row) => {
    const matchesClass = !filters.class || row.className === filters.class;
    const matchesPaymentType = !filters.paymentType || row.paymentType === filters.paymentType;

    const paidDate = row.paidOn ? new Date(row.paidOn) : null;
    const matchesDate =
      (!filters.fromDate || (paidDate && paidDate >= new Date(filters.fromDate))) &&
      (!filters.toDate || (paidDate && paidDate <= new Date(filters.toDate)));

    const matchesInstallment =
      !selectedInstallment ||
      String(row.installment) === String(selectedInstallment) ||
      String(row.installment_no) === String(selectedInstallment);

    return matchesClass && matchesPaymentType && matchesDate && matchesInstallment;
  });

  // Update the tables 
  setFilteredData(filtered);
  setFilteredPendingDataa(filtered.filter((r) => r.status === "Unpaid" || r.remaining > 0));
};

useEffect(() => {
  fetchReports(); // fetch data
  applyFilters(); // apply unified filters
}, [filters, selectedInstallment, allFeeData]);

  useEffect(() => {
    if (!selectedInstallment || !installments) return;
  
    const selected = installments.find(
      (inst) => String(inst.installment) === String(selectedInstallment)
    );
  
    if (selected) {
      setFilters((prev) => ({
        ...prev,
        fromDate: selected.startDate,
        toDate: selected.endDate,
      }));
    }
  }, [selectedInstallment]);
  
  useEffect(() => {
    if (selectedStudent?.feeStructure) {
      const paidDetails = selectedStudent?.paid_details || {};

      const items = Object.entries(selectedStudent.feeStructure).map(([key, value]) => {
        const label = key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (str) => str.toUpperCase());

        return {
          label,
          amount: Number(value) || 0,
          paid: Number(paidDetails[key]) || 0, // <-- match paid amount if exists
        };
      });

      setFeeItems(items);
    } else {
      setFeeItems([]);
    }
  }, [selectedStudent]);

  useEffect(() => {
    const filtered = data.filter((d) => {
      const matchesClass = filters.class ? d.className === filters.class : true;
      const matchesPaymentType = filters.paymentType ? d.paymentType === filters.paymentType : true;
      const matchesFeeStatus = filters.feeStatus ? d.status === filters.feeStatus : true;

      const fromDateValid = filters.fromDate ? d.paidOnRaw >= new Date(filters.fromDate) : true;
      const toDateValid = filters.toDate ? d.paidOnRaw <= new Date(filters.toDate) : true;

      // ✅ Installment-based filter (by paidOn date range)
      let matchesInstallment = true;
      if (selectedInstallment) {
        const selected = installments.find((i) => i.installment === selectedInstallment);
        if (selected) {
          const start = new Date(selected.start_date);
          const end = new Date(selected.end_date);
          const paid = new Date(d.paidOnRaw);
          matchesInstallment = paid >= start && paid <= end;
        }
      }

      return (
        matchesClass &&
        matchesPaymentType &&
        matchesFeeStatus &&
        fromDateValid &&
        toDateValid &&
        matchesInstallment
      );
    });

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [data, filters, searchTerm, selectedInstallment, installments]);

// ✅ Automatically filter Pending Data whenever filters or search term changes
useEffect(() => {
  if (!Array.isArray(pendingData)) return;

  const filtered = pendingData
    .filter((d) => {
      const matchesClass = filters.class ? d.className === filters.class : true;

      const matchesFeeStatus =
        filters.feeStatus === "Pending"
          ? d.remaining > 0
          : filters.feeStatus === "Paid"
          ? d.remaining === 0
          : true;

      return matchesClass && matchesFeeStatus;
    })
    .filter((d) =>
      [d.name, d.className, d.studentId].some((field) =>
        field?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );

  setFilteredPendingDataa(filtered);
}, [pendingData, filters, searchTerm]);


  // ----- API 1: FOR reports -----
  const fetchReports = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await API.get("/fees-collection/reports");
      const payload = res.data || []; // <-- just res.data, not res.data.data

      const normalized = payload.map((r) => ({
        studentId: r.student_id ?? "",
        name: r.name ?? "",
        className: r.class ?? "",
        paymentType: r.payment_type ?? "",
        status: r.status ?? "",
        receipt: r.receipt_no ?? "",
        paidOn: r.paid_on
          ? new Date(r.paid_on).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
          : "",
        paidOnRaw: r.paid_on ? new Date(r.paid_on) : null,
        amount: Number(r.amount ?? 0),
        yetToPay: Number(r.yet_to_pay ?? 0),
        feeStructure: r.fee_structure || {},
        paid_details: r.paid_details || {},
      }));

      console.log("Normalized Data:", normalized);

      setData(normalized);

      const uniqueClasses = [...new Set(normalized.map((c) => c.className))];
      setClassOptions(uniqueClasses);
    } catch (err) {
      console.error("Error fetching reports:", err);
      setErrorMessage("Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

// const fetchReports = async () => {
//   setLoading(true);
//   setErrorMessage("");

//   try {
//     const res = await API.get("/fees-collection/reports");
//     const payload = res.data || [];

//     // --- STEP 1: Group receipts by student ID ---
//     const grouped = payload.reduce((acc, r) => {
//       if (!acc[r.student_id]) acc[r.student_id] = [];
//       acc[r.student_id].push(r);
//       return acc;
//     }, {});

//     // --- STEP 2: Build normalized array ---
//     const normalized = Object.values(grouped).flatMap((receipts) => {
//       const first = receipts[0];
//       const discounts = Array.isArray(first.discounts) ? first.discounts : [];
//       const discountType = discounts.length ? discounts[0].discount_name : "N/A";
//       const discountPercent = discounts.length ? Number(discounts[0].percentage || 0) : 0;

//       const feeStructure = first.fee_structure || {};
//       const tuitionFee = Number(feeStructure.tuitionFee || 0);
//       const examFee = Number(feeStructure.examFee || 0);
//       const libraryFee = Number(feeStructure.libraryFee || 0);
//       const transportFee = Number(feeStructure.transportFee || 0);
//       const totalFee = tuitionFee + examFee + libraryFee + transportFee;

//       // Apply discount only once per student (on tuition fee)
//       const discountAmount = (tuitionFee * discountPercent) / 100;
//       const totalAfterDiscount = totalFee - discountAmount;

//       // Total paid across all receipts
//       const totalPaid = receipts.reduce((sum, r) => sum + Number(r.amount || 0), 0);
//       const yetToPay = Math.max(totalAfterDiscount - totalPaid, 0);

//       // Determine overall status
//       const overallStatus = yetToPay === 0 ? "Paid" : "Pending";

  
//       return receipts.map((r) => ({
//         studentId: r.student_id ?? "",
//         name: r.name ?? "",
//         className: r.class ?? "",
//         paymentType: r.payment_type ?? "",
//         status: overallStatus, // ✅ overall combined status
//         receipt: r.receipt_no ?? "",
//         paidOn: r.paid_on
//           ? new Date(r.paid_on).toLocaleDateString("en-IN", {
//               day: "2-digit",
//               month: "short",
//               year: "numeric",
//             })
//           : "",
//         amount: Number(r.amount || 0),
//         discountType,
//         discountPercent,
//         discountAmount,
//         totalFee,
//         totalAfterDiscount,
//         totalPaid,
//         yetToPay,
//       }));
//     });

//     console.log("✅ Final Normalized Data:", normalized);
//     setData(normalized);

//     const uniqueClasses = [...new Set(normalized.map((c) => c.className))];
//     setClassOptions(uniqueClasses);
//   } catch (err) {
//     console.error("Error fetching reports:", err);
//     setErrorMessage("Failed to load reports.");
//   } finally {
//     setLoading(false);
//   }
// };


  useEffect(() => {
    API
      .get("/installments") // update your actual API URL
      .then((res) => {
        if (Array.isArray(res.data)) {
          setInstallments(res.data);
        }
      })
      .catch((err) => {
        console.error("Error fetching installments:", err);
      });
  }, []);

  const filteredPendingData = pendingData
  .filter((d) => {
    const matchesClass = filters.class ? d.class === filters.class : true;
    const matchesFeeStatus =
      filters.feeStatus === "Pending"
        ? d.remaining > 0
        : filters.feeStatus === "Paid"
          ? d.remaining === 0
          : true;

    return matchesClass && matchesFeeStatus;
  })
  .filter((d) =>
    [d.name, d.class, d.studentId].some((field) =>
      field?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );


  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedStudents = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const totalPendingPages = Math.ceil(filteredPendingData.length / rowsPerPage);
  const paginatedPending = filteredPendingData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // ----- API 2: pending Stauts -----
  const fetchPendingForAllStudents = async () => {
    setShowPending(true);
    setPendingData([]);
    setCurrentPage(1);

    try {
      const res = await API.get(`/fees-collection/pending`);
      const payload = res.data; // assuming API returns an array

      if (!Array.isArray(payload)) throw new Error("Invalid response");

      const pendingResults = payload.map((student) => ({
        studentId: student.student_id,
        name: student.name,
        className: student.class,
        totalFee: Number(student.total_fee ?? 0),
        net_total_fee: Number(student.net_total_fee ?? 0),
        discount_amount: Number(student.discount_amount ?? 0),
        discount_percentage: Number(student.discount_percentage ?? 0),
        discount_type: student.discount_type,
        paid: Number(student.paid ?? 0),
        remaining: Number(student.yet_to_pay ?? 0),
      }));

      setPendingData(pendingResults);
    } catch (err) {
      console.error("Error fetching pending students:", err);
      setErrorMessage("Failed to fetch pending status.");
    }
  };

  // ----- API 3: Make Payment -----
  const handleMakePayment = async (studentId) => {
    try {
      // Call the API for pending fees
      const res = await API.get( `/fees-collection/student-make-payment/${studentId}`
      );

      const data = res.data;
      const student = data.student;
      const pendingAmount = data.yet_to_pay; // total pending
      const pendingBreakup = data.remaining; // detailed fee structure

      // Check if there is any pending fee
      if (!pendingAmount || pendingAmount <= 0) {
        alert("No pending fees for this student");
        return;
      }


      // Navigate to FeeCollection page with student details and pending info
      navigate("/FeeCollection", {
        state: {
          studentId: student.student_id,
          name: `${student.first_name} ${student.middle_name} ${student.last_name}`,
          studentClass: student.currentClass,
          suggestedAmount: pendingAmount,
          pendingBreakup: pendingBreakup, // detailed breakdown
        },
      });
    } catch (err) {
      console.error("Failed to fetch pending for payment:", err);
      alert("Could not fetch payment details. Try again.");
    }
  };

  const grandTotal = filteredData.reduce(
    (sum, row) => sum + (row.amount || 0),
    0
  );

  const grandTotals1 = filteredPendingDataa?.reduce(
    (totals, row) => {
      totals.totalFee += row.totalFee || 0;
      totals.discount_amount += row.discount_amount || 0;
      totals.net_total_fee += row.net_total_fee || 0;
      totals.paid += row.paid || 0;
      totals.remaining += row.remaining || 0;
      return totals;
    },
    { totalFee: 0, paid: 0, remaining: 0, discount_amount: 0, net_total_fee: 0 }
  );

  const prepareReceipt = async (row) => {
    setSelectedStudent(row);
    // Wait for React to re-render hidden receipt
    await new Promise((resolve) => setTimeout(resolve, 300));
    return printRef.current;
  };


  const handleDownloadPDF = async (row) => {
    try {
      setSelectedStudent(row);
      await new Promise((resolve) => setTimeout(resolve, 500));
      const element = printRef.current;
      if (!element) {
        console.error("Receipt element not found!");
        return;
      }
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
      pdf.save(`Fee_Receipt_${row.receipt || row.name}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const handlePrint = async (row) => {
    try {
      const element = await prepareReceipt(row);
      const printWindow = window.open("", "_blank");

      printWindow.document.write(`
      <html>
        <head>
          <title>Fee Receipt - ${row.receipt}</title>
        
               <style>
            body {
              font-family: 'Segoe UI', sans-serif;
              padding: 40px;
              background-color: #fff;
              color: #333;
            }
            .receipt-page {
              border: 2px dashed #333;
              padding: 30px;
              border-radius: 12px;
              // background: #fff url('https://i.ibb.co/ZBqQ3Vy/watermark-logo.png') center center no-repeat;
              background-size: 280px;
              margin-bottom: 60px;
              page-break-after: always;
            }
            .header {
              text-align: center;
              color: #3f51b5;
              padding-bottom: 8px;
              border-bottom: 2px solid #3f51b5;
              margin-bottom: 16px;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              text-transform: uppercase;
            }
            .header small {
              font-size: 12px;
              color: #555;
            }
            .copy-label {
              text-align: right;
              font-size: 13px;
              font-weight: bold;
              color: #444;
              margin-bottom: 10px;
            }
            .info {
              display: flex;
              flex-wrap: wrap;
              font-size: 14px;
              margin-bottom: 20px;
              justify-content: space-between;
            }
            .info div {
              width: 48%;
              margin-bottom: 6px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
              font-size: 14px;
            }
            th, td {
              border: 1px solid #777;
              padding: 8px;
              text-align: left;
            }
            th {
              background: #e0e0e0;
            }
            .amount-words, .notes {
              font-size: 14px;
              margin-bottom: 12px;
            }
            .footer {
              display: flex;
              justify-content: space-between;
              margin-top: 30px;
              font-size: 13px;
            }
            .signature {
              text-align: right;
              font-weight: bold;
            }
            @media print {
              button { display: none; }
              .receipt-page { page-break-after: always; }
            }
          </style>
        </head>
        <body>${element.innerHTML}</body>
      </html>
    `);

      printWindow.document.close();
      printWindow.print();
    } catch (error) {
      console.error("Error printing receipt:", error);
    }
  };
  const anyFilterSelected = Object.values(filters).some((val) => val !== "");
 
  
  const getButtonGradient = () =>
    darkMode
      ? "linear-gradient(to right, #3b3054, #5f4b8b)"
      : "linear-gradient(to right, #6a3fb3, #bca7f3)";

      const handleChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
      };
      

  const inputProps = {
    fullWidth: true,
    variant: "outlined",
    size: "small",
  };

  const fieldStyles = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": {
        borderColor: darkMode ? "#a4a3a5ff" : "#7b1fa2",
      },
      "&:hover fieldset": {
        borderColor: darkMode ? "#c19fff" : "#9c27b0",
      },
      "&.Mui-focused fieldset": {
        borderColor: darkMode ? "#b265f3" : "#b265f3",
        borderWidth: "2px",
      },
      backgroundColor: darkMode ? "#1c1c1e" : "#fff",
      fontFamily: "'Poppins', sans-serif",
    },
    "& .MuiInputBase-input": {
      color: darkMode ? "#fff" : "#000",
      fontFamily: "'Poppins', sans-serif",
    },
    "& .MuiInputLabel-root": {
      color: darkMode ? "#ccc" : "#555",
      fontFamily: "'Poppins', sans-serif",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: darkMode ? "#e0b3ff" : "#7b1fa2",
      fontFamily: "'Poppins', sans-serif",
    },
  };

  const handleExport = () => {
    const exportData = filteredData.map((row, index) => ({
      "SL No": index + 1,
       StudentId: row.studentId,
      Class: row.className,
      Name: row.name,
      "Payment Type": row.paymentType,
      Status: row.status,
      "Receipt Number": row.receipt,
      "Paid On": row.paidOn,
      Amount: row.amount,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Fee Report");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const dataBlob = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
    saveAs(dataBlob, "Fee_Collection_Report.xlsx");
  };


  const handleExport1 = () => {
    if (!filteredPendingData || filteredPendingData.length === 0) {
      alert("No data available to export!");
      return;
    }

    const sortedData = [...filteredPendingData].sort((a, b) =>
      b.studentId.localeCompare(a.studentId)
    );

    const exportData = sortedData.map((row, index) => ({
      "SL No": index + 1,
      "Student ID": row.studentId,
      Name: row.name,
      Class: row.className,
      "Total Fee": `₹${row.totalFee.toLocaleString("en-IN")}`,
      "Dicount  On Tuition Fee": `₹${Number(row.discount_amount).toLocaleString("en-IN")}`,
      "Net Total amount": `₹${Number(row.net_total_fee ?? 0).toLocaleString("en-IN")}`,
      "Paid Amount": `₹${row.paid.toLocaleString("en-IN")}`,
      "Discount percentage": `${Number(row.discount_percentage ?? 0)}%`,
      "Discount Type": row.discount_type,
      "Yet to Pay": `₹${row.remaining.toLocaleString("en-IN")}`,
      Status: row.remaining > 0 ? "Pending" : "Paid",

    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pending Fee Report");

    const colWidths = Object.keys(exportData[0]).map((key) => ({
      wch: Math.max(
        key.length,
        ...exportData.map((row) => String(row[key]).length)
      ),
    }));
    worksheet["!cols"] = colWidths;

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const dataBlob = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
    saveAs(dataBlob, "Fee_Collection_Pending.xlsx");
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ px: 2, py: 2 }}>
          <Box mb={2}>
            <Grid
              container
              spacing={1.5}
              alignItems="center"
              sx={{
                flexWrap: "wrap",
                justifyContent: { xs: "flex-start", sm: "flex-start" },
              }}
            >
              <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "86%" }}>
                <TextField
                  variant="outlined"
                  placeholder="Search Name or Id......."
                  fullWidth
                  size="small"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FaSearch size={14} />
                      </InputAdornment>
                    ),
                  }}
                  {...inputProps}
                  sx={fieldStyles}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "12%" }}>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={fetchPendingForAllStudents}
                  sx={{
                    backgroundColor: "#f57c00",
                    textTransform: "none",
                    borderRadius: 2,
                    color: "#fff",
                    fontFamily: "'Poppins', sans-serif",
                    lineHeight: 2.35,
                  }}
                >
                  Check Status
                </Button>
              </Grid>
            </Grid>
          </Box>

          <Paper
            sx={{
              p: 3,
              mb: 4,
              fontFamily: "'Poppins', sans-serif'",
              bgcolor: darkMode ? "rgba(0,0,0,1)" : "",
            }}
            elevation={3}
          >
            <Box mb={4}>
              <Grid
                container
                spacing={1.2}
                sx={{
                  justifyContent: { xs: "space-between", sm: "flex-start" },
                  flexWrap: "wrap",
                }}
              >
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  width={{ xs: "100%", md: "18%" }}
                >
                  <TextField
                    select
                    name="class"
                    value={filters.class}
                    onChange={handleChange}
                    fullWidth
                    size="small"
                    label="Class"
                    {...inputProps}
                    sx={fieldStyles}
                  >
                    <MenuItem value="">All</MenuItem>
                    {classOptions.map((className, idx) => (
                      <MenuItem key={idx} value={className}>
                        {className}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  width={{ xs: "100%", md: "18%" }}
                >
                  <TextField
                    select
                    name="paymentType"
                    value={filters.paymentType}
                    onChange={handleChange}
                    label="Payment Type"
                    fullWidth
                    size="small"
                    {...inputProps}
                    sx={fieldStyles}
                  >
                    <MenuItem value=""></MenuItem>
                    <MenuItem value="Net Banking">Net Banking</MenuItem>
                    <MenuItem value="Cash">Cash</MenuItem>
                    <MenuItem value="UPI">UPI</MenuItem>
                    <MenuItem value="Card">Card</MenuItem>
                  </TextField>
                </Grid>


                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  width={{ xs: "100%", md: "18.5%" }}
>
                  <TextField
                    name="fromDate"
                    type="date"
                    value={filters.fromDate}
                    onChange={handleChange}
                    label="From Date"
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                    size="small"
                    {...inputProps}
                    sx={fieldStyles}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "18.5%" }}>
                  <TextField
                    name="toDate"
                    type="date"
                    value={filters.toDate}
                    onChange={handleChange}
                    label="To Date"
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                    size="small"
                    {...inputProps}
                    sx={fieldStyles}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "21%" }}>
                  <TextField
                    select
                    name="installment"
                    value={selectedInstallment}
                    onChange={(e) => setSelectedInstallment(e.target.value)}
                    fullWidth
                    label="Select Installment"
                    size="small"
                    {...inputProps}
                    sx={fieldStyles}
                  >
                    <MenuItem value="">All</MenuItem>
                    {Array.isArray(installments) &&
                      installments.map((inst) => (
                        <MenuItem key={inst.id} value={inst.installment}>
                         Installment {inst.installment} ({inst.percentage}%)
                        </MenuItem>
                      ))}
                  </TextField>
                </Grid>
              </Grid>
            </Box>

            {!showPending && (
              <Box display="flex" gap={3} flexDirection={{ xs: "column", md: "row" }}>
                <Grid item xs={12} sm={6} md={4} width={{ xs: "100%", md: "100%" }}>
                  <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>

                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} >
                      <Typography variant="h6"> Fee Recepit Table</Typography>
                      <Stack direction="row" spacing={1.5}>

                        <Button variant="contained"
                          size="small"
                          onClick={handleExport}
                          sx={{ backgroundColor: "#162c99", color: "#fff", textTransform: "none", borderRadius: 2,}}
                         >
                          Export
                        </Button>
                      </Stack>
                    </Box>
                    {anyFilterSelected ? (
                      <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 3, overflowX: "auto", width: "100%" }}>
                        <Table
                          sx={{
                            border: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                            "& thead th": {
                              backgroundColor: darkMode ? "#2c2f3e" : "#f4f0ff",
                              fontWeight: "bold",
                              fontSize: "0.85rem",
                              padding: "6px 10px",
                              borderRight: `1px solid ${darkMode ? "#444" : "#ddd"
                                }`,
                            },
                            "& tbody td": {
                              padding: "6px 10px",
                              backgroundColor: darkMode ? "#1d1d20" : "",
                              borderRight: `1px solid ${darkMode ? "#444" : "#ddd"
                                }`,
                              fontSize: "0.85rem",
                            },
                          }}
                        >
                          <TableHead>
                            <TableRow>
                              {[
                                "SL No",
                                "Class",
                                "Student Id",
                                "Name",
                                "Payment Type",
                                "Status",
                                "Receipt Number",
                                "Paid On",
                                // "Total Fee",
                                // "Discount Type",
                                // "Discount %",
                                // "Discount Amount",
                                // "After Discount",
                                "Paid Amount",
                                // "Yet to Pay",
                                "Action",
                            
                              ]
                                .map((head, i) => (
                                <TableCell key={i}>
                                  <Typography
                                    fontWeight={550}
                                    color={darkMode ? "white" : "black"}
                                    fontSize={14}
                                  >
                                    {head}
                                  </Typography>
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map((row, index) => (
                              <TableRow key={index} hover>
                                <TableCell>{(currentPage - 1) * rowsPerPage + index + 1}</TableCell>
                                <TableCell>{row.className}</TableCell>
                                <TableCell>{row.studentId}</TableCell>
                                <TableCell>{row.name}</TableCell>
                                <TableCell>{row.paymentType}</TableCell>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  color:
                                    row.status === "Paid"
                                      ? "#2e7d32"
                                      : row.status === "Unpaid"
                                        ? "#d32f2f"
                                        : "#6c757d",
                                }}>
                                  {row.status}
                                </TableCell>
                                <TableCell>{row.receipt}</TableCell>
                                <TableCell>{row.paidOn}</TableCell>

                                {/* <TableCell>
                                  {Number(row.totalFee ?? 0).toLocaleString("en-IN")}
                                </TableCell>
                                <TableCell>{row.discountType || "-"}</TableCell>
                                <TableCell>
                                  {row.discountPercent ? `${Number(row.discountPercent)}%` : "-"}
                                </TableCell>
                                <TableCell>
                                  {Number(row.discountAmount ?? 0).toLocaleString("en-IN")}
                                </TableCell>
                                <TableCell>
                                  {Number(row.totalAfterDiscount ?? 0).toLocaleString("en-IN")}
                                </TableCell> */}

                                <TableCell>{Number(row.amount).toLocaleString("en-IN", { style: "currency", currency: "INR" })}</TableCell>

                                {/* <TableCell>
                                  {Number(row.yetToPay ?? 0).toLocaleString("en-IN")}
                                </TableCell> */}



                                
                                <TableCell>
                                  <Box display="flex" gap={1}>
                                    <Button
                                      variant="contained"
                                      size="small"
                                      onClick={() => handleDownloadPDF(row)}
                                      sx={{
                                        width: { xs: "100%", sm: "auto" },
                                        backgroundColor: "#162c99",
                                        textTransform: "none",
                                        borderRadius: 2,
                                        color: "#fff",
                                      }}
                                    >
                                      Download
                                    </Button>
                                    <Button
                                      variant="outlined"
                                      size="small"
                                      onClick={() => handlePrint(row)}
                                      sx={{
                                        width: { xs: "100%", sm: "auto" },
                                        backgroundColor: "#162c99",
                                        textTransform: "none",
                                        borderRadius: 2,
                                        color: "#fff",
                                      }}
                                    >
                                      Print
                                    </Button>
                                  </Box>
                                </TableCell>

                              </TableRow>

                            ))}
                            <TableRow
                              sx={{
                                backgroundColor: darkMode ? "#2c2f3e" : "#f4f0ff",
                                fontWeight: "bold",
                              }}
                            >
                              <TableCell colSpan={8} align="center">
                                Grand Total
                              </TableCell>
                              <TableCell>
                                {grandTotal.toLocaleString("en-IN", {
                                  style: "currency",
                                  currency: "INR",
                                })}
                              </TableCell>
                              <TableCell></TableCell>
                            </TableRow>

                          </TableBody>

                        </Table>
                        <Box m={1} display="flex" justifyContent="flex-end">
                          <Pagination
                            count={totalPages}
                            page={currentPage}
                            onChange={(e, page) => setCurrentPage(page)}
                            variant="outlined"
                            color="primary"
                          />
                        </Box>
                      </TableContainer>
                    ) : (
                      <Typography
                        variant="body1"
                        align="center"
                        sx={{
                          mt: 3,
                          p: 3,
                          color: "gray",
                          fontFamily: "Poppins, sans-serif",
                        }}
                      >
                        Please select a filter to view report.
                      </Typography>
                    )}
                  </motion.div>
                </Grid>
              </Box>
            )}

            {showPending && (
              <Box gap={3}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Typography variant="h6"> Fee Status Table</Typography>
                  <Stack direction="row" spacing={1.5}>

                    <Button
                      variant="contained"
                      size="small"
                      onClick={handleExport1}
                      sx={{
                        backgroundColor: "#6d70f9",
                        color: "#fff",
                        textTransform: "none",
                        borderRadius: 2,
                      }}
                    >
                      Export
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => setShowPending(false)}
                      sx={{
                        backgroundColor: "#162c99",
                        color: "#fff",
                        textTransform: "none",
                        borderRadius: 2,
                      }}
                    >
                      Back
                    </Button>
                  </Stack>

                </Box>
                {anyFilterSelected ? (
                  <TableContainer>
                    <Table
                      sx={{
                        border: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                        "& thead th": {
                          backgroundColor: darkMode ? "#2c2f3e" : "#f4f0ff",
                          fontWeight: "bold",
                          fontSize: "0.85rem",
                          padding: "6px 10px",
                          borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                        },
                        "& tbody td": {
                          padding: "6px 10px",
                          backgroundColor: darkMode ? "#1d1d20" : "",
                          borderRight: `1px solid ${darkMode ? "#444" : "#ddd"}`,
                          fontSize: "0.85rem",
                        },
                      }}
                    >
                      <TableHead>
                        <TableRow>
                          <TableCell>Student ID</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Class</TableCell>
                          <TableCell>Total Fee</TableCell>
                          <TableCell>Dicount  On Tuition Fee</TableCell>
                          <TableCell>Net Total amount</TableCell>
                          <TableCell>Paid Amount</TableCell>
                          <TableCell>Discount percentage</TableCell>
                          <TableCell>Discount Type</TableCell>
                          <TableCell>Yet to Pay</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredPendingDataa
                          ?.sort((a, b) => b.studentId.localeCompare(a.studentId))
                          .map((row, i) => (
                            <TableRow key={i}>
                              <TableCell>{row.studentId}</TableCell>
                              <TableCell>{row.name}</TableCell>
                              <TableCell>{row.className}</TableCell>
                              <TableCell> ₹{Number(row.totalFee ?? 0).toLocaleString("en-IN")}</TableCell>
                              <TableCell> ₹{Number(row.discount_amount).toLocaleString("en-IN")}</TableCell>
                              <TableCell> ₹{Number(row.net_total_fee ?? 0).toLocaleString("en-IN")}</TableCell>
                              <TableCell>  ₹{Number(row.paid ?? 0).toLocaleString("en-IN")} </TableCell>
                              <TableCell>{Number(row.discount_percentage ?? 0)}% </TableCell>
                              <TableCell>{row.discount_type} </TableCell>

                              <TableCell sx={{ fontWeight: 600, color: (row.remaining ?? 0) > 0 ? "red" : "green",}}>
                                ₹{Number(row.remaining ?? 0).toLocaleString("en-IN")}
                              </TableCell>

                              <TableCell sx={{ fontWeight: 600,color: (row.remaining ?? 0) > 0 ? "orange" : "green",}}>
                                {(row.remaining ?? 0) > 0 ? "Pending" : "Paid"}
                              </TableCell>

                              <TableCell>
                                {(row.remaining ?? 0) > 0 ? (
                                  <Button
                                    variant="contained"
                                    size="small"
                                    onClick={() => handleMakePayment(row.studentId)}
                                    sx={{
                                      backgroundColor: "#2e7d32",
                                      textTransform: "none",
                                      borderRadius: 2,
                                      color: "#fff",
                                      fontFamily: "'Poppins', sans-serif",
                                    }}
                                  >
                                    Make Payment
                                  </Button>
                                ) : (
                                  "-"
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>

                      <TableRow
                        sx={{
                          backgroundColor: darkMode ? "#2c2f3e" : "#f4f0ff",
                          fontWeight: "bold",
                        }}
                      >
                        <TableCell colSpan={3} align="center">Grand Total</TableCell>
                        <TableCell> ₹{grandTotals1.totalFee.toLocaleString("en-IN")}</TableCell>
                        <TableCell>₹{grandTotals1.discount_amount.toLocaleString("en-IN")}</TableCell>
                        <TableCell> ₹{grandTotals1.net_total_fee.toLocaleString("en-IN")}</TableCell>
                        <TableCell> ₹{grandTotals1.paid.toLocaleString("en-IN")}</TableCell>
                        <TableCell colSpan={2}></TableCell>
                        <TableCell
                          sx={{
                            color: grandTotals1.remaining > 0 ? "red" : "green",
                            fontWeight: 600,
                          }}
                        >
                          ₹{grandTotals1.remaining.toLocaleString("en-IN")}
                        </TableCell>
                      
                      </TableRow>

                    </Table>
                    <Box m={1} display="flex" justifyContent="flex-end">
                      <Pagination
                        count={totalPendingPages}
                        page={currentPage}
                        onChange={(e, page) => setCurrentPage(page)}
                        variant="outlined"
                        color="primary"
                      />
                    </Box>
                  </TableContainer>
                ) : (
                  // Message shown when no filter is selected
                  <Typography
                    variant="body1"
                    align="center"
                    sx={{
                      mt: 3,
                      p: 3,
                      color: "gray",
                      fontFamily: "Poppins, sans-serif",
                    }}
                  >
                    Please select a filter to view report.
                  </Typography>
                )}
              </Box>
            )}
          </Paper>
        </Box>

      </motion.div>
      {/* Hidden Printable Receipt */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: -9999,
          width: "210mm", // A4 width
          padding: 40,
          fontFamily: "'Segoe UI', sans-serif",
          // backgroundColor: "#fff",
        }}
        ref={printRef}
      >
        {selectedStudent && (
          <div
            className="receipt-page"
            style={{
              border: "2px dashed #333",
              padding: 30,
              borderRadius: 12,
              marginBottom: 60,
              backgroundSize: 280,
            }}
          >
            <div
              className="header"
              style={{
                textAlign: "center",
                color: "#3f51b5",
                paddingBottom: 8,
                borderBottom: "2px solid #3f51b5",
                marginBottom: 16,
              }}
            >
              <h2 style={{ margin: 0 }}>XYZ Public School</h2>
              <h3>Fee Receipt</h3>
            </div>

            <div
              className="info"
              style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", fontSize: 14 }}
            >
              <div style={{ width: "48%", marginBottom: 6 }}>
                <b>Student Name:</b> {selectedStudent.name}
              </div>
              <div style={{ width: "48%", marginBottom: 6 }}>
                <b>Class:</b> {selectedStudent.className}
              </div>
              <div style={{ width: "48%", marginBottom: 6 }}>
                <b>Receipt No:</b> {selectedStudent.receipt}
              </div>
              <div style={{ width: "48%", marginBottom: 6 }}>
                <b>Date:</b> {selectedStudent.paidOn}
              </div>
            </div>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: 20,
                fontSize: 14,
              }}
            >
              <thead>
                <tr>
                  <th style={{ border: "1px solid #777", padding: 8 }}>Fee Type</th>
                  <th style={{ border: "1px solid #777", padding: 8 }}>Amount</th>
                  <th style={{ border: "1px solid #777", padding: 8 }}>Amount Paid</th>
                </tr>
              </thead>
              <tbody>
                {feeItems.map((item, i) => (
                  <tr key={i}>
                    <td style={{ border: "1px solid #777", padding: 8 }}>{item.label}</td>
                    <td style={{ border: "1px solid #777", padding: 8 }}>
                      ₹{item.amount.toLocaleString("en-IN")}
                    </td>
                    <td style={{ border: "1px solid #777", padding: 8 }}>
                      ₹{item.paid.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}

                {feeItems.length > 0 && (
                  <>
                    <tr>
                      <td style={{ border: "1px solid #777", padding: 8 }}>
                        <b>Total</b>
                      </td>
                      <td style={{ border: "1px solid #777", padding: 8 }}>
                        <b>
                          ₹
                          {feeItems
                            .reduce((sum, f) => sum + f.amount, 0)
                            .toLocaleString("en-IN")}
                        </b>
                      </td>
                      <td style={{ border: "1px solid #777", padding: 8 }}>
                        <b>
                          ₹
                          {feeItems
                            .reduce((sum, f) => sum + f.paid, 0)
                            .toLocaleString("en-IN")}
                        </b>
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>


            <div className="footer" style={{ display: "flex", justifyContent: "space-between", marginTop: 30, fontSize: 13 }}>
              <div>Paid By: Parent/Guardian</div>
              <div>Authorized Signature</div>
            </div>
          </div>
        )}
      </div>

    </>

  );
};

export default FeeCollectionReport;