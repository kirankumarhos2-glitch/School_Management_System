import React, { useState, useEffect } from "react";
import API from "../api";
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Snackbar,
    Alert,
    MenuItem,
    useTheme,
} from "@mui/material";

export default function AddExpense() {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const [date, setDate] = useState("");
    const [expenseType, setExpenseType] = useState("");
    const [paymentMode, setPaymentMode] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");

    const [pettyCashBalance, setPettyCashBalance] = useState(0);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "info",
    });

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

    // ✅ Fetch current petty cash balance on load
    const fetchPettyCashBalance = async () => {
        try {
            const res = await API.get("/pettycash-balance");
            console.log(res);
            if (res.data) {
                setPettyCashBalance(Number(res.data.remaining_balance));
            }
        } catch (error) {
            console.error("Error fetching petty cash balance:", error);
        }
    };

    useEffect(() => {
        fetchPettyCashBalance();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!date || !expenseType || !paymentMode || !amount) {
            setSnackbar({
                open: true,
                message: "Please fill all required fields.",
                severity: "error",
            });
            return;
        }

        if (parseFloat(amount) > pettyCashBalance) {
            setSnackbar({
                open: true,
                message: "Expense amount exceeds current petty cash balance!",
                severity: "error",
            });
            return;
        }

        const newExpense = {
            date,
            expense_type: expenseType,
            payment_mode: paymentMode,
            amount: parseFloat(amount),
            description,
        };

        try {
            // ✅ Send to backend API
            await API.post("/expenses-store", newExpense);

            setSnackbar({
                open: true,
                message: "Expense added successfully",
                severity: "success",
            });

            // Reset form
            setDate("");
            setExpenseType("");
            setPaymentMode("");
            setAmount("");
            setDescription("");

            // ✅ Refresh petty cash balance
            fetchPettyCashBalance();
        } catch (error) {
            console.error("Error saving expense:", error);
            setSnackbar({
                open: true,
                message: "Failed to save expense",
                severity: "error",
            });
        }
    };

    const handleCloseSnackbar = () =>
        setSnackbar((prev) => ({ ...prev, open: false }));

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
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    fontFamily: "Poppins, sans-serif",
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        width: "70%",
                        maxWidth: "600px",
                        borderRadius: "16px",
                        overflow: "hidden",
                        border: "1px solid #d6b6e9ff",
                        backgroundColor: isDark
                            ? theme.palette.background.paper
                            : "#f9f9ff",
                    }}
                >
                    <Box
                        sx={{ backgroundColor: "#a188f7;", py: 1.5, textAlign: "center" }}
                    >
                        <Typography
                            variant="h6"
                            sx={{
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: "1rem",
                            }}
                        >
                            Add Expenses
                        </Typography>
                    </Box>

                
                    <Box
                        sx={{
                            p: 2,
                            textAlign: "center",
                            bgcolor: "#f3e8ff",
                            borderRadius: 2,
                            mt: 2,
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 700,
                                color: "#4c1d95",
                                letterSpacing: "0.5px",
                            }}
                        >
                            Current Petty Cash Balance: ₹{pettyCashBalance.toFixed(2)}
                        </Typography>
                    </Box>


                    {/* Form */}
                    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
                        {/* Row 1: Date + Expense Type */}
                        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                            <TextField
                                type="date"
                                label="Date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                fullWidth
                                variant="outlined"
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    flex: 1,
                                    width: { xs: "100%", sm: "48%" },
                                    ...inputStyle,
                                }}
                            />

                            <TextField
                                label="Expense Type"
                                value={expenseType}
                                onChange={(e) => setExpenseType(e.target.value)}
                                fullWidth
                                sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
                            />
                        </Box>

                        {/* Row 2: Payment Mode + Amount */}
                        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                            <TextField
                                select
                                label="Payment Mode"
                                value={paymentMode}
                                onChange={(e) => setPaymentMode(e.target.value)}
                                fullWidth
                                variant="outlined"
                                sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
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
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                fullWidth
                                variant="outlined"
                                sx={{ flex: 1, width: { xs: "100%", sm: "48%" }, ...inputStyle }}
                            />
                        </Box>

                        {/* Description */}
                        <TextField
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            fullWidth
                            multiline
                            rows={3}
                            variant="outlined"
                            sx={{ ...inputStyle, mb: 2 }}
                        />

                        {/* Buttons */}
                        <Box
                            sx={{ display: "flex", justifyContent: "center", mt: 3, gap: 2 }}
                        >
                            <Button
                                type="submit"
                                variant="contained"
                                sx={{
                                    bgcolor: "#6366f1",
                                    textTransform: "none",
                                    borderRadius: "25px",
                                    px: 4,
                                    fontFamily: "Poppins",
                                    "&:hover": { bgcolor: "#4f46e5" },
                                }}
                            >
                                Add
                            </Button>
                            <Button
                                type="button"
                                variant="contained"
                                sx={{
                                    bgcolor: "#ef4444",
                                    textTransform: "none",
                                    borderRadius: "25px",
                                    px: 4,
                                    fontFamily: "Poppins",
                                    "&:hover": { bgcolor: "#dc2626" },
                                }}
                                onClick={() => {
                                    setDate("");
                                    setExpenseType("");
                                    setPaymentMode("");
                                    setAmount("");
                                    setDescription("");
                                }}
                            >
                                Cancel
                            </Button>
                        </Box>
                    </Box>
                </Paper>
            </Box>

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
        </Box>
    );
}
