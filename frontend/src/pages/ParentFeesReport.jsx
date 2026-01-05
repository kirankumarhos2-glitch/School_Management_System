import React, { useEffect, useState } from "react";
import {
  Typography,
  Container,
  Box,
  Paper,
  Chip,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Snackbar,
  Alert,
  Tab,
  Tabs,
  Button
} from "@mui/material";

import { styled } from "@mui/material/styles";
import { motion } from "framer-motion";

import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import EventIcon from "@mui/icons-material/Event";
import DownloadIcon from "@mui/icons-material/Download";

import API from "../api";


/* -----------------------------------------
     Styled Dashboard Card Components
------------------------------------------*/
const StatCard = styled(motion(Paper))(({ theme }) => ({
  borderRadius: 20,
  padding: "24px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  height: "150px",
  boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
  cursor: "pointer",
  background: theme.palette.mode === "dark" ? "#2a2a2a" : "#F3F4FF",
  transition: "all 0.4s ease",
  
}));

const IconWrapper = styled(motion.div)({
  borderRadius: "50%",
  width: 45,
  height: 45,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 24,
  color: "#fff",
  background: "linear-gradient(135deg, #6a3fb3, #b36ff6)",
  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
});

const LabelText = styled(Typography)({
  fontSize: "1rem",
  fontWeight: 600,
  fontFamily: "'Poppins', sans-serif",
  background: "linear-gradient(90deg, #6a3fb3, #b36ff6)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
});

const ValueText = styled(Typography)(({ theme }) => ({
  fontSize: "1.2rem",
  fontWeight: 800,
  color: theme.palette.mode === "dark" ? "#fff" : "#2f2f2f",
  fontFamily: "'Nunito', sans-serif",
}));


/* -----------------------------------------
                PAGE COMPONENT
------------------------------------------*/
function FeesOfReport() {
  const [tabValue, setTabValue] = useState(0);
  const [toast, setToast] = useState({ open: false, message: "" });

  const [feeData, setFeeData] = useState(null);
  const [feeStructure, setFeeStructure] = useState({});
  const [paymentHistory, setPaymentHistory] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;

    const parentId = JSON.parse(storedUser)?.id;

    API.post("/parent-fees", { parent_id: parentId })
      .then((res) => {
        setFeeData(res.data);
        setPaymentHistory(res.data?.history || []);
        setFeeStructure(res.data?.feeStructure || {});
      })
      .catch(console.log);
  }, []);

  const handleTabChange = (event, newValue) => setTabValue(newValue);

  const handlePrint = (row) => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <h2>Receipt No: ${row.receipt_no}</h2>
      <p><b>Date:</b> ${row.date}</p>
      <p><b>Amount:</b> ₹${row.amount}</p>
      <p><b>Payment Type:</b> ${row.payment_type}</p>
      <p><b>Status:</b> Paid</p>
    `);

    printWindow.document.close();
    printWindow.print();
  };


  return (
    <Box sx={{ flexGrow: 1, minHeight: "100vh", bgcolor: "#f4f6f8", pb: 10 }}>
      <Container maxWidth="lg" sx={{ mt: 4 }}>

        {/* -------- DASHBOARD STYLE CARDS -------- */}
        <Box sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(3,1fr)" },
          gap: 3, px: 2, mb: 4
        }}>
          

          <StatCard>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <IconWrapper><EventIcon /></IconWrapper>
              <LabelText>Academic Year</LabelText>
            </Box>
            <ValueText>{feeData?.academicYear || "-"}</ValueText>
          </StatCard>

          <StatCard>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <IconWrapper><AccountBalanceWalletIcon /></IconWrapper>
              <LabelText>Total Paid</LabelText>
            </Box>
            <ValueText>₹{feeData?.total_paid || 0}</ValueText>
          </StatCard>


          <StatCard>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <IconWrapper><AccountBalanceWalletIcon /></IconWrapper>
              <LabelText>Pending</LabelText>
            </Box>
            <ValueText>₹{feeData?.total_due || 0}</ValueText>
          </StatCard>
        </Box>

        {/* -------- TAB SECTION -------- */}
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Fee Structure" />
            <Tab label="Payment History" />
          </Tabs>
        </Box>


        {/* -------- FEE STRUCTURE TAB -------- */}
      {tabValue === 0 && (
  <Paper 
    elevation={0}
    sx={{ 
      p: 3, 
      borderRadius: 3, 
      border: "1px solid #e5e7eb", 
      maxWidth: 650, 
      mx: "auto"
    }}
  >
    <Typography 
      variant="h6" 
      fontWeight="bold" 
      sx={{ mb: 3, textAlign: "center" }}
    >
      Class {feeData?.className} — Academic Year {feeData?.academicYear}
    </Typography>

    {Object.keys(feeStructure).length === 0 ? (
      <Typography textAlign="center" color="gray">
        No fee structure available.
      </Typography>
    ) : (
      <Box>
        {/* Table-like UI */}
        {Object.entries(feeStructure).map(([key, value], index) => (
          <Box 
            key={index}
            sx={{ 
              display: "flex",
              justifyContent: "space-between",
              p: 2,
              borderBottom: "1px solid #f1f1f1",
              transition: ".2s",
              "&:hover": { background: "#fafafa" }
            }}
          >
            <Typography sx={{ fontSize: 16, color: "#444" }}>
              {key.replace(/([A-Z])/g, " $1")}
            </Typography>
            <Typography fontWeight="bold">₹{value}</Typography>
          </Box>
        ))}

        {/* Total Row */}
        <Box 
          sx={{ 
            display: "flex", 
            justifyContent: "space-between", 
            p: 2, 
            mt: 1,
            background: "#f3f4ff",
            borderRadius: 2
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Total
          </Typography>
          <Typography variant="h6" fontWeight="bold" sx={{ color: "#6a3fb3" }}>
            ₹{feeData?.feeTotal}
          </Typography>
        </Box>
      </Box>
    )}
  </Paper>
)}



        {/* -------- PAYMENT HISTORY TAB -------- */}
        {tabValue === 1 && (
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ bgcolor: "#eee" }}>
                <TableRow>
                  <TableCell><b>Date</b></TableCell>
                  <TableCell><b>Receipt No</b></TableCell>
                  <TableCell><b>Amount</b></TableCell>
                  <TableCell><b>Payment Type</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell><b>Action</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>

                {paymentHistory.length > 0 ? paymentHistory.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{row.receipt_no}</TableCell>
                    <TableCell>₹{row.amount}</TableCell>
                    <TableCell>{row.payment_type}</TableCell>
                    <TableCell><Chip label="Paid" color="success" size="small" /></TableCell>
                    <TableCell>
                      <Button startIcon={<DownloadIcon />} onClick={() => handlePrint(row)}>Print</Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">No records found</TableCell>
                  </TableRow>
                )}

              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Snackbar open={toast.open} autoHideDuration={3000}>
          <Alert>{toast.message}</Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}

export default FeesOfReport;
