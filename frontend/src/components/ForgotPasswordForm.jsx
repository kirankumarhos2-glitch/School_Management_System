import React, { useState } from "react";
import API from "../api";
import { API_KEY } from "./LoginForm";
import {
  Box,
  TextField,
  Button,
  Typography,
  Snackbar,
  Alert,
} from "@mui/material";
import "../Login.css";
import forgotImg from "../images/illustration.png";

function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    text: "",
    severity: "success", // 'success' | 'error'
  });

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await API.post(
        "/forgot-password",
        { email },
        { headers: { "X-API-KEY": API_KEY } }
      );
      const msg = response.data.message || "OTP sent to your email.";
      setMessage(msg);
      setSnackbar({ open: true, text: msg, severity: "success" });
      setStep(2);
    } catch (err) {
      const errMsg = err.response?.data?.message || "Failed to send OTP.";
      setError(errMsg);
      setSnackbar({ open: true, text: errMsg, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (newPassword !== confirmPassword) {
      const mismatchMsg = "Passwords do not match!";
      setError(mismatchMsg);
      setSnackbar({ open: true, text: mismatchMsg, severity: "error" });
      setLoading(false);
      return;
    }

    try {
      const response = await API.post(
        "/reset-password",
        {
          email,
          otp,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        },
        { headers: { "X-API-KEY": API_KEY } }
      );
      const msg = response.data.message || "Password reset successfully!";
      setMessage(msg);
      setSnackbar({ open: true, text: msg, severity: "success" });
      setStep(3);
    } catch (err) {
      const errMsg = err.response?.data?.message || "Password reset failed.";
      setError(errMsg);
      setSnackbar({ open: true, text: errMsg, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="loginMainDiv">
      <div
        className="LoginBox"
        style={{
          backgroundColor: "#fff",
          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.1)",
          borderRadius: 16,
          padding: "40px 30px",
          width: "100%",
          maxWidth: 950,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Left Illustration */}
        <div
          className="col-sm-12 col-md-12 col-lg-6 d-flex justify-content-center align-items-center"
          style={{ padding: 10 }}
        >
          <img
            src={forgotImg}
            alt="Forgot Password Illustration"
            style={{ maxWidth: "100%", height: "auto" }}
          />
        </div>

        {/* Right Form Section */}
        <div
          className="col-sm-12 col-md-12 col-lg-6 d-flex justify-content-center align-items-center flex-column"
          style={{ padding: 10 }}
        >
          {/* Main Heading */}
          {step === 1 && (
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                mb: 1,
                color: "#A084DD",
                textAlign: "center",
              }}
            >
              Forgot your Password?
            </Typography>
          )}


          {/* Step 1: Forgot Password */}
          {step === 1 && (
            <>
              <Typography
                variant="body2"
                sx={{
                  color: "#555",
                  mb: 3,
                  textAlign: "center",
                }}
              >
                Enter your registered email address to receive an OTP.
              </Typography>

              <form
                onSubmit={handleSendOtp}
                style={{
                  width: "100%",
                  maxWidth: 400,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  variant="outlined"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  sx={{
                    mb: 3,
                  }}
                />

                {error && (
                  <Typography color="error" variant="body2" sx={{ mb: 2 }}>
                    {error}
                  </Typography>
                )}
                {message && (
                  <Typography color="success.main" variant="body2" sx={{ mb: 2 }}>
                    {message}
                  </Typography>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
                    "&:hover": {
                      background: "linear-gradient(90deg, #a58bf1, #5b36a4)",
                    },
                    borderRadius: 2,
                    px: 4,
                    py: 1,
                    fontWeight: 600,
                    color: "#fff",
                    textTransform: "none",
                    alignSelf: "center",
                  }}
                >
                  {loading ? "Sending..." : "Send OTP"}
                </Button>
              </form>
            </>
          )}

          {/* Step 2: Reset Password */}
          {step === 2 && (
            <form
              onSubmit={handleResetPassword}
              style={{ width: "100%", maxWidth: 400 }}
            >
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  color: "#A084DD",
                  textAlign: "center",
                }}
              >
                Reset Password
              </Typography>
              {/* <Typography
                variant="h6"
                sx={{
                  color: "#333",
                  mb: 2,
                  fontWeight: 600,
                  textAlign: "center",
                }}
              >
                Reset Password
              </Typography> */}

              <TextField
                fullWidth
                label="OTP"
                variant="outlined"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                sx={{
                  mb: 2,
                }}
              />

              <TextField
                fullWidth
                label="New Password"
                type="password"
                variant="outlined"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                sx={{
                  mb: 2,
                }}
              />

              <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                variant="outlined"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                sx={{
                  mb: 2,
                }}
              />

              {error && (
                <Typography color="error" variant="body2" sx={{ mb: 2 }}>
                  {error}
                </Typography>
              )}
              {message && (
                <Typography color="success.main" variant="body2" sx={{ mb: 2 }}>
                  {message}
                </Typography>
              )}

              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{
                  background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
                  "&:hover": {
                    background: "linear-gradient(90deg, #a58bf1, #5b36a4)",
                  },
                  borderRadius: 2,
                  px: 4,
                  py: 1,
                  fontWeight: 600,
                  color: "#fff",
                  textTransform: "none",
                  alignSelf: "center",
                  display: "block",
                  mx: "auto",
                  mt: 1,
                }}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </Button>

            </form>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <Box textAlign="center">
              <Typography
                variant="h6"
                sx={{
                  color: "#A084DD",
                  mb: 2,
                  fontWeight: 600,
                }}
              >
                Password Reset Successful
              </Typography>

              <Typography sx={{ color: "#555", mb: 2 }}>
                You can now{" "}
                <a
                  href="/login"
                  style={{
                    color: "#6a3fb3",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  login
                </a>{" "}
                with your new password.
              </Typography>
            </Box>
          )}
        </div>
      </div>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.text}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default ForgotPasswordForm;


// import React, { useState } from "react";
// import API from "../api";
// import { API_KEY } from "./LoginForm";
// import { Box, Paper, TextField, Button, Typography } from "@mui/material";
// import '../Login.css';

// function ForgotPasswordForm() {
//   const [email, setEmail] = useState("");
//   const [otp, setOtp] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [step, setStep] = useState(1); // 1 = send OTP, 2 = verify + reset
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState(null);
//   const [error, setError] = useState(null);

//   const handleSendOtp = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await API.post("/forgot-password", { email }, {
//         headers: { "X-API-KEY": API_KEY },
//       });
//       setMessage(response.data.message || "OTP sent to your email.");
//       setStep(2);
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to send OTP.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleResetPassword = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     if (newPassword !== confirmPassword) {
//       setError("Passwords do not match!");
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await API.post(
//         "/reset-password",
//         {
//           email,
//           otp,
//           new_password: newPassword,
//           new_password_confirmation: confirmPassword, // 👈 MUST MATCH BACKEND EXPECTATION
//         },
//         {
//           headers: { "X-API-KEY": API_KEY },
//         }
//       );

//       setMessage(response.data.message || "Password reset successful!");
//       setStep(1);
//     } catch (err) {
//       setError(err.response?.data?.message || "Password reset failed.");
//     } finally {
//       setLoading(false);
//     }
//   };


//   return (
//     <div className="loginMainDiv" style={styles.container}>
//   <Box
//     sx={{
//       minHeight: "100vh",
//       display: "flex",
//       justifyContent: "center",
//       alignItems: "center",
//       backgroundColor: "#f4f5fa",
//       padding: 2,
//     }}
//   >
//     <Paper
//       elevation={8}
//       sx={{
//         width: "100%",
//         maxWidth: 420,
//         minWidth: 320,
//         padding: 4,
//         borderRadius: 4,
//         textAlign: "center",
//         backgroundColor: "#fff",
//         boxShadow: "0 4px 25px rgba(0,0,0,0.1)",
//         transition: "all 0.3s ease",
//       }}
//     >
//       {/* Step 1: Forgot Password */}
//       {step === 1 && (
//         <form onSubmit={handleSendOtp}>
//           <Box
//             sx={{
//               display: "block",
//               background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
//               color: "#fff",
//               px: 3,
//               py: 1,
//               borderRadius: "8px",
//               fontWeight: 600,
//               mb: 3,
//               fontSize: "1.3rem",
//               letterSpacing: 0.5,
//               boxShadow: "0 3px 10px rgba(106,63,179,0.2)",
//             }}
//           >
//             Forgot Password
//           </Box>

//           <TextField
//             fullWidth
//             label="Email"
//             type="email"
//             variant="outlined"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//             sx={{
//               mb: 3,
//               "& .MuiOutlinedInput-root": { borderRadius: "25px" },
//             }}
//           />

//           {error && (
//             <Typography color="error" variant="body2" sx={{ mb: 2 }}>
//               {error}
//             </Typography>
//           )}
//           {message && (
//             <Typography color="success.main" variant="body2" sx={{ mb: 2 }}>
//               {message}
//             </Typography>
//           )}

//           <Button
//             type="submit"
//             variant="contained"
//             fullWidth
//             disabled={loading}
//             sx={{
//               background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
//               "&:hover": { background: "linear-gradient(90deg, #a58bf1, #5b36a4)" },
//               borderRadius: 2,
//               py: 1.3,
//               fontWeight: 600,
//               color: "#fff",
//               textTransform: "none",
//             }}
//           >
//             {loading ? "Sending..." : "Send OTP"}
//           </Button>
//         </form>
//       )}

//       {/* Step 2: Reset Password */}
//       {step === 2 && (
//         <form onSubmit={handleResetPassword}>
//           <Box
//             sx={{
//               display: "block",
//               background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
//               color: "#fff",
//               px: 3,
//               py: 1,
//               borderRadius: "8px",
//               fontWeight: 600,
//               mb: 3,
//               fontSize: "1.3rem",
//               letterSpacing: 0.5,
//               boxShadow: "0 3px 10px rgba(106,63,179,0.2)",
//             }}
//           >
//             Reset Password
//           </Box>


//           <TextField
//             fullWidth
//             label="OTP"
//             variant="outlined"
//             value={otp}
//             onChange={(e) => setOtp(e.target.value)}
//             required
//             sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
//           />

//           <TextField
//             fullWidth
//             label="New Password"
//             type="password"
//             variant="outlined"
//             value={newPassword}
//             onChange={(e) => setNewPassword(e.target.value)}
//             required
//             sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
//           />

//           <TextField
//             fullWidth
//             label="Confirm Password"
//             type="password"
//             variant="outlined"
//             value={confirmPassword}
//             onChange={(e) => setConfirmPassword(e.target.value)}
//             required
//             sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: "25px" } }}
//           />

//           {error && (
//             <Typography color="error" variant="body2" sx={{ mb: 2 }}>
//               {error}
//             </Typography>
//           )}
//           {message && (
//             <Typography color="success.main" variant="body2" sx={{ mb: 2 }}>
//               {message}
//             </Typography>
//           )}

//           <Button
//             type="submit"
//             variant="contained"
//             fullWidth
//             disabled={loading}
//             sx={{
//               background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
//               "&:hover": { background: "linear-gradient(90deg, #a58bf1, #5b36a4)" },
//               borderRadius: 2,
//               py: 1.3,
//               fontWeight: 600,
//               color: "#fff",
//               textTransform: "none",
//             }}
//           >
//             {loading ? "Resetting..." : "Reset Password"}
//           </Button>
//         </form>
//       )}

//       {/* Step 3: Success */}
//       {step === 3 && (
//         <Box textAlign="center">
//           <Box
//             sx={{
//               display: "block",
//               background: "linear-gradient(90deg, #bca7f3, #6a3fb3)",
//               color: "#fff",
//               px: 3,
//               py: 1,
//               borderRadius: "8px",
//               fontWeight: 600,
//               mb: 3,
//               fontSize: "1.3rem",
//             }}
//           >
//             Password Reset Successful
//           </Box>

//           <Typography sx={{ color: "#444", mb: 2 }}>
//             You can now{" "}
//             <a
//               href="/login"
//               style={{
//                 color: "#6a3fb3",
//                 fontWeight: 600,
//                 textDecoration: "none",
//               }}
//             >
//               login
//             </a>{" "}
//             with your new password.
//           </Typography>
//         </Box>
//       )}
//     </Paper>
//   </Box>
//   </div>
// );

//   // return (
//   //   <div style={{ maxWidth: 400, margin: "80px auto" }}>
//   //     {step === 1 && (
//   //       <form onSubmit={handleSendOtp}>
//   //         <h4>Forgot Password</h4>
//   //         <input
//   //           type="email"
//   //           placeholder="Enter your email"
//   //           value={email}
//   //           onChange={(e) => setEmail(e.target.value)}
//   //           required
//   //           className="inputFields"
//   //           style={{ width: "100%", marginTop: 20 }}
//   //         />
//   //         <button
//   //           type="submit"
//   //           className="formSubmitBtn mt-4"
//   //           disabled={loading}
//   //           style={{
//   //             width: "100%",
//   //             padding: "10px",
//   //             backgroundColor: "#A084DD",
//   //             color: "#fff",
//   //             border: "none",
//   //             borderRadius: "4px",
//   //           }}
//   //         >
//   //           {loading ? "Sending..." : "Send OTP"}
//   //         </button>
//   //         {error && <p style={{ color: "red" }}>{error}</p>}
//   //         {message && <p style={{ color: "green" }}>{message}</p>}
//   //       </form>
//   //     )}

//   //     {step === 2 && (
//   //       <form onSubmit={handleResetPassword}>
//   //         <h4>Reset Password</h4>
//   //         <input
//   //           type="text"
//   //           placeholder="Enter OTP"
//   //           value={otp}
//   //           onChange={(e) => setOtp(e.target.value)}
//   //           required
//   //           className="inputFields"
//   //           style={{ width: "100%", marginTop: 20 }}
//   //         />
//   //         <label>Password</label>
//   //         <input
//   //           type="password"
//   //           value={newPassword}
//   //           onChange={(e) => setNewPassword(e.target.value)}
//   //           required
//   //         />

//   //         <label>Confirm Password</label>
//   //         <input
//   //           type="password"
//   //           value={confirmPassword}
//   //           onChange={(e) => setConfirmPassword(e.target.value)}
//   //           required
//   //         />


//   //         <button
//   //           type="submit"
//   //           className="formSubmitBtn mt-4"
//   //           disabled={loading}
//   //           style={{
//   //             width: "100%",
//   //             padding: "10px",
//   //             backgroundColor: "#A084DD",
//   //             color: "#fff",
//   //             border: "none",
//   //             borderRadius: "4px",
//   //           }}
//   //         >
//   //           {loading ? "Resetting..." : "Reset Password"}
//   //         </button>
//   //         {error && <p style={{ color: "red" }}>{error}</p>}
//   //         {message && <p style={{ color: "green" }}>{message}</p>}
//   //       </form>
//   //     )}

//   //     {step === 3 && (
//   //       <div>
//   //         <h4>Password reset successful!</h4>
//   //         <p>You can now <a href="/login">login</a> with your new password.</p>
//   //       </div>
//   //     )}
//   //   </div>
//   // );
// }

// export default ForgotPasswordForm;